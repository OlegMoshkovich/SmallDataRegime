"use client";

import { useMemo, useState } from "react";
import { FURNACES, SLOTS_PER_FURNACE, SLAB_T, TRAIN_EVERY_MIN, TRUCK_EVERY_MIN, buildMillPlan, defaultMillScenario, furnaceGap, millAlerts, millEvents, type HotState, type LineState, type MillScenario } from "@/lib/aluminum-mill-sim";
import { buildMill3D } from "@/components/aluminum-mill-3d";
import { Plant3D, ViewSwitch } from "@/components/plant-3d";
import { Lever, Stat, Swatch, Toggle, buttonBase } from "@/components/twin-kit";
import { ACCENT, AMBER, AlertsCard, ArrowDefs, BoxGauge, BoxText, ClockBar, DayTimeline, DetailPanel, INK, RED, UnitBox, clock, polyAlong, runs, ton, useDayClock, type Box, type Cadence, type UnitDetail } from "@/components/plant-twin-kit";

type UnitId = "mes" | "trains" | "yard" | "scalper" | "furnaces" | "hot" | "coolStore" | "rollShop" | "cold" | "finish" | "store" | "trucks" | "customers" | "quality";

const units: Record<UnitId, UnitDetail> = {
  mes: {
    name: "Mill MES · rolling schedule",
    sub: "Level 3 · campaigns, pass schedules, coil genealogy",
    does: ["Builds rolling campaigns by alloy and width", "Sends pass schedules to the L2 models", "Tracks every coil back to its slab and cast", "Plans roll changes and maintenance windows"],
    inputs: "Customer orders, slab stock by alloy, roll and furnace availability",
    outputs: "Rolling sequence, furnace charging plan, coil genealogy",
    watch: "Schedule adherence, hot mill utilization, slab stock by alloy",
    coordinates: "Pulls slab from the casthouse against its own order book. The slab yard is the buffer that lets the two sites plan separately.",
    systems: "Rolling MES (PSI Metals, Opcenter), mill L2 models, ERP",
  },
  trains: {
    name: "Slab trains",
    sub: "from the casthouse · two days by rail",
    does: ["A slab train every six hours"],
    inputs: "Slabs from the casthouse slab yard",
    outputs: "Slabs into the mill's slab yard",
    watch: "Arrival time, slabs by alloy",
    coordinates: "Booked by the logistics control tower. A late train only matters once the yard and the furnaces run dry.",
    systems: "Transport management, ERP shipping",
  },
  yard: {
    name: "Slab yard",
    sub: "the mill's main buffer",
    does: ["Stores slabs by alloy and size", "Feeds the scalper in schedule order"],
    inputs: "Slabs from the trains",
    outputs: "Slabs for scalping",
    watch: "Slabs on hand by alloy, days of rolling cover",
    coordinates: "Decouples the casthouse, which casts around the clock, from the mill, which rolls in campaigns.",
    systems: "Yard management, crane control, MES",
  },
  scalper: {
    name: "Scalper",
    sub: "mills the slab faces",
    does: ["Removes about 10 mm from each rolling face", "Takes off the casting skin and segregation"],
    inputs: "As-cast slabs",
    outputs: "Clean slabs for preheating",
    watch: "Scalping depth, chip recycling",
    coordinates: "Keeps a few slabs ready ahead of the furnaces.",
    systems: "Scalper control, MES",
  },
  furnaces: {
    name: "Preheat furnaces",
    sub: `${FURNACES} pusher furnaces · ${SLOTS_PER_FURNACE} slabs each`,
    does: ["Heat and soak slabs to about 500 °C for hours", "Homogenize the structure before hot rolling"],
    inputs: "Scalped slabs",
    outputs: "Slabs at rolling temperature",
    watch: "Soak time and temperature per alloy",
    coordinates: "A slab charged now rolls ten hours from now, so the charging plan is the rolling schedule, shifted. Longer soak times turn the furnaces into the bottleneck.",
    systems: "Furnace L2 with soak models, MES charging plan",
  },
  hot: {
    name: "Hot mill",
    sub: "reversing roughing + tandem finishing",
    does: ["Rolls a 600 mm slab down to a coil of a few millimeters", "One slab every 40 minutes or so", "Changes work rolls at the end of each campaign"],
    inputs: "Hot slabs from the furnaces",
    outputs: "Hot coils",
    watch: "Temperature, gauge, flatness, roll wear",
    coordinates: "The bottleneck of the mill. The schedule runs wide to narrow in campaigns so roll wear never marks the strip, then stops for a roll change.",
    systems: "Hot mill L2 models, roll shop system, MES",
  },
  coolStore: {
    name: "Hot coil store",
    sub: "coils cool for a day or two",
    does: ["Holds hot coils until they can be cold rolled"],
    inputs: "Hot coils",
    outputs: "Cool coils for the cold mill",
    watch: "Coils on hand, cooling time",
    coordinates: "A second buffer: the cold mill keeps running for a day if the hot mill stops.",
    systems: "Coil yard management",
  },
  rollShop: {
    name: "Roll shop",
    sub: "grinding and roll changes",
    does: ["Grinds work rolls between campaigns", "Prepares roll sets for the next campaign"],
    inputs: "Worn rolls",
    outputs: "Ground roll sets",
    watch: "Roll inventory, crown, surface",
    coordinates: "Campaign length sets how many roll changes a day the roll shop must support.",
    systems: "Roll shop management, MES",
  },
  cold: {
    name: "Cold mill",
    sub: "multi-pass to final gauge",
    does: ["Rolls hot coil down to final gauge, as thin as 0.2 mm for can stock"],
    inputs: "Cool hot coils",
    outputs: "Cold-rolled coils",
    watch: "Gauge and flatness, tension",
    coordinates: "Pulls from the hot coil store, so it runs on a different rhythm from the hot mill.",
    systems: "Cold mill L2 (AGC, flatness), MES",
  },
  finish: {
    name: "Finishing",
    sub: "anneal · slit · inspect",
    does: ["Annealing and tension leveling", "Slitting to customer width", "Surface inspection"],
    inputs: "Cold-rolled coils",
    outputs: "Finished coils",
    watch: "Surface defects, width, mechanical properties",
    coordinates: "Works to the order book coil by coil.",
    systems: "Line control, surface inspection, MES",
  },
  store: {
    name: "Finished coil store",
    sub: "packed and labeled",
    does: ["Packs and labels coils with certificates"],
    inputs: "Finished coils",
    outputs: "Coils ready to ship",
    watch: "Coils on hand by customer",
    coordinates: "Shipping is planned in truck slots with customers.",
    systems: "Warehouse management, ERP delivery",
  },
  trucks: {
    name: "Trucks",
    sub: `a pick-up every ${TRUCK_EVERY_MIN / 60} hours`,
    does: ["Collect finished coils"],
    inputs: "Packed coils",
    outputs: "Deliveries to customers",
    watch: "Slot times",
    coordinates: "Booked against customer call-offs.",
    systems: "Transport management",
  },
  customers: {
    name: "Customers",
    sub: "can · auto · building",
    does: ["Can makers, car makers, building panels"],
    inputs: "Coil",
    outputs: "Cans, car bodies, facades",
    watch: "Delivery on time, quality",
    coordinates: "Their orders drive the rolling schedule and, through S&OP, the casthouse mix.",
    systems: "Customer ERP, EDI",
  },
  quality: {
    name: "Quality lab",
    sub: "release and holds",
    does: ["Tests mechanical properties and surface", "Puts coils on hold when gauge or flatness drifts"],
    inputs: "Samples from the cold mill and finishing",
    outputs: "Release or hold per coil",
    watch: "Out-of-tolerance coils",
    coordinates: "A hold stops the line until L2 and the roll shop find the cause.",
    systems: "LIMS, MES quality module",
  },
};

