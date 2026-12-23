"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  COKE_PER_HM,
  FINISH_CAP,
  HM_RATE,
  HORIZON_DAYS,
  HSM_CAP,
  ORE_PER_HM,
  buildSteelChainPlan,
  caps,
  defaultSteelChainScenario,
  steelChainAlerts,
  windows,
  type SteelChainDay,
  type SteelChainPlan,
  type SteelChainScenario,
} from "@/lib/steel-chain-sim";
import { GlossaryText } from "@/components/glossary-tooltip";
import { Lever, Stat, Swatch, Toggle, buttonBase } from "@/components/twin-kit";
import { Plant3D } from "@/components/plant-3d";
import { buildSteelChain3D } from "@/components/steel-chain-3d";

type NodeId = "erp" | "logistics" | "yard" | "coke" | "bf" | "meltshop" | "caster" | "hsm" | "finish" | "customers";

type Box = { x: number; y: number; w: number; h: number };

type Facility = {
  id: NodeId;
  name: string;
  sub: string;
  site: string;
  box: Box;
  units: string[];
  process: string;
  inputs: string;
  outputs: string;
  buffer: string;
  coordinates: string;
  systems: string;
};

const ACCENT = "#FF5C00";
const INK = "#101010";
const LINE = "#bdb8b5";

const facilities: Facility[] = [
  {
    id: "erp",
    name: "Works ERP · S&OP",
    sub: "Level 4 · one rate for the integrated works",
    site: "Works planning",
    box: { x: 16, y: 14, w: 1168, h: 40 },
    units: ["Monthly steel rate and product mix", "Ore, coal, and scrap call-offs", "Order book by coil grade and coating", "Inventory value across the yards"],
    process: "orders · rate · mix",
    inputs: "Sales orders, campaign limits, stock in every yard",
    outputs: "Hot-metal rate, scrap share, cold and galvanized share",
    buffer: "Working capital sitting in ore, slabs, and coils",
    coordinates: "Sets the monthly envelope. The blast furnace is planned inside that envelope and is not stopped for a short upset; the caster, mill, and finishing lines absorb the day-to-day gaps.",
    systems: "SAP or Oracle, S&OP, treasury",
  },
  {
    id: "logistics",
    name: "Raw-material desk",
    sub: "Ore, coal, and scrap arrivals",
    site: "Works logistics",
    box: { x: 20, y: 64, w: 520, h: 34 },
    units: ["Vessel and rail nominations", "Ore and coal blending", "Scrap purchases against the melt plan"],
    process: "vessels · rail · scrap",
    inputs: "Furnace burden plan, yard cover, scrap share",
    outputs: "Daily receipts into the ore yard and scrap bay",
    buffer: "Ore and coke yards, counted in days of furnace cover",
    coordinates: "Watches days of ore cover. A late cargo does not stop the furnace at once; the yard is drawn down, and only then is the burden cut.",
    systems: "Transport management, yard system, ERP purchasing",
  },
  {
    id: "yard",
    name: "Ore and coal yard",
    sub: "burden stock",
    site: "Ironmaking",
    box: { x: 16, y: 140, w: 116, h: 130 },
    units: ["Ore and pellet stockpiles", "Coal stock", "Blending beds"],
    process: "ore · pellets · sinter",
    inputs: `≈${(HM_RATE * ORE_PER_HM).toLocaleString()} t/day ore at the planning rate`,
    outputs: "Blended burden to the sinter plant and furnace",
    buffer: "Days of ore cover",
    coordinates: "Feeds the furnace continuously. Cover under a few days is the signal back to the raw-material desk.",
    systems: "Yard management, LIMS",
  },
  {
    id: "coke",
    name: "Coke ovens",
    sub: "coal to coke",
    site: "Ironmaking",
    box: { x: 158, y: 140, w: 118, h: 130 },
    units: ["Coke oven batteries", "By-product plant", "Coke wharf"],
    process: "battery · wharf · gas",
    inputs: `≈${COKE_PER_HM} t coke per tonne of hot metal, planning figure`,
    outputs: "Coke to the blast furnace",
    buffer: "Coke stock",
    coordinates: "Ovens run on their own cycle. A short coal delay is absorbed by coke stock before the furnace feels it.",
    systems: "Oven control, coke MES",
  },
  {
    id: "bf",
    name: "Blast furnace",
    sub: "continuous hot metal",
    site: "Ironmaking",
    box: { x: 302, y: 140, w: 136, h: 130 },
    units: ["Burden charging", "Hot-blast stoves", "Casthouse taps", "Torpedo ladles"],
    process: "stoves · tap · ladles",
    inputs: "Ore, coke, hot blast",
    outputs: `≈${HM_RATE.toLocaleString()} t/day hot metal, mid-size works planning rate`,
    buffer: "Hot-metal mixer at the meltshop",
    coordinates: "Runs for years between relines. When it slows, the BOF waits and the caster loses heats; the furnace itself is held, not switched off, for a short stove or casthouse upset.",
    systems: "Burden and thermal L2, casthouse control, ironmaking MES",
  },
  {
    id: "meltshop",
    name: "BOF meltshop",
    sub: "hot metal and scrap to steel",
    site: "Steelmaking",
    box: { x: 490, y: 140, w: 170, h: 130 },
    units: ["Hot-metal mixer", "BOF converters", "Ladle furnaces", "Spectrometer"],
    process: "mixer · BOF · LF",
    inputs: "Hot metal, scrap, oxygen, fluxes, alloys",
    outputs: "Liquid steel heats to the caster",
    buffer: "Mixer and ladles, measured in hours",
    coordinates: "Turns each cast of hot metal into a heat. Scrap share is the lever that stretches hot metal into more steel.",
    systems: "BOF blow L2, ladle furnace L2, meltshop MES",
  },
  {
    id: "caster",
    name: "Slab caster",
    sub: "continuous cast",
    site: "Steelmaking",
    box: { x: 694, y: 140, w: 126, h: 130 },
    units: ["Ladle turret", "Tundish and mould", "Strand and cut-off", "Slab marking"],
    process: "turret · strand · slabs",
    inputs: "Heats from the ladle furnace",
    outputs: "Numbered slabs",
    buffer: "None for liquid steel: a stopped caster backs up the meltshop",
    coordinates: "The link between discrete heats and a continuous strand. A stop leaves steel in the ladle and empties the slab yard for the mill.",
    systems: "Caster L2, mould-level control, MES genealogy",
  },
  {
    id: "hsm",
    name: "Hot strip mill",
    sub: "slab to coil",
    site: "Rolling",
    box: { x: 846, y: 140, w: 134, h: 130 },
    units: ["Slab yard", "Reheat furnaces", "Roughing and finishing stands", "Downcoilers"],
    process: "reheat · stands · coiler",
    inputs: "Slabs from the yard",
    outputs: `Hot-rolled coil, planning cap ${HSM_CAP.toLocaleString()} t/day`,
    buffer: "Slab yard and hot-coil store",
    coordinates: "Rolls in campaigns. A mill outage fills the slab yard because the caster and furnace cannot simply pause.",
    systems: "Mill L2, AGC, rolling MES",
  },
  {
    id: "finish",
    name: "Cold mill and galv",
    sub: "pickle, cold roll, zinc",
    site: "Finishing",
    box: { x: 1006, y: 140, w: 178, h: 130 },
    units: ["Pickle line", "Cold mill", "Anneal", "Galvanizing line"],
    process: "pickle · mill · galv",
    inputs: "Hot-rolled coil",
    outputs: `Finished coil, planning cap ${FINISH_CAP.toLocaleString()} t/day on the cold route`,
    buffer: "Hot-coil and cold-coil stores",
    coordinates: "Only the cold share of the order book comes here. The rest ships as hot band.",
    systems: "Line control, coating L2, finishing MES",
  },
  {
    id: "customers",
    name: "Customers",
    sub: "auto · packaging · construction",
    site: "Dispatch",
    box: { x: 1006, y: 300, w: 178, h: 70 },
    units: ["Coil dispatch", "Certificates", "Call-offs"],
    process: "hot band · cold · galv",
    inputs: "Hot band, cold-rolled, and galvanized coil",
    outputs: "Deliveries against the order book",
    buffer: "Finished coil stock",
    coordinates: "Orders set the cold share and, through S&OP, the furnace rate.",
    systems: "ERP shipping, customer EDI",
  },
];

