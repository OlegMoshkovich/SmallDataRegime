"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ALG_DRI,
  ALG_MELT,
  DRI_MODULE2_2025,
  GROUP_CRUDE_2025,
  HORIZON_DAYS,
  ISK_RATE,
  ISKENDERUN_RATED,
  OSM_RATE,
  buildTosyaliPlan,
  caps,
  defaultTosyaliScenario,
  scrapDaysOf,
  scrapNeed,
  tosyaliAlerts,
  windows,
  type TosyaliDay,
  type TosyaliPlan,
  type TosyaliScenario,
} from "@/lib/tosyali-chain-sim";
import { GlossaryText } from "@/components/glossary-tooltip";
import { Lever, Stat, Swatch, Toggle, buttonBase } from "@/components/twin-kit";
import { Plant3D } from "@/components/plant-3d";
import { buildTosyaliChain3D } from "@/components/tosyali-chain-3d";
import { buildTosyaliFacility3D } from "@/components/tosyali-facility-3d";
import { buildQuantumMeltshop3D } from "@/components/quantum-meltshop-3d";
import { QuantumMeltshopPanel } from "@/components/quantum-meltshop-panel";
import { advance, create as createMeltshop, type MeltState } from "@/lib/meltshop-twin";
import { TosyaliInnerDiagram, innerMap, innerProcess, type TosyaliFacilityId } from "@/components/tosyali-inner";

type NodeId = TosyaliFacilityId;

function quantumProcessId(id: string) {
  if (id === "scrap") return "isk-scrap";
  if (id === "f1" || id === "f2" || id === "ladles") return "isk-eaf";
  if (id === "caster") return "isk-cast";
  if (id === "slabs") return "isk-slab";
  return id;
}

function quantumUnitId(id: string | null) {
  if (id === "isk-scrap") return "scrap";
  if (id === "isk-eaf") return "f1";
  if (id === "isk-cast") return "caster";
  if (id === "isk-slab") return "slabs";
  return id;
}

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
  importance: 1 | 2 | 3 | 4 | 5;
};

const ACCENT = "#FF5C00";
const INK = "#101010";
const LINE = "#bdb8b5";

