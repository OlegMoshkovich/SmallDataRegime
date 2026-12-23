"use client";

import { useMemo, useState } from "react";
import {
  BILLETS_PER_RACK,
  BILLET_T,
  CYCLE_MIN,
  DIE_CHANGE_MIN,
  DISPATCH_EVERY_MIN,
  OVENS,
  RACKS_PER_OVEN,
  RACK_BUFFER_CAP,
  TRUCK_IN_EVERY_MIN,
  buildExtrusionPlan,
  defaultExtrusionScenario,
  extrusionAlerts,
  extrusionEvents,
  type ExtrusionScenario,
  type OvenState,
  type PressState,
} from "@/lib/aluminum-extrusion-sim";
import { buildExtrusion3D } from "@/components/aluminum-extrusion-3d";
import { Plant3D } from "@/components/plant-3d";
import { Lever, Stat, Swatch, Toggle, buttonBase } from "@/components/twin-kit";
import { ACCENT, AMBER, AlertsCard, ArrowDefs, BoxGauge, BoxText, ClockBar, DayTimeline, DetailPanel, INK, RED, UnitBox, clock, polyAlong, runs, ton, useDayClock, type Box, type Cadence, type UnitDetail } from "@/components/plant-twin-kit";

type UnitId = "mes" | "trucksIn" | "store" | "heater" | "press1" | "press2" | "dieShop" | "cooling" | "saw" | "racks" | "ovens" | "packing" | "dispatch" | "customers" | "quality";

const pressDetail = (n: number, tonnage: string, profiles: string): UnitDetail => ({
  name: `Press ${n}`,
  sub: `${tonnage} direct extrusion press`,
  does: ["Pushes a hot billet through a steel die at about 480 °C", `One billet every ${CYCLE_MIN} minutes, then the butt is sheared off`, `Runs ${profiles}`, "Changes dies between orders"],
  inputs: "Hot billets from the log heater, a preheated die from the die oven",
  outputs: "Profile extrudate onto the runout table",
  watch: "Exit speed and temperature, breakthrough pressure, die life",
  coordinates: "The bottleneck of the plant. The MES sequences orders by alloy and die so each die change is short, and the die shop must have the next die hot before the order ends.",
  systems: "Press PLC and L2 (isothermal extrusion), die management, MES",
});