const B = {
  mes: { x: 160, y: 10, w: 1020, h: 36 },
  trains: { x: 20, y: 72, w: 120, h: 130 },
  yard: { x: 170, y: 72, w: 120, h: 130 },
  scalper: { x: 320, y: 72, w: 110, h: 130 },
  furnaces: { x: 460, y: 72, w: 210, h: 130 },
  hot: { x: 700, y: 72, w: 190, h: 130 },
  coolStore: { x: 920, y: 72, w: 120, h: 130 },
  rollShop: { x: 1070, y: 72, w: 110, h: 130 },
  cold: { x: 920, y: 262, w: 120, h: 130 },
  finish: { x: 740, y: 262, w: 150, h: 130 },
  store: { x: 560, y: 262, w: 150, h: 130 },
  trucks: { x: 380, y: 262, w: 150, h: 130 },
  customers: { x: 170, y: 262, w: 180, h: 130 },
  quality: { x: 1070, y: 262, w: 110, h: 130 },
} satisfies Record<UnitId, Box>;

const hotLabel: Record<HotState, string> = { rolling: "rolling", rollChange: "work roll change", starved: "waiting for a hot slab", down: "down · roll spalled" };
const lineLabel: Record<LineState, string> = { running: "running", starved: "waiting for coil", hold: "quality hold" };

