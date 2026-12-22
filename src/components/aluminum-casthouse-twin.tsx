"use client";

import { useMemo, useState } from "react";
import { DAY_MIN, HOMOG_CHAMBERS, RAIL_EVERY_MIN, TRAVEL_MIN, buildCastPlan, castAlerts, castEvents, defaultCastScenario, furnaces, lineSpec, type CastScenario, type LineId, type Phase } from "@/lib/aluminum-casthouse-sim";
import { buildCasthouse3D } from "@/components/aluminum-casthouse-3d";
import { Plant3D, ViewSwitch } from "@/components/plant-3d";
import { Lever, Stat, Swatch, Toggle, buttonBase } from "@/components/twin-kit";
import { ACCENT, AMBER, AlertsCard, ClockBar, DayTimeline, DetailPanel, INK, LINE, RED, SEA, clock, polyAlong, runs, ton, useDayClock, type Box, type Cadence, type UnitDetail } from "@/components/plant-twin-kit";

type UnitId = "mes" | "lab" | "potroom" | "sow" | "furnace" | "treat" | "slabCaster" | "billetCaster" | "slabYard" | "rail" | "mill" | "homog" | "saw" | "extrusion";

type Unit = UnitDetail & { id: UnitId };

const units: Unit[] = [
  {
    id: "mes",
    name: "Casthouse MES · daily cast plan",
    sub: "Level 3 · the plan every furnace and caster works to",
    does: ["Turns the S&OP mix into a cast sequence by alloy and format", "Assigns each crucible to a furnace", "Holds furnace recipes and alloy additions", "Records every drop and issues certificates"],
    inputs: "Monthly mix from ERP, the potroom tapping list, mill and customer orders",
    outputs: "Cast sequence, furnace targets, drop records, certificates",
    watch: "Plan adherence, metal in furnaces, sows, cast hours lost",
    coordinates: "Re-plans every day and whenever a caster stops. When the rolling mill is down it shifts the mix toward billet, but only as far as the billet line can absorb.",
    systems: "Casthouse MES (Opcenter, PSI Metals, or in-house), ERP orders, LIMS",
  },
  {
    id: "lab",
    name: "Spectro lab",
    sub: "optical emission spectrometer",
    does: ["Samples every furnace after alloying", "Checks Si, Fe, Mg, Mn, Cu, and Ti against the alloy spec", "Releases the furnace to cast, or asks for a correction"],
    inputs: "Disc samples from each furnace",
    outputs: "Chemistry in about five minutes, release or re-alloy",
    watch: "Off-spec rate, time from sample to release",
    coordinates: "Sits between the furnace and the caster: no release, no cast. An off-spec result holds the furnace, and the metal still arriving from the potroom has nowhere to go.",
    systems: "OES spectrometer, LIMS (LabWare), MES release",
  },
  {
    id: "potroom",
    name: "Potroom",
    sub: "tapping crews · 300 pots",
    does: ["Siphons liquid metal from each pot into 8 t crucibles", "Follows a tapping list: which pots, how much, to which furnace", "Uses purity by pot to blend the right iron and silicon level"],
    inputs: "Liquid aluminum from the potlines, around the clock",
    outputs: "About 120 crucibles a day, one every 12 minutes",
    watch: "Crucible temperature and weight, metal purity per pot",
    coordinates: "The potline never stops, so the casthouse has to take every crucible as it comes. The tapping list is the handshake between smelter and casthouse.",
    systems: "Potroom MES, crucible tracking, weighbridge",
  },
  {
    id: "sow",
    name: "Sow moulds",
    sub: "overflow when no furnace is free",
    does: ["Liquid metal poured into open moulds", "Sows are stored and remelted later"],
    inputs: "Crucibles that no furnace can take",
    outputs: "Cold sows for remelt",
    watch: "Tonnes poured to sows: each one costs energy, labor, and melt loss",
    coordinates: "The casthouse's emergency buffer. Sows on a normal day mean the cast plan and the furnace cycle are out of step.",
    systems: "MES inventory, yard log",
  },
  {
    id: "furnace",
    name: "Holding furnaces",
    sub: "two per line, working in tandem",
    does: ["Fill: receive crucibles until the furnace is full", "Alloy, flux, skim, and settle", "Sample and wait for lab release", "Feed the caster during the drop, then clean"],
    inputs: "Crucibles of liquid metal, alloying elements, some remelt scrap",
    outputs: "One alloyed furnace charge per drop: 80 t for slab, 64 t for billet",
    watch: "Metal temperature, fill level, time to release",
    coordinates: "One furnace fills while its partner is prepared and cast. The pair only works if the fill time is longer than prepare + cast + clean of the other furnace; otherwise crucibles have nowhere to go.",
    systems: "Furnace L2 control, burner management, MES furnace recipes",
  },
  {
    id: "treat",
    name: "Degassing and filtration",
    sub: "inline melt treatment",
    does: ["Rotary degasser removes hydrogen", "Ceramic foam filter removes inclusions"],
    inputs: "Metal flowing from the furnace to the caster",
    outputs: "Clean metal at the caster",
    watch: "Hydrogen content, filter priming, metal temperature",
    coordinates: "Runs only while a drop is in progress, so it follows the caster schedule.",
    systems: "Degasser control, inline hydrogen analyzer",
  },
  {
    id: "slabCaster",
    name: "Slab caster",
    sub: "vertical DC · 4 slabs per drop",
    does: ["Direct-chill casts rolling slab, about 600 mm thick", "Each drop takes about 90 minutes"],
    inputs: "Treated metal from the slab furnaces",
    outputs: "Four slabs of about 20 t per drop",
    watch: "Casting speed, water flow, start-up and butt curl, cracks",
    coordinates: "Casts in the sequence the MES sets. A delayed release on one furnace shifts every later drop on the line.",
    systems: "Caster L2 with alloy recipes, drop records in MES",
  },
  {
    id: "billetCaster",
    name: "Billet caster",
    sub: "multi-strand DC table",
    does: ["Casts around 80 billets per drop", "Each drop takes about 75 minutes"],
    inputs: "Treated metal from the billet furnaces",
    outputs: "Billet logs, about 0.8 t each",
    watch: "Bleed-outs, surface quality, strand temperatures",
    coordinates: "A bleed-out stops the table. The furnace waits, and the potroom keeps sending crucibles regardless.",
    systems: "Caster L2, hot-top table control, MES drop records",
  },
  {
    id: "slabYard",
    name: "Slab yard",
    sub: "cooling and dispatch",
    does: ["Slabs cool and get identified", "Loaded onto rail wagons"],
    inputs: "Slabs from each drop",
    outputs: "Slab by rail to the rolling mill",
    watch: "Slabs on hand by alloy, train loading",
    coordinates: "A train leaves every six hours. If the mill stops taking slab, the yard here and the yard at the mill both fill up.",
    systems: "Yard management in MES, rail booking",
  },
  {
    id: "rail",
    name: "Rail to the mill",
    sub: `a train every ${RAIL_EVERY_MIN / 60} hours`,
    does: ["Slab wagons to the rolling mill, about two days away"],
    inputs: "Slabs from the yard",
    outputs: "Slab arriving at the mill's slab yard",
    watch: "Wagon availability, slot times",
    coordinates: "Booked weekly by the logistics control tower, the same desk that plans alumina vessels.",
    systems: "Transport management, ERP shipping",
  },
  {
    id: "mill",
    name: "Rolling mill",
    sub: "site 5 · whole-chain twin above",
    does: ["Hot and cold rolling into coil"],
    inputs: "Slab by rail",
    outputs: "Coil for can, auto, and building",
    watch: "Slab yard level, rolling schedule",
    coordinates: "Pulls slab against its own order book. Its outages force the casthouse to change mix.",
    systems: "Rolling MES, mill L2",
  },
  {
    id: "homog",
    name: "Homogenizing",
    sub: `${HOMOG_CHAMBERS} chambers · soak and cool`,
    does: ["Soaks billet at about 560 °C to even out the structure", "Controlled cooling"],
    inputs: "Billet logs from the caster",
    outputs: "Homogenized logs ready to saw",
    watch: "Soak temperature and time per batch",
    coordinates: "Batch process: a chamber takes one drop at a time. More billet share means a longer queue here.",
    systems: "Furnace control, MES batch tracking",
  },
  {
    id: "saw",
    name: "Saw and bundle",
    sub: "cut to customer length",
    does: ["Saws logs to order length", "Bundles, labels, and certificates"],
    inputs: "Homogenized logs",
    outputs: "Billet bundles by truck",
    watch: "Cut lengths per order, bundle weights",
    coordinates: "Works to the customer order book in the MES and ERP.",
    systems: "Saw line control, MES labels, ERP delivery",
  },
  {
    id: "extrusion",
    name: "Extruders",
    sub: "customers · trucks",
    does: ["Extrusion presses make profiles"],
    inputs: "Billet bundles",
    outputs: "Window frames, car parts, profiles",
    watch: "Delivery on time, alloy and length",
    coordinates: "Monthly contracts plus spot, the outlet for extra metal when the mill is down.",
    systems: "Customer ERP and order portal",
  },
];