const byId = Object.fromEntries(facilities.map((f) => [f.id, f])) as Record<NodeId, Facility>;
const cx = (b: Box) => b.x + b.w / 2;

const producers = [
  { label: "Ironmaking", x0: 8, x1: 464 },
  { label: "Steelmaking", x0: 464, x1: 833 },
  { label: "Rolling", x0: 833, x1: 993 },
  { label: "Finishing", x0: 993, x1: 1192 },
] as const;
const producerBounds = [464, 833, 993];

type Flow = { id: string; points: [number, number][]; amount: (d: SteelChainDay) => number; ref: number; color: string; label: string };

const flows: Flow[] = [
  { id: "ore", points: [[132, 205], [158, 205]], amount: (d) => d.hotMetal * ORE_PER_HM, ref: HM_RATE * ORE_PER_HM, color: INK, label: "ore" },
  { id: "coke", points: [[276, 205], [302, 205]], amount: (d) => d.hotMetal * COKE_PER_HM, ref: HM_RATE * COKE_PER_HM, color: INK, label: "coke" },
  { id: "hm", points: [[438, 205], [490, 205]], amount: (d) => d.hotMetal, ref: HM_RATE, color: ACCENT, label: "hot metal" },
  { id: "steel", points: [[660, 205], [694, 205]], amount: (d) => d.steel, ref: HM_RATE, color: ACCENT, label: "steel" },
  { id: "slab", points: [[820, 205], [846, 205]], amount: (d) => d.slab, ref: HM_RATE, color: INK, label: "slab" },
  { id: "coil", points: [[980, 205], [1006, 205]], amount: (d) => d.hsm, ref: HSM_CAP, color: INK, label: "coil" },
  { id: "ship", points: [[1095, 270], [1095, 300]], amount: (d) => d.shipped, ref: HSM_CAP, color: INK, label: "" },
];