const units: Record<UnitId, UnitDetail> = {
  mes: {
    name: "Extrusion MES · order sequence",
    sub: "Level 3 · orders, dies, racks, genealogy",
    does: ["Sequences orders by alloy, die, and ageing recipe", "Books dies out of the die shop", "Tracks every profile back to its billet and cast", "Plans oven loads and truck slots"],
    inputs: "Customer orders, billet stock by alloy, die availability",
    outputs: "Press schedule, die plan, oven loads, dispatch plan",
    watch: "Press uptime, order lead time, scrap rate",
    coordinates: "Calls billet off the casthouse by alloy and diameter. The billet store is the buffer that lets the two sites plan separately.",
    systems: "Extrusion MES, die management, ERP",
  },
  trucksIn: {
    name: "Billet trucks",
    sub: "from the casthouse",
    does: [`A truck of billet logs every ${TRUCK_IN_EVERY_MIN / 60} hours`],
    inputs: "Homogenized, sawn billet logs from the casthouse",
    outputs: "Logs into the billet store",
    watch: "Arrival time, alloy and diameter",
    coordinates: "Booked against the casthouse cast plan. Trucks run in a queue, so one late truck delays the ones behind it.",
    systems: "Transport management, ERP shipping",
  },
  store: {
    name: "Billet store",
    sub: "the plant's input buffer",
    does: ["Stores billet logs by alloy and diameter", "Feeds the log heaters in order sequence"],
    inputs: "Billet logs from the trucks",
    outputs: "Logs to the heaters",
    watch: "Hours of press cover by alloy",
    coordinates: "Decouples the casthouse, which casts in drops, from the presses, which run order by order.",
    systems: "Warehouse management, MES",
  },
  heater: {
    name: "Log heaters",
    sub: "gas or induction · hot shear",
    does: ["Heats logs to about 450–500 °C", "Hot-shears each log to billet length for the order"],
    inputs: "Cold billet logs",
    outputs: "Hot billets for the press",
    watch: "Billet temperature and taper",
    coordinates: "Heats just in time for the press cycle; a hot billet that waits too long must be reheated.",
    systems: "Heater L1, press L2",
  },
  press1: pressDetail(1, "2,750 t", "larger profiles: window frames, automotive rails"),
  press2: pressDetail(2, "1,800 t", "small and medium profiles: solar frames, building sections"),
  dieShop: {
    name: "Die shop",
    sub: "die ovens · correction · nitriding",
    does: ["Preheats the next die for each press for several hours", "Corrects and nitrides dies between runs", "Replaces a die that cracks"],
    inputs: "Used dies off the presses",
    outputs: "Hot dies ready for the next order",
    watch: "Die life, dies ready for the schedule",
    coordinates: `A die change takes ${DIE_CHANGE_MIN} minutes only if the next die is already hot. Small orders mean more die changes and more press hours lost.`,
    systems: "Die management system, MES",
  },
  cooling: {
    name: "Runout and cooling",
    sub: "puller · quench · cooling table",
    does: ["A puller guides the extrudate down the runout", "Air or water quench sets the temper", "Profiles cool on the transfer table"],
    inputs: "Hot extrudate",
    outputs: "Cooled profiles",
    watch: "Quench rate, straightness",
    coordinates: "Runs at press speed: any stop here stops the press.",
    systems: "Puller and quench control, press L2",
  },
  saw: {
    name: "Stretch and saw",
    sub: "stretcher · finish saw · stacker",
    does: ["Stretches profiles straight", "Saws to customer length", "Stacks profiles into ageing racks"],
    inputs: "Cooled profiles",
    outputs: `Racks of profile, about ${BILLETS_PER_RACK} billets each`,
    watch: "Length tolerance, scrap ends",
    coordinates: "Fills racks for the ageing ovens in order sequence.",
    systems: "Saw PLC, stacker, MES",
  },
  racks: {
    name: "Racks to age",
    sub: "buffer in front of the ovens",
    does: ["Holds racks until an oven load is full"],
    inputs: "Racks from the stacker",
    outputs: `Oven loads of ${RACKS_PER_OVEN} racks`,
    watch: "Racks waiting, floor space",
    coordinates: "When the ovens fall behind, this floor fills up; once it is full the saw and then the presses have to stop.",
    systems: "MES rack tracking",
  },
  ovens: {
    name: "Ageing ovens",
    sub: `${OVENS} batch ovens · ${RACKS_PER_OVEN} racks each`,
    does: ["Artificial ageing at about 175–185 °C to T5 or T6 temper", "One batch for several hours"],
    inputs: "Racks of profile",
    outputs: "Aged profiles at final temper",
    watch: "Oven temperature uniformity, cycle time",
    coordinates: "Oven capacity has to match press output; longer ageing recipes turn the ovens into the bottleneck.",
    systems: "Oven L2 recipes, MES, LIMS",
  },
  packing: {
    name: "Packing",
    sub: "bundle · wrap · label",
    does: ["Bundles profiles by order", "Wraps against scratches", "Labels with certificates"],
    inputs: "Aged profiles",
    outputs: "Packed bundles",
    watch: "Bundles by customer and truck",
    coordinates: "Packs to the truck slots booked with customers.",
    systems: "Warehouse management, ERP delivery",
  },
  dispatch: {
    name: "Dispatch",
    sub: `a truck every ${DISPATCH_EVERY_MIN / 60} hours`,
    does: ["Loads bundles onto trucks"],
    inputs: "Packed bundles",
    outputs: "Deliveries to fabricators",
    watch: "On-time-in-full",
    coordinates: "Booked against customer call-offs.",
    systems: "Transport management",
  },
  customers: {
    name: "Customers",
    sub: "windows · auto · solar · building",
    does: ["Window and facade fabricators, car makers, solar frame assemblers"],
    inputs: "Profiles",
    outputs: "Windows, crash rails, solar frames",
    watch: "Lead time, quality",
    coordinates: "Their orders set die sequence at the press and, through S&OP, the billet share at the casthouse.",
    systems: "Customer ERP, EDI",
  },
  quality: {
    name: "Quality lab",
    sub: "hardness · dimensions · release",
    does: ["Checks hardness after ageing", "Measures profile dimensions against the die drawing", "Holds racks that fail"],
    inputs: "Samples from the saw and the ovens",
    outputs: "Release or hold per rack",
    watch: "Hardness, dimensional failures",
    coordinates: "A failed die or oven batch is traced back through the MES to every rack it touched.",
    systems: "LIMS, MES quality module",
  },
};