const byId = Object.fromEntries(units.map((u) => [u.id, u])) as Record<UnitId, Unit>;

const furnaceBox: Box[] = [
  { x: 200, y: 72, w: 130, h: 66 },
  { x: 200, y: 148, w: 130, h: 66 },
  { x: 200, y: 272, w: 130, h: 66 },
  { x: 200, y: 348, w: 130, h: 66 },
];
const lineMid: Record<LineId, number> = { slab: 143, billet: 343 };
const treatBox: Record<LineId, Box> = {
  slab: { x: 370, y: 108, w: 100, h: 70 },
  billet: { x: 370, y: 308, w: 100, h: 70 },
};
const casterBox: Record<LineId, Box> = {
  slab: { x: 510, y: 72, w: 160, h: 142 },
  billet: { x: 510, y: 272, w: 160, h: 142 },
};
const boxes = {
  mes: { x: 160, y: 10, w: 1020, h: 36 },
  lab: { x: 20, y: 62, w: 120, h: 62 },
  potroom: { x: 20, y: 150, w: 120, h: 200 },
  sow: { x: 20, y: 372, w: 120, h: 62 },
  slabYard: { x: 710, y: 90, w: 140, h: 106 },
  rail: { x: 880, y: 90, w: 130, h: 106 },
  mill: { x: 1040, y: 90, w: 140, h: 106 },
  homog: { x: 710, y: 290, w: 140, h: 106 },
  saw: { x: 880, y: 290, w: 130, h: 106 },
  extrusion: { x: 1040, y: 290, w: 140, h: 106 },
} satisfies Record<string, Box>;