const FLOW_PX_PER_DAY = 64;
const FLOW_DOT_SPACING = 10;

function pathLength(points: [number, number][]): number {
  return points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0);
}

function along(points: [number, number][], f: number): [number, number] {
  const segs = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  let left = f * segs.reduce((a, b) => a + b, 0);
  for (let i = 0; i < segs.length; i += 1) {
    if (left <= segs[i]) {
      const k = segs[i] ? left / segs[i] : 0;
      return [points[i][0] + (points[i + 1][0] - points[i][0]) * k, points[i][1] + (points[i + 1][1] - points[i][1]) * k];
    }
    left -= segs[i];
  }
  return points[points.length - 1];
}

const kt = (v: number) => `${(v / 1000).toFixed(v >= 100_000 ? 0 : 1)} kt`;
const td = (v: number) => `${Math.round(v).toLocaleString()} t/d`;

function gaugeFor(id: NodeId, d: SteelChainDay, hmRate: number): { label: string; value: number; cap: number; warn: boolean } | null {
  if (id === "yard") {
    const cover = d.oreStock / (hmRate * ORE_PER_HM);
    return { label: `ore ${cover.toFixed(1)} days`, value: d.oreStock, cap: caps.ore, warn: cover < 4 };
  }
  if (id === "coke") return { label: `coke ${kt(d.cokeStock)}`, value: d.cokeStock, cap: caps.coke, warn: d.cokeStock < 4_000 };
  if (id === "bf") return { label: `hot metal ${kt(d.hmStock)}`, value: d.hmStock, cap: caps.hotMetal, warn: d.hmStock < 800 };
  if (id === "hsm") return { label: `slab yard ${kt(d.slabStock)}`, value: d.slabStock, cap: caps.slab, warn: d.slabStock > 18_000 };
  if (id === "finish") return { label: `coil ${kt(d.coilStock)}`, value: d.coilStock, cap: caps.coil, warn: d.coilStock < 500 };
  return null;
}

function rateFor(id: NodeId, d: SteelChainDay): string {
  if (id === "yard") return d.oreIn ? `${Math.round(d.oreIn).toLocaleString()} t in` : "no receipts";
  if (id === "coke") return td(d.hotMetal * COKE_PER_HM);
  if (id === "bf") return td(d.hotMetal);
  if (id === "meltshop") return td(d.steel);
  if (id === "caster") return d.slab ? td(d.slab) : "stopped";
  if (id === "hsm") return d.hsm ? td(d.hsm) : "outage";
  if (id === "finish") return td(d.finished);
  if (id === "customers") return td(d.shipped);
  return "";
}

const speeds = [
  { label: "0.5×", daysPerSecond: 0.25 },
  { label: "1×", daysPerSecond: 0.5 },
  { label: "3×", daysPerSecond: 1.5 },
  { label: "10×", daysPerSecond: 5 },
] as const;

const cadence: [string, string, string][] = [
  ["Monthly", "Works ERP · S&OP", "Furnace rate, scrap share, cold and coated mix"],
  ["Weekly", "Raw-material desk", "Ore and coal receipts, scrap cover"],
  ["Daily", "Iron, melt, cast, and mill MES", "Burden, heat list, cast sequence, rolling campaign"],
  ["Shift", "Control rooms", "Tap plan, tundish changes, roll changes"],
  ["Seconds", "L1/L2 control", "Blast, blow model, mould level, mill gauge"],
];

