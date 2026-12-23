"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  COATED_SHARE,
  CULLET_SHARE,
  HORIZON_DAYS,
  PULL,
  RAW_PER_T,
  YIELD,
  buildGlassChainPlan,
  caps,
  defaultGlassChainScenario,
  glassChainAlerts,
  rawNeed,
  windows,
  type GlassChainDay,
  type GlassChainPlan,
  type GlassChainScenario,
} from "@/lib/glass-chain-sim";
import { Lever, Stat, Swatch, Toggle, buttonBase } from "@/components/twin-kit";
import { Plant3D } from "@/components/plant-3d";
import { buildGlassChain3D } from "@/components/glass-chain-3d";

type NodeId = "erp" | "logistics" | "batch" | "furnace" | "float" | "cold" | "finish" | "customers";

type Box = { x: number; y: number; w: number; h: number };

type Facility = {
  id: NodeId;
  name: string;
  sub: string;
  site: string;
  box: Box;
  units: string[];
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
    sub: "Level 4 · one pull for the float works",
    site: "Works planning",
    box: { x: 20, y: 14, w: 1160, h: 40 },
    units: ["Monthly pull and thickness mix", "Raw-material and cullet call-offs", "Coated and laminated share of the book", "Jumbo stock across the yard"],
    inputs: "Sales orders, campaign limits, stock in every yard",
    outputs: "Furnace pull, cullet share, coated and laminated share",
    buffer: "Working capital sitting in batch, cullet, and jumbo packs",
    coordinates: "Sets the monthly envelope. The furnace is planned inside that envelope and is slowed rather than stopped for a short upset; the cold end and finishing lines absorb the day-to-day gaps.",
    systems: "SAP or Oracle, S&OP, treasury",
  },
  {
    id: "logistics",
    name: "Raw-material desk",
    sub: "sand, soda, lime, and cullet arrivals",
    site: "Works logistics",
    box: { x: 20, y: 64, w: 520, h: 34 },
    units: ["Vessel and truck nominations", "Raw-material quality releases", "External cullet against the batch"],
    inputs: "Furnace pull, silo cover, cullet share",
    outputs: "Daily receipts into the batch house",
    buffer: "Raw silos, counted in days of furnace cover",
    coordinates: "Watches days of raw cover. A late delivery does not stop the furnace at once; the silos are drawn down, and only then is the pull cut.",
    systems: "Transport management, yard system, ERP purchasing",
  },
  {
    id: "batch",
    name: "Batch house",
    sub: "weigh, mix, and cullet",
    site: "Hot end",
    box: { x: 20, y: 140, w: 150, h: 130 },
    units: ["Raw-material silos", "Cullet bay", "Weigh hoppers and mixer", "Mixed-batch day bin"],
    inputs: `≈${Math.round(rawNeed(PULL, CULLET_SHARE)).toLocaleString()} t/day raw batch at the planning pull`,
    outputs: "Weighed batch and cullet to the doghouse",
    buffer: "Silo cover and the mixed-batch day bin",
    coordinates: "The batch house feeds a furnace that does not stop. A mixer hold is absorbed by the day bin.",
    systems: "Batch MES, LIMS, silo level",
  },
  {
    id: "furnace",
    name: "Melting furnace",
    sub: "continuous pull",
    site: "Hot end",
    box: { x: 190, y: 140, w: 160, h: 130 },
    units: ["Doghouse", "Melting and refining tank", "Regenerators", "Electric boost", "Working canal"],
    inputs: "Batch, cullet, fuel, and electric boost",
    outputs: "Conditioned glass to the tin bath",
    buffer: "The glass already in the tank",
    coordinates: "The furnace runs for years. Rate is trimmed; the tank is not emptied for a short upset.",
    systems: "Furnace DCS, combustion control",
  },
  {
    id: "float",
    name: "Float forming",
    sub: "canal, tin bath, lehr",
    site: "Forming",
    box: { x: 370, y: 140, w: 160, h: 130 },
    units: ["Spout and canal", "Tin bath", "Top rollers", "Annealing lehr"],
    inputs: "Conditioned glass at the planning pull",
    outputs: "Annealed ribbon to the cold end",
    buffer: "Ribbon already on the bath and in the lehr",
    coordinates: "Thickness is set by pull and ribbon speed. A ribbon break sends glass to cullet until the bath is restrung.",
    systems: "Bath control, lehr control",
  },
  {
    id: "cold",
    name: "Cold end",
    sub: "inspect, cut, stack",
    site: "Cold end",
    box: { x: 550, y: 140, w: 150, h: 130 },
    units: ["Defect scanner", "Cross and length cutters", "Jumbo stacker", "Return-cullet crusher"],
    inputs: "Annealed ribbon",
    outputs: "Prime jumbo packs and return cullet",
    buffer: "Jumbo stock ahead of coating and laminating",
    coordinates: "The cold end can stop for a cutter change. Glass that cannot be cut returns as cullet; the furnace keeps pulling.",
    systems: "Vision inspection, cutter control, MES",
  },
  {
    id: "finish",
    name: "Coating and laminate",
    sub: "share of the prime book",
    site: "Finishing",
    box: { x: 720, y: 140, w: 170, h: 130 },
    units: ["Jumbo store", "Coater", "Laminating line", "Autoclave"],
    inputs: "Prime jumbo packs",
    outputs: "Coated glass, laminated glass, and clear packs",
    buffer: "Jumbo packs waiting for a finishing slot",
    coordinates: "A coater stop holds the coated share. Clear and laminated packs can still ship.",
    systems: "Coater MES, autoclave control",
  },
  {
    id: "customers",
    name: "Yard and customers",
    sub: "packs out",
    site: "Dispatch",
    box: { x: 910, y: 140, w: 150, h: 130 },
    units: ["Clear, coated, and laminated racks", "Truck and container loading"],
    inputs: "Finished packs",
    outputs: "Shipments against the order book",
    buffer: "Finished stock in the yard",
    coordinates: "Dispatch follows what the cold end and finishing actually released.",
    systems: "WMS, ERP shipping",
  },
];