const B = {
  mes: { x: 150, y: 10, w: 1030, h: 36 },
  trucksIn: { x: 20, y: 72, w: 110, h: 130 },
  store: { x: 150, y: 72, w: 120, h: 130 },
  heater: { x: 290, y: 72, w: 110, h: 130 },
  press1: { x: 420, y: 72, w: 170, h: 60 },
  press2: { x: 420, y: 142, w: 170, h: 60 },
  cooling: { x: 610, y: 72, w: 170, h: 130 },
  saw: { x: 800, y: 72, w: 110, h: 130 },
  racks: { x: 930, y: 72, w: 120, h: 130 },
  dieShop: { x: 170, y: 262, w: 200, h: 130 },
  customers: { x: 450, y: 262, w: 140, h: 130 },
  dispatch: { x: 610, y: 262, w: 140, h: 130 },
  packing: { x: 770, y: 262, w: 140, h: 130 },
  ovens: { x: 930, y: 262, w: 120, h: 130 },
  quality: { x: 1070, y: 262, w: 110, h: 130 },
} satisfies Record<UnitId, Box>;

const pressLabel: Record<PressState, string> = { extruding: "extruding", dieChange: "die change", starved: "waiting for billet", down: "down · die cracked" };
const ovenLabel: Record<OvenState, string> = { ageing: "ageing", idle: "waiting for a load", down: "tripped" };

const cadence: Cadence = [
  ["Weekly", "Order sequence", "Orders grouped by alloy, die, and ageing recipe"],
  [`Every ${TRUCK_IN_EVERY_MIN / 60} h`, "Billet truck", "Billet logs from the casthouse into the store"],
  ["Per order", "Die change", "Next die out of the die oven, about half an hour"],
  [`Every ${CYCLE_MIN} min`, "Press cycle", "Heat, shear, extrude, quench, stretch, saw"],
  ["Per batch", "Age, pack, ship", "Oven load, hardness release, truck slot"],
];

const MID1 = 137;
const MID2 = 327;

