"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  DELAY_DAYS,
  HORIZON_DAYS,
  aluminaDemand,
  alertsFor,
  buildChainPlan,
  caps,
  defaultChainScenario,
  windows,
  type ChainDay,
  type ChainPlan,
  type ChainScenario,
} from "@/lib/aluminum-chain-sim";
import { Lever, Stat, Swatch, Toggle, buttonBase } from "@/components/twin-kit";
import { Plant3D } from "@/components/plant-3d";
import { buildChain3D } from "@/components/aluminum-chain-3d";

type NodeId = "erp" | "logistics" | "mine" | "refinery" | "port" | "smelter" | "power" | "carbon" | "casthouse" | "mill" | "extrusion";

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
const SEA = "#5aa3c7";

const facilities: Facility[] = [
  {
    id: "erp",
    name: "Group ERP · S&OP",
    sub: "Level 4 · one plan across every site",
    site: "Head office",
    box: { x: 20, y: 14, w: 1160, h: 40 },
    units: ["Monthly sales and operations planning", "Metal sales book and LME hedging", "Procurement contracts: caustic, coke, pitch, power", "Finance, inventory value, consolidation"],
    inputs: "Sales orders and forecasts, site capacities, stock positions",
    outputs: "Monthly rate per site, alumina and bauxite call-offs, product mix by alloy and format",
    buffer: "Working capital: every tonne sitting in a stockpile or on a ship is cash",
    coordinates: "Sets the rhythm of the whole chain once a month. Each site then plans its own week and day inside that envelope, and exceptions come back up when a buffer gets thin.",
    systems: "SAP S/4HANA or Oracle, IBP or Kinaxis for S&OP, treasury and LME trading systems",
  },
  {
    id: "logistics",
    name: "Logistics control tower",
    sub: "Weekly rail, port, and vessel plan",
    site: "Head office · shipping desk",
    box: { x: 20, y: 64, w: 680, h: 34 },
    units: ["Rail plan from mine to refinery", "Port stock and vessel nominations", "Charter and freight contracts", "Vessel tracking and ETAs"],
    inputs: "Refinery output forecast, port silo level, smelter days of cover",
    outputs: "Vessel loading dates, rail slots, escalations when cover gets thin",
    buffer: "Vessel timing: ships load only when a full cargo is in the port silo",
    coordinates: "The link between bulk sites. Watches one number above all: days of alumina cover at the smelter. When a refinery trips or a ship is held, this desk moves cargoes, charters a spot vessel, or asks S&OP to buy alumina on the market.",
    systems: "Transport management, vessel tracking (AIS), port terminal system, ERP shipping",
  },
  {
    id: "mine",
    name: "Bauxite mine",
    sub: "open pit",
    site: "Site 1 · mine",
    box: { x: 20, y: 140, w: 140, h: 130 },
    units: ["Drill, blast, and strip overburden", "Excavators and haul trucks", "Crusher and blending stockpile", "Rail loadout"],
    inputs: "Diesel, explosives, the mine plan",
    outputs: "≈5,000 t/day bauxite by rail",
    buffer: "Run-of-mine and blended stockpile",
    coordinates: "Gets a monthly bauxite call-off from S&OP and rail slots from logistics. Blends ore by alumina and reactive silica so the refinery sees a steady feed.",
    systems: "Fleet management (Modular, Wenco), mine planning (Deswik), LIMS, ERP",
  },
  {
    id: "refinery",
    name: "Alumina refinery",
    sub: "Bayer process",
    site: "Site 2 · refinery",
    box: { x: 200, y: 140, w: 150, h: 130 },
    units: ["Grinding and digestion in hot caustic soda", "Clarification: red mud separated and washed", "Precipitation of gibbsite", "Calcination at ≈1,000 °C to alumina"],
    inputs: "≈2.4 t bauxite plus caustic, steam, and gas per tonne of alumina",
    outputs: "≈2,000 t/day smelter-grade alumina",
    buffer: "Bauxite stock on the way in",
    coordinates: "Runs flat out; calciners and digestion set the ceiling. When the port silo is full it has to slow down, and when a calciner trips the next vessel waits longer for a full cargo.",
    systems: "Refinery DCS, mass balance and shift log, LIMS (LabWare), MES",
  },
  {
    id: "port",
    name: "Export port",
    sub: "silos and ship loader",
    site: "Site 3 · port",
    box: { x: 390, y: 140, w: 110, h: 130 },
    units: ["Alumina storage silos", "Conveyors and ship loader", "Berth"],
    inputs: "Alumina by conveyor from the refinery",
    outputs: "One full vessel when a cargo is ready",
    buffer: "Port alumina silo",
    coordinates: "Vessel nominations are made against port stock. A ship loads only when a full cargo is in the silo, so refinery hiccups show up as late departures.",
    systems: "Terminal operating system, logistics scheduler, ERP shipping documents",
  },
  {
    id: "smelter",
    name: "Smelter potlines",
    sub: "Hall-Héroult · 300 pots",
    site: "Site 4 · smelter",
    box: { x: 710, y: 140, w: 160, h: 130 },
    units: ["Potlines: 300 cells at 420 kA", "Dry scrubbers feeding alumina to the pots", "Anode change and tapping crews", "Rectifiers"],
    inputs: "1.92 t alumina, ≈0.42 t carbon, ≈13.5 MWh per tonne of metal",
    outputs: "≈960 t/day liquid aluminum",
    buffer: "Alumina silo, counted in days of cover",
    coordinates: "Cannot stop: frozen pots take months and millions to restart. Alumina cover, power contracts, and anode supply are all planned around keeping the potline flat. Curtailment requests come from the grid operator.",
    systems: "Pot control (L2), potline SCADA and historian, potroom MES, energy management",
  },
  {
    id: "power",
    name: "Power",
    sub: "≈540 MW, 24/7",
    site: "Site 4 · power supply",
    box: { x: 710, y: 320, w: 76, h: 70 },
    units: ["Captive power plant or long-term grid contract", "Rectifiers turning AC into ≈420 kA DC"],
    inputs: "Gas, coal, hydro, or grid power",
    outputs: "≈13 GWh a day of DC power",
    buffer: "None: power cannot be stored at this scale",
    coordinates: "Power is 30–40% of smelter cost. Demand-response curtailments are agreed with the grid operator and turn straight into less metal.",
    systems: "Energy management system, grid operator dispatch, rectifier control",
  },
  {
    id: "carbon",
    name: "Carbon",
    sub: "anodes",
    site: "Site 4 · carbon plant",
    box: { x: 794, y: 320, w: 76, h: 70 },
    units: ["Paste plant: petroleum coke plus pitch", "Ring baking furnace, about two weeks per cycle", "Rodding shop"],
    inputs: "Calcined coke and pitch, mostly imported",
    outputs: "≈400 t/day of baked, rodded anodes",
    buffer: "Baked anode stock",
    coordinates: "Anode production is planned weeks ahead of the anode change schedule, so a baking furnace problem is visible long before the pots feel it.",
    systems: "Baking furnace control, anode tracking in MES, LIMS",
  },
  {
    id: "casthouse",
    name: "Casthouse",
    sub: "alloy and DC cast",
    site: "Site 4 · casthouse",
    box: { x: 900, y: 140, w: 120, h: 130 },
    units: ["Holding furnaces: alloying, fluxing", "DC casters", "Homogenizing and sawing for billet"],
    inputs: "Crucibles of liquid metal, alloying elements, remelt scrap",
    outputs: "Rolling slab for the mill, extrusion billet for customers",
    buffer: "None for liquid metal: whatever is tapped is cast the same day",
    coordinates: "Turns the S&OP product mix into a daily cast plan by alloy and format. When the rolling mill stops, it can shift the mix toward billet.",
    systems: "Casthouse MES, spectrometer and LIMS, caster L2 recipes",
  },
  {
    id: "mill",
    name: "Rolling mill",
    sub: "hot and cold rolling",
    site: "Site 5 · rolling mill",
    box: { x: 1050, y: 140, w: 130, h: 130 },
    units: ["Slab yard", "Preheat furnaces", "Hot mill", "Cold mill and finishing"],
    inputs: "Slab by rail, two days from the casthouse",
    outputs: "Coil for can, auto, and building customers",
    buffer: "Slab yard",
    coordinates: "Usually a separate site, sometimes a separate company. It pulls slab against its own order book; when it stops, slab piles up and the casthouse has to react.",
    systems: "Rolling MES (PSI Metals, Opcenter), mill L2 models, ERP",
  },
  {
    id: "extrusion",
    name: "Extruders",
    sub: "customer presses",
    site: "Customers",
    box: { x: 1050, y: 320, w: 130, h: 70 },
    units: ["Billet bundles by truck", "Extrusion presses at customers", "Ageing ovens"],
    inputs: "Billet bundles with cast certificates",
    outputs: "Window frames, car parts, profiles",
    buffer: "Customer billet stock",
    coordinates: "Billet is mostly sold to independent extruders on monthly contracts plus spot. It is the casthouse's release valve when the mill is down.",
    systems: "Customer ERP, order portal, certificates",
  },
];