const byId = Object.fromEntries(facilities.map((f) => [f.id, f])) as Record<NodeId, Facility>;

const drillDown: Partial<Record<NodeId, { anchor: string; label: string }>> = {
  batch: { anchor: "batch-twin", label: "batch house" },
  furnace: { anchor: "furnace-twin", label: "furnace" },
  float: { anchor: "float-twin", label: "float forming" },
  cold: { anchor: "cold-twin", label: "cold end" },
  finish: { anchor: "finish-twin", label: "finishing" },
};

const cx = (b: Box) => b.x + b.w / 2;

const flows: { id: string; points: [number, number][]; amount: (d: GlassChainDay) => number; ref: number; color: string; label: string }[] = [
  { id: "raw", points: [[170, 205], [190, 205]], amount: (d) => d.rawIn || d.pulled, ref: PULL, color: INK, label: "batch" },
  { id: "melt", points: [[350, 205], [370, 205]], amount: (d) => d.pulled, ref: PULL, color: ACCENT, label: "glass" },
  { id: "ribbon", points: [[530, 205], [550, 205]], amount: (d) => d.pulled, ref: PULL, color: ACCENT, label: "ribbon" },
  { id: "prime", points: [[700, 205], [720, 205]], amount: (d) => d.prime, ref: PULL, color: INK, label: "jumbo" },
  { id: "ship", points: [[890, 205], [910, 205]], amount: (d) => d.shipped, ref: PULL, color: INK, label: "packs" },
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

const td = (v: number) => `${Math.round(v).toLocaleString()} t/d`;

function gaugeFor(id: NodeId, d: GlassChainDay, pull: number, culletShare: number): { label: string; value: number; cap: number; warn: boolean } | null {
  if (id === "batch") {
    const cover = d.rawStock / Math.max(1, rawNeed(pull, culletShare));
    return { label: `raw ${cover.toFixed(1)} days`, value: d.rawStock, cap: caps.raw, warn: cover < 4 };
  }
  if (id === "furnace") return { label: `cullet ${Math.round(d.culletStock).toLocaleString()} t`, value: d.culletStock, cap: caps.cullet, warn: d.culletStock < 800 };
  if (id === "cold") return { label: `jumbo ${Math.round(d.jumboStock).toLocaleString()} t`, value: d.jumboStock, cap: caps.jumbo, warn: d.jumboStock > 2_000 };
  return null;
}

function rateFor(id: NodeId, d: GlassChainDay): string {
  if (id === "batch") return d.rawIn ? `${Math.round(d.rawIn).toLocaleString()} t in` : "no receipts";
  if (id === "furnace") return d.pulled ? td(d.pulled) : "pull cut";
  if (id === "float") return d.pulled ? td(d.pulled) : "ribbon down";
  if (id === "cold") return d.prime ? td(d.prime) : "no prime";
  if (id === "finish") return td(d.coated + d.laminated);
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
  ["Monthly", "Works ERP · S&OP", "Pull, cullet share, coated and laminated mix"],
  ["Weekly", "Raw-material desk", "Sand, soda, lime, and cullet receipts"],
  ["Daily", "Batch, furnace, and cold-end MES", "Recipe, pull, thickness campaign, cutting plan"],
  ["Shift", "Control rooms", "Burner pattern, ribbon speed, cutter changes"],
  ["Seconds", "DCS and bath control", "Crown temperature, tin-bath heat, ribbon speed"],
];

export function GlassChainTwin({ onOpenTwin }: { onOpenTwin?: (anchor: string) => void } = {}) {
  const [scenario, setScenario] = useState<GlassChainScenario>(defaultGlassChainScenario);
  const plan = useMemo(() => buildGlassChainPlan(scenario), [scenario]);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [selected, setSelected] = useState<NodeId | null>(null);
  const live = useRef({ playing, speed });

  useEffect(() => {
    live.current = { playing, speed };
  }, [playing, speed]);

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

  const set = <K extends keyof GlassChainScenario>(key: K, value: GlassChainScenario[K]) => setScenario((prev) => ({ ...prev, [key]: value }));
  const dayIndex = Number.isFinite(t) ? Math.max(0, Math.min(Math.floor(t), HORIZON_DAYS - 1)) : 0;
  const day = plan.days[dayIndex];
  const alerts = glassChainAlerts(plan, dayIndex);
  const detail = selected ? byId[selected] : null;
  const rawDays = day.rawStock / Math.max(1, rawNeed(scenario.pull, scenario.culletShare));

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
        <span className="font-mono text-[0.7rem] text-muted uppercase">60-day plan · float works</span>
      </div>

      <Plant3D build={buildGlassChain3D} state={{ plan, t }} selected={selected} onPick={(id) => setSelected((prev) => (prev === id ? null : (id as NodeId)))} target={[78, 0]} plantWidth={176} ground={[188, 64]} reach={104} />

      <div className="min-w-0 max-w-full overflow-x-auto border border-line bg-[#f9f9f9]">
        <svg viewBox="0 0 1200 390" className="block h-auto w-full min-w-[64rem]" role="img" aria-label="Glass value chain twin: batch house, melting furnace, float line, cold end, coating and laminating, and customers">
          <defs>
            <marker id="gct-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill="#8a8582" />
            </marker>
          </defs>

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
              </g>
            );
          })}

          {(["batch", "furnace", "float", "cold", "finish"] as const).map((id) => (
            <path key={`erp-${id}`} d={`M${cx(byId[id].box)},54 V140`} stroke={ACCENT} strokeDasharray="3 3" opacity={0.45} />
          ))}
          <path d={`M540,81 H${cx(byId.batch.box)} V140`} stroke={ACCENT} strokeDasharray="3 3" opacity={0.45} fill="none" />

          {flows.map((f) => (
            <polyline key={f.id} points={f.points.map((p) => p.join(",")).join(" ")} fill="none" stroke="#8a8582" strokeWidth={1.2} markerEnd="url(#gct-arrow)" />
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
              const gauge = gaugeFor(f.id, day, scenario.pull, scenario.culletShare);
              const rate = rateFor(f.id, day);
              const stopped = (f.id === "furnace" && day.furnaceFactor < 1) || (f.id === "cold" && day.yield < 80) || (f.id === "finish" && day.coated === 0 && day.prime > 0);
              return (
                <g key={f.id} className="cursor-pointer" onClick={() => setSelected(on ? null : f.id)}>
                  <rect x={f.box.x} y={f.box.y} width={f.box.w} height={f.box.h} fill={on ? INK : "#ffffff"} stroke={stopped ? "#d11a1a" : on ? INK : LINE} strokeWidth={stopped ? 1.8 : 1} />
                  <text x={f.box.x + 10} y={f.box.y + 18} className={`text-[11px] ${on ? "fill-white" : "fill-foreground"}`}>
                    {f.name}
                  </text>
                  <text x={f.box.x + 10} y={f.box.y + 31} className={`font-mono text-[8.5px] ${on ? "fill-white/70" : "fill-muted"}`}>
                    {f.sub}
                  </text>
                  <text x={f.box.x + 10} y={f.box.y + 46} className={`font-mono text-[8px] uppercase ${on ? "fill-white/60" : "fill-muted"}`}>
                    {f.site}
                  </text>
                  {rate ? (
                    <text x={f.box.x + 10} y={f.box.y + 72} className={`font-mono text-[10px] ${on ? "fill-white" : stopped ? "fill-[#d11a1a]" : "fill-accent"}`}>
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
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-faint uppercase">
        <Swatch color={ACCENT}>coordination layer · molten glass</Swatch>
        <Swatch color={INK}>batch, jumbo, and packs</Swatch>
        <Swatch color="#d11a1a">buffer critical or unit slowed</Swatch>
        <span className="ml-auto text-muted normal-case">Click any facility or planning layer</span>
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
              {drillDown[detail.id] ? (
                <button
                  type="button"
                  onClick={() => {
                    const anchor = drillDown[detail.id]!.anchor;
                    onOpenTwin?.(anchor);
                    requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth", block: "start" }));
                  }}
                  className={`${buttonBase} mt-4 bg-foreground text-background hover:border-accent hover:bg-accent`}
                >
                  Open the {drillDown[detail.id]!.label} twin ↓
                </button>
              ) : null}
            </>
          ) : (
            <>
              <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-accent uppercase">How the chain is coordinated</p>
              <p className="mt-3 text-sm leading-relaxed text-foreground">
                One float works, planned as a chain of buffers. The furnace runs continuously, so raw cover, cullet stock, and jumbo packs are what let the cold end and finishing stop and start without emptying the tank.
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
            <Stat value={`${rawDays.toFixed(1)} days`} label="raw cover today" accent={rawDays < 4} />
            <Stat value={`${Math.round(day.pulled).toLocaleString()} t`} label="glass pulled today" accent={day.furnaceFactor < 1 || day.pulled < scenario.pull * 0.98} />
            <Stat value={`${Math.round(day.jumboStock).toLocaleString()} t`} label="jumbo in the yard" accent={day.jumboStock > 2_000} />
            <Stat value={`${Math.round(day.shipped).toLocaleString()} t`} label="packs shipped today" />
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
              <p className="mt-2 text-sm text-faint">Steady state: the furnace, tin bath, and cold end are inside the plan, and no yard needs attention.</p>
            )}
          </div>
          <BufferChart plan={plan} t={t} onSeek={setT} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="grid content-start gap-4 border border-line bg-surface p-4">
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Disruptions</p>
          <Toggle checked={scenario.rawDelay} onChange={(v) => set("rawDelay", v)}>
            Raw-material deliveries held · days {windows.rawDelay[0] + 1}–{windows.rawDelay[1]}
          </Toggle>
          <Toggle checked={scenario.furnaceSlow} onChange={(v) => set("furnaceSlow", v)}>
            Furnace slowed to 70% · days {windows.furnaceSlow[0] + 1}–{windows.furnaceSlow[1]}
          </Toggle>
          <Toggle checked={scenario.yieldDrop} onChange={(v) => set("yieldDrop", v)}>
            Thickness transition, yield 60% · days {windows.yieldDrop[0] + 1}–{windows.yieldDrop[1]}
          </Toggle>
          <Toggle checked={scenario.coaterStop} onChange={(v) => set("coaterStop", v)}>
            Coater stopped · days {windows.coaterStop[0] + 1}–{windows.coaterStop[1]}
          </Toggle>
          <p className="mt-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Planning levers</p>
          <Lever label="Furnace pull" value={scenario.pull} min={520} max={900} step={20} unit=" t/d" onChange={(v) => set("pull", v)} />
          <Lever label="Cullet share of the batch" value={scenario.culletShare} min={10} max={50} unit="%" onChange={(v) => set("culletShare", v)} />
          <Lever label="Coated share of prime" value={scenario.coatedShare} min={10} max={70} step={5} unit="%" onChange={(v) => set("coatedShare", v)} />
          <button type="button" onClick={() => setScenario(defaultGlassChainScenario)} className={`${buttonBase} bg-surface text-muted hover:border-foreground hover:text-foreground`}>
            Reset scenario
          </button>
        </div>
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <Stat value={`${Math.round(plan.kpis.pulled / 1000).toLocaleString()} kt`} label="glass pulled over 60 days" />
            <Stat value={`${Math.round(plan.kpis.prime / 1000).toLocaleString()} kt`} label="prime glass over 60 days" />
            <Stat value={`${Math.round(plan.kpis.lostPull).toLocaleString()} t`} label="pull lost vs. rate" accent={plan.kpis.lostPull > 1} />
            <Stat value={`${plan.kpis.minRawDays.toFixed(1)} days`} label="lowest raw cover" accent={plan.kpis.minRawDays < 4} />
            <Stat value={`${Math.round(plan.kpis.peakJumbo).toLocaleString()} t`} label="peak jumbo stock" accent={plan.kpis.peakJumbo > 2_000} />
            <Stat value={`${plan.kpis.coaterDownDays}`} label="days the coater made nothing" accent={plan.kpis.coaterDownDays > 0} />
          </div>
          <p className="text-sm leading-relaxed text-faint">
            Planning rates for a mid-size float works, not a named plant: about {PULL} t/day pull, {RAW_PER_T} t of raw batch per tonne of glass melted from raw materials, cullet near {CULLET_SHARE}%, cold-end yield near {YIELD}%, and a coated share near {COATED_SHARE}%. The furnace is the unit that cannot simply stop. A raw-material delay shows up first as falling cover. A coater stop shows up as jumbo stock that fills, because the furnace and the cold end keep running.
          </p>
        </div>
      </div>
    </div>
  );
}

function BufferChart({ plan, t, onSeek }: { plan: GlassChainPlan; t: number; onSeek: (t: number) => void }) {
  const W = 760;
  const H = 170;
  const x0 = 40;
  const top = 14;
  const bottom = H - 22;
  const maxT = 8_000;
  const x = (d: number) => x0 + (d / HORIZON_DAYS) * (W - x0 - 10);
  const y = (v: number) => bottom - (Math.min(v, maxT) / maxT) * (bottom - top);
  const line = (get: (d: GlassChainDay) => number) => plan.days.map((d, i) => `${i ? "L" : "M"}${x(d.day + 0.5).toFixed(1)},${y(get(d)).toFixed(1)}`).join(" ");
  const s = plan.scenario;
  const shades: [number, number, string][] = [
    ...(s.rawDelay ? [[windows.rawDelay[0], windows.rawDelay[1], "raw"] as [number, number, string]] : []),
    ...(s.furnaceSlow ? [[windows.furnaceSlow[0], windows.furnaceSlow[1], "furnace"] as [number, number, string]] : []),
    ...(s.yieldDrop ? [[windows.yieldDrop[0], windows.yieldDrop[1], "yield"] as [number, number, string]] : []),
    ...(s.coaterStop ? [[windows.coaterStop[0], windows.coaterStop[1], "coater"] as [number, number, string]] : []),
  ];

  return (
    <div className="border border-line bg-surface p-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[0.65rem] tracking-[-0.015rem] text-muted uppercase">
        <span>Buffers over 60 days · click to jump</span>
        <Swatch color="#5aa3c7">raw silos</Swatch>
        <Swatch color={INK}>jumbo stock</Swatch>
        <Swatch color="#8a8582">cullet stock</Swatch>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-2 block h-auto w-full cursor-pointer"
        role="img"
        aria-label="Glass inventory buffers over 60 days"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const px = ((e.clientX - r.left) / r.width) * W;
          onSeek(Math.max(0, Math.min(HORIZON_DAYS - 0.01, ((px - x0) / (W - x0 - 10)) * HORIZON_DAYS)));
        }}
      >
        {shades.map(([a, b, k]) => (
          <rect key={k} x={x(a)} y={top} width={x(b) - x(a)} height={bottom - top} fill="#fff1e8" />
        ))}
        {[0, 2000, 4000, 6000, 8000].map((v) => (
          <g key={v}>
            <path d={`M${x0},${y(v)} H${W - 10}`} stroke="#eeecea" />
            <text x={x0 - 6} y={y(v) + 3} textAnchor="end" className="fill-muted font-mono text-[8px]">
              {v / 1000} kt
            </text>
          </g>
        ))}
        {[0, 10, 20, 30, 40, 50, 60].map((d) => (
          <text key={d} x={x(d)} y={H - 6} textAnchor="middle" className="fill-muted font-mono text-[8px]">
            {d === 0 ? "day 1" : d}
          </text>
        ))}
        <path d={line((d) => d.culletStock)} fill="none" stroke="#8a8582" strokeWidth={1.3} />
        <path d={line((d) => d.jumboStock)} fill="none" stroke={INK} strokeWidth={1.3} />
        <path d={line((d) => d.rawStock)} fill="none" stroke="#5aa3c7" strokeWidth={2} />
        <path d={`M${x(t)},${top} V${bottom}`} stroke={ACCENT} strokeWidth={1.5} />
      </svg>
    </div>
  );
}