const facilities: Facility[] = [
  {
    id: "erp",
    name: "Group ERP · S&OP",
    sub: "SAP S/4HANA · one plan across the works",
    site: "Holding",
    box: { x: 16, y: 12, w: 1208, h: 38 },
    units: ["Monthly rate for İskenderun, Osmaniye, and Algeria", "Scrap, pellet, and DRI call-offs", "Order book by coil, bar, pipe, and coating", "Group inventory and quality records"],
    process: "orders · rate · mix",
    inputs: "Sales orders, site capacities, stock at every works",
    outputs: "Melt rate per site, DRI share, finishing and export mix",
    buffer: "Working capital in scrap, slabs, billets, and coils",
    coordinates: "SAP S/4HANA went live at the start of 2023. S&OP sets the monthly envelope; each works then plans its heats, casts, and campaigns inside that envelope.",
    systems: "SAP S/4HANA, production planning, variant pricing",
    importance: 5,
  },
  {
    id: "logistics",
    name: "Raw-material and shipping desk",
    sub: "Scrap cargoes, pellet feed, coil and bar dispatch",
    site: "Group logistics",
    box: { x: 16, y: 56, w: 720, h: 32 },
    units: ["Scrap vessel nominations for the Turkish yards", "Pellet and ore feed for the Algeria DRI modules", "Coil, bar, and pipe shipping, including EU exports"],
    process: "vessels · yards · dispatch",
    inputs: "Melt plan, yard cover, finishing orders",
    outputs: "Daily receipts into the scrap and pellet yards",
    buffer: "Scrap yard, counted in days of melt cover",
    coordinates: "Watches days of scrap cover. A held cargo does not stop the EAFs at once; the yard is drawn down, and only then is the charge cut.",
    systems: "Transport management, yard system, ERP shipping",
    importance: 4,
  },
  {
    id: "pellet",
    name: "Algeria pellet",
    sub: "feed for MIDREX",
    site: "Tosyalı Algérie",
    box: { x: 16, y: 132, w: 164, h: 128 },
    units: ["Pellet feed stock", "Pellet plant", "Conveying to the DRI modules"],
    process: "ore · pellet · stock",
    inputs: "Iron ore and pellet feed for the DRI route",
    outputs: "Pellets to the MIDREX modules",
    buffer: "Pellet stock ahead of the shafts",
    coordinates: "Keeps the DRI modules on a steady feed. A pellet shortfall shows up as a slower shaft, then as less hot DRI at the EAF.",
    systems: "Pellet plant control, yard system, LIMS",
    importance: 3,
  },
  {
    id: "dri",
    name: "MIDREX DRI",
    sub: "module 2 · 2.43 Mt in 2025",
    site: "Tosyalı Algérie",
    box: { x: 240, y: 132, w: 170, h: 128 },
    units: ["MIDREX shafts supplied with Paul Wurth", "Hot DRI conveyed into the EAF", "DRI stock for a short shaft upset"],
    process: "shaft · hot DRI · gas",
    inputs: "Pellets and reducing gas",
    outputs: `≈${ALG_DRI.toLocaleString()} t/day planning rate, from the 2025 module-2 output`,
    buffer: "Hot DRI, held only briefly",
    coordinates: "Hot DRI is conveyed into the EAF. Module 2 produced 2.43 million tonnes in 2025. When the shaft slows, the meltshop raises the scrap share.",
    systems: "MIDREX Level 2, Paul Wurth, DRI handling",
    importance: 5,
  },
  {
    id: "algeria",
    name: "Algeria EAF and mills",
    sub: "DRI-EAF · long and flat",
    site: "Tosyalı Algérie",
    box: { x: 470, y: 132, w: 180, h: 128 },
    units: ["EAF charged with hot DRI and scrap", "Ladle furnaces", "Long and flat rolling"],
    process: "EAF · cast · roll",
    inputs: "Hot DRI, scrap, power",
    outputs: "Long products and hot-rolled coil",
    buffer: "DRI and scrap at the meltshop",
    coordinates: "Runs the DRI-EAF route. The charge mix sets metallic yield, kWh/t, and chemistry. EU exports of finished sheet started from this works in 2026.",
    systems: "Meltshop Level 2, caster and mill control, MES",
    importance: 4,
  },
  {
    id: "algalgav",
    name: "Algeria galvanizing",
    sub: "sheet · started 2026",
    site: "Tosyalı Algérie",
    box: { x: 710, y: 132, w: 168, h: 128 },
    units: ["Galvanizing line", "Finished-coil store", "Export preparation"],
    process: "galv · coil · export",
    inputs: "Cold or hot substrate from the Algeria mills",
    outputs: "Galvanized sheet, including the EU export book",
    buffer: "Finished coil before dispatch",
    coordinates: "The line started in 2026. It pulls coil against the export book; when it stops, Algeria ships more uncoated coil.",
    systems: "Coating Level 2, quality, ERP shipping",
    importance: 3,
  },
  {
    id: "scrap",
    name: "Scrap yard",
    sub: "Türkiye melt feed",
    site: "Türkiye yards",
    box: { x: 16, y: 328, w: 150, h: 128 },
    units: ["Imported and domestic scrap", "Sorting and grading", "Bays for İskenderun and Osmaniye"],
    process: "scrap · grade · bay",
    inputs: "Scrap cargoes against the melt plan",
    outputs: "Graded scrap to the Quantum furnaces and Osmaniye",
    buffer: "Days of scrap cover",
    coordinates: "Feeds both Turkish melt routes. Cover under a few days is the signal back to the raw-material desk.",
    systems: "Scrap-yard management, ERP purchasing",
    importance: 5,
  },
  {
    id: "iskenderun",
    name: "İskenderun Quantum",
    sub: "flat works · 4 Mt/y rated",
    site: "İskenderun",
    box: { x: 222, y: 328, w: 168, h: 128 },
    units: ["Quantum arc furnaces", "Primetals Level 2, charging, oxygen", "Caster cutting slabs"],
    process: "scrap · EAF · slab",
    inputs: "Scrap, power, oxygen",
    outputs: `≈${ISK_RATE.toLocaleString()} t/day planning rate, inside the 4 Mt/y rating`,
    buffer: "None for liquid steel: a stopped caster backs up the meltshop",
    coordinates: "Commissioned in 2023. The Quantum furnaces set the flat-works rate. A caster stop leaves liquid steel with nowhere to go.",
    systems: "Primetals Level 2, scrap-yard management, charging, oxygen injection",
    importance: 5,
  },
  {
    id: "flatmill",
    name: "İskenderun flat mill",
    sub: "slab to coil",
    site: "İskenderun",
    box: { x: 446, y: 328, w: 162, h: 128 },
    units: ["Slab yard", "Hot strip mill", "Coil store for Toyo, pipe, and dispatch"],
    process: "reheat · stands · coil",
    inputs: "Slabs from the İskenderun caster",
    outputs: "Hot-rolled coil",
    buffer: "Slab yard",
    coordinates: "Pulls slabs against the flat book. A mill stop fills the slab yard because the Quantum furnaces cannot simply pause.",
    systems: "Mill Level 2, rolling MES, ERP",
    importance: 4,
  },
  {
    id: "osmaniye",
    name: "Osmaniye · Sarıseki",
    sub: "bar, rebar, rod, pipe",
    site: "Osmaniye · Sarıseki",
    box: { x: 16, y: 492, w: 220, h: 100 },
    units: ["Osmaniye melt and long rolling", "Sarıseki: three ladle furnaces", "Seven-strand caster, SMS Level 2"],
    process: "EAF · LF · strand",
    inputs: "Scrap, power",
    outputs: "Merchant bar, rebar, wire rod, and pipe feedstock",
    buffer: "Billet stock",
    coordinates: "Sarıseki runs SMS Level 2 on three ladle furnaces and a seven-strand caster, with electrode regulation, temperature tracking, and slice-by-slice quality prediction.",
    systems: "SMS Level 2, ladle furnace control, long-product MES",
    importance: 4,
  },
  {
    id: "toyo",
    name: "Tosyalı Toyo",
    sub: "cold, galv, tin",
    site: "Osmaniye, Türkiye",
    box: { x: 664, y: 328, w: 156, h: 128 },
    units: ["Cold rolling", "Galvanizing", "Tinplate"],
    process: "pickle · mill · coat",
    inputs: "Hot-rolled coil",
    outputs: "Cold-rolled, galvanized, and tinned sheet",
    buffer: "Hot-coil and finished-coil stores",
    coordinates: "Only the finished share of the flat book comes here. The rest ships as hot band. An outage stops coated sheet and leaves hot coil in the store.",
    systems: "Cold-mill and coating Level 2, quality, MES",
    importance: 4,
  },
  {
    id: "spain",
    name: "STS spiral pipe",
    sub: "Spain mill",
    site: "Spain",
    box: { x: 876, y: 328, w: 150, h: 128 },
    units: ["Spiral-pipe mill", "Coil feed", "Pipe dispatch"],
    process: "coil · spiral · pipe",
    inputs: "Coil or strip for spiral pipe",
    outputs: "Spiral pipe",
    buffer: "Coil ahead of the mill",
    coordinates: "A downstream mill, separate from the Turkish and Algerian works. It pulls coil against its own pipe orders.",
    systems: "Pipe-mill control, ERP",
    importance: 3,
  },
  {
    id: "customers",
    name: "Customers",
    sub: "domestic and export",
    site: "Dispatch",
    box: { x: 1082, y: 328, w: 142, h: 128 },
    units: ["Hot band, cold, galv, and tin", "Bar, rebar, and wire rod", "Pipe and EU sheet exports"],
    process: "coil · bar · pipe",
    inputs: "Finished steel against the order book",
    outputs: "Deliveries from Türkiye, Algeria, and Spain",
    buffer: "Finished stock at each works",
    coordinates: "Orders set the finishing share and, through S&OP, the melt rate at each works.",
    systems: "ERP shipping, customer orders",
    importance: 4,
  },
  {
    id: "solar",
    name: "Rooftop solar",
    sub: "235 MWp in 2023",
    site: "Group power",
    box: { x: 260, y: 492, w: 200, h: 100 },
    units: ["Rooftop solar, 235 MWp in 2023", "Stated path to 1.5 GWp by 2027", "EAF load against Turkish and Algerian tariffs"],
    process: "solar · grid · EAF",
    inputs: "Solar generation and grid power",
    outputs: "Power for the meltshops",
    buffer: "None: melt power is used as it is generated",
    coordinates: "Solar does not replace the grid. The planning problem is matching melt windows to solar output and the tariff.",
    systems: "Energy management, meltshop power control",
    importance: 2,
  },
  {
    id: "libya",
    name: "Libya DRI",
    sub: "Benghazi · first steel 2028",
    site: "Project",
    box: { x: 484, y: 492, w: 200, h: 100 },
    units: ["DRI complex under construction", "First production targeted for 2028"],
    process: "project · DRI",
    inputs: "Construction and commissioning plan",
    outputs: "No tonnes in this 60-day plan",
    buffer: "Not yet a producing buffer",
    coordinates: "Shown so the group chain is complete. It does not feed the EAFs inside this horizon.",
    systems: "Project controls",
    importance: 1,
  },
  {
    id: "senegal",
    name: "Senegal mill",
    sub: "rebar and wire rod · 750 kt/y",
    site: "Project",
    box: { x: 708, y: 492, w: 230, h: 100 },
    units: ["Rebar and wire-rod project", "Design rate 750 thousand tonnes a year"],
    process: "project · longs",
    inputs: "Project plan",
    outputs: "No tonnes in this 60-day plan",
    buffer: "Not yet a producing buffer",
    coordinates: "A designed long-product works, not part of the running 60-day balance.",
    systems: "Project controls",
    importance: 1,
  },
];