const drillDown: Partial<Record<NodeId, { anchor: string; label: string }>> = {
  smelter: { anchor: "smelter-twin", label: "smelter" },
  power: { anchor: "smelter-twin", label: "smelter" },
  carbon: { anchor: "smelter-twin", label: "smelter" },
  casthouse: { anchor: "casthouse-twin", label: "casthouse" },
  mill: { anchor: "mill-twin", label: "rolling mill" },
  extrusion: { anchor: "extrusion-twin", label: "extrusion" },
};

const byId = Object.fromEntries(facilities.map((f) => [f.id, f])) as Record<NodeId, Facility>;
const cx = (b: Box) => b.x + b.w / 2;

type Flow = { id: string; points: [number, number][]; amount: (d: ChainDay) => number; ref: number; color: string; label: string };

const flows: Flow[] = [
  { id: "rail", points: [[160, 205], [200, 205]], amount: (d) => d.rail, ref: 5000, color: INK, label: "bauxite · rail" },
  { id: "conveyor", points: [[350, 205], [390, 205]], amount: (d) => d.refOut, ref: 2000, color: INK, label: "alumina" },
  { id: "liquid", points: [[870, 205], [900, 205]], amount: (d) => d.metal, ref: 960, color: ACCENT, label: "metal" },
  { id: "slab", points: [[1020, 205], [1050, 205]], amount: (d) => d.slab, ref: 600, color: INK, label: "slab · rail" },
  { id: "billet", points: [[960, 270], [960, 355], [1050, 355]], amount: (d) => d.billet, ref: 400, color: SEA, label: "billet · truck" },
  { id: "power", points: [[748, 320], [748, 270]], amount: (d) => d.metal, ref: 960, color: ACCENT, label: "" },
  { id: "anodes", points: [[832, 320], [832, 270]], amount: (d) => d.metal, ref: 960, color: INK, label: "" },
  { id: "coils", points: [[1180, 205], [1192, 205], [1192, 396]], amount: (d) => d.millOut, ref: 600, color: INK, label: "" },
];