const phaseStyle: Record<Phase, { label: string; color: string }> = {
  idle: { label: "empty", color: "#e4e1de" },
  fill: { label: "filling", color: "#ffc9a8" },
  prep: { label: "alloy · flux · settle", color: "#8a8582" },
  hold: { label: "off-spec · re-alloy", color: RED },
  wait: { label: "released · caster busy", color: AMBER },
  cast: { label: "casting", color: ACCENT },
  clean: { label: "skim · clean", color: "#cfcac6" },
};

const cadence: Cadence = [
  ["Day before", "Cast plan", "MES sequences drops by alloy and format against the mill and customer orders"],
  ["Every 12 min", "Crucible", "Tapping list sends each crucible to the furnace that is filling"],
  ["Per furnace", "Alloy and release", "Additions, flux, sample, and lab release before the drop"],
  ["Per drop", "Caster recipe", "L2 sets speed and water by alloy; MES records the drop and certificate"],
  ["Every 6 h", "Dispatch", "Slab train to the mill; billet through homogenizing and saw to trucks"],
];

const furnaceMid = (i: number) => furnaceBox[i].y + furnaceBox[i].h / 2;
const POUR_FROM: [number, number] = [140, 250];
const cruciblePath = (furnace: number): [number, number][] => (furnace < 0 ? [POUR_FROM, [158, 250], [158, 403], [140, 403]] : [POUR_FROM, [176, 250], [176, furnaceMid(furnace)], [200, furnaceMid(furnace)]]);
const meltPath = (i: number, line: LineId): [number, number][] => [
  [330, furnaceMid(i)],
  [350, furnaceMid(i)],
  [350, lineMid[line]],
  [370, lineMid[line]],
  [470, lineMid[line]],
  [510, lineMid[line]],
];