const byId = Object.fromEntries(facilities.map((f) => [f.id, f])) as Record<NodeId, Facility>;
const cx = (b: Box) => b.x + b.w / 2;

function ImportanceDots({ box, score, dark }: { box: Box; score: number; dark: boolean }) {
  const gap = 5.4;
  const width = gap * 4;
  const x0 = box.x + box.w - 8 - width;
  const y = box.y + 11;
  return (
    <g aria-label={`Importance ${score} of 5`}>
      <title>{`Importance ${score} of 5`}</title>
      {Array.from({ length: 5 }, (_, i) => {
        const filled = i < score;
        return (
          <circle
            key={i}
            cx={x0 + i * gap}
            cy={y}
            r={2}
            fill={filled ? (dark ? "#ffffff" : ACCENT) : dark ? "rgba(255,255,255,0.22)" : "#ece9e7"}
            stroke={filled ? (dark ? "#ffffff" : ACCENT) : dark ? "rgba(255,255,255,0.5)" : LINE}
            strokeWidth={0.6}
          />
        );
      })}
    </g>
  );
}

function OpenInside({ box, dark, onOpen }: { box: Box; dark: boolean; onOpen: () => void }) {
  const w = 46;
  const h = 12;
  const x = box.x + box.w - 6 - w;
  const y = box.y + box.h - h - 4;
  return (
    <g
      className="cursor-pointer"
      role="button"
      aria-label="Open the processes inside"
      onClick={(e) => {
        e.stopPropagation();
        onOpen();
      }}
    >
      <title>Open the processes inside</title>
      <rect x={x} y={y} width={w} height={h} fill="transparent" />
      <text x={box.x + box.w - 8} y={y + 9} textAnchor="end" className={`font-mono text-[7px] uppercase ${dark ? "fill-white" : "fill-accent"}`}>
        inside →
      </text>
    </g>
  );
}

const sites = [
  { label: "Türkiye yards", x0: 8, x1: 194 },
  { label: "İskenderun", x0: 194, x1: 636 },
  { label: "Osmaniye finishing", x0: 636, x1: 848 },
  { label: "Spain", x0: 848, x1: 1054 },
] as const;

type Flow = { id: string; points: [number, number][]; amount: (d: TosyaliDay) => number; ref: number; color: string; label: string };

const flows: Flow[] = [
  { id: "pellet", points: [[180, 196], [240, 196]], amount: (d) => d.dri * 1.45, ref: ALG_DRI * 1.45, color: INK, label: "pellet" },
  { id: "dri", points: [[410, 196], [470, 196]], amount: (d) => d.dri, ref: ALG_DRI, color: ACCENT, label: "hot DRI" },
  { id: "alg", points: [[650, 196], [710, 196]], amount: (d) => d.algCoil, ref: ALG_MELT, color: INK, label: "coil" },
  { id: "alg-ship", points: [[878, 168], [1153, 168], [1153, 328]], amount: (d) => d.algGalv + Math.max(0, d.algCoil - d.algGalv), ref: ALG_MELT, color: INK, label: "export coil" },
  { id: "scrap-isk", points: [[166, 392], [222, 392]], amount: (d) => d.iskSteel, ref: ISK_RATE, color: INK, label: "scrap" },
  { id: "slab", points: [[390, 392], [446, 392]], amount: (d) => d.slab, ref: ISK_RATE, color: ACCENT, label: "slab" },
  { id: "toyo", points: [[608, 392], [664, 392]], amount: (d) => d.flatCoil, ref: ISK_RATE, color: INK, label: "coil" },
  { id: "pipe", points: [[820, 392], [876, 392]], amount: (d) => d.pipe, ref: 1200, color: INK, label: "coil" },
  { id: "ship", points: [[1026, 392], [1082, 392]], amount: (d) => d.shipped, ref: 20000, color: INK, label: "" },
  { id: "scrap-osm", points: [[94, 456], [94, 474], [126, 474], [126, 492]], amount: (d) => d.osmSteel, ref: OSM_RATE, color: INK, label: "scrap" },
  { id: "longs", points: [[236, 542], [236, 612], [1153, 612], [1153, 456]], amount: (d) => d.longs, ref: OSM_RATE, color: INK, label: "bar and rod" },
];

const FLOW_PX_PER_DAY = 64;
const FLOW_DOT_SPACING = 10;