const FLOW_PX_PER_DAY = 64;
const FLOW_DOT_SPACING = 10;

function pathLength(points: [number, number][]): number {
  return points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0);
}

const MONO_CHAR_WIDTH = 0.6;

function wrapMono(text: string, maxWidth: number, fontSize: number): string[] {
  const maxChars = Math.max(1, Math.floor(maxWidth / (fontSize * MONO_CHAR_WIDTH)));
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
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

const PORT_BERTH: [number, number] = [520, 186];
const SMELTER_JETTY: [number, number] = [696, 186];

function shipPosition(plan: ChainPlan, ship: number, t: number): { at: [number, number]; laden: boolean; delayed: boolean } {
  const v = plan.voyages.find((x) => x.ship === ship && t >= x.load && t < x.back);
  if (!v) return { at: [PORT_BERTH[0], PORT_BERTH[1] + ship * 14], laden: false, delayed: false };
  if (t < v.depart) return { at: PORT_BERTH, laden: true, delayed: false };
  if (t < v.arrive) {
    const p = (t - v.depart) / (v.arrive - v.depart);
    return { at: [PORT_BERTH[0] + (SMELTER_JETTY[0] - PORT_BERTH[0]) * p, 200], laden: true, delayed: v.delayed };
  }
  if (t < v.unloaded) return { at: SMELTER_JETTY, laden: true, delayed: false };
  const p = (t - v.unloaded) / (v.back - v.unloaded);
  return { at: [SMELTER_JETTY[0] - (SMELTER_JETTY[0] - PORT_BERTH[0]) * p, 244], laden: false, delayed: false };
}

const kt = (v: number) => `${(v / 1000).toFixed(v >= 100_000 ? 0 : 1)} kt`;

function gaugeFor(id: NodeId, d: ChainDay): { label: string; value: number; cap: number; warn: boolean } | null {
  if (id === "mine") return { label: `stockpile ${kt(d.mineStock)}`, value: d.mineStock, cap: caps.mine, warn: d.mineStock >= caps.mine - 1 };
  if (id === "refinery") return { label: `bauxite ${kt(d.refBauxite)}`, value: d.refBauxite, cap: caps.refinery, warn: d.refOut < d.refCap - 1 };
  if (id === "port") return { label: `silo ${kt(d.portStock)}`, value: d.portStock, cap: caps.port, warn: d.portStock >= caps.port - 1 };
  if (id === "smelter") {
    const cover = d.silo / aluminaDemand;
    return { label: `alumina ${cover.toFixed(1)} days`, value: d.silo, cap: caps.silo, warn: cover < 5 };
  }
  if (id === "mill") return { label: `slab yard ${kt(d.slabStock)}`, value: d.slabStock, cap: caps.slab, warn: d.millCap === 0 };
  return null;
}

function rateFor(id: NodeId, d: ChainDay): string {
  const r = (v: number) => `${Math.round(v).toLocaleString()} t/d`;
  if (id === "mine") return r(d.mineOut);
  if (id === "refinery") return r(d.refOut);
  if (id === "smelter") return r(d.metal);
  if (id === "casthouse") return `${r(d.slab)} slab`;
  if (id === "mill") return `${r(d.millOut)} coil`;
  if (id === "extrusion") return `${r(d.billet)} billet`;
  if (id === "power") return d.metal < 900 ? "curtailed" : "";
  return "";
}

const speeds = [
  { label: "0.5×", daysPerSecond: 0.25 },
  { label: "1×", daysPerSecond: 0.5 },
  { label: "3×", daysPerSecond: 1.5 },
  { label: "10×", daysPerSecond: 5 },
] as const;

const cadence: [string, string, string][] = [
  ["Monthly", "Group ERP · S&OP", "Rate per site, call-offs, product mix, hedges"],
  ["Weekly", "Logistics control tower", "Rail slots, vessel loading dates, port stock"],
  ["Daily", "Site MES at each facility", "Mine blend, refinery rate, tapping list, cast plan, rolling schedule"],
  ["Shift", "Control rooms", "Setpoints, crews, maintenance windows"],
  ["Seconds", "L1/L2 control", "Pot voltage, digester temperature, caster speed, mill gauge"],
];

export function AluminumChainTwin({ onOpenTwin }: { onOpenTwin?: (anchor: string) => void } = {}) {
  const [scenario, setScenario] = useState<ChainScenario>(defaultChainScenario);
  const plan = useMemo(() => buildChainPlan(scenario), [scenario]);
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

  const set = <K extends keyof ChainScenario>(key: K, value: ChainScenario[K]) => setScenario((prev) => ({ ...prev, [key]: value }));
  const dayIndex = Number.isFinite(t) ? Math.max(0, Math.min(Math.floor(t), HORIZON_DAYS - 1)) : 0;
  const day = plan.days[dayIndex];
  const alerts = alertsFor(plan, dayIndex);
  const detail = selected ? byId[selected] : null;
  const cover = day.silo / aluminaDemand;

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
        <span className="font-mono text-[0.7rem] text-muted uppercase">60-day plan · 5 sites</span>
      </div>

      <Plant3D build={buildChain3D} state={{ plan, t }} selected={selected} onPick={(id) => setSelected((prev) => (prev === id ? null : (id as NodeId)))} target={[88, -2]} plantWidth={198} ground={[224, 80]} />

      <div className="min-w-0 max-w-full overflow-x-auto border border-line bg-[#f9f9f9]">
        <svg viewBox="0 0 1200 430" className="block h-auto w-full min-w-[64rem]" role="img" aria-label="Aluminum value chain twin: mine, refinery, port, shipping, smelter, casthouse, rolling mill, and extrusion">
          <defs>
            <marker id="act-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill="#8a8582" />
            </marker>
          </defs>

          <rect x={500} y={150} width={210} height={110} fill="#eaf3f8" />
          <text x={605} y={166} textAnchor="middle" className="fill-[#5aa3c7] font-mono text-[9px] uppercase">
            sea leg · {14}-day voyage
          </text>
          <path d="M520,200 H696" stroke={SEA} strokeDasharray="4 4" />
          <path d="M696,244 H520" stroke={SEA} strokeDasharray="2 5" opacity={0.6} />
          <text x={605} y={258} textAnchor="middle" className="fill-[#5aa3c7] font-mono text-[8px] uppercase">
            ballast return
          </text>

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

          {(["mine", "refinery", "port", "smelter", "casthouse", "mill"] as const).map((id) => (
            <path key={`erp-${id}`} d={`M${cx(byId[id].box)},54 V140`} stroke={ACCENT} strokeDasharray="3 3" opacity={0.45} />
          ))}
          {(["mine", "refinery", "port"] as const).map((id) => (
            <circle key={`log-${id}`} cx={cx(byId[id].box)} cy={98} r={2.5} fill={ACCENT} />
          ))}
          <circle cx={cx(byId.smelter.box)} cy={98} r={2.5} fill={ACCENT} />
          <path d={`M700,81 H${cx(byId.smelter.box)} V140`} stroke={ACCENT} strokeDasharray="3 3" opacity={0.45} fill="none" />

          {flows.map((f) => (
            <polyline key={f.id} points={f.points.map((p) => p.join(",")).join(" ")} fill="none" stroke="#8a8582" strokeWidth={1.2} markerEnd="url(#act-arrow)" />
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
              const gauge = gaugeFor(f.id, day);
              const rate = rateFor(f.id, day);
              const small = f.box.h < 100;
              const stopped = (f.id === "mill" && day.millCap === 0) || (f.id === "smelter" && day.starved);
              const subLines = wrapMono(f.sub, f.box.w - 20, 8.5);
              const shift = (subLines.length - 1) * 10;
              return (
                <g key={f.id} className="cursor-pointer" onClick={() => setSelected(on ? null : f.id)}>
                  <rect x={f.box.x} y={f.box.y} width={f.box.w} height={f.box.h} fill={on ? INK : "#ffffff"} stroke={stopped ? "#d11a1a" : on ? INK : LINE} strokeWidth={stopped ? 1.8 : 1} />
                  <text x={f.box.x + 10} y={f.box.y + 18} className={`text-[11px] ${on ? "fill-white" : "fill-foreground"}`}>
                    {f.name}
                  </text>
                  <text y={f.box.y + 31} className={`font-mono text-[8.5px] ${on ? "fill-white/70" : "fill-muted"}`}>
                    {subLines.map((line, i) => (
                      <tspan key={line} x={f.box.x + 10} dy={i ? 10 : 0}>
                        {line}
                      </tspan>
                    ))}
                  </text>
                  {!small ? (
                    <text x={f.box.x + 10} y={f.box.y + 46 + shift} className={`font-mono text-[8px] uppercase ${on ? "fill-white/60" : "fill-muted"}`}>
                      {f.site}
                    </text>
                  ) : null}
                  {rate ? (
                    <text x={f.box.x + 10} y={f.box.y + (small ? 50 : 72) + shift} className={`font-mono text-[10px] ${on ? "fill-white" : stopped ? "fill-[#d11a1a]" : "fill-accent"}`}>
                      {rate}
                    </text>
                  ) : null}
                  {gauge ? (
                    <g>
                      <text x={f.box.x + 10} y={f.box.y + f.box.h - 24} className={`font-mono text-[8.5px] ${on ? "fill-white/80" : gauge.warn ? "fill-[#d11a1a]" : "fill-muted"}`}>
                        {gauge.label}
                      </text>
                      <rect x={f.box.x + 10} y={f.box.y + f.box.h - 16} width={f.box.w - 20} height={7} fill={on ? "#3a3836" : "#eeecea"} />
                      <rect
                        x={f.box.x + 10}
                        y={f.box.y + f.box.h - 16}
                        width={Math.max(0, Math.min(1, gauge.value / gauge.cap)) * (f.box.w - 20)}
                        height={7}
                        fill={gauge.warn ? "#d11a1a" : f.id === "smelter" || f.id === "port" ? SEA : "#8a8582"}
                      />
                    </g>
                  ) : null}
                  {!small && f.id !== "port" ? (
                    <text x={f.box.x + f.box.w - 10} y={f.box.y + 18} textAnchor="end" className={`font-mono text-[8px] uppercase ${on ? "fill-white/60" : "fill-muted"}`}>
                      MES
                    </text>
                  ) : null}
                </g>
              );
            })}

          {flows
            .filter((f) => f.label)
            .map((f) => {
              const [x, y] = along(f.points, f.points.length > 2 ? 0.75 : 0.5);
              return (
                <text key={`l-${f.id}`} x={x} y={y + (f.points.length > 2 ? -6 : 16)} textAnchor="middle" className="fill-muted font-mono text-[7.5px] uppercase">
                  {f.label}
                </text>
              );
            })}

          {[0, 1].map((ship) => {
            const s = shipPosition(plan, ship, t);
            return (
              <g key={ship} transform={`translate(${s.at[0]},${s.at[1]})`}>
                <path d="M-14,-3 L14,-3 L10,5 L-10,5 Z" fill={s.laden ? INK : "#ffffff"} stroke={INK} />
                {s.laden ? <rect x={-8} y={-8} width={14} height={5} fill={SEA} /> : null}
                <text y={-11} textAnchor="middle" className={`font-mono text-[8px] uppercase ${s.delayed ? "fill-[#d11a1a]" : "fill-foreground"}`}>
                  V{ship + 1}
                  {s.delayed ? " · held" : ""}
                </text>
              </g>
            );
          })}

          <text x={1115} y={410} textAnchor="middle" className="fill-muted font-mono text-[8px] uppercase">
            can · auto · building · profiles
          </text>
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-faint uppercase">
        <Swatch color={ACCENT}>coordination layer · liquid metal and power</Swatch>
        <Swatch color={INK}>bulk material flow</Swatch>
        <Swatch color={SEA}>alumina at sea and in silos · billet</Swatch>
        <Swatch color="#d11a1a">buffer critical or unit stopped</Swatch>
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
                  className={`${buttonBase} mt-4 bg-foreground text-background hover:bg-accent hover:border-accent`}
                >
                  Open the {drillDown[detail.id]!.label} twin ↓
                </button>
              ) : null}
            </>
          ) : (
            <>
              <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-accent uppercase">How the chain is coordinated</p>
              <p className="mt-3 text-sm leading-relaxed text-foreground">
                Five sites, each with its own MES and control rooms, are tied together by stockpiles, a shipping leg, and two planning layers. The smelter cannot stop, so every other plan is built to keep its alumina silo from running dry.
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
            <Stat value={`${cover.toFixed(1)} days`} label="smelter alumina cover today" accent={cover < 5} />
            <Stat value={`${Math.round(day.metal).toLocaleString()} t`} label="metal made today" accent={day.starved} />
            <Stat value={kt(day.portStock)} label="alumina waiting at port" />
            <Stat value={kt(day.slabStock)} label="slab in the mill yard" accent={day.millCap === 0} />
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
              <p className="mt-2 text-sm text-faint">Steady state: every site is inside its plan, and no buffer needs attention.</p>
            )}
          </div>
          <BufferChart plan={plan} t={t} onSeek={setT} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="grid content-start gap-4 border border-line bg-surface p-4">
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Disruptions</p>
          <Toggle checked={scenario.refineryOutage} onChange={(v) => set("refineryOutage", v)}>
            Refinery calciner outage · days {windows.refineryOutage[0] + 1}–{windows.refineryOutage[1]}
          </Toggle>
          <Toggle checked={scenario.vesselDelay} onChange={(v) => set("vesselDelay", v)}>
            Vessel held {DELAY_DAYS} days by weather · after day {windows.vesselDelayFrom}
          </Toggle>
          <Toggle checked={scenario.curtailment} onChange={(v) => set("curtailment", v)}>
            Grid curtailment 15% · days {windows.curtailment[0] + 1}–{windows.curtailment[1]}
          </Toggle>
          <Toggle checked={scenario.millOutage} onChange={(v) => set("millOutage", v)}>
            Rolling mill outage · days {windows.millOutage[0] + 1}–{windows.millOutage[1]}
          </Toggle>
          <p className="mt-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Planning levers</p>
          <Lever label="Smelter alumina safety stock" value={scenario.coverDays} min={3} max={25} unit=" days" onChange={(v) => set("coverDays", v)} />
          <Lever label="Vessel size" value={scenario.vessel} min={30} max={70} step={5} unit=" kt" onChange={(v) => set("vessel", v)} />
          <Lever label="Mine output" value={scenario.mineRate} min={4000} max={6000} step={100} unit=" t/d" onChange={(v) => set("mineRate", v)} />
          <Lever label="Billet share of metal" value={scenario.billetShare} min={0} max={70} step={5} unit="%" onChange={(v) => set("billetShare", v)} />
          <button type="button" onClick={() => setScenario(defaultChainScenario)} className={`${buttonBase} bg-surface text-muted hover:border-foreground hover:text-foreground`}>
            Reset scenario
          </button>
        </div>
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <Stat value={`${Math.round(plan.kpis.metal / 1000).toLocaleString()} kt`} label="metal over 60 days" />
            <Stat value={`${Math.round(plan.kpis.lost).toLocaleString()} t`} label="metal lost vs. plan" accent={plan.kpis.lost > 1} />
            <Stat value={`${plan.kpis.starvedDays}`} label="days pots starved of alumina" accent={plan.kpis.starvedDays > 0} />
            <Stat value={`${plan.kpis.minCover.toFixed(1)} days`} label="lowest alumina cover" accent={plan.kpis.minCover < 5} />
            <Stat value={kt(plan.kpis.peakSlab)} label="peak slab in mill yard" />
            <Stat value={`${plan.kpis.vessels}`} label="vessels discharged" />
          </div>
          <p className="text-sm leading-relaxed text-faint">
            Each site runs its own plan, but they share buffers. A refinery outage does not hurt the smelter for weeks: it shows up as a vessel that waits longer for a full cargo, and only then as a falling silo at the smelter. Turn on the refinery outage and the vessel delay together, then cut the safety stock, to see the
            point where the logistics desk and S&amp;OP have to step in. The rolling mill outage shows the same thing downstream: slab piles up because the potline cannot slow down to match.
          </p>
        </div>
      </div>
    </div>
  );
}