export function AluminumExtrusionTwin() {
  const [scenario, setScenario] = useState<ExtrusionScenario>(defaultExtrusionScenario);
  const plan = useMemo(() => buildExtrusionPlan(scenario), [scenario]);
  const clk = useDayClock(6 * 60, 0.1, { live: true });
  const { t, m, setT } = clk;
  const [selected, setSelected] = useState<UnitId | null>(null);
  const set = <K extends keyof ExtrusionScenario>(key: K, value: ExtrusionScenario[K]) => setScenario((prev) => ({ ...prev, [key]: value }));
  const toggle = (id: UnitId) => setSelected((cur) => (cur === id ? null : id));

  const p1 = plan.press[0][m];
  const p2 = plan.press[1][m];
  const nextTruck = plan.trucks.find((tr) => tr.at > m);
  const lateNow = plan.trucks.find((tr) => tr.late && m >= tr.due && m < tr.at);
  const nextDispatch = DISPATCH_EVERY_MIN - 1 - (m % DISPATCH_EVERY_MIN);
  const storeEmpty = plan.store[m] === 0;
  const racksFull = plan.racks[m] >= RACK_BUFFER_CAP * 0.7;
  const dots = (pts: [number, number][], n: number, period: number, color: string, key: string) =>
    Array.from({ length: n }, (_, k) => {
      const [x, y] = polyAlong(pts, (((t / period + k / n) % 1) + 1) % 1);
      return <circle key={`${key}-${k}`} cx={x} cy={y} r={2.3} fill={color} />;
    });

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <ClockBar clockState={clk} note="24-hour extrusion day · 2 presses" />

      <Plant3D build={buildExtrusion3D} state={{ plan, t }} selected={selected} onPick={(id) => toggle(id as UnitId)} target={[70, -2]} plantWidth={152} ground={[180, 80]} />

      <div className="min-w-0 max-w-full overflow-x-auto border border-line bg-[#f9f9f9]">
        <svg viewBox="0 0 1200 412" className="block h-auto w-full min-w-[64rem]" role="img" aria-label="Extrusion twin: billet trucks, billet store, log heaters, two presses, die shop, cooling, saw, ageing ovens, packing, and dispatch">
          <ArrowDefs id="ext-arrow" />

          <g className="cursor-pointer" onClick={() => toggle("mes")}>
            <rect x={B.mes.x} y={B.mes.y} width={B.mes.w} height={B.mes.h} fill={selected === "mes" ? "#fff1e8" : "#ffffff"} stroke={ACCENT} strokeWidth={selected === "mes" ? 1.8 : 1} />
            <text x={B.mes.x + 12} y={B.mes.y + 15} className="fill-accent font-mono text-[10px] uppercase">
              Extrusion MES · order sequence
            </text>
            <text x={B.mes.x + 12} y={B.mes.y + 28} className="fill-muted font-mono text-[9px]">
              orders by alloy and die · die bookings · oven loads · profile genealogy back to the cast
            </text>
          </g>
          {[210, 505, 695, 990].map((x) => (
            <path key={x} d={`M${x},46 V72`} stroke={ACCENT} strokeDasharray="3 3" opacity={0.45} />
          ))}

          {(
            [
              [130, 150, MID1],
              [270, 290, MID1],
              [400, 420, 102],
              [400, 420, 172],
              [590, 610, 102],
              [590, 610, 172],
              [780, 800, MID1],
              [910, 930, MID1],
            ] as const
          ).map(([a, b, y]) => (
            <path key={`${a}-${y}`} d={`M${a},${y} H${b}`} stroke="#8a8582" markerEnd="url(#ext-arrow)" />
          ))}
          <path d="M990,202 V262" stroke="#8a8582" markerEnd="url(#ext-arrow)" />
          {(
            [
              [930, 910],
              [770, 750],
              [610, 590],
            ] as const
          ).map(([a, b]) => (
            <path key={a} d={`M${a},${MID2} H${b}`} stroke="#8a8582" markerEnd="url(#ext-arrow)" />
          ))}
          <path d="M370,300 H410 V117 H420" stroke={ACCENT} strokeDasharray="3 3" opacity={0.5} fill="none" />
          <path d="M410,187 H420" stroke={ACCENT} strokeDasharray="3 3" opacity={0.5} />
          <text x={378} y={294} className="fill-accent font-mono text-[7px] uppercase" opacity={0.8}>
            hot dies
          </text>
          <path d="M1070,327 H1050" stroke={ACCENT} strokeDasharray="3 3" opacity={0.5} />

          {p1 === "extruding"
            ? dots(
                [
                  [590, 102],
                  [780, 102],
                ],
                8,
                10,
                ACCENT,
                "p1",
              )
            : null}
          {p2 === "extruding"
            ? dots(
                [
                  [590, 172],
                  [780, 172],
                ],
                8,
                10,
                ACCENT,
                "p2",
              )
            : null}

          <UnitBox b={B.trucksIn} on={selected === "trucksIn"} onClick={() => toggle("trucksIn")} name="Billet trucks" sub="from the casthouse" dashed alarm={!!lateNow}>
            <BoxText b={B.trucksIn} y={52} tone={lateNow ? "red" : "muted"}>
              {lateNow ? `late · due ${clock(lateNow.due)}` : `every ${TRUCK_IN_EVERY_MIN / 60} h`}
            </BoxText>
            <BoxText b={B.trucksIn} y={70} tone="accent" size={10}>
              {nextTruck ? `next ${clock(nextTruck.at)}` : "no more today"}
            </BoxText>
            <BoxText b={B.trucksIn} y={86}>
              {nextTruck ? `${ton(nextTruck.billets * BILLET_T)} of billet` : ""}
            </BoxText>
          </UnitBox>

          <UnitBox b={B.store} on={selected === "store"} onClick={() => toggle("store")} name="Billet store" sub="logs by alloy" alarm={storeEmpty}>
            <BoxText b={B.store} y={56} tone={storeEmpty ? "red" : "accent"} size={10}>
              {ton(plan.store[m] * BILLET_T)}
            </BoxText>
            <BoxGauge b={B.store} value={plan.store[m]} cap={500} label={storeEmpty ? "empty · presses waiting" : `${(plan.store[m] / 40).toFixed(1)} h of press cover`} warn={storeEmpty} />
          </UnitBox>

          <UnitBox b={B.heater} on={selected === "heater"} onClick={() => toggle("heater")} name="Log heaters" sub="heat · hot shear">
            <BoxText b={B.heater} y={56} tone={p1 === "extruding" || p2 === "extruding" ? "accent" : "faint"}>
              {[p1, p2].filter((s) => s === "extruding").length} of 2 heating
            </BoxText>
          </UnitBox>

          {(
            [
              ["press1", p1, 0],
              ["press2", p2, 1],
            ] as const
          ).map(([id, st, k]) => (
            <UnitBox key={id} b={B[id]} on={selected === id} onClick={() => toggle(id)} name={`Press ${k + 1}`} sub={k === 0 ? "2,750 t" : "1,800 t"} alarm={st === "down"}>
              <text x={B[id].x + 80} y={B[id].y + 18} className={`font-mono text-[8.5px] uppercase ${st === "down" ? "fill-[#d11a1a]" : st === "extruding" ? "fill-accent" : "fill-muted"}`}>
                {pressLabel[st]}
              </text>
              <rect x={B[id].x + 10} y={B[id].y + 40} width={B[id].w - 20} height={8} fill="#eeecea" />
              <rect x={B[id].x + 10} y={B[id].y + 40} width={Math.min(1, plan.pressProgress[k][m]) * (B[id].w - 20)} height={8} fill={st === "dieChange" ? AMBER : st === "down" ? RED : ACCENT} />
              <text x={B[id].x + 80} y={B[id].y + 31} className="fill-muted font-mono text-[8px]">
                billet {plan.dieCount[k][m]} of {scenario.orderBillets}
              </text>
            </UnitBox>
          ))}

          <UnitBox b={B.cooling} on={selected === "cooling"} onClick={() => toggle("cooling")} name="Runout · cooling" sub="puller · quench · table">
            <BoxText b={B.cooling} y={60} tone="accent" size={10}>
              {plan.extruded[m]} billets today
            </BoxText>
            <BoxText b={B.cooling} y={76}>
              {ton(plan.extruded[m] * BILLET_T)} of profile
            </BoxText>
          </UnitBox>

          <UnitBox b={B.saw} on={selected === "saw"} onClick={() => toggle("saw")} name="Stretch · saw" sub="to length · stack">
            <BoxGauge b={B.saw} value={plan.partial[m]} cap={BILLETS_PER_RACK} label="filling rack" color={ACCENT} />
          </UnitBox>

          <UnitBox b={B.racks} on={selected === "racks"} onClick={() => toggle("racks")} name="Racks to age" sub="oven buffer" alarm={racksFull}>
            <BoxText b={B.racks} y={56} tone={racksFull ? "red" : "accent"} size={10}>
              {plan.racks[m]} racks
            </BoxText>
            <BoxGauge b={B.racks} value={plan.racks[m]} cap={RACK_BUFFER_CAP} label={`floor for ${RACK_BUFFER_CAP}`} warn={racksFull} />
          </UnitBox>

          <UnitBox b={B.dieShop} on={selected === "dieShop"} onClick={() => toggle("dieShop")} name="Die shop" sub="die ovens · correction" alarm={p1 === "down"}>
            <BoxText b={B.dieShop} y={56} tone={p1 === "down" ? "red" : p1 === "dieChange" || p2 === "dieChange" ? "accent" : "faint"}>
              {p1 === "down" ? "correcting cracked die" : p1 === "dieChange" || p2 === "dieChange" ? "die out to press" : "preheating next dies"}
            </BoxText>
            <BoxText b={B.dieShop} y={76}>
              {plan.kpis.dieChanges} die changes today
            </BoxText>
          </UnitBox>

          <UnitBox b={B.customers} on={selected === "customers"} onClick={() => toggle("customers")} name="Customers" sub="windows · auto · solar" dashed />

          <UnitBox b={B.dispatch} on={selected === "dispatch"} onClick={() => toggle("dispatch")} name="Dispatch" sub={`truck every ${DISPATCH_EVERY_MIN / 60} h`}>
            <BoxText b={B.dispatch} y={52}>
              next in {Math.floor(nextDispatch / 60)} h {nextDispatch % 60} min
            </BoxText>
            <BoxText b={B.dispatch} y={70} tone="accent" size={10}>
              {plan.shipped[m]} racks shipped
            </BoxText>
          </UnitBox>

          <UnitBox b={B.packing} on={selected === "packing"} onClick={() => toggle("packing")} name="Packing" sub="bundle · wrap · label">
            <BoxText b={B.packing} y={56} tone="accent" size={10}>
              {plan.packed[m]} racks packed
            </BoxText>
          </UnitBox>

          <UnitBox b={B.ovens} on={selected === "ovens"} onClick={() => toggle("ovens")} name="Ageing ovens" sub={`${OVENS} × ${RACKS_PER_OVEN} racks · ${scenario.ageHours} h`} alarm={plan.oven.some((o) => o[m] === "down")}>
            {plan.oven.map((o, k) => (
              <g key={k}>
                <text x={B.ovens.x + 10} y={B.ovens.y + 50 + k * 34} className={`font-mono text-[8px] uppercase ${o[m] === "down" ? "fill-[#d11a1a]" : o[m] === "ageing" ? "fill-accent" : "fill-muted"}`}>
                  oven {k + 1} · {ovenLabel[o[m]]}
                </text>
                <rect x={B.ovens.x + 10} y={B.ovens.y + 55 + k * 34} width={B.ovens.w - 20} height={7} fill="#eeecea" />
                <rect x={B.ovens.x + 10} y={B.ovens.y + 55 + k * 34} width={plan.ovenProgress[k][m] * (B.ovens.w - 20)} height={7} fill={o[m] === "down" ? RED : ACCENT} />
              </g>
            ))}
          </UnitBox>

          <UnitBox b={B.quality} on={selected === "quality"} onClick={() => toggle("quality")} name="Quality lab" sub="hardness · release" alarm={plan.oven[1][m] === "down"}>
            <BoxText b={B.quality} y={52} tone={plan.oven[1][m] === "down" ? "red" : "faint"}>
              {plan.oven[1][m] === "down" ? "re-test oven 2" : "releasing"}
            </BoxText>
          </UnitBox>
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-faint uppercase">
        <Swatch color={ACCENT}>hot metal · extruding · ageing</Swatch>
        <Swatch color={AMBER}>die change · waiting</Swatch>
        <Swatch color={RED}>down, tripped, or late</Swatch>
        <span className="ml-auto text-muted normal-case">Click any unit</span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <DetailPanel
          detail={selected ? units[selected] : null}
          backLabel="Back to the whole plant"
          onBack={() => setSelected(null)}
          title="How an extrusion day is coordinated"
          intro="The extrusion plant turns casthouse billet into profiles order by order. The presses are the bottleneck, and they only run as fast as the die shop can hand them a hot die and the ageing ovens can take their racks. The billet store in front and the rack floor behind are the two buffers."
          cadence={cadence}
        />
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat value={ton(plan.store[m] * BILLET_T)} label="billet in store" accent={storeEmpty} />
            <Stat value={`${[p1, p2].filter((s) => s === "extruding").length} / 2`} label="presses extruding" />
            <Stat value={ton(plan.extruded[m] * BILLET_T)} label="profile extruded so far" />
            <Stat value={`${plan.racks[m]}`} label="racks waiting to age" accent={racksFull} />
          </div>
          <AlertsCard heading={`${clock(m)} · what the extrusion shift manager sees`} alerts={extrusionAlerts(plan, m)} calm="On schedule: billet in store, both presses on their orders, and the ovens keeping up with the racks." />
          <DayTimeline
            title="Extrusion day"
            legend={[
              [INK, "extruding · ageing"],
              [AMBER, "die change · waiting"],
              [RED, "down · tripped · late"],
              [ACCENT, "billet truck"],
            ]}
            rows={[
              { label: "Billet trucks", segs: plan.trucks.flatMap((tr) => [...(tr.late ? [{ a: tr.due, b: tr.at, color: "#f3c7c7" }] : []), { a: tr.at, b: tr.at + 8, color: ACCENT }]) },
              ...plan.press.map((p, k) => ({ label: `Press ${k + 1}`, segs: runs(p, (v) => (v === "extruding" ? INK : v === "dieChange" ? AMBER : v === "down" ? RED : "#f3dca0")) })),
              ...plan.oven.map((o, k) => ({ label: `Oven ${k + 1}`, segs: runs(o, (v) => (v === "ageing" ? INK : v === "down" ? RED : null)) })),
            ]}
            t={t}
            onSeek={setT}
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="grid content-start gap-4 border border-line bg-surface p-4">
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Disruptions</p>
          <Toggle checked={scenario.lateTruck} onChange={(v) => set("lateTruck", v)}>
            Billet truck {extrusionEvents.lateTruck.delay / 60} h late · due {clock(extrusionEvents.lateTruck.truck * TRUCK_IN_EVERY_MIN)}
          </Toggle>
          <Toggle checked={scenario.dieFailure} onChange={(v) => set("dieFailure", v)}>
            Press 1 die cracks · {clock(extrusionEvents.dieFailure[0])}–{clock(extrusionEvents.dieFailure[1])}
          </Toggle>
          <Toggle checked={scenario.ovenTrip} onChange={(v) => set("ovenTrip", v)}>
            Ageing oven 2 trips · {clock(extrusionEvents.ovenTrip[0])}–{clock(extrusionEvents.ovenTrip[1])}
          </Toggle>
          <p className="mt-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Planning levers</p>
          <Lever label="Billet from the casthouse" value={scenario.billetPerDay} min={240} max={480} step={16} unit=" t/d" onChange={(v) => set("billetPerDay", v)} />
          <Lever label="Billets per order (die run)" value={scenario.orderBillets} min={8} max={60} step={2} unit="" onChange={(v) => set("orderBillets", v)} />
          <Lever label="Ageing cycle" value={scenario.ageHours} min={5} max={12} unit=" h" onChange={(v) => set("ageHours", v)} />
          <button type="button" onClick={() => setScenario(defaultExtrusionScenario)} className={`${buttonBase} bg-surface text-muted hover:border-foreground hover:text-foreground`}>
            Reset scenario
          </button>
        </div>
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <Stat value={ton(plan.kpis.tonnes)} label={`profile extruded · ${plan.kpis.extruded} billets`} />
            <Stat value={`${Math.round(plan.kpis.pressUtil * 100)}%`} label="press time extruding" />
            <Stat value={`${plan.kpis.starvedH.toFixed(1)} h`} label="press hours without billet" accent={plan.kpis.starvedH > 0.5} />
            <Stat value={`${plan.kpis.dieChanges} · ${plan.kpis.dieChangeH.toFixed(1)} h`} label="die changes · press hours" />
            <Stat value={`${plan.kpis.rackPeak}`} label="peak racks waiting to age" accent={plan.kpis.rackPeak > RACK_BUFFER_CAP * 0.5} />
            <Stat value={`${plan.kpis.shippedRacks}`} label="racks shipped" />
          </div>
          <p className="text-sm leading-relaxed text-faint">
            The presses are the bottleneck, and die changes are where their time goes: halve the order size and the plant loses about a quarter of its output to die changes. A late billet truck only bites once the store runs dry, and the trucks behind it are
            held too. Longer ageing recipes or an oven trip fill the floor in front of the ovens, which is the signal back to the MES to resequence orders.
          </p>
        </div>
      </div>
    </div>
  );
}