function pathLength(points: [number, number][]) {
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

function gaugeFor(id: NodeId, d: TosyaliDay, s: TosyaliScenario): { label: string; value: number; cap: number; warn: boolean } | null {
  if (id === "scrap") {
    const cover = scrapDaysOf(d, s);
    return { label: `scrap ${cover.toFixed(1)} days`, value: d.scrapStock, cap: caps.scrap, warn: cover < 4 };
  }
  if (id === "pellet") return { label: `pellet ${kt(d.pelletStock)}`, value: d.pelletStock, cap: caps.pellet, warn: d.pelletStock < 8_000 };
  if (id === "dri") return { label: `DRI ${kt(d.driStock)}`, value: d.driStock, cap: caps.dri, warn: d.driStock < 1_500 };
  if (id === "flatmill") return { label: `slab yard ${kt(d.slabStock)}`, value: d.slabStock, cap: caps.slab, warn: d.slabStock > 22_000 };
  if (id === "toyo") return { label: `coil ${kt(d.coilStock)}`, value: d.coilStock, cap: caps.coil, warn: d.coilStock < 600 };
  if (id === "osmaniye") return { label: `billet ${kt(d.billetStock)}`, value: d.billetStock, cap: caps.billet, warn: d.billetStock > 18_000 };
  return null;
}

function rateFor(id: NodeId, d: TosyaliDay): string {
  if (id === "scrap") return d.scrapIn ? `${Math.round(d.scrapIn).toLocaleString()} t in` : "no receipts";
  if (id === "pellet") return td(d.pelletIn);
  if (id === "dri") return d.dri ? td(d.dri) : "slowed";
  if (id === "algeria") return td(d.algSteel);
  if (id === "algalgav") return td(d.algGalv);
  if (id === "iskenderun") return td(d.iskSteel);
  if (id === "flatmill") return d.slab || d.flatCoil ? td(d.flatCoil) : "caster stopped";
  if (id === "osmaniye") return td(d.longs);
  if (id === "toyo") return d.toyo ? td(d.toyo) : "outage";
  if (id === "spain") return td(d.pipe);
  if (id === "customers") return td(d.shipped);
  if (id === "solar") return d.solarFactor < 1 ? "below plan" : "on plan";
  if (id === "libya" || id === "senegal") return "not producing";
  return "";
}

const speeds = [
  { label: "0.5×", daysPerSecond: 0.25, meltMinutesPerSecond: 2 },
  { label: "1×", daysPerSecond: 0.5, meltMinutesPerSecond: 6 },
  { label: "3×", daysPerSecond: 1.5, meltMinutesPerSecond: 18 },
  { label: "10×", daysPerSecond: 5, meltMinutesPerSecond: 48 },
] as const;

const cadence: [string, string, string][] = [
  ["Monthly", "Group ERP · S&OP", "Melt rate per works, DRI share, finishing and export mix"],
  ["Weekly", "Raw-material and shipping desk", "Scrap cargoes, pellet feed, dispatch"],
  ["Daily", "Works MES", "Heat list, cast sequence, rolling and coating campaigns"],
  ["Shift", "Control rooms", "Charge mix, ladle sequence, mill setup"],
  ["Seconds", "L1/L2 control", "Electrode regulation, oxygen, caster mould, mill gauge"],
];

const processSteps: { id: NodeId; where: string; happens: string; leaves: string }[] = [
  { id: "erp", where: "Holding", happens: "Sales orders, site capacities, and stock at every works are turned into one monthly envelope: melt rate per site, DRI share, and the finishing and export mix.", leaves: "A rate and a mix that İskenderun, Osmaniye, and Algeria plan inside." },
  { id: "logistics", where: "Group logistics", happens: "Scrap vessels for the Turkish yards, pellet and ore for the Algeria DRI modules, and coil, bar, and pipe dispatch are called off against that envelope. The desk watches days of scrap cover.", leaves: "Daily receipts into the scrap and pellet yards." },
  { id: "pellet", where: "Tosyalı Algérie", happens: "Iron ore is received and held as pellet feed for the MIDREX modules. The pellet stock is what keeps the shafts on a steady feed.", leaves: "Pellets conveyed to the DRI modules." },
  { id: "dri", where: "Tosyalı Algérie", happens: "Pellets and reducing gas pass through the MIDREX shafts. Module 2 produced 2.43 million tonnes in 2025. Hot DRI is conveyed, not stocked for long.", leaves: "Hot DRI into the Algeria EAF. When a shaft slows, the meltshop raises the scrap share." },
  { id: "algeria", where: "Tosyalı Algérie", happens: "The EAF is charged with hot DRI and scrap, then ladle furnaces trim the heat. Long and flat mills roll the steel. The charge mix sets yield, kWh/t, and chemistry.", leaves: "Long products and hot-rolled coil from the Algerian works." },
  { id: "algalgav", where: "Tosyalı Algérie", happens: "Coil from the Algeria mills is galvanized. The line started in 2026 and pulls against the export book, including EU sheet.", leaves: "Galvanized sheet. When the line stops, Algeria ships more uncoated coil." },
  { id: "scrap", where: "Türkiye yards", happens: "Imported and domestic scrap is sorted and graded into bays for İskenderun and Osmaniye. Cover under a few days is the signal back to the raw-material desk.", leaves: "Graded scrap to the Quantum furnaces and to Osmaniye." },
  { id: "iskenderun", where: "İskenderun", happens: "Quantum arc furnaces melt scrap. The flat works, commissioned in 2023, is rated at 4 million tonnes a year. The caster cuts slabs.", leaves: "Slabs for the flat mill. A caster stop leaves liquid steel with nowhere to go." },
  { id: "flatmill", where: "İskenderun", happens: "Slabs are reheated and rolled on the hot strip mill. The mill pulls against the flat book. A mill stop fills the slab yard, because the Quantum furnaces cannot simply pause.", leaves: "Hot-rolled coil for Toyo, the Spain pipe mill, and dispatch." },
  { id: "osmaniye", where: "Osmaniye · Sarıseki", happens: "Osmaniye melts and rolls long products. Sarıseki runs three ladle furnaces and a seven-strand caster. This route makes bar, rebar, wire rod, and pipe feedstock.", leaves: "Merchant bar, rebar, and wire rod, with billet held as the buffer." },
  { id: "toyo", where: "Osmaniye, Türkiye", happens: "Tosyalı Toyo cold-rolls, galvanizes, and tins sheet. Only the finished share of the flat book comes here; the rest ships as hot band.", leaves: "Cold-rolled, galvanized, and tinned sheet. An outage stops coated sheet and leaves hot coil in the store." },
  { id: "spain", where: "Spain", happens: "The spiral-pipe mill is separate from the Turkish and Algerian works. It pulls coil against its own pipe orders.", leaves: "Spiral pipe." },
  { id: "solar", where: "Group power", happens: "Rooftop solar, 235 MWp in 2023, feeds the meltshops alongside the grid. Solar does not replace the grid; the planning problem is matching melt windows to solar output and the tariff.", leaves: "Power for the EAFs, used as it is generated." },
  { id: "libya", where: "Project", happens: "A DRI complex at Benghazi is under construction, with first production targeted for 2028. It is on the map so the group chain is complete.", leaves: "No tonnes in this 60-day plan." },
  { id: "senegal", where: "Project", happens: "A rebar and wire-rod mill is planned at 750 thousand tonnes a year. It is not part of the running balance.", leaves: "No tonnes in this 60-day plan." },
  { id: "customers", where: "Dispatch", happens: "Hot band, cold, galvanized, and tin sheet, bar, rebar, wire rod, pipe, and EU sheet exports are delivered against the order book from Türkiye, Algeria, and Spain.", leaves: "Deliveries. Those orders, through S&OP, set the finishing share and the melt rate at each works." },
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

function InnerDescription({
  facilityId,
  facilityName,
  activeId,
  onOpen,
}: {
  facilityId: NodeId;
  facilityName: string;
  activeId: string | null;
  onOpen: (id: string) => void;
}) {
  const map = innerMap(facilityId);
  return (
    <div className="border border-line bg-surface p-5 sm:p-7">
      <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-accent uppercase">Inside · {facilityName}</p>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-foreground">
        <GlossaryText>{map.note}</GlossaryText>
      </p>
      <ol className="mt-6 grid gap-5">
        {map.nodes.map((step, i) => {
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
                  <button type="button" onClick={() => onOpen(step.id)} className="text-accent underline decoration-accent/40 underline-offset-2 hover:decoration-accent">
                    {step.name}
                  </button>
                </p>
                <p className="mt-1 text-sm leading-relaxed text-foreground"><GlossaryText>{step.happens}</GlossaryText></p>
                <p className="mt-1 text-sm leading-relaxed text-muted"><GlossaryText>{`Leaves this step: ${step.outputs}`}</GlossaryText></p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function ProcessDescription({ onOpen, activeId }: { onOpen: (id: NodeId) => void; activeId: NodeId | null }) {
  return (
    <div className="border border-line bg-surface p-5 sm:p-7">
      <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-accent uppercase">Full process · Tosyalı group chain</p>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-foreground">
        <GlossaryText>
          Several works, tied by one plan. <StepLink id="erp" onOpen={onOpen} /> sets the monthly envelope and <StepLink id="logistics" onOpen={onOpen} /> brings the raw materials. Algeria runs the DRI route. Türkiye melts scrap at İskenderun and Osmaniye; <StepLink id="toyo" onOpen={onOpen} /> finishes sheet in Osmaniye; Spain makes spiral pipe. Libya and Senegal are projects and make no tonnes in this horizon. Each name below opens that unit on the diagram.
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

export function TosyaliChainTwin() {
  const [scenario, setScenario] = useState<TosyaliScenario>(defaultTosyaliScenario);
  const plan = useMemo(() => buildTosyaliPlan(scenario), [scenario]);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [selected, setSelected] = useState<NodeId | null>(null);
  const [drill, setDrill] = useState<NodeId | null>(null);
  const [expanded, setExpanded] = useState<NodeId | null>(null);
  const [innerSelected, setInnerSelected] = useState<string | null>(null);
  const [descriptionOpen, setDescriptionOpen] = useState(false);
  const descriptionRef = useRef<HTMLDivElement>(null);
  const live = useRef({ playing, speed, expanded: null as NodeId | null });
  const shop = useRef<MeltState>(createMeltshop());
  const [shopTick, setShopTick] = useState(0);
  const shopPaint = useRef(0);

  useEffect(() => {
    live.current = { playing, speed, expanded };
  }, [playing, speed, expanded]);

  useEffect(() => {
    if (!descriptionOpen || !descriptionRef.current) return;
    const stepId = expanded || drill ? innerSelected : selected;
    if (!stepId) return;
    revealDescriptionStep(descriptionRef.current, stepId);
  }, [descriptionOpen, selected, drill, expanded, innerSelected]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.1));
      last = now;
      if (live.current.playing) setT((prev) => (prev + dt * speeds[live.current.speed].daysPerSecond) % HORIZON_DAYS);
      if (live.current.playing && live.current.expanded === "iskenderun") {
        advance(shop.current, dt * speeds[live.current.speed].meltMinutesPerSecond);
        if (now - shopPaint.current > 120) {
          shopPaint.current = now;
          setShopTick((n) => n + 1);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const set = <K extends keyof TosyaliScenario>(key: K, value: TosyaliScenario[K]) => setScenario((prev) => ({ ...prev, [key]: value }));
  const dayIndex = Number.isFinite(t) ? Math.max(0, Math.min(Math.floor(t), HORIZON_DAYS - 1)) : 0;
  const day = plan.days[dayIndex];
  const alerts = tosyaliAlerts(plan, dayIndex);
  const detail = selected ? byId[selected] : null;
  const expandedFacility = expanded ? byId[expanded] : null;
  const processFacility = expanded ?? drill;
  const processUnit = processFacility ? byId[processFacility] : null;
  const innerDetail = processFacility && innerSelected ? innerProcess(processFacility, innerSelected) : null;
  const scrapDays = scrapDaysOf(day, scenario);
  const openFacility = (id: NodeId | null) => {
    setSelected(id);
    setDrill(null);
    setExpanded(null);
    setInnerSelected(null);
  };
  const enterDrill = (id: NodeId) => {
    setSelected(id);
    setDrill(id);
    setInnerSelected(null);
    if (expanded && expanded !== id) setExpanded(null);
  };
  const openExpanded = (id: NodeId) => {
    setSelected(id);
    setExpanded(id);
    setInnerSelected(null);
    if (id === "iskenderun") {
      shop.current = createMeltshop();
      setShopTick((n) => n + 1);
    }
  };
  const quantumOpen = expanded === "iskenderun";
  const shopView = shop.current;
  void shopTick;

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
        <span className="font-mono text-[0.7rem] text-muted uppercase">60-day plan · Tosyalı works</span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">
          {processUnit
            ? descriptionOpen
              ? `Description · processes inside ${processUnit.name}`
              : `Inside ${processUnit.name} · click a process`
            : descriptionOpen
              ? "Description · click a name to open that unit on the diagram"
              : "Diagram · click a unit for its place in the chain"}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {expanded ? (
            <button type="button" onClick={() => { setExpanded(null); setInnerSelected(null); }} className={`${buttonBase} bg-foreground text-background hover:border-accent hover:bg-accent`}>
              Group view
            </button>
          ) : detail && !drill ? (
            <button type="button" onClick={() => openExpanded(detail.id)} className={`${buttonBase} bg-foreground text-background hover:border-accent hover:bg-accent`}>
              Expanded view
            </button>
          ) : null}
          {(selected === "iskenderun" || expanded === "iskenderun") && !(drill && !expanded) ? (
            <Link href="/steel/quantum/detail" className={`${buttonBase} inline-flex items-center bg-foreground text-background hover:border-accent hover:bg-accent`}>
              Detail view
            </Link>
          ) : null}
          <button
            type="button"
            aria-pressed={descriptionOpen}
            onClick={() => setDescriptionOpen((open) => !open)}
            className={`h-[31px] border border-line px-3.5 font-mono text-[0.75rem] tracking-[-0.015rem] uppercase ${descriptionOpen ? "bg-foreground text-background" : "bg-surface text-muted"}`}
          >
            Description
          </button>
        </div>
      </div>

      <div className={descriptionOpen ? "grid items-start gap-4 xl:grid-cols-2" : "grid gap-4"}>
        <div className="grid min-w-0 gap-4">
      {expanded && expandedFacility ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button type="button" onClick={() => { setExpanded(null); setInnerSelected(null); }} className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase hover:text-foreground">
            ← Back to the group plant
          </button>
          <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">
            {quantumOpen ? "Expanded view · Quantum meltshop" : `Expanded view · ${expandedFacility.name}`}
          </p>
        </div>
      ) : null}
      {quantumOpen ? (
        <Plant3D
          key="quantum-melt"
          build={buildQuantumMeltshop3D}
          state={{ shop: shopView }}
          selected={quantumUnitId(innerSelected)}
          onPick={(id) => {
            const processId = quantumProcessId(id);
            setInnerSelected((prev) => (prev === processId ? null : processId));
          }}
          target={[11, 0]}
          plantWidth={104}
          ground={[116, 50]}
          className="h-[22rem] md:h-[34rem]"
        />
      ) : (
        <Plant3D
          key={expanded ?? "group"}
          build={expanded ? buildTosyaliFacility3D(expanded) : buildTosyaliChain3D}
          state={{ plan, t }}
          selected={expanded ? innerSelected : selected}
          onPick={(id) => {
            if (expanded) setInnerSelected((prev) => (prev === id ? null : id));
            else openFacility(selected === id ? null : (id as NodeId));
          }}
          target={expanded ? [0, 0] : [168, 4]}
          plantWidth={expanded ? 128 : 390}
          ground={expanded ? [150, 72] : [400, 148]}
          reach={expanded ? 78 : undefined}
        />
      )}
      {quantumOpen ? (
        <QuantumMeltshopPanel
          shop={shopView}
          onParam={(key, value) => {
            shop.current.P[key] = value;
            setShopTick((n) => n + 1);
          }}
          onFault={(key, value) => {
            shop.current.fault[key] = value;
            setShopTick((n) => n + 1);
          }}
          onReset={() => {
            shop.current = createMeltshop();
            setShopTick((n) => n + 1);
          }}
        />
      ) : null}
      {processFacility && processUnit ? (
        <>
          {drill && !expanded ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button type="button" onClick={() => { setDrill(null); setInnerSelected(null); }} className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase hover:text-foreground">
                ← Back to the group chain
              </button>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => openExpanded(processFacility)} className={`${buttonBase} bg-foreground text-background hover:border-accent hover:bg-accent`}>
                  Expanded view
                </button>
                {processFacility === "iskenderun" ? (
                  <Link href="/steel/quantum/detail" className={`${buttonBase} inline-flex items-center bg-foreground text-background hover:border-accent hover:bg-accent`}>
                    Detail view
                  </Link>
                ) : null}
                <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">Processes inside {processUnit.name}</p>
              </div>
            </div>
          ) : (
            <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">Processes inside {processUnit.name}</p>
          )}
          <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">{innerMap(processFacility).note}</p>
          <TosyaliInnerDiagram facilityId={processFacility} facilityName={processUnit.name} day={day} t={t} selected={innerSelected} onSelect={setInnerSelected} />
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-faint uppercase">
            <Swatch color={ACCENT}>coordination layer and the main process link</Swatch>
            <Swatch color={INK}>material moving through the unit</Swatch>
            <span className="ml-auto text-muted normal-case">Click any process</span>
          </div>
        </>
      ) : (
        <>
      <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">Dashed lines are the links: pellet to DRI, hot DRI to the Algeria EAF, scrap to Quantum and Osmaniye, slab to the flat mill, coil to Toyo in Osmaniye and to the Spain pipe mill, bar and finished coil to customers. Toyo sits inside Türkiye.</p>

      <div className="min-w-0 max-w-full overflow-x-auto border border-line bg-[#f9f9f9]">
          <svg viewBox="0 0 1240 640" className="block h-auto w-full min-w-[64rem]" role="img" aria-label="Tosyalı operations twin: Algeria DRI route, İskenderun, Osmaniye, Toyo, Spain pipe, and customers">
          <defs>
            <marker id="tct-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill="#8a8582" />
            </marker>
          </defs>

          <text x={436} y={120} textAnchor="middle" className="fill-muted font-mono text-[8px] uppercase">
            Algeria · pellet, DRI, EAF, galvanizing
          </text>
          <path d="M8,112 V268" stroke="#8a8582" strokeDasharray="4 3" strokeWidth={1.1} />
          <path d="M894,112 V268" stroke="#8a8582" strokeDasharray="4 3" strokeWidth={1.1} />
          {sites.map((site) => (
            <text key={site.label} x={(site.x0 + site.x1) / 2} y={314} textAnchor="middle" className="fill-muted font-mono text-[8px] uppercase">
              {site.label}
            </text>
          ))}
          {[194, 636, 848, 1054].map((x) => (
            <path key={`bound-${x}`} d={`M${x},304 V468`} stroke="#8a8582" strokeDasharray="4 3" strokeWidth={1.1} />
          ))}
          <path d="M1082,472 H1224" stroke="#8a8582" strokeDasharray="4 3" strokeWidth={1.1} />

          {(["erp", "logistics"] as const).map((id) => {
            const f = byId[id];
            const on = selected === id;
            return (
                <g key={id} className="cursor-pointer" onClick={() => openFacility(on ? null : id)}>
                <rect x={f.box.x} y={f.box.y} width={f.box.w} height={f.box.h} fill={on ? "#fff1e8" : "#ffffff"} stroke={ACCENT} strokeWidth={on ? 1.8 : 1} />
                <text x={f.box.x + 12} y={f.box.y + 16} className="fill-accent font-mono text-[10px] uppercase">
                  {f.name}
                </text>
                <text x={f.box.x + 12} y={f.box.y + 29} className="fill-muted font-mono text-[9px]">
                  {f.sub}
                </text>
                <ImportanceDots box={f.box} score={f.importance} dark={false} />
                <OpenInside box={f.box} dark={false} onOpen={() => enterDrill(id)} />
              </g>
            );
          })}

          <path d="M8,104 H1224" stroke={ACCENT} strokeDasharray="3 3" opacity={0.28} />
          {(["pellet", "dri", "algeria", "algalgav"] as const).map((id) => (
            <path key={`erp-${id}`} d={`M${cx(byId[id].box)},104 V${byId[id].box.y}`} stroke={ACCENT} strokeDasharray="3 3" opacity={0.4} />
          ))}
          <path d="M8,104 V300 H1224" stroke={ACCENT} strokeDasharray="3 3" opacity={0.28} fill="none" />
          {(["scrap", "iskenderun", "flatmill", "toyo", "spain", "customers"] as const).map((id) => (
            <path key={`erp-${id}`} d={`M${cx(byId[id].box)},300 V${byId[id].box.y}`} stroke={ACCENT} strokeDasharray="3 3" opacity={0.4} />
          ))}

          {flows.map((f) => (
            <polyline key={f.id} points={f.points.map((p) => p.join(",")).join(" ")} fill="none" stroke="#8a8582" strokeWidth={1.2} markerEnd="url(#tct-arrow)" />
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
              const gauge = gaugeFor(f.id, day, scenario);
              const rate = rateFor(f.id, day);
              const small = f.box.h < 110;
              const stopped =
                (f.id === "flatmill" && day.slab === 0 && day.iskSteel > 0) ||
                (f.id === "dri" && day.dri < ALG_DRI * 0.8) ||
                (f.id === "toyo" && day.toyo === 0 && scenario.toyoOutage) ||
                (f.id === "scrap" && scrapDays < 4);
              return (
                <g key={f.id} className="cursor-pointer" onClick={() => openFacility(on ? null : f.id)}>
                  <rect x={f.box.x} y={f.box.y} width={f.box.w} height={f.box.h} fill={on ? INK : "#ffffff"} stroke={stopped ? "#d11a1a" : on ? INK : LINE} strokeWidth={stopped ? 1.8 : 1} />
                  <text x={f.box.x + 10} y={f.box.y + 18} className={`text-[11px] ${on ? "fill-white" : "fill-foreground"}`}>
                    {f.name}
                  </text>
                  <ImportanceDots box={f.box} score={f.importance} dark={on} />
                  <text x={f.box.x + 10} y={f.box.y + 31} className={`font-mono text-[8.5px] ${on ? "fill-white/70" : "fill-muted"}`}>
                    {f.sub}
                  </text>
                  {!small ? (
                    <text x={f.box.x + 10} y={f.box.y + 46} className={`font-mono text-[8px] uppercase ${on ? "fill-white/60" : "fill-muted"}`}>
                      {f.site}
                    </text>
                  ) : null}
                  <text x={f.box.x + 10} y={f.box.y + (small ? 48 : 58)} className={`font-mono text-[7.5px] uppercase ${on ? "fill-white/70" : "fill-muted"}`}>
                    {f.process}
                  </text>
                  {rate ? (
                    <text x={f.box.x + 10} y={f.box.y + (small ? 64 : 76)} className={`font-mono text-[10px] ${on ? "fill-white" : stopped ? "fill-[#d11a1a]" : "fill-accent"}`}>
                      {rate}
                    </text>
                  ) : null}
                  {gauge ? (
                    <g>
                      <text x={f.box.x + 10} y={f.box.y + f.box.h - 22} className={`font-mono text-[8.5px] ${on ? "fill-white/80" : gauge.warn ? "fill-[#d11a1a]" : "fill-muted"}`}>
                        {gauge.label}
                      </text>
                      <rect x={f.box.x + 10} y={f.box.y + f.box.h - 14} width={f.box.w - 64} height={7} fill={on ? "#3a3836" : "#eeecea"} />
                      <rect x={f.box.x + 10} y={f.box.y + f.box.h - 14} width={Math.max(0, Math.min(1, gauge.value / gauge.cap)) * (f.box.w - 64)} height={7} fill={gauge.warn ? "#d11a1a" : "#8a8582"} />
                    </g>
                  ) : null}
                  <OpenInside box={f.box} dark={on} onOpen={() => enterDrill(f.id)} />
                </g>
              );
            })}

          {flows
            .filter((f) => f.label)
            .map((f) => {
              const [x, y] = along(f.points, f.id === "alg-ship" ? 0.42 : f.id === "longs" ? 0.38 : 0.5);
              const horizontal = Math.abs(f.points[0][1] - f.points[1][1]) < 1;
              return (
                <text key={`l-${f.id}`} x={x + (horizontal ? 0 : 8)} y={y + (f.id === "longs" ? 14 : horizontal ? -8 : 4)} textAnchor={horizontal ? "middle" : "start"} className="fill-muted font-mono text-[7px] uppercase">
                  {f.label}
                </text>
              );
            })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-faint uppercase">
        <Swatch color={ACCENT}>coordination layer · liquid steel and hot DRI</Swatch>
        <Swatch color={INK}>scrap, pellet, coil, and bar</Swatch>
        <Swatch color="#d11a1a">buffer critical or unit stopped</Swatch>
        <span className="flex items-center gap-1.5">
          <span className="h-0 w-4 border-t border-dashed border-[#8a8582]" /> site boundary
        </span>
        <span className="text-muted normal-case">Dots · importance, 5 is highest</span>
        <span className="ml-auto text-muted normal-case">Inside → opens the processes in that node</span>
      </div>
        </>
      )}
        </div>
        {descriptionOpen ? (
          <div ref={descriptionRef} className="min-w-0 xl:sticky xl:top-24 xl:max-h-[calc(100svh-7rem)] xl:overflow-y-auto">
            {processFacility && processUnit ? (
              <InnerDescription facilityId={processFacility} facilityName={processUnit.name} activeId={innerSelected} onOpen={setInnerSelected} />
            ) : (
              <ProcessDescription activeId={selected} onOpen={(id) => openFacility(id)} />
            )}
          </div>
        ) : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="border border-line bg-surface p-4">
          {innerDetail && processFacility ? (
            <>
              <button type="button" onClick={() => setInnerSelected(null)} className="mb-3 font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase hover:text-foreground">
                ← Back to {byId[processFacility].name}
              </button>
              <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">Inside {byId[processFacility].name}</p>
              <h3 className="mt-1 text-xl tracking-[-0.03em] text-foreground">{innerDetail.name}</h3>
              <p className="mt-1 font-mono text-[0.7rem] text-muted">{innerDetail.sub}</p>
              <p className="mt-4 text-sm leading-relaxed text-foreground">{innerDetail.happens}</p>
              <dl className="mt-4 grid gap-2 text-sm">
                {(
                  [
                    ["In", innerDetail.inputs],
                    ["Out", innerDetail.outputs],
                  ] as const
                ).map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-2 border-t border-line pt-2">
                    <dt className="font-mono text-[0.68rem] text-muted uppercase">{k}</dt>
                    <dd className="text-foreground">{v}</dd>
                  </div>
                ))}
              </dl>
            </>
          ) : detail ? (
            <>
              <button
                type="button"
                onClick={() => openFacility(null)}
                className="mb-3 font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase hover:text-foreground"
              >
                ← Back to the whole chain
              </button>
              <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">{detail.site}</p>
              <h3 className="mt-1 text-xl tracking-[-0.03em] text-foreground">{detail.name}</h3>
              <p className="mt-1 font-mono text-[0.7rem] text-muted">{detail.sub}</p>
              <p className="mt-2 font-mono text-[0.68rem] tracking-[-0.015rem] text-accent uppercase">Importance · {detail.importance} of 5</p>
              {expanded ? (
                <p className="mt-4 text-sm leading-relaxed text-foreground">The 3D plant is showing the operations inside this unit. Click a process to see what happens there.</p>
              ) : null}
              {processFacility ? (
                <p className="mt-4 text-sm leading-relaxed text-foreground">The diagram is showing the processes inside this unit. Click a process to see what happens there.</p>
              ) : null}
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
                Several works, each with its own meltshop and mills, tied together by scrap cover, hot DRI, slab and billet yards, and one group plan. The EAFs can pause more readily than a blast furnace, but a held scrap cargo, a slow DRI shaft, or a stopped caster still shows up first as a buffer moving the wrong way.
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
            <Stat value={`${scrapDays.toFixed(1)} days`} label="scrap cover today" accent={scrapDays < 4} />
            <Stat value={`${Math.round(day.iskSteel + day.algSteel + day.osmSteel).toLocaleString()} t`} label="crude steel today" accent={day.solarFactor < 1} />
            <Stat value={kt(day.slabStock)} label="slab in the yard" accent={day.slab === 0 && day.iskSteel > 0} />
            <Stat value={`${Math.round(day.dri).toLocaleString()} t`} label="DRI made today" accent={day.dri < ALG_DRI * 0.8} />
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
              <p className="mt-2 text-sm text-faint">Steady state: the works are inside the plan, and no yard needs attention.</p>
            )}
          </div>
          <BufferChart plan={plan} t={t} onSeek={setT} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="grid content-start gap-4 border border-line bg-surface p-4">
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Disruptions</p>
          <Toggle checked={scenario.scrapHold} onChange={(v) => set("scrapHold", v)}>
            Scrap cargoes held · days {windows.scrapHold[0] + 1}–{windows.scrapHold[1]}
          </Toggle>
          <Toggle checked={scenario.driSlow} onChange={(v) => set("driSlow", v)}>
            Algeria DRI slowed to 60% · days {windows.driSlow[0] + 1}–{windows.driSlow[1]}
          </Toggle>
          <Toggle checked={scenario.casterStop} onChange={(v) => set("casterStop", v)}>
            İskenderun caster stopped · days {windows.casterStop[0] + 1}–{windows.casterStop[1]}
          </Toggle>
          <Toggle checked={scenario.toyoOutage} onChange={(v) => set("toyoOutage", v)}>
            Tosyalı Toyo outage · days {windows.toyoOutage[0] + 1}–{windows.toyoOutage[1]}
          </Toggle>
          <Toggle checked={scenario.solarLow} onChange={(v) => set("solarLow", v)}>
            Rooftop solar below plan · days {windows.solarLow[0] + 1}–{windows.solarLow[1]}
          </Toggle>
          <p className="mt-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Planning levers</p>
          <Lever label="İskenderun melt rate" value={scenario.iskRate} min={7000} max={11000} step={100} unit=" t/d" onChange={(v) => set("iskRate", v)} />
          <Lever label="DRI share of the Algeria charge" value={scenario.driShare} min={40} max={85} unit="%" onChange={(v) => set("driShare", v)} />
          <Lever label="Flat coil sent to Toyo" value={scenario.finishShare} min={10} max={70} step={5} unit="%" onChange={(v) => set("finishShare", v)} />
          <Lever label="Scrap safety stock" value={scenario.scrapCover} min={3} max={16} unit=" days" onChange={(v) => set("scrapCover", v)} />
          <button type="button" onClick={() => setScenario(defaultTosyaliScenario)} className={`${buttonBase} bg-surface text-muted hover:border-foreground hover:text-foreground`}>
            Reset scenario
          </button>
        </div>
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <Stat value={`${Math.round(plan.kpis.crude / 1000).toLocaleString()} kt`} label="crude steel over 60 days" />
            <Stat value={`${Math.round(plan.kpis.dri / 1000).toLocaleString()} kt`} label="DRI over 60 days" />
            <Stat value={`${Math.round(plan.kpis.lostCrude).toLocaleString()} t`} label="crude steel lost vs. rate" accent={plan.kpis.lostCrude > 1} />
            <Stat value={`${plan.kpis.minScrapDays.toFixed(1)} days`} label="lowest scrap cover" accent={plan.kpis.minScrapDays < 4} />
            <Stat value={kt(plan.kpis.peakSlab)} label="peak slab yard" />
            <Stat value={`${plan.kpis.casterDownDays}`} label="days the caster made no slab" accent={plan.kpis.casterDownDays > 0} />
          </div>
          <p className="text-sm leading-relaxed text-faint">
            Planning figures for the twin, anchored to the steel page: group crude steel {(GROUP_CRUDE_2025 / 1_000_000).toFixed(2)} million tonnes in 2025, İskenderun flat works rated {(ISKENDERUN_RATED / 1_000_000).toFixed(0)} million tonnes a year, Algeria DRI module 2 at {(DRI_MODULE2_2025 / 1_000_000).toFixed(2)} million tonnes in 2025. The Osmaniye and Sarıseki rate, and the daily melt rates, are planning splits so the three running works sit near that 2025 group output. Libya and Senegal are shown as projects and make no tonnes in this horizon. A held scrap cargo draws the yard down first. A slow DRI shaft cuts hot DRI to the Algeria EAF. A caster stop fills nothing downstream and leaves liquid steel waiting.
          </p>
        </div>
      </div>
    </div>
  );
}

function BufferChart({ plan, t, onSeek }: { plan: TosyaliPlan; t: number; onSeek: (t: number) => void }) {
  const W = 760;
  const H = 170;
  const x0 = 40;
  const top = 14;
  const bottom = H - 22;
  const maxKt = 220;
  const x = (d: number) => x0 + (d / HORIZON_DAYS) * (W - x0 - 10);
  const y = (v: number) => bottom - (Math.min(v, maxKt * 1000) / (maxKt * 1000)) * (bottom - top);
  const line = (get: (d: TosyaliDay) => number) => plan.days.map((d, i) => `${i ? "L" : "M"}${x(d.day + 0.5).toFixed(1)},${y(get(d)).toFixed(1)}`).join(" ");
  const s = plan.scenario;
  const shades: [number, number, string][] = [
    ...(s.scrapHold ? [[windows.scrapHold[0], windows.scrapHold[1], "scrap"] as [number, number, string]] : []),
    ...(s.driSlow ? [[windows.driSlow[0], windows.driSlow[1], "dri"] as [number, number, string]] : []),
    ...(s.casterStop ? [[windows.casterStop[0], windows.casterStop[1], "caster"] as [number, number, string]] : []),
    ...(s.toyoOutage ? [[windows.toyoOutage[0], windows.toyoOutage[1], "toyo"] as [number, number, string]] : []),
  ];

  return (
    <div className="border border-line bg-surface p-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[0.65rem] tracking-[-0.015rem] text-muted uppercase">
        <span>Buffers over 60 days · click to jump</span>
        <Swatch color="#5aa3c7">scrap yard</Swatch>
        <Swatch color={INK}>slab yard</Swatch>
        <Swatch color="#8a8582">pellet stock</Swatch>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-2 block h-auto w-full cursor-pointer"
        role="img"
        aria-label="Tosyalı inventory buffers over 60 days"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const px = ((e.clientX - r.left) / r.width) * W;
          onSeek(Math.max(0, Math.min(HORIZON_DAYS - 0.01, ((px - x0) / (W - x0 - 10)) * HORIZON_DAYS)));
        }}
      >
        {shades.map(([a, b, k]) => (
          <rect key={k} x={x(a)} y={top} width={x(b) - x(a)} height={bottom - top} fill="#fff1e8" />
        ))}
        {[0, 70, 140, 210].map((v) => (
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
        <path d={line((d) => d.pelletStock)} fill="none" stroke="#8a8582" strokeWidth={1.3} />
        <path d={line((d) => d.slabStock)} fill="none" stroke={INK} strokeWidth={1.3} />
        <path d={line((d) => d.scrapStock)} fill="none" stroke="#5aa3c7" strokeWidth={2} />
        <path d={`M${x(t)},${top} V${bottom}`} stroke={ACCENT} strokeWidth={1.5} />
      </svg>
    </div>
  );
}