function BufferChart({ plan, t, onSeek }: { plan: ChainPlan; t: number; onSeek: (t: number) => void }) {
  const W = 760;
  const H = 170;
  const x0 = 40;
  const top = 14;
  const bottom = H - 22;
  const maxKt = 150;
  const x = (d: number) => x0 + (d / HORIZON_DAYS) * (W - x0 - 10);
  const y = (v: number) => bottom - (Math.min(v, maxKt * 1000) / (maxKt * 1000)) * (bottom - top);
  const line = (get: (d: ChainDay) => number) => plan.days.map((d, i) => `${i ? "L" : "M"}${x(d.day + 0.5).toFixed(1)},${y(get(d)).toFixed(1)}`).join(" ");
  const s = plan.scenario;
  const shades: [number, number, string][] = [
    ...(s.refineryOutage ? [[windows.refineryOutage[0], windows.refineryOutage[1], "refinery"] as [number, number, string]] : []),
    ...(s.curtailment ? [[windows.curtailment[0], windows.curtailment[1], "curtail"] as [number, number, string]] : []),
    ...(s.millOutage ? [[windows.millOutage[0], windows.millOutage[1], "mill"] as [number, number, string]] : []),
  ];
  const fiveDays = 5 * aluminaDemand;

  return (
    <div className="border border-line bg-surface p-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[0.65rem] tracking-[-0.015rem] text-muted uppercase">
        <span>Buffers over 60 days · click to jump</span>
        <Swatch color={SEA}>smelter alumina silo</Swatch>
        <Swatch color="#8a8582">port silo</Swatch>
        <Swatch color={INK}>mill slab yard</Swatch>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-2 block h-auto w-full cursor-pointer"
        role="img"
        aria-label="Inventory buffers over 60 days"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const px = ((e.clientX - r.left) / r.width) * W;
          onSeek(Math.max(0, Math.min(HORIZON_DAYS - 0.01, ((px - x0) / (W - x0 - 10)) * HORIZON_DAYS)));
        }}
      >
        {shades.map(([a, b, k]) => (
          <rect key={k} x={x(a)} y={top} width={x(b) - x(a)} height={bottom - top} fill="#fff1e8" />
        ))}
        {[0, 50, 100, 150].map((v) => (
          <g key={v}>
            <path d={`M${x0},${y(v * 1000)} H${W - 10}`} stroke="#eeecea" />
            <text x={x0 - 6} y={y(v * 1000) + 3} textAnchor="end" className="fill-muted font-mono text-[8px]">
              {v} kt
            </text>
          </g>
        ))}
        <path d={`M${x0},${y(fiveDays)} H${W - 10}`} stroke="#d11a1a" strokeDasharray="3 3" opacity={0.6} />
        <text x={W - 12} y={y(fiveDays) - 3} textAnchor="end" className="fill-[#d11a1a] font-mono text-[8px] uppercase">
          5 days of smelter cover
        </text>
        {[0, 10, 20, 30, 40, 50, 60].map((d) => (
          <text key={d} x={x(d)} y={H - 6} textAnchor="middle" className="fill-muted font-mono text-[8px]">
            {d === 0 ? "day 1" : d}
          </text>
        ))}
        <path d={line((d) => d.portStock)} fill="none" stroke="#8a8582" strokeWidth={1.3} />
        <path d={line((d) => d.slabStock)} fill="none" stroke={INK} strokeWidth={1.3} />
        <path d={line((d) => d.silo)} fill="none" stroke={SEA} strokeWidth={2} />
        {plan.voyages
          .filter((v) => v.arrive >= 0 && v.arrive < HORIZON_DAYS)
          .map((v) => (
            <text key={`${v.ship}-${v.arrive}`} x={x(v.arrive + 0.5)} y={top + 8} textAnchor="middle" className={`font-mono text-[8px] ${v.delayed ? "fill-[#d11a1a]" : "fill-[#5aa3c7]"}`}>
              ▼V{v.ship + 1}
            </text>
          ))}
        {plan.days
          .filter((d) => d.starved)
          .map((d) => (
            <rect key={d.day} x={x(d.day)} y={bottom - 4} width={x(1) - x(0)} height={4} fill="#d11a1a" />
          ))}
        <path d={`M${x(t)},${top} V${bottom}`} stroke={ACCENT} strokeWidth={1.5} />
      </svg>
    </div>
  );
}