const cadence: Cadence = [
  ["Weekly", "Rolling plan", "Campaigns by alloy and width against customer orders"],
  ["Every 6 h", "Slab train", "Slabs from the casthouse into the yard"],
  ["Per slab", "Charge and soak", "Scalp, charge the furnace, soak about ten hours"],
  ["Per campaign", "Roll change", "Wide to narrow, then new work rolls from the roll shop"],
  ["Per coil", "Cold, finish, ship", "Cold mill, finishing, release, and a truck slot"],
];

const MID1 = 137;
const MID2 = 327;

export function AluminumMillTwin() {
  const [scenario, setScenario] = useState<MillScenario>(defaultMillScenario);
  const plan = useMemo(() => buildMillPlan(scenario), [scenario]);
  const clk = useDayClock();
  const { t, m, setT } = clk;
  const [selected, setSelected] = useState<UnitId | null>(null);
  const [view, setView] = useState<"2d" | "3d">("3d");
  const set = <K extends keyof MillScenario>(key: K, value: MillScenario[K]) => setScenario((prev) => ({ ...prev, [key]: value }));
  const toggle = (id: UnitId) => setSelected((cur) => (cur === id ? null : id));

  const hot = plan.hot[m];
  const cold = plan.cold[m];
  const finish = plan.finish[m];
  const nextTrain = plan.trains.find((tr) => tr.at > m);
  const lateNow = plan.trains.find((tr) => tr.late && m >= tr.due && m < tr.at);
  const nextTruck = TRUCK_EVERY_MIN - 1 - (m % TRUCK_EVERY_MIN);
  const slots = FURNACES * SLOTS_PER_FURNACE;
  const ready = plan.ready[m];
  const heating = plan.heating[m];
  const gap = furnaceGap(plan, m);

  const dots = (pts: [number, number][], n: number, period: number, color: string, key: string) =>
    Array.from({ length: n }, (_, k) => {
      const [x, y] = polyAlong(pts, (((t / period + k / n) % 1) + 1) % 1);
      return <circle key={`${key}-${k}`} cx={x} cy={y} r={2.3} fill={color} />;
    });

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <ClockBar clockState={clk} note="24-hour mill day · hot and cold end" lead={<ViewSwitch view={view} onChange={setView} />} />

      {view === "3d" ? (
        <Plant3D build={buildMill3D} state={{ plan, t }} selected={selected} onPick={(id) => toggle(id as UnitId)} target={[52, 0]} plantWidth={116} ground={[150, 80]} />
      ) : (
        <div className="overflow-x-auto border border-line bg-[#f9f9f9]">
          <svg viewBox="0 0 1200 412" className="block h-auto w-full min-w-[64rem]" role="img" aria-label="Rolling mill twin: slab trains, slab yard, scalper, preheat furnaces, hot mill, coil store, cold mill, finishing, and dispatch">
            <ArrowDefs id="mlt-arrow" />

            <g className="cursor-pointer" onClick={() => toggle("mes")}>
              <rect x={B.mes.x} y={B.mes.y} width={B.mes.w} height={B.mes.h} fill={selected === "mes" ? "#fff1e8" : "#ffffff"} stroke={ACCENT} strokeWidth={selected === "mes" ? 1.8 : 1} />
              <text x={B.mes.x + 12} y={B.mes.y + 15} className="fill-accent font-mono text-[10px] uppercase">
                Mill MES · rolling schedule
              </text>
              <text x={B.mes.x + 12} y={B.mes.y + 28} className="fill-muted font-mono text-[9px]">
                campaigns by alloy and width · furnace charging · pass schedules to L2 · coil genealogy
              </text>
            </g>
            {[230, 565, 795, 980].map((x) => (
              <path key={x} d={`M${x},46 V72`} stroke={ACCENT} strokeDasharray="3 3" opacity={0.45} />
            ))}

            {(
              [
                [140, 170, MID1],
                [290, 320, MID1],
                [430, 460, MID1],
                [670, 700, MID1],
                [890, 920, MID1],
              ] as const
            ).map(([a, b, y]) => (
              <path key={a} d={`M${a},${y} H${b}`} stroke="#8a8582" markerEnd="url(#mlt-arrow)" />
            ))}
            <path d={`M980,202 V262`} stroke="#8a8582" markerEnd="url(#mlt-arrow)" />
            {(
              [
                [920, 890],
                [740, 710],
                [560, 530],
                [380, 350],
              ] as const
            ).map(([a, b]) => (
              <path key={a} d={`M${a},${MID2} H${b}`} stroke="#8a8582" markerEnd="url(#mlt-arrow)" />
            ))}
            <path d="M1070,137 H1040" stroke={ACCENT} strokeDasharray="3 3" opacity={0.5} />
            <path d="M1125,202 V230 H795 V202" stroke={ACCENT} strokeDasharray="3 3" opacity={0.5} fill="none" />
            <path d="M1070,327 H1040" stroke={ACCENT} strokeDasharray="3 3" opacity={0.5} />
            <text x={960} y={226} className="fill-accent font-mono text-[7px] uppercase" opacity={0.8}>
              roll sets
            </text>

            {hot === "rolling"
              ? dots(
                  [
                    [670, MID1],
                    [700, MID1],
                    [890, MID1],
                    [920, MID1],
                  ],
                  10,
                  12,
                  ACCENT,
                  "hot",
                )
              : null}
            {cold === "running"
              ? dots(
                  [
                    [980, 202],
                    [980, 262],
                  ],
                  4,
                  10,
                  INK,
                  "cold",
                )
              : null}

            <UnitBox b={B.trains} on={selected === "trains"} onClick={() => toggle("trains")} name="Slab trains" sub="from the casthouse" dashed alarm={!!lateNow}>
              <BoxText b={B.trains} y={52} tone={lateNow ? "red" : "muted"}>
                {lateNow ? `train late · due ${clock(lateNow.due)}` : `every ${TRAIN_EVERY_MIN / 60} h`}
              </BoxText>
              <BoxText b={B.trains} y={70} tone="accent" size={10}>
                {nextTrain ? `next ${clock(nextTrain.at)}` : "no more today"}
              </BoxText>
              <BoxText b={B.trains} y={86}>
                {nextTrain ? `${nextTrain.slabs} slabs · ${ton(nextTrain.slabs * SLAB_T)}` : ""}
              </BoxText>
            </UnitBox>

            <UnitBox b={B.yard} on={selected === "yard"} onClick={() => toggle("yard")} name="Slab yard" sub="buffer by alloy" alarm={gap}>
              <BoxText b={B.yard} y={56} tone={gap ? "red" : "accent"} size={10}>
                {plan.yard[m]} slabs
              </BoxText>
              <BoxGauge b={B.yard} value={plan.yard[m]} cap={36} label={plan.yard[m] ? ton(plan.yard[m] * SLAB_T) : "all slabs in the furnaces"} warn={gap} />
            </UnitBox>

            <UnitBox b={B.scalper} on={selected === "scalper"} onClick={() => toggle("scalper")} name="Scalper" sub="mill both faces">
              <BoxText b={B.scalper} y={56} tone={plan.scalped[m] ? "ink" : "faint"}>
                {plan.scalped[m] ? `${plan.scalped[m]} slabs ready` : "idle"}
              </BoxText>
            </UnitBox>

            <UnitBox b={B.furnaces} on={selected === "furnaces"} onClick={() => toggle("furnaces")} name="Preheat furnaces" sub={`${FURNACES} × ${SLOTS_PER_FURNACE} slabs · soak ${scenario.soakHours} h`}>
              {Array.from({ length: slots }, (_, k) => {
                const f = Math.floor(k / SLOTS_PER_FURNACE);
                const i = k % SLOTS_PER_FURNACE;
                const state = k < ready ? "ready" : k < ready + heating ? "heating" : "empty";
                return <rect key={k} x={B.furnaces.x + 10 + i * 24} y={B.furnaces.y + 44 + f * 30} width={20} height={24} fill={state === "ready" ? ACCENT : state === "heating" ? "#ffc9a8" : "#eeecea"} stroke="#bdb8b5" strokeWidth={0.6} />;
              })}
              <BoxText b={B.furnaces} y={120} tone={ready ? "accent" : "muted"}>
                {ready} at temperature · {heating} soaking
              </BoxText>
            </UnitBox>

            <UnitBox b={B.hot} on={selected === "hot"} onClick={() => toggle("hot")} name="Hot mill" sub="reversing rougher + tandem" alarm={hot === "down"}>
              <BoxText b={B.hot} y={52} tone={hot === "down" ? "red" : hot === "rolling" ? "accent" : "ink"} size={9}>
                {hotLabel[hot].toUpperCase()}
              </BoxText>
              <rect x={B.hot.x + 10} y={B.hot.y + 62} width={B.hot.w - 20} height={10} fill="#eeecea" />
              <rect x={B.hot.x + 10} y={B.hot.y + 62} width={plan.hotProgress[m] * (B.hot.w - 20)} height={10} fill={hot === "rollChange" ? AMBER : hot === "down" ? RED : ACCENT} />
              <BoxText b={B.hot} y={90}>
                campaign slab {plan.campaignPos[m]} of {scenario.campaign}
              </BoxText>
              <BoxText b={B.hot} y={106} tone="accent">
                {plan.rolled[m]} slabs rolled today
              </BoxText>
            </UnitBox>

            <UnitBox b={B.coolStore} on={selected === "coolStore"} onClick={() => toggle("coolStore")} name="Hot coil store" sub="cooling 1–2 days">
              <BoxText b={B.coolStore} y={56} tone="accent" size={10}>
                {plan.coolStore[m]} coils
              </BoxText>
              <BoxGauge b={B.coolStore} value={plan.coolStore[m]} cap={50} label="buffer for the cold mill" warn={plan.coolStore[m] < 5} />
            </UnitBox>

            <UnitBox b={B.rollShop} on={selected === "rollShop"} onClick={() => toggle("rollShop")} name="Roll shop" sub="grind · change">
              <BoxText b={B.rollShop} y={56} tone={hot === "rollChange" ? "accent" : "faint"}>
                {hot === "rollChange" ? "changing rolls" : "grinding next set"}
              </BoxText>
            </UnitBox>

            <UnitBox b={B.cold} on={selected === "cold"} onClick={() => toggle("cold")} name="Cold mill" sub="to final gauge" alarm={cold === "hold"}>
              <BoxText b={B.cold} y={52} tone={cold === "hold" ? "red" : cold === "running" ? "accent" : "faint"}>
                {lineLabel[cold]}
              </BoxText>
              <BoxGauge b={B.cold} value={plan.coldProgress[m]} cap={1} label="current coil" color={ACCENT} />
            </UnitBox>
            <UnitBox b={B.finish} on={selected === "finish"} onClick={() => toggle("finish")} name="Finishing" sub="anneal · slit · inspect">
              <BoxText b={B.finish} y={52} tone={finish === "running" ? "accent" : "faint"}>
                {lineLabel[finish]}
              </BoxText>
            </UnitBox>
            <UnitBox b={B.store} on={selected === "store"} onClick={() => toggle("store")} name="Finished coils" sub="packed · certified">
              <BoxText b={B.store} y={56} tone="accent" size={10}>
                {plan.coilStore[m]} coils
              </BoxText>
            </UnitBox>
            <UnitBox b={B.trucks} on={selected === "trucks"} onClick={() => toggle("trucks")} name="Trucks" sub={`pick-up every ${TRUCK_EVERY_MIN / 60} h`}>
              <BoxText b={B.trucks} y={52}>
                next in {Math.floor(nextTruck / 60)} h {nextTruck % 60} min
              </BoxText>
              <BoxText b={B.trucks} y={70} tone="accent" size={10}>
                {plan.shipped[m]} coils shipped
              </BoxText>
            </UnitBox>
            <UnitBox b={B.customers} on={selected === "customers"} onClick={() => toggle("customers")} name="Customers" sub="can · auto · building" dashed />
            <UnitBox b={B.quality} on={selected === "quality"} onClick={() => toggle("quality")} name="Quality lab" sub="release · holds" alarm={cold === "hold"}>
              <BoxText b={B.quality} y={52} tone={cold === "hold" ? "red" : "faint"}>
                {cold === "hold" ? "gauge hold" : "releasing"}
              </BoxText>
            </UnitBox>
          </svg>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-faint uppercase">
        <Swatch color={ACCENT}>hot metal · rolling · schedule</Swatch>
        <Swatch color="#ffc9a8">slab soaking</Swatch>
        <Swatch color={AMBER}>roll change · waiting</Swatch>
        <Swatch color={RED}>down, hold, or late</Swatch>
        <span className="ml-auto text-muted normal-case">Click any unit</span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <DetailPanel
          detail={selected ? units[selected] : null}
          backLabel="Back to the whole mill"
          onBack={() => setSelected(null)}
          title="How a mill day is coordinated"
          intro="The mill sits two days down the rail line from the casthouse and plans on its own rhythm: rolling campaigns by alloy and width, slabs soaked for hours before they roll. Two buffers, the slab yard and the hot coil store, keep each stage running when the one before it stops."
          cadence={cadence}
        />
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat value={`${plan.yard[m]}`} label="slabs in the yard" accent={gap} />
            <Stat value={`${ready} / ${heating}`} label="slabs hot / soaking" />
            <Stat value={`${plan.rolled[m]}`} label="slabs hot rolled so far" />
            <Stat value={`${plan.coolStore[m]}`} label="hot coils cooling" />
          </div>
          <AlertsCard heading={`${clock(m)} · what the mill shift manager sees`} alerts={millAlerts(plan, m)} calm="On schedule: hot slabs ready, the hot mill rolling its campaign, and coils moving through the cold end." />
          <DayTimeline
            title="Mill day"
            legend={[
              [INK, "rolling · running"],
              [AMBER, "roll change · waiting"],
              [RED, "down · hold · late"],
              [ACCENT, "train arrives"],
            ]}
            rows={[
              { label: "Slab trains", segs: plan.trains.flatMap((tr) => [...(tr.late ? [{ a: tr.due, b: tr.at, color: "#f3c7c7" }] : []), { a: tr.at, b: tr.at + 8, color: ACCENT }]) },
              { label: "Hot mill", segs: runs(plan.hot, (v) => (v === "rolling" ? INK : v === "rollChange" ? AMBER : v === "down" ? RED : "#f3dca0")) },
              { label: "Cold mill", segs: runs(plan.cold, (v) => (v === "running" ? INK : v === "hold" ? RED : "#f3dca0")) },
              { label: "Finishing", segs: runs(plan.finish, (v) => (v === "running" ? INK : null)) },
              {
                label: "Furnace gaps",
                segs: runs(
                  Array.from(plan.yard, (_, i) => furnaceGap(plan, i)),
                  (v) => (v ? RED : null),
                ),
              },
            ]}
            t={t}
            onSeek={setT}
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="grid content-start gap-4 border border-line bg-surface p-4">
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Disruptions</p>
          <Toggle checked={scenario.lateTrain} onChange={(v) => set("lateTrain", v)}>
            Slab train {millEvents.lateTrain.delay / 60} h late · due {clock(millEvents.lateTrain.train * TRAIN_EVERY_MIN)}
          </Toggle>
          <Toggle checked={scenario.breakdown} onChange={(v) => set("breakdown", v)}>
            Hot mill roll spall · {clock(millEvents.breakdown[0])}–{clock(millEvents.breakdown[1])}
          </Toggle>
          <Toggle checked={scenario.gaugeHold} onChange={(v) => set("gaugeHold", v)}>
            Cold mill gauge hold · {clock(millEvents.gauge[0])}–{clock(millEvents.gauge[1])}
          </Toggle>
          <p className="mt-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Planning levers</p>
          <Lever label="Slab from the casthouse" value={scenario.slabPerDay} min={400} max={760} step={20} unit=" t/d" onChange={(v) => set("slabPerDay", v)} />
          <Lever label="Preheat soak time" value={scenario.soakHours} min={6} max={16} unit=" h" onChange={(v) => set("soakHours", v)} />
          <Lever label="Slabs per roll campaign" value={scenario.campaign} min={4} max={20} unit="" onChange={(v) => set("campaign", v)} />
          <button type="button" onClick={() => setScenario(defaultMillScenario)} className={`${buttonBase} bg-surface text-muted hover:border-foreground hover:text-foreground`}>
            Reset scenario
          </button>
        </div>
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <Stat value={`${plan.kpis.rolled}`} label={`slabs hot rolled · ${ton(plan.kpis.rolled * SLAB_T)}`} />
            <Stat value={`${Math.round(plan.kpis.hotUtil * 100)}%`} label="hot mill rolling" />
            <Stat value={`${plan.kpis.starvedH.toFixed(1)} h`} label="hot mill starved" accent={plan.kpis.starvedH > 0.5} />
            <Stat value={`${plan.kpis.rollChangeH.toFixed(1)} h`} label="roll changes" />
            <Stat value={`${plan.kpis.yardMin}–${plan.kpis.yardPeak}`} label="slab yard range" accent={plan.kpis.yardPeak > 24} />
            <Stat value={`${plan.kpis.shipped}`} label="coils shipped" />
          </div>
          <p className="text-sm leading-relaxed text-faint">
            The hot mill is the bottleneck, and two buffers protect it. A late slab train only bites once the yard and the soaking furnaces run dry; a hot mill breakdown never reaches customers on the same day because the cold mill lives off cooling
            coils. Longer soak times make the furnaces the bottleneck and the slab yard starts to fill, which is the signal back to S&amp;OP and the casthouse to change the mix.
          </p>
        </div>
      </div>
    </div>
  );
}