const processSteps: { id: NodeId; where: string; happens: string; leaves: string }[] = [
  { id: "erp", where: "Works planning", happens: "Sales orders, yard stocks, and campaign limits are turned into one monthly rate: how much hot metal to make, how much scrap to use, and how much coil to finish cold or galvanized.", leaves: "A rate and a mix that every unit below plans inside." },
  { id: "logistics", where: "Works logistics", happens: "Vessels, rail, and scrap buys are called off against that rate. The desk watches days of ore and coke cover, not just tonnes on order.", leaves: "Daily receipts into the ore yard and the scrap bay." },
  { id: "yard", where: "Ironmaking", happens: "Ore, pellets, and coal are stockpiled and blended. This yard is the buffer that lets the furnace keep running when a cargo is late.", leaves: "A blended burden for the sinter plant and the furnace, and coal for the coke ovens." },
  { id: "coke", where: "Ironmaking", happens: "Coal is baked in the coke oven batteries. Coke is the fuel and the reductant. Oven gas leaves through the by-product plant.", leaves: "Coke to the blast furnace, held on the coke wharf if the furnace is briefly slower." },
  { id: "bf", where: "Ironmaking", happens: "Ore and coke are charged with hot blast. Iron oxide is reduced to liquid iron. The furnace runs for years between relines and is held, not switched off, for a short upset.", leaves: "Hot metal in torpedo ladles, at the works planning rate of about 4,500 t/day." },
  { id: "meltshop", where: "Steelmaking", happens: "Hot metal waits in the mixer, then a BOF blows oxygen through it with scrap, fluxes, and alloys. The ladle furnace trims chemistry and temperature. Scrap share is what stretches hot metal into more steel.", leaves: "Liquid steel heats, ready for the caster." },
  { id: "caster", where: "Steelmaking", happens: "Heats are poured through the tundish into a continuous strand, cooled, and cut into numbered slabs. This is the join between discrete heats and a continuous cast.", leaves: "Slabs for the yard. A caster stop leaves steel in the ladle, because liquid steel has nowhere else to go." },
  { id: "hsm", where: "Rolling", happens: "Slabs are reheated, reduced through roughing and finishing stands, and wound on downcoilers. The mill runs in campaigns by width and grade.", leaves: "Hot-rolled coil. Some of it ships as hot band; the rest goes on to finishing." },
  { id: "finish", where: "Finishing", happens: "The cold share of the book is pickled, cold rolled, annealed, and, where the order asks for it, galvanized.", leaves: "Cold-rolled and galvanized coil, held in the finished-coil store." },
  { id: "customers", where: "Dispatch", happens: "Hot band, cold-rolled coil, and galvanized coil are certified and shipped against call-offs for automotive, packaging, and construction.", leaves: "Deliveries. Those orders, through S&OP, set the cold share and the furnace rate for the next cycle." },
];

function StepLink({ id, onOpen }: { id: NodeId; onOpen: (id: NodeId) => void }) {
  return (
    <button type="button" onClick={() => onOpen(id)} className="text-accent underline decoration-accent/40 underline-offset-2 hover:decoration-accent">
      {byId[id].name}
    </button>
  );
}

function revealDescriptionStep(panel: HTMLElement, id: string) {
  const step = panel.querySelector<HTMLElement>(`[data-step="${CSS.escape(id)}"]`);
  if (!step) return;
  if (panel.scrollHeight > panel.clientHeight + 1) {
    const panelRect = panel.getBoundingClientRect();
    const stepRect = step.getBoundingClientRect();
    panel.scrollTo({ top: panel.scrollTop + (stepRect.top - panelRect.top) - 16, behavior: "smooth" });
    return;
  }
  step.scrollIntoView({ block: "center", behavior: "smooth" });
}