export function AluminumCasthouseTwin() {
  const [scenario, setScenario] = useState<CastScenario>(defaultCastScenario);
  const plan = useMemo(() => buildCastPlan(scenario), [scenario]);
  const clk = useDayClock();
  const { t, m, setT } = clk;
  const [selected, setSelected] = useState<UnitId | null>(null);
  const [view, setView] = useState<"2d" | "3d">("3d");

  const set = <K extends keyof CastScenario>(key: K, value: CastScenario[K]) => setScenario((prev) => ({ ...prev, [key]: value }));
  const alerts = castAlerts(plan, m);
  const detail = selected ? byId[selected] : null;
  const toggle = (id: UnitId) => setSelected((cur) => (cur === id ? null : id));
  const inFurnace = plan.level.reduce((sum, l) => sum + l[m], 0);

  const unitRect = (id: UnitId, b: Box, opts: { dashed?: boolean; alarm?: boolean } = {}) => {
    const on = selected === id;
    return <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={on ? "#fff1e8" : "#ffffff"} stroke={opts.alarm ? RED : on ? ACCENT : LINE} strokeWidth={opts.alarm || on ? 1.8 : 1} strokeDasharray={opts.dashed ? "4 3" : undefined} />;
  };

  const title = (b: Box, name: string, sub: string) => (
    <>
      <text x={b.x + 10} y={b.y + 18} className="fill-foreground text-[11px]">
        {name}
      </text>
      <text x={b.x + 10} y={b.y + 31} className="fill-muted font-mono text-[8.5px]">
        {sub}
      </text>
    </>
  );

  const gauge = (b: Box, value: number, cap: number, label: string, warn = false) => (
    <g>
      <text x={b.x + 10} y={b.y + b.h - 22} className={`font-mono text-[8.5px] ${warn ? "fill-[#d11a1a]" : "fill-muted"}`}>
        {label}
      </text>
      <rect x={b.x + 10} y={b.y + b.h - 15} width={b.w - 20} height={6} fill="#eeecea" />
      <rect x={b.x + 10} y={b.y + b.h - 15} width={Math.max(0, Math.min(1, value / cap)) * (b.w - 20)} height={6} fill={warn ? RED : "#8a8582"} />
    </g>
  );

  const nextTrain = RAIL_EVERY_MIN - 1 - (m % RAIL_EVERY_MIN);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <ClockBar clockState={clk} note="24-hour cast day · 2 lines" lead={<ViewSwitch view={view} onChange={setView} />} />

      {view === "3d" ? (
        <Plant3D build={buildCasthouse3D} state={{ plan, t }} selected={selected} onPick={(id) => toggle(id as UnitId)} target={[50, 0]} plantWidth={110} ground={[130, 70]} />
      ) : (
        <div className="overflow-x-auto border border-line bg-[#f9f9f9]">
          <svg viewBox="0 0 1200 446" className="block h-auto w-full min-w-[64rem]" role="img" aria-label="Casthouse twin: potroom crucibles, holding furnaces, melt treatment, slab and billet casters, slab yard, homogenizing, and dispatch">
            <defs>
              <marker id="cht-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M0,0 L10,5 L0,10 z" fill="#8a8582" />
              </marker>
            </defs>

            <g className="cursor-pointer" onClick={() => toggle("mes")}>
              <rect x={boxes.mes.x} y={boxes.mes.y} width={boxes.mes.w} height={boxes.mes.h} fill={selected === "mes" ? "#fff1e8" : "#ffffff"} stroke={ACCENT} strokeWidth={selected === "mes" ? 1.8 : 1} />
              <text x={boxes.mes.x + 12} y={boxes.mes.y + 15} className="fill-accent font-mono text-[10px] uppercase">
                Casthouse MES · daily cast plan
              </text>
              <text x={boxes.mes.x + 12} y={boxes.mes.y + 28} className="fill-muted font-mono text-[9px]">
                sequence by alloy and format · furnace recipes · drop records · certificates
              </text>
            </g>
            {[265, 590, 780, 945].map((x) => (
              <path key={x} d={`M${x},46 V${x === 265 || x === 590 ? 72 : 90}`} stroke={ACCENT} strokeDasharray="3 3" opacity={0.45} />
            ))}
            <path d="M160,28 H150 V160 H140" stroke={ACCENT} strokeDasharray="3 3" opacity={0.45} fill="none" />
            <text x={146} y={142} textAnchor="end" className="fill-accent font-mono text-[7px] uppercase" opacity={0.8}>
              tapping list
            </text>

            <text x={200} y={66} className="fill-muted font-mono text-[8px] uppercase">
              slab line · to the rolling mill
            </text>
            <text x={200} y={266} className="fill-muted font-mono text-[8px] uppercase">
              billet line · to extruders
            </text>

            <path d="M140,93 H190 V381" stroke={SEA} strokeDasharray="2 3" fill="none" opacity={0.7} />
            {furnaceBox.map((b, i) => (
              <path key={i} d={`M190,${b.y + 12} H200`} stroke={SEA} strokeDasharray="2 3" opacity={0.7} />
            ))}

            <path d={`M${POUR_FROM[0]},250 H176 M176,${furnaceMid(0)} V${furnaceMid(3)}`} stroke="#8a8582" strokeWidth={1.2} fill="none" />
            {furnaceBox.map((_, i) => (
              <path key={i} d={`M176,${furnaceMid(i)} H200`} stroke="#8a8582" strokeWidth={1.2} markerEnd="url(#cht-arrow)" />
            ))}
            <path d="M158,250 V403 H140" stroke={RED} strokeDasharray="3 3" fill="none" opacity={0.5} markerEnd="url(#cht-arrow)" />

            {(["slab", "billet"] as const).flatMap((line) => {
              const idx = furnaces.map((f, i) => (f.line === line ? i : -1)).filter((i) => i >= 0);
              const mid = lineMid[line];
              const tb = treatBox[line];
              const cb = casterBox[line];
              const out = line === "slab" ? [boxes.slabYard, boxes.rail, boxes.mill] : [boxes.homog, boxes.saw, boxes.extrusion];
              return [
                ...idx.map((i) => <path key={`m-${line}-${i}`} d={`M330,${furnaceMid(i)} H350 V${mid} H${tb.x}`} stroke="#8a8582" fill="none" markerEnd="url(#cht-arrow)" />),
                <path key={`t-${line}`} d={`M${tb.x + tb.w},${mid} H${cb.x}`} stroke="#8a8582" markerEnd="url(#cht-arrow)" />,
                <path key={`c-${line}`} d={`M${cb.x + cb.w},${mid} H${out[0].x}`} stroke="#8a8582" markerEnd="url(#cht-arrow)" />,
                <path key={`o1-${line}`} d={`M${out[0].x + out[0].w},${mid} H${out[1].x}`} stroke="#8a8582" markerEnd="url(#cht-arrow)" />,
                <path key={`o2-${line}`} d={`M${out[1].x + out[1].w},${mid} H${out[2].x}`} stroke="#8a8582" markerEnd="url(#cht-arrow)" />,
              ];
            })}

            {(["slab", "billet"] as const).map((line) => {
              const i = plan.casting[line][m];
              if (i < 0 || plan.caster[line][m] === "stopped") return null;
              const pts = meltPath(i, line);
              return Array.from({ length: 9 }, (_, k) => {
                const [x, y] = polyAlong(pts, (((t / 6 + k / 9) % 1) + 1) % 1);
                return <circle key={`${line}-${k}`} cx={x} cy={y} r={2.4} fill={ACCENT} />;
              });
            })}

            <g className="cursor-pointer" onClick={() => toggle("lab")}>
              {unitRect("lab", boxes.lab, {
                alarm: plan.phase.some((p) => p[m] === "hold"),
              })}
              {title(boxes.lab, "Spectro lab", "OES · LIMS")}
              <text x={boxes.lab.x + 10} y={boxes.lab.y + 50} className={`font-mono text-[8.5px] ${plan.phase.some((p) => p[m] === "hold") ? "fill-[#d11a1a]" : "fill-muted"}`}>
                {plan.phase.some((p) => p[m] === "hold") ? "Mg out of spec" : plan.phase.some((p) => p[m] === "prep") ? "sample pending" : "all released"}
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => toggle("potroom")}>
              {unitRect("potroom", boxes.potroom)}
              {title(boxes.potroom, "Potroom", "tapping crews")}
              <text x={boxes.potroom.x + 10} y={boxes.potroom.y + 50} className="fill-muted font-mono text-[8px] uppercase">
                site 4 · smelter
              </text>
              <text x={boxes.potroom.x + 10} y={boxes.potroom.y + 76} className="fill-accent font-mono text-[10px]">
                {ton(scenario.metalPerDay)}/day
              </text>
              <text x={boxes.potroom.x + 10} y={boxes.potroom.y + 92} className="fill-muted font-mono text-[8.5px]">
                8 t crucible every
              </text>
              <text x={boxes.potroom.x + 10} y={boxes.potroom.y + 104} className="fill-muted font-mono text-[8.5px]">
                {Math.round(DAY_MIN / (scenario.metalPerDay / 8))} min
              </text>
              {gauge(boxes.potroom, plan.received[m], scenario.metalPerDay, `tapped today ${ton(plan.received[m])}`)}
            </g>

            <g className="cursor-pointer" onClick={() => toggle("sow")}>
              {unitRect("sow", boxes.sow, { alarm: plan.sows[m] > 0 })}
              {title(boxes.sow, "Sow moulds", "overflow")}
              <text x={boxes.sow.x + 10} y={boxes.sow.y + 50} className={`font-mono text-[10px] ${plan.sows[m] > 0 ? "fill-[#d11a1a]" : "fill-muted"}`}>
                {ton(plan.sows[m])} today
              </text>
            </g>

            {furnaces.map((f, i) => {
              const b = furnaceBox[i];
              const p = plan.phase[i][m];
              const st = phaseStyle[p];
              const cap = lineSpec[f.line].furnaceT;
              const lvl = plan.level[i][m];
              const alarm = p === "hold";
              return (
                <g key={f.id} className="cursor-pointer" onClick={() => toggle("furnace")}>
                  {unitRect("furnace", b, { alarm })}
                  <text x={b.x + 10} y={b.y + 17} className="fill-foreground text-[11px]">
                    Furnace {f.id}
                  </text>
                  <text x={b.x + b.w - 10} y={b.y + 17} textAnchor="end" className="fill-muted font-mono text-[8.5px]">
                    {Math.round(lvl)}/{cap} t
                  </text>
                  <rect x={b.x + 10} y={b.y + 25} width={7} height={7} fill={st.color} />
                  <text x={b.x + 22} y={b.y + 32} className={`font-mono text-[8.5px] ${alarm ? "fill-[#d11a1a]" : p === "wait" ? "fill-[#d99a00]" : "fill-foreground"}`}>
                    {st.label}
                  </text>
                  <rect x={b.x + 10} y={b.y + 42} width={b.w - 20} height={14} fill="#eeecea" />
                  <rect x={b.x + 10} y={b.y + 42} width={(lvl / cap) * (b.w - 20)} height={14} fill={p === "cast" || p === "fill" ? ACCENT : p === "hold" ? RED : "#e08a55"} opacity={0.9} />
                </g>
              );
            })}

            {(["slab", "billet"] as const).map((line) => {
              const b = treatBox[line];
              const active = plan.caster[line][m] === "casting";
              return (
                <g key={line} className="cursor-pointer" onClick={() => toggle("treat")}>
                  {unitRect("treat", b)}
                  {title(b, "Melt treatment", "degas · filter")}
                  <text x={b.x + 10} y={b.y + 54} className={`font-mono text-[8.5px] ${active ? "fill-accent" : "fill-faint"}`}>
                    {active ? "metal flowing" : "standby"}
                  </text>
                </g>
              );
            })}

            {(["slab", "billet"] as const).map((line) => {
              const b = casterBox[line];
              const id: UnitId = line === "slab" ? "slabCaster" : "billetCaster";
              const state = plan.caster[line][m];
              const i = plan.casting[line][m];
              const cap = lineSpec[line].furnaceT;
              const progress = i >= 0 ? 1 - plan.level[i][m] / cap : 0;
              const bars = line === "slab" ? 4 : 16;
              const pitX = b.x + 10;
              const pitW = b.w - 20;
              const barW = line === "slab" ? 26 : 5;
              const gap = (pitW - bars * barW) / (bars + 1);
              const pitTop = b.y + 58;
              const pitH = b.h - 68;
              return (
                <g key={line} className="cursor-pointer" onClick={() => toggle(id)}>
                  {unitRect(id, b, { alarm: state === "stopped" })}
                  {title(b, line === "slab" ? "Slab caster" : "Billet caster", line === "slab" ? "vertical DC · 4 slabs/drop" : "DC table · 80 billets/drop")}
                  <text x={b.x + 10} y={b.y + 46} className={`font-mono text-[9px] uppercase ${state === "stopped" ? "fill-[#d11a1a]" : state === "casting" ? "fill-accent" : "fill-muted"}`}>
                    {state === "stopped" ? "stopped · bleed-out" : state === "casting" ? `casting from ${furnaces[i].id} · ${Math.round(progress * 100)}%` : "waiting for a furnace"}
                  </text>
                  <rect x={pitX} y={pitTop} width={pitW} height={pitH} fill="#eeecea" />
                  {state !== "idle" ? Array.from({ length: bars }, (_, k) => <rect key={k} x={pitX + gap + k * (barW + gap)} y={pitTop} width={barW} height={progress * (pitH - 4)} fill={state === "stopped" ? "#e9a3a3" : "#b9b4b0"} />) : null}
                  <path d={`M${pitX},${pitTop} H${pitX + pitW}`} stroke={state === "casting" ? ACCENT : LINE} strokeWidth={2} />
                </g>
              );
            })}

            <g className="cursor-pointer" onClick={() => toggle("slabYard")}>
              {unitRect("slabYard", boxes.slabYard)}
              {title(boxes.slabYard, "Slab yard", "cool · identify · load")}
              <text x={boxes.slabYard.x + 10} y={boxes.slabYard.y + 54} className="fill-accent font-mono text-[10px]">
                {Math.round(plan.slabYard[m] / 20)} slabs
              </text>
              {gauge(boxes.slabYard, plan.slabYard[m], 400, `${ton(plan.slabYard[m])} on hand`)}
            </g>
            <g className="cursor-pointer" onClick={() => toggle("rail")}>
              {unitRect("rail", boxes.rail)}
              {title(boxes.rail, "Rail to the mill", `train every ${RAIL_EVERY_MIN / 60} h`)}
              <text x={boxes.rail.x + 10} y={boxes.rail.y + 54} className="fill-muted font-mono text-[8.5px]">
                next train in {Math.floor(nextTrain / 60)} h {nextTrain % 60} min
              </text>
              <text x={boxes.rail.x + 10} y={boxes.rail.y + 70} className="fill-accent font-mono text-[10px]">
                {ton(plan.slabShipped[m])} sent today
              </text>
            </g>
            <g className="cursor-pointer" onClick={() => toggle("mill")}>
              {unitRect("mill", boxes.mill, { dashed: true })}
              {title(boxes.mill, "Rolling mill", "site 5 · 2 days by rail")}
              <text x={boxes.mill.x + 10} y={boxes.mill.y + 54} className="fill-muted font-mono text-[8px] uppercase">
                chain twin above ↑
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => toggle("homog")}>
              {unitRect("homog", boxes.homog)}
              {title(boxes.homog, "Homogenizing", `${HOMOG_CHAMBERS} chambers · 5 h soak`)}
              {Array.from({ length: HOMOG_CHAMBERS }, (_, k) => (
                <rect key={k} x={boxes.homog.x + 10 + k * 34} y={boxes.homog.y + 42} width={28} height={18} fill={k < plan.homogBusy[m] ? "#e08a55" : "#eeecea"} stroke={LINE} />
              ))}
              {gauge(boxes.homog, plan.homogQueue[m], 128, `queue ${ton(plan.homogQueue[m])}`, plan.homogQueue[m] > 64)}
            </g>
            <g className="cursor-pointer" onClick={() => toggle("saw")}>
              {unitRect("saw", boxes.saw)}
              {title(boxes.saw, "Saw and bundle", "cut to order length")}
              <text x={boxes.saw.x + 10} y={boxes.saw.y + 54} className="fill-muted font-mono text-[8.5px]">
                on the saw {ton(plan.sawQueue[m])}
              </text>
              <text x={boxes.saw.x + 10} y={boxes.saw.y + 70} className="fill-accent font-mono text-[10px]">
                {ton(plan.bundled[m])} bundled today
              </text>
            </g>
            <g className="cursor-pointer" onClick={() => toggle("extrusion")}>
              {unitRect("extrusion", boxes.extrusion, { dashed: true })}
              {title(boxes.extrusion, "Extruders", "customers · by truck")}
            </g>

            {plan.arrivals
              .filter((a) => a.at >= t && a.at < t + TRAVEL_MIN)
              .map((a) => {
                const [x, y] = polyAlong(cruciblePath(a.furnace), 1 - (a.at - t) / TRAVEL_MIN);
                return (
                  <g key={a.at} transform={`translate(${x},${y})`}>
                    <path d="M-6,-6 L6,-6 L4.5,5 L-4.5,5 Z" fill={a.furnace < 0 ? RED : ACCENT} stroke={INK} strokeWidth={0.8} />
                  </g>
                );
              })}
          </svg>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-faint uppercase">
        <Swatch color={ACCENT}>liquid metal · cast plan</Swatch>
        <Swatch color={SEA}>lab samples and release</Swatch>
        <Swatch color={AMBER}>metal waiting</Swatch>
        <Swatch color={RED}>off-spec, stop, or sows</Swatch>
        <span className="ml-auto text-muted normal-case">Click any unit</span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <DetailPanel
          detail={detail}
          backLabel="Back to the whole casthouse"
          onBack={() => setSelected(null)}
          title="How a cast day is coordinated"
          intro="The potroom delivers metal every twelve minutes whether the casthouse is ready or not. Two furnaces per line take turns: one fills while the other is alloyed, released by the lab, and cast. Everything downstream runs in batches."
          cadence={cadence}
        />

        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat value={ton(plan.received[m])} label="metal tapped so far" />
            <Stat value={ton(inFurnace)} label="liquid metal in furnaces" />
            <Stat value={`${plan.drops.filter((d) => d.end <= m).length}`} label="drops cast so far" />
            <Stat value={ton(plan.sows[m])} label="poured to sows" accent={plan.sows[m] > 0} />
          </div>
          <AlertsCard heading={`${clock(m)} · what the casthouse supervisor sees`} alerts={alerts} calm="On plan: each crucible finds a filling furnace, and each released furnace finds a free caster." />
          <DayTimeline
            title="Furnace and caster schedule"
            legend={[...(["fill", "prep", "hold", "wait", "cast"] as const).map((p) => [phaseStyle[p].color, phaseStyle[p].label] as [string, string]), [INK, "drop"]]}
            rows={(["slab", "billet"] as const).flatMap((line) => [
              ...furnaces.flatMap((f, i) =>
                f.line === line
                  ? [
                      {
                        label: `Furnace ${f.id}`,
                        segs: runs(plan.phase[i], (p) => (p === "idle" ? null : phaseStyle[p].color)),
                      },
                    ]
                  : [],
              ),
              {
                label: line === "slab" ? "Slab caster" : "Billet caster",
                segs: runs(plan.caster[line], (c) => (c === "casting" ? INK : c === "stopped" ? RED : null)),
              },
            ])}
            markers={plan.arrivals.filter((a) => a.furnace < 0).map((a) => a.at)}
            t={t}
            onSeek={setT}
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="grid content-start gap-4 border border-line bg-surface p-4">
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Disruptions</p>
          <Toggle checked={scenario.offSpec} onChange={(v) => set("offSpec", v)}>
            Off-spec chemistry on a slab furnace · after {clock(castEvents.offSpecFrom)}
          </Toggle>
          <Toggle checked={scenario.casterStop} onChange={(v) => set("casterStop", v)}>
            Billet caster bleed-out · {clock(castEvents.casterStop[0])}–{clock(castEvents.casterStop[1])}
          </Toggle>
          <p className="mt-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Planning levers</p>
          <Lever label="Billet share of metal" value={scenario.billetShare} min={0} max={80} step={5} unit="%" onChange={(v) => set("billetShare", v)} />
          <Lever label="Alloy, flux, and settle time" value={scenario.prepMin} min={60} max={150} step={5} unit=" min" onChange={(v) => set("prepMin", v)} />
          <Lever label="Metal from the potroom" value={scenario.metalPerDay} min={800} max={1040} step={20} unit=" t/d" onChange={(v) => set("metalPerDay", v)} />
          <button type="button" onClick={() => setScenario(defaultCastScenario)} className={`${buttonBase} bg-surface text-muted hover:border-foreground hover:text-foreground`}>
            Reset scenario
          </button>
        </div>
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <Stat value={ton(plan.kpis.slab)} label={`slab cast · ${plan.kpis.slabDrops} drops`} />
            <Stat value={ton(plan.kpis.billet)} label={`billet cast · ${plan.kpis.billetDrops} drops`} />
            <Stat value={ton(plan.kpis.sows)} label="poured to sows today" accent={plan.kpis.sows > 0} />
            <Stat value={`${Math.round(plan.kpis.util.slab * 100)}%`} label="slab caster busy" />
            <Stat value={`${Math.round(plan.kpis.util.billet * 100)}%`} label="billet caster busy" />
            <Stat value={`${plan.kpis.waitHours.toFixed(1)} h`} label="furnaces waiting for a caster" accent={plan.kpis.waitHours > 0} />
          </div>
          <p className="text-sm leading-relaxed text-faint">
            The casthouse has no buffer for liquid metal. When a furnace is held for chemistry or a caster stops, the partner furnace fills up, and the next crucibles go to sows. The billet share lever shows the limit the whole-chain plan runs into:
            when the rolling mill is down, S&amp;OP wants more billet, but past about 55% the billet line cannot cycle fast enough, and the extra metal is poured to sows instead.
          </p>
        </div>
      </div>
    </div>
  );
}