function ProcessDescription({ onOpen, activeId }: { onOpen: (id: NodeId) => void; activeId: NodeId | null }) {
  return (
    <div className="border border-line bg-surface p-5 sm:p-7">
      <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-accent uppercase">Full process · ore to coil</p>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-foreground">
        <GlossaryText>
          One integrated works, read left to right. <StepLink id="erp" onOpen={onOpen} /> sets the monthly rate. <StepLink id="logistics" onOpen={onOpen} /> brings the raw materials. Ironmaking turns ore into hot metal, steelmaking turns hot metal into slabs, and rolling and finishing turn slabs into coil for <StepLink id="customers" onOpen={onOpen} />. Each name below opens that unit on the diagram.
        </GlossaryText>
      </p>
      <ol className="mt-6 grid gap-5">
        {processSteps.map((step, i) => {
          const on = activeId === step.id;
          return (
            <li
              key={step.id}
              data-step={step.id}
              aria-current={on ? "true" : undefined}
              className={`grid gap-1 border-t pt-4 sm:grid-cols-[2.5rem_minmax(0,1fr)] ${on ? "border-accent bg-[#fff1e8] px-3" : "border-line"}`}
            >
              <span className={`font-mono text-[0.75rem] ${on ? "text-accent" : "text-muted"}`}>{String(i + 1).padStart(2, "0")}</span>
              <div>
                <p className="text-base tracking-[-0.02em] text-foreground">
                  <StepLink id={step.id} onOpen={onOpen} />
                  <span className="ml-2 font-mono text-[0.68rem] tracking-[-0.015rem] text-muted uppercase">{step.where}</span>
                </p>
                <p className="mt-1 text-sm leading-relaxed text-foreground"><GlossaryText>{step.happens}</GlossaryText></p>
                <p className="mt-1 text-sm leading-relaxed text-muted"><GlossaryText>{`Leaves this step: ${step.leaves}`}</GlossaryText></p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function SteelChainTwin() {
  const [scenario, setScenario] = useState<SteelChainScenario>(defaultSteelChainScenario);
  const plan = useMemo(() => buildSteelChainPlan(scenario), [scenario]);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [selected, setSelected] = useState<NodeId | null>(null);
  const [descriptionOpen, setDescriptionOpen] = useState(false);
  const descriptionRef = useRef<HTMLDivElement>(null);
  const live = useRef({ playing, speed });

  useEffect(() => {
    live.current = { playing, speed };
  }, [playing, speed]);

  useEffect(() => {
    if (!descriptionOpen || !selected || !descriptionRef.current) return;
    revealDescriptionStep(descriptionRef.current, selected);
  }, [descriptionOpen, selected]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.1));
      last = now;
      if (live.current.playing) setT((prev) => (prev + dt * speeds[live.current.speed].daysPerSecond) % HORIZON_DAYS);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const set = <K extends keyof SteelChainScenario>(key: K, value: SteelChainScenario[K]) => setScenario((prev) => ({ ...prev, [key]: value }));
  const dayIndex = Number.isFinite(t) ? Math.max(0, Math.min(Math.floor(t), HORIZON_DAYS - 1)) : 0;
  const day = plan.days[dayIndex];
  const alerts = steelChainAlerts(plan, dayIndex);
  const detail = selected ? byId[selected] : null;
  const oreDays = day.oreStock / (scenario.hmRate * ORE_PER_HM);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setPlaying((p) => !p)} className={`${buttonBase} bg-surface text-foreground hover:border-foreground`}>
          {playing ? "❚❚ Pause" : "▶ Play"}
        </button>
        <div className="flex" role="group" aria-label="Speed">
          {speeds.map((s, i) => (
            <button key={s.label} type="button" onClick={() => setSpeed(i)} className={`${buttonBase} ${i ? "-ml-px" : ""} ${speed === i ? "bg-foreground text-background" : "bg-surface text-muted"}`}>
              {s.label}
            </button>
          ))}
        </div>
        <span className="font-mono text-[0.85rem] tracking-[-0.015rem] text-foreground">Day {dayIndex + 1}</span>
        <input type="range" min={0} max={HORIZON_DAYS - 0.01} step={0.05} value={t} onChange={(e) => setT(Number(e.target.value))} aria-label="Day" className="min-w-[10rem] flex-1 accent-[#FF5C00]" />
        <span className="font-mono text-[0.7rem] text-muted uppercase">60-day plan · integrated works</span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">{descriptionOpen ? "Description · click a name to open that unit on the diagram" : "Diagram · click a unit for its place in the chain"}</p>
        <button
          type="button"
          aria-pressed={descriptionOpen}
          onClick={() => setDescriptionOpen((open) => !open)}
          className={`h-[31px] border border-line px-3.5 font-mono text-[0.75rem] tracking-[-0.015rem] uppercase ${descriptionOpen ? "bg-foreground text-background" : "bg-surface text-muted"}`}
        >
          Description
        </button>
      </div>

      <div className={descriptionOpen ? "grid items-start gap-4 xl:grid-cols-2" : "grid gap-4"}>
        <div className="grid min-w-0 gap-4">
      <Plant3D build={buildSteelChain3D} state={{ plan, t }} selected={selected} onPick={(id) => setSelected((prev) => (prev === id ? null : (id as NodeId)))} target={[100, 0]} plantWidth={248} ground={[250, 96]} />

      <div className="min-w-0 max-w-full overflow-x-auto border border-line bg-[#f9f9f9]">
        <svg viewBox="0 0 1200 390" className="block h-auto w-full min-w-[64rem]" role="img" aria-label="Steel value chain twin: ore yard, coke ovens, blast furnace, BOF meltshop, slab caster, hot strip mill, finishing, and customers">
          <defs>
            <marker id="sct-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill="#8a8582" />
            </marker>
          </defs>

          {producers.map((p) => (
            <text key={p.label} x={(p.x0 + p.x1) / 2} y={128} textAnchor="middle" className="fill-muted font-mono text-[8px] uppercase">
              {p.label}
            </text>
          ))}
          {producerBounds.map((x) => (
            <path key={`bound-${x}`} d={`M${x},118 V278`} stroke="#8a8582" strokeDasharray="4 3" strokeWidth={1.1} />
          ))}
          <path d="M1006,285 H1184" stroke="#8a8582" strokeDasharray="4 3" strokeWidth={1.1} />

          {(["erp", "logistics"] as const).map((id) => {
            const f = byId[id];
            const on = selected === id;
            return (
              <g key={id} className="cursor-pointer" onClick={() => setSelected(on ? null : id)}>
                <rect x={f.box.x} y={f.box.y} width={f.box.w} height={f.box.h} fill={on ? "#fff1e8" : "#ffffff"} stroke={ACCENT} strokeWidth={on ? 1.8 : 1} />
                <text x={f.box.x + 12} y={f.box.y + 16} className="fill-accent font-mono text-[10px] uppercase">
                  {f.name}
                </text>
                <text x={f.box.x + 12} y={f.box.y + (id === "erp" ? 31 : 28)} className="fill-muted font-mono text-[9px]">
                  {f.sub}
                </text>
                <text x={f.box.x + (id === "erp" ? 420 : 250)} y={f.box.y + (id === "erp" ? 26 : 22)} className="fill-muted font-mono text-[8px] uppercase">
                  {f.process}
                </text>
              </g>
            );
          })}

          {(["yard", "coke", "bf", "meltshop", "caster", "hsm", "finish"] as const).map((id) => (
            <path key={`erp-${id}`} d={`M${cx(byId[id].box)},54 V140`} stroke={ACCENT} strokeDasharray="3 3" opacity={0.45} />
          ))}
          <path d={`M540,81 H${cx(byId.yard.box)} V140`} stroke={ACCENT} strokeDasharray="3 3" opacity={0.45} fill="none" />

          {flows.map((f) => (
            <polyline key={f.id} points={f.points.map((p) => p.join(",")).join(" ")} fill="none" stroke="#8a8582" strokeWidth={1.2} markerEnd="url(#sct-arrow)" />
          ))}

          {flows.map((f) => {
            const amount = f.amount(day);
            const length = pathLength(f.points);
            const n = amount <= 1 ? 0 : Math.max(1, Math.round((amount / f.ref) * (length / FLOW_DOT_SPACING)));
            return Array.from({ length: n }, (_, i) => {
              const [x, y] = along(f.points, ((t * FLOW_PX_PER_DAY) / length + i / n) % 1);
              return <circle key={`${f.id}-${i}`} cx={x} cy={y} r={2.6} fill={f.color} />;
            });
          })}

          {facilities
            .filter((f) => f.id !== "erp" && f.id !== "logistics")
            .map((f) => {
              const on = selected === f.id;
              const gauge = gaugeFor(f.id, day, scenario.hmRate);
              const rate = rateFor(f.id, day);
              const small = f.box.h < 100;
              const stopped = (f.id === "caster" && day.slab === 0 && day.steel > 0) || (f.id === "hsm" && day.hsm === 0) || (f.id === "bf" && day.bfFactor < 1);
              return (
                <g key={f.id} className="cursor-pointer" onClick={() => setSelected(on ? null : f.id)}>
                  <rect x={f.box.x} y={f.box.y} width={f.box.w} height={f.box.h} fill={on ? INK : "#ffffff"} stroke={stopped ? "#d11a1a" : on ? INK : LINE} strokeWidth={stopped ? 1.8 : 1} />
                  <text x={f.box.x + 10} y={f.box.y + 18} className={`text-[11px] ${on ? "fill-white" : "fill-foreground"}`}>
                    {f.name}
                  </text>
                  <text x={f.box.x + 10} y={f.box.y + 31} className={`font-mono text-[8.5px] ${on ? "fill-white/70" : "fill-muted"}`}>
                    {f.sub}
                  </text>
                  {!small ? (
                    <text x={f.box.x + 10} y={f.box.y + 46} className={`font-mono text-[8px] uppercase ${on ? "fill-white/60" : "fill-muted"}`}>
                      {f.site}
                    </text>
                  ) : null}
                  <text x={f.box.x + 10} y={f.box.y + (small ? 44 : 58)} className={`font-mono text-[7.5px] uppercase ${on ? "fill-white/70" : "fill-muted"}`}>
                    {f.process}
                  </text>
                  {rate ? (
                    <text x={f.box.x + 10} y={f.box.y + (small ? 58 : 76)} className={`font-mono text-[10px] ${on ? "fill-white" : stopped ? "fill-[#d11a1a]" : "fill-accent"}`}>
                      {rate}
                    </text>
                  ) : null}
                  {gauge ? (
                    <g>
                      <text x={f.box.x + 10} y={f.box.y + f.box.h - 24} className={`font-mono text-[8.5px] ${on ? "fill-white/80" : gauge.warn ? "fill-[#d11a1a]" : "fill-muted"}`}>
                        {gauge.label}
                      </text>
                      <rect x={f.box.x + 10} y={f.box.y + f.box.h - 16} width={f.box.w - 20} height={7} fill={on ? "#3a3836" : "#eeecea"} />
                      <rect x={f.box.x + 10} y={f.box.y + f.box.h - 16} width={Math.max(0, Math.min(1, gauge.value / gauge.cap)) * (f.box.w - 20)} height={7} fill={gauge.warn ? "#d11a1a" : "#8a8582"} />
                    </g>
                  ) : null}
                </g>
              );
            })}

          {flows
            .filter((f) => f.label)
            .map((f) => {
              const [x, y] = along(f.points, 0.5);
              return (
                <text key={`l-${f.id}`} x={x} y={y + 16} textAnchor="middle" className="fill-muted font-mono text-[7.5px] uppercase">
                  {f.label}
                </text>
              );
            })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-faint uppercase">
        <Swatch color={ACCENT}>coordination layer · hot metal and steel</Swatch>
        <Swatch color={INK}>ore, coke, slab, and coil</Swatch>
        <Swatch color="#d11a1a">buffer critical or unit stopped</Swatch>
        <span className="flex items-center gap-1.5">
          <span className="h-0 w-4 border-t border-dashed border-[#8a8582]" /> producer boundary
        </span>
        <span className="ml-auto text-muted normal-case">Click any facility or planning layer</span>
      </div>
        </div>
        {descriptionOpen ? (
          <div ref={descriptionRef} className="min-w-0 xl:sticky xl:top-24 xl:max-h-[calc(100svh-7rem)] xl:overflow-y-auto">
            <ProcessDescription activeId={selected} onOpen={(id) => setSelected(id)} />
          </div>
        ) : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="border border-line bg-surface p-4">
          {detail ? (
            <>
              <button type="button" onClick={() => setSelected(null)} className="mb-3 font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase hover:text-foreground">
                ← Back to the whole chain
              </button>
              <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">{detail.site}</p>
              <h3 className="mt-1 text-xl tracking-[-0.03em] text-foreground">{detail.name}</h3>
              <p className="mt-1 font-mono text-[0.7rem] text-muted">{detail.sub}</p>
              <p className="mt-4 font-mono text-[0.68rem] text-accent uppercase">How it is structured</p>
              <ul className="mt-2 grid gap-1.5 text-sm text-foreground">
                {detail.units.map((u) => (
                  <li key={u} className="flex gap-2">
                    <span className="mt-2 size-1 shrink-0 bg-accent" aria-hidden />
                    {u}
                  </li>
                ))}
              </ul>
              <dl className="mt-4 grid gap-2 text-sm">
                {(
                  [
                    ["In", detail.inputs],
                    ["Out", detail.outputs],
                    ["Buffer", detail.buffer],
                    ["Systems", detail.systems],
                  ] as const
                ).map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-2 border-t border-line pt-2">
                    <dt className="font-mono text-[0.68rem] text-muted uppercase">{k}</dt>
                    <dd className="text-foreground">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 font-mono text-[0.68rem] text-accent uppercase">How it coordinates</p>
              <p className="mt-2 text-sm leading-relaxed text-foreground">{detail.coordinates}</p>
            </>
          ) : (
            <>
              <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-accent uppercase">How the chain is coordinated</p>
              <p className="mt-3 text-sm leading-relaxed text-foreground">
                One integrated works, planned as a chain of buffers. The blast furnace runs continuously, so ore cover, the hot-metal mixer, the slab yard, and coil stock are what let the caster, the mill, and finishing stop and start without stopping ironmaking.
              </p>
              <dl className="mt-4 grid gap-2 text-sm">
                {cadence.map(([when, who, what]) => (
                  <div key={when} className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-2 border-t border-line pt-2">
                    <dt className="font-mono text-[0.68rem] text-muted uppercase">{when}</dt>
                    <dd className="text-foreground">
                      <span className="font-medium">{who}</span>
                      <span className="block text-faint">{what}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </div>

        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat value={`${oreDays.toFixed(1)} days`} label="ore cover today" accent={oreDays < 4} />
            <Stat value={`${Math.round(day.hotMetal).toLocaleString()} t`} label="hot metal today" accent={day.bfFactor < 1} />
            <Stat value={kt(day.slabStock)} label="slab in the yard" accent={day.slab === 0 && day.steel > 0} />
            <Stat value={`${Math.round(day.hsm).toLocaleString()} t`} label="coil rolled today" accent={day.hsm === 0} />
          </div>
          <div className="border border-line bg-surface p-4">
            <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">Day {dayIndex + 1} · what the planners see</p>
            {alerts.length ? (
              <ul className="mt-2 grid gap-1.5 text-sm text-foreground">
                {alerts.map((a) => (
                  <li key={a} className="flex gap-2">
                    <span className="mt-2 size-1 shrink-0 bg-accent" aria-hidden />
                    {a}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-faint">Steady state: the furnace, caster, and mill are inside the plan, and no yard needs attention.</p>
            )}
          </div>
          <BufferChart plan={plan} t={t} onSeek={setT} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="grid content-start gap-4 border border-line bg-surface p-4">
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Disruptions</p>
          <Toggle checked={scenario.oreDelay} onChange={(v) => set("oreDelay", v)}>
            Ore deliveries held · days {windows.oreDelay[0] + 1}–{windows.oreDelay[1]}
          </Toggle>
          <Toggle checked={scenario.bfSlow} onChange={(v) => set("bfSlow", v)}>
            Blast furnace slowed to 60% · days {windows.bfSlow[0] + 1}–{windows.bfSlow[1]}
          </Toggle>
          <Toggle checked={scenario.casterStop} onChange={(v) => set("casterStop", v)}>
            Caster stopped · days {windows.casterStop[0] + 1}–{windows.casterStop[1]}
          </Toggle>
          <Toggle checked={scenario.millOutage} onChange={(v) => set("millOutage", v)}>
            Hot strip mill outage · days {windows.millOutage[0] + 1}–{windows.millOutage[1]}
          </Toggle>
          <p className="mt-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Planning levers</p>
          <Lever label="Hot-metal rate" value={scenario.hmRate} min={3200} max={5200} step={100} unit=" t/d" onChange={(v) => set("hmRate", v)} />
          <Lever label="Scrap share of the charge" value={scenario.scrapShare} min={8} max={30} unit="%" onChange={(v) => set("scrapShare", v)} />
          <Lever label="Cold and coated share" value={scenario.coldShare} min={10} max={80} step={5} unit="%" onChange={(v) => set("coldShare", v)} />
          <button type="button" onClick={() => setScenario(defaultSteelChainScenario)} className={`${buttonBase} bg-surface text-muted hover:border-foreground hover:text-foreground`}>
            Reset scenario
          </button>
        </div>
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <Stat value={`${Math.round(plan.kpis.hotMetal / 1000).toLocaleString()} kt`} label="hot metal over 60 days" />
            <Stat value={`${Math.round(plan.kpis.steel / 1000).toLocaleString()} kt`} label="liquid steel over 60 days" />
            <Stat value={`${Math.round(plan.kpis.lostHotMetal).toLocaleString()} t`} label="hot metal lost vs. rate" accent={plan.kpis.lostHotMetal > 1} />
            <Stat value={`${plan.kpis.minOreDays.toFixed(1)} days`} label="lowest ore cover" accent={plan.kpis.minOreDays < 4} />
            <Stat value={kt(plan.kpis.peakSlab)} label="peak slab yard" />
            <Stat value={`${plan.kpis.casterDownDays}`} label="days the caster made no slab" accent={plan.kpis.casterDownDays > 0} />
          </div>
          <p className="text-sm leading-relaxed text-faint">
            Planning rates for a mid-size integrated works, not a named plant: about 4,500 t/day of hot metal, 1.55 t of ore and 0.38 t of coke per tonne of hot metal, and a scrap share near 18%. The furnace is the unit that cannot simply stop. An ore delay shows up first as falling cover. A caster stop or a mill outage shows up as a yard that fills, because ironmaking keeps running.
          </p>
        </div>
      </div>
    </div>
  );
}

function BufferChart({ plan, t, onSeek }: { plan: SteelChainPlan; t: number; onSeek: (t: number) => void }) {
  const W = 760;
  const H = 170;
  const x0 = 40;
  const top = 14;
  const bottom = H - 22;
  const maxKt = 180;
  const x = (d: number) => x0 + (d / HORIZON_DAYS) * (W - x0 - 10);
  const y = (v: number) => bottom - (Math.min(v, maxKt * 1000) / (maxKt * 1000)) * (bottom - top);
  const line = (get: (d: SteelChainDay) => number) => plan.days.map((d, i) => `${i ? "L" : "M"}${x(d.day + 0.5).toFixed(1)},${y(get(d)).toFixed(1)}`).join(" ");
  const s = plan.scenario;
  const shades: [number, number, string][] = [
    ...(s.oreDelay ? [[windows.oreDelay[0], windows.oreDelay[1], "ore"] as [number, number, string]] : []),
    ...(s.bfSlow ? [[windows.bfSlow[0], windows.bfSlow[1], "bf"] as [number, number, string]] : []),
    ...(s.casterStop ? [[windows.casterStop[0], windows.casterStop[1], "caster"] as [number, number, string]] : []),
    ...(s.millOutage ? [[windows.millOutage[0], windows.millOutage[1], "mill"] as [number, number, string]] : []),
  ];

  return (
    <div className="border border-line bg-surface p-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[0.65rem] tracking-[-0.015rem] text-muted uppercase">
        <span>Buffers over 60 days · click to jump</span>
        <Swatch color="#5aa3c7">ore yard</Swatch>
        <Swatch color={INK}>slab yard</Swatch>
        <Swatch color="#8a8582">coke stock</Swatch>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-2 block h-auto w-full cursor-pointer"
        role="img"
        aria-label="Steel inventory buffers over 60 days"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const px = ((e.clientX - r.left) / r.width) * W;
          onSeek(Math.max(0, Math.min(HORIZON_DAYS - 0.01, ((px - x0) / (W - x0 - 10)) * HORIZON_DAYS)));
        }}
      >
        {shades.map(([a, b, k]) => (
          <rect key={k} x={x(a)} y={top} width={x(b) - x(a)} height={bottom - top} fill="#fff1e8" />
        ))}
        {[0, 60, 120, 180].map((v) => (
          <g key={v}>
            <path d={`M${x0},${y(v * 1000)} H${W - 10}`} stroke="#eeecea" />
            <text x={x0 - 6} y={y(v * 1000) + 3} textAnchor="end" className="fill-muted font-mono text-[8px]">
              {v} kt
            </text>
          </g>
        ))}
        {[0, 10, 20, 30, 40, 50, 60].map((d) => (
          <text key={d} x={x(d)} y={H - 6} textAnchor="middle" className="fill-muted font-mono text-[8px]">
            {d === 0 ? "day 1" : d}
          </text>
        ))}
        <path d={line((d) => d.cokeStock)} fill="none" stroke="#8a8582" strokeWidth={1.3} />
        <path d={line((d) => d.slabStock)} fill="none" stroke={INK} strokeWidth={1.3} />
        <path d={line((d) => d.oreStock)} fill="none" stroke="#5aa3c7" strokeWidth={2} />
        <path d={`M${x(t)},${top} V${bottom}`} stroke={ACCENT} strokeWidth={1.5} />
      </svg>
    </div>
  );
}
