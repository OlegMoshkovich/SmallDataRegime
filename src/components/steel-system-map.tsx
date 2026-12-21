"use client";

import { useMemo, useState } from "react";

type Activity = "plan" | "ops" | "maint";
type Filter = Activity | "all";

const stages = ["Scrap & charge", "EAF", "Ladle furnace", "Caster", "Reheat", "Hot strip mill", "Cold & galv", "Yard & ship"];

const rows = [
  { label: "Enterprise", level: "L4" },
  { label: "Planning", level: "L3" },
  { label: "Maintenance", level: "L3/L4" },
  { label: "Execution", level: "L3" },
  { label: "Quality", level: "L3" },
  { label: "Energy", level: "L3" },
  { label: "Process models", level: "L2" },
  { label: "Inspection & health", level: "L2" },
  { label: "Control", level: "L1" },
  { label: "Sensors", level: "L0" },
  { label: "Data", level: "L2.5" },
  { label: "AIR", level: "overlay" },
] as const;

const R = { erp: 0, aps: 1, cmms: 2, exec: 3, quality: 4, energy: 5, models: 6, health: 7, control: 8, sensors: 9, data: 10, air: 11 } as const;

type System = {
  id: string;
  name: string;
  vendors: string;
  row: number;
  span: [number, number];
  activities: Activity[];
  role: string;
  air?: boolean;
};

const systems: System[] = [
  { id: "erp", name: "ERP · SD · MM · PP · QM · PM · FI/CO", vendors: "SAP S/4HANA · Oracle Fusion", row: R.erp, span: [0, 7], activities: ["plan", "ops", "maint"], role: "Commercial and financial backbone: customer orders, scrap and alloy purchasing, inventory valuation, maintenance cost, invoicing, month-end close. Thinks in days and orders, never in seconds." },
  { id: "aps", name: "Integrated planning & scheduling (APS)", vendors: "PSI Metals · SMS digital · Siemens Opcenter APS", row: R.aps, span: [0, 7], activities: ["plan"], role: "Turns orders into a feasible plan: which grades to melt, cast sequences, rolling programs, and when outages fit. Re-plans when a heat is late or a unit trips." },
  { id: "yard", name: "Scrap yard mgmt", vendors: "In-house · Scrap MES", row: R.exec, span: [0, 0], activities: ["ops", "plan"], role: "Tracks scrap grades and stock by bay, crane scale weights, and which basket gets which mix." },
  { id: "mmes", name: "Meltshop MES · heat tracking", vendors: "PSI Metals · SMS · Primetals · in-house", row: R.exec, span: [1, 3], activities: ["ops"], role: "Owns the heat: creates heat IDs, sends setpoints to L2, collects tap weights, chemistry, and slab genealogy from the caster." },
  { id: "rmes", name: "Rolling MES · slab & coil tracking", vendors: "PSI Metals · SMS · Siemens Opcenter", row: R.exec, span: [4, 6], activities: ["ops"], role: "Owns slabs and coils: rolling programs, PDI to the mill models, coil IDs, splits, and routing to cold mill or galvanizing." },
  { id: "cyard", name: "Coil yard & shipping", vendors: "Yard/crane mgmt · TMS", row: R.exec, span: [7, 7], activities: ["ops"], role: "Locates every coil, plans crane moves, and loads trucks, rail, and barges against deliveries." },
  { id: "lims", name: "LIMS · spectrometer labs", vendors: "LabWare · Thermo SampleManager · in-house", row: R.quality, span: [0, 3], activities: ["ops"], role: "Chemistry of scrap, bath samples, and final heat analysis. The truth for grade compliance." },
  { id: "qms", name: "QMS · quality decisions & certificates", vendors: "SAP QM · PSI · in-house", row: R.quality, span: [4, 7], activities: ["ops"], role: "Collects defects and test results per coil, makes release/downgrade decisions, and issues mill test certificates." },
  { id: "ems", name: "Energy management · power & gas", vendors: "Siemens · ABB · in-house", row: R.energy, span: [1, 4], activities: ["plan", "ops"], role: "Power contracts, price curves, and load limits for the EAF and ladle furnaces; gas for the reheat furnace. Decides when melting is cheap." },
  { id: "cmms", name: "CMMS / EAM · work orders & spares", vendors: "SAP PM · IBM Maximo · Infor EAM", row: R.cmms, span: [0, 7], activities: ["maint", "plan"], role: "Equipment hierarchy, preventive plans, refractory relines, roll changes, work orders, and spare parts." },
  { id: "hist", name: "Process historian", vendors: "AVEVA PI · AspenTech IP.21 · Canary", row: R.data, span: [0, 7], activities: ["ops", "maint", "plan"], role: "Stores every sensor and model tag (1-second resolution) for years. The memory of the plant floor." },
  { id: "air", name: "AIR · read-only agents across systems", vendors: "Reads historian, MES, CMMS, ERP · proposes, humans approve", row: R.air, span: [0, 7], activities: ["plan", "ops", "maint"], role: "Joins the data no single system holds: heat chemistry + caster events + coil defects + maintenance history. Answers questions and drafts plans or work orders for people to approve.", air: true },
  { id: "cmo", name: "Charge-mix opt.", vendors: "In-house · SMS", row: R.models, span: [0, 0], activities: ["plan", "ops"], role: "Picks the cheapest scrap mix that meets residual limits for each heat." },
  { id: "eafl2", name: "EAF L2 model", vendors: "Primetals · SMS · Danieli", row: R.models, span: [1, 1], activities: ["ops"], role: "Energy, oxygen, and temperature model; decides power profile and tap timing." },
  { id: "lfl2", name: "LF L2 alloy model", vendors: "Primetals · SMS", row: R.models, span: [2, 2], activities: ["ops"], role: "Calculates alloy additions and heating to hit grade and casting temperature." },
  { id: "ccl2", name: "Caster L2", vendors: "Primetals · SMS · Danieli", row: R.models, span: [3, 3], activities: ["ops"], role: "Secondary cooling, speed, breakout prediction, and cut-length optimisation." },
  { id: "rhfl2", name: "Furnace L2", vendors: "Primetals · Tenova · SMS", row: R.models, span: [4, 4], activities: ["ops"], role: "Tracks each slab’s temperature and paces the furnace to the mill." },
  { id: "hsml2", name: "HSM L2 setup", vendors: "Primetals · SMS · TMEIC", row: R.models, span: [5, 5], activities: ["ops"], role: "Pass schedules, roll gaps, and cooling for each coil from its PDI." },
  { id: "cgl2", name: "Cold/CGL L2", vendors: "SMS · Primetals · Fives", row: R.models, span: [6, 6], activities: ["ops"], role: "Cold mill setup, anneal profiles, and zinc coating control." },
  { id: "crane", name: "Crane automation", vendors: "Konecranes · Demag", row: R.models, span: [7, 7], activities: ["ops"], role: "Automated coil crane moves and stack positions." },
  { id: "cm", name: "Condition monitoring", vendors: "SKF · Emerson AMS · Siemens", row: R.health, span: [1, 4], activities: ["maint"], role: "Vibration, thermal, and electrical health of transformers, drives, gearboxes, and fans." },
  { id: "sis", name: "Surface inspection", vendors: "Parsytec · ISRA · Cognex", row: R.health, span: [5, 6], activities: ["ops"], role: "Camera systems that map surface defects along every coil." },
  { id: "plc", name: "PLC / DCS · drives · safety", vendors: "Siemens S7 · ABB 800xA · Rockwell · TMEIC drives", row: R.control, span: [0, 7], activities: ["ops", "maint"], role: "Millisecond control: electrode regulation, mould level, gauge control, interlocks. Keeps running when IT is down." },
  { id: "sens", name: "Sensors · scales · thermocouples · gauges · cameras", vendors: "Endress+Hauser · ABB · Thermo · IMS · Hexagon", row: R.sensors, span: [0, 7], activities: ["ops", "maint"], role: "Raw measurements: weights, temperatures, chemistry probes, thickness, flatness, vibration." },
];

type Iface = {
  n: number;
  from: string;
  to: string;
  x: number;
  both?: boolean;
  reach?: string[];
  activities: Activity[];
  data: string;
  protocol: string;
  cadence: string;
};

const ifaces: Iface[] = [
  { n: 1, from: "erp", to: "aps", x: 0.35, activities: ["plan"], data: "Sales orders, customer specs, forecasts", protocol: "IDoc · OData", cadence: "Hourly" },
  { n: 2, from: "aps", to: "mmes", x: 1.5, activities: ["plan"], data: "Heat and cast sequence by grade", protocol: "ISA-95 B2MML · REST", cadence: "Per shift, re-plan on events" },
  { n: 3, from: "aps", to: "rmes", x: 5.25, activities: ["plan"], data: "Rolling programs, slab-to-order allocation", protocol: "ISA-95 B2MML · REST", cadence: "Per shift" },
  { n: 4, from: "cmms", to: "aps", x: 7.4, activities: ["maint", "plan"], data: "Outage, reline, and roll-change windows", protocol: "REST · SAP PM", cadence: "Weekly / on change" },
  { n: 5, from: "yard", to: "cmo", x: 0.6, activities: ["plan", "ops"], data: "Scrap stock by grade → charge recipe per heat", protocol: "REST · DB link", cadence: "Per heat" },
  { n: 6, from: "mmes", to: "eafl2", x: 1.3, activities: ["ops"], data: "Heat ID, grade, charge, target temp", protocol: "TCP telegrams · OPC UA", cadence: "Per heat" },
  { n: 7, from: "eafl2", to: "plc", x: 1.75, both: true, activities: ["ops"], data: "Electrode, burner, O₂ setpoints ↔ actuals", protocol: "Profinet · OPC UA", cadence: "ms – seconds" },
  { n: 8, from: "ems", to: "eafl2", x: 1.05, activities: ["plan", "ops"], data: "Power price curve, load limits", protocol: "OPC UA · REST", cadence: "15 minutes" },
  { n: 9, from: "lims", to: "lfl2", x: 2.5, activities: ["ops"], data: "Spectrometer chemistry per sample", protocol: "OPC UA · ASTM file", cadence: "Per sample (~3 min)" },
  { n: 10, from: "ccl2", to: "mmes", x: 3.5, activities: ["ops"], data: "Slab IDs, cut lengths, heat genealogy", protocol: "TCP telegrams", cadence: "Per slab" },
  { n: 11, from: "mmes", to: "rmes", x: 3.5, activities: ["ops"], data: "Slab handover with heat genealogy", protocol: "MES API · REST", cadence: "Per slab" },
  { n: 12, from: "rmes", to: "hsml2", x: 5.5, activities: ["ops"], data: "PDI: grade, target gauge, width, temps", protocol: "TCP telegrams", cadence: "Per slab" },
  { n: 13, from: "sis", to: "qms", x: 5.75, activities: ["ops"], data: "Defect maps per coil", protocol: "REST · file", cadence: "Per coil" },
  { n: 14, from: "plc", to: "hist", x: 4.5, activities: ["ops", "maint"], data: "All process tags", protocol: "OPC UA · PI connectors", cadence: "1 s, continuous" },
  { n: 15, from: "cm", to: "cmms", x: 2.9, activities: ["maint"], data: "Health alarms → maintenance notifications", protocol: "REST · MQTT", cadence: "On event" },
  { n: 16, from: "cmms", to: "erp", x: 0.7, both: true, activities: ["maint"], data: "Work orders, spares, maintenance cost", protocol: "SAP PM native · IDoc", cadence: "Daily / on event" },
  { n: 17, from: "mmes", to: "erp", x: 2.2, activities: ["ops"], data: "Production confirmations, consumption, yield", protocol: "IDoc · BAPI", cadence: "Per heat / coil" },
  { n: 18, from: "qms", to: "erp", x: 6.55, activities: ["ops"], data: "Usage decisions, mill test certificates", protocol: "SAP QM · IDoc", cadence: "Per coil" },
  { n: 19, from: "cyard", to: "erp", x: 7.65, activities: ["ops"], data: "Goods issue, deliveries, shipping docs", protocol: "IDoc · EDI", cadence: "Per truck / railcar" },
  { n: 20, from: "hist", to: "air", x: 4.0, activities: ["plan", "ops", "maint"], data: "Time-series context for any heat, slab, or asset", protocol: "PI Web API · SQL", cadence: "On demand" },
  { n: 21, from: "air", to: "erp", reach: ["erp", "aps", "cmms", "mmes", "rmes", "cyard", "lims", "qms", "ems"], x: 6.85, both: true, activities: ["plan", "ops", "maint"], data: "Reads ERP, APS, CMMS, both MES, yard, LIMS, QMS, and energy; returns draft plans and work orders for approval", protocol: "Read APIs · drafts", cadence: "On demand" },
  { n: 22, from: "sens", to: "plc", x: 6.2, activities: ["ops", "maint"], data: "Raw measurements: weights, temperatures, gauges, vibration", protocol: "4–20 mA · IO-Link · Profinet", cadence: "Milliseconds" },
];

const activityLabel: Record<Activity, string> = { plan: "Planning", ops: "Operations", maint: "Maintenance" };
const activityColor: Record<Activity, string> = { plan: "#2f6fb0", ops: "#FF5C00", maint: "#3f8a4f" };

const X0 = 156;
const COL = (1190 - X0) / stages.length;
const TOP = 48;
const ROW = 50;
const BOX = 32;
const GAP = ROW - BOX;
const PAD = 6;

const byId = Object.fromEntries(systems.map((s) => [s.id, s]));
const boxX = (s: System) => X0 + s.span[0] * COL + PAD;
const boxW = (s: System) => (s.span[1] - s.span[0] + 1) * COL - PAD * 2;
const rowY = (r: number) => TOP + r * ROW;

const ends = (f: Iface) => [f.from, ...(f.reach ?? [f.to])];
const toLabel = (f: Iface) => (f.reach ? `${f.reach.length} systems` : byId[f.to].name.split(" · ")[0]);

function geometry(f: Iface) {
  const a = byId[f.from];
  if (f.reach) {
    const y = rowY(a.row) - GAP / 2;
    return { x1: 0, y1: 0, x2: 0, y2: 0, bx: X0 + f.x * COL, by: y, fan: true };
  }
  const b = byId[f.to];
  if (a.row === b.row) {
    const leftToRight = a.span[1] < b.span[0];
    const x1 = leftToRight ? boxX(a) + boxW(a) : boxX(a);
    const x2 = leftToRight ? boxX(b) : boxX(b) + boxW(b);
    const y = rowY(a.row) + BOX / 2;
    return { x1, y1: y, x2, y2: y, bx: (x1 + x2) / 2, by: y, fan: false };
  }
  const x = X0 + f.x * COL;
  const down = a.row < b.row;
  const y1 = down ? rowY(a.row) + BOX : rowY(a.row);
  const y2 = down ? rowY(b.row) : rowY(b.row) + BOX;
  return { x1: x, y1, x2: x, y2, bx: x, by: down ? y1 + GAP / 2 : y1 - GAP / 2, fan: false };
}

export function SteelSystemMap() {
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<{ kind: "system" | "iface"; id: string } | null>(null);

  const inFilter = (acts: Activity[]) => filter === "all" || acts.includes(filter);
  const focusSystem = selected?.kind === "system" ? selected.id : null;
  const focusIface = selected?.kind === "iface" ? Number(selected.id) : null;

  const related = useMemo(() => {
    if (focusSystem) {
      const list = ifaces.filter((f) => ends(f).includes(focusSystem));
      return { ifaces: new Set(list.map((f) => f.n)), systems: new Set([focusSystem, ...list.flatMap(ends)]) };
    }
    if (focusIface) {
      const f = ifaces.find((i) => i.n === focusIface)!;
      return { ifaces: new Set([f.n]), systems: new Set(ends(f)) };
    }
    return null;
  }, [focusSystem, focusIface]);

  const systemOn = (s: System) => (related ? related.systems.has(s.id) : inFilter(s.activities));
  const ifaceOn = (f: Iface) => (related ? related.ifaces.has(f.n) : inFilter(f.activities));
  const height = TOP + rows.length * ROW + 8;

  const detail = focusSystem ? byId[focusSystem] : null;
  const detailIface = focusIface ? ifaces.find((f) => f.n === focusIface)! : null;
  const tableRows = ifaces.filter((f) => (related ? related.ifaces.has(f.n) : inFilter(f.activities)));

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex border border-line" role="group" aria-label="Activity lens">
          {(["all", "plan", "ops", "maint"] as Filter[]).map((f, i) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => {
                setFilter(f);
                setSelected(null);
              }}
              className={`flex h-[31px] items-center gap-1.5 px-3.5 font-mono text-[0.75rem] tracking-[-0.015rem] uppercase ${i ? "border-l border-line" : ""} ${filter === f ? "bg-foreground text-background" : "bg-surface text-muted"}`}
            >
              {f !== "all" ? <span className="size-2 rounded-full" style={{ background: activityColor[f] }} /> : null}
              {f === "all" ? "Whole map" : activityLabel[f]}
            </button>
          ))}
        </div>
        {selected ? (
          <button type="button" onClick={() => setSelected(null)} className="h-[31px] border border-line bg-surface px-3 font-mono text-[0.75rem] tracking-[-0.015rem] text-muted uppercase hover:border-foreground hover:text-foreground">
            Clear selection
          </button>
        ) : null}
        <span className="ml-auto font-mono text-[0.7rem] text-muted">Click a system or a numbered interface</span>
      </div>

      <div className="overflow-x-auto border border-line bg-surface">
        <svg viewBox={`0 0 1200 ${height}`} className="block h-auto w-full min-w-[72rem]" role="img" aria-label="Steel plant system and data-flow map">
          <defs>
            <marker id="ssm-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill="#101010" />
            </marker>
            <marker id="ssm-arrow-on" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill="#FF5C00" />
            </marker>
          </defs>

          {stages.map((st, i) => (
            <g key={st}>
              <rect x={X0 + i * COL} y={8} width={COL} height={height - 12} fill={i % 2 ? "#faf9f8" : "#ffffff"} />
              <text x={X0 + i * COL + COL / 2} y={30} textAnchor="middle" className="fill-foreground font-mono text-[10px] uppercase">
                {st}
              </text>
            </g>
          ))}
          <path d={`M${X0},${TOP - 8} H1190`} stroke="#d6d3d2" />

          {rows.map((r, i) => (
            <g key={r.label}>
              <path d={`M10,${rowY(i) + BOX + GAP / 2} H1190`} stroke="#eeecea" />
              <text x={14} y={rowY(i) + 14} className={`font-mono text-[10px] uppercase ${r.level === "overlay" ? "fill-accent" : "fill-foreground"}`}>
                {r.label}
              </text>
              <text x={14} y={rowY(i) + 27} className="fill-muted font-mono text-[9px]">
                {r.level === "overlay" ? "agent layer" : `ISA-95 ${r.level}`}
              </text>
            </g>
          ))}

          {ifaces.map((f) => {
            const g = geometry(f);
            if (g.fan) return null;
            const hot = related?.ifaces.has(f.n) ?? false;
            return (
              <line
                key={f.n}
                x1={g.x1}
                y1={g.y1}
                x2={g.x2}
                y2={g.y2}
                opacity={ifaceOn(f) ? 1 : 0.12}
                stroke={hot ? "#FF5C00" : "#101010"}
                strokeWidth={hot ? 1.8 : 1.1}
                markerEnd={`url(#${hot ? "ssm-arrow-on" : "ssm-arrow"})`}
                markerStart={f.both ? `url(#${hot ? "ssm-arrow-on" : "ssm-arrow"})` : undefined}
              />
            );
          })}

          {systems.map((s) => {
            const on = systemOn(s);
            const picked = focusSystem === s.id;
            const linked = !picked && (related?.systems.has(s.id) ?? false);
            const w = boxW(s);
            return (
              <g key={s.id} opacity={on ? 1 : 0.22} className="cursor-pointer" onClick={() => setSelected(picked ? null : { kind: "system", id: s.id })}>
                <rect
                  x={boxX(s)}
                  y={rowY(s.row)}
                  width={w}
                  height={BOX}
                  fill={s.air ? "#fff1e8" : picked ? "#101010" : "#ffffff"}
                  fillOpacity={picked ? 1 : 0.9}
                  stroke={s.air || picked || linked ? "#FF5C00" : "#bdb8b5"}
                  strokeDasharray={s.air ? "4 3" : undefined}
                  strokeWidth={picked || linked ? 1.6 : 1}
                />
                <text x={boxX(s) + 8} y={rowY(s.row) + 13} className={`text-[10.5px] ${picked ? "fill-white" : "fill-foreground"}`}>
                  {s.name}
                </text>
                {w > 200 ? (
                  <text x={boxX(s) + 8} y={rowY(s.row) + 26} className={`font-mono text-[8.5px] ${picked ? "fill-white/70" : "fill-muted"}`}>
                    {s.vendors}
                  </text>
                ) : (
                  <text x={boxX(s) + 8} y={rowY(s.row) + 26} className={`font-mono text-[8.5px] ${picked ? "fill-white/70" : "fill-muted"}`}>
                    {s.vendors.split(" · ")[0]}
                  </text>
                )}
                <g>
                  {s.activities.map((a, k) => (
                    <circle key={a} cx={boxX(s) + w - 8 - k * 8} cy={rowY(s.row) + 7} r={2.6} fill={activityColor[a]} />
                  ))}
                </g>
              </g>
            );
          })}

          {ifaces.map((f) => {
            const g = geometry(f);
            const hot = related?.ifaces.has(f.n) ?? false;
            return (
              <g key={f.n} opacity={ifaceOn(f) ? 1 : 0.12} className="cursor-pointer" onClick={() => setSelected(focusIface === f.n ? null : { kind: "iface", id: String(f.n) })}>
                <circle cx={g.bx} cy={g.by} r={8} fill={hot ? "#FF5C00" : "#101010"} stroke="#ffffff" strokeWidth={1.5} />
                <text x={g.bx} y={g.by + 3} textAnchor="middle" className="fill-white font-mono text-[8.5px]">
                  {f.n}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-faint uppercase">
        {(Object.keys(activityLabel) as Activity[]).map((a) => (
          <span key={a} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full" style={{ background: activityColor[a] }} /> used in {activityLabel[a].toLowerCase()}
          </span>
        ))}
        <span className="flex items-center gap-1.5">
          <span className="inline-flex size-4 items-center justify-center rounded-full bg-foreground text-[0.55rem] text-white">n</span> interface · arrow shows data direction
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-4 border border-dashed border-accent bg-[#fff1e8]" /> AIR agent layer
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="border border-line bg-surface p-4">
          {detail ? (
            <>
              <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">
                {rows[detail.row].label} · {rows[detail.row].level === "overlay" ? "agent layer" : `ISA-95 ${rows[detail.row].level}`} · {stages[detail.span[0]]}
                {detail.span[1] !== detail.span[0] ? ` → ${stages[detail.span[1]]}` : ""}
              </p>
              <h3 className="mt-1 text-xl tracking-[-0.03em] text-foreground">{detail.name}</h3>
              <p className="mt-1 font-mono text-[0.7rem] text-muted">{detail.vendors}</p>
              <p className="mt-3 text-sm leading-relaxed text-foreground">{detail.role}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {detail.activities.map((a) => (
                  <span key={a} className="flex items-center gap-1.5 border border-line px-2 py-0.5 font-mono text-[0.65rem] uppercase">
                    <span className="size-2 rounded-full" style={{ background: activityColor[a] }} />
                    {activityLabel[a]}
                  </span>
                ))}
              </div>
            </>
          ) : detailIface ? (
            <>
              <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">Interface {detailIface.n}</p>
              <h3 className="mt-1 text-xl tracking-[-0.03em] text-foreground">
                {byId[detailIface.from].name.split(" · ")[0]} {detailIface.both ? "↔" : "→"} {toLabel(detailIface)}
              </h3>
              {detailIface.reach ? (
                <p className="mt-1 text-sm text-muted">{detailIface.reach.map((id) => byId[id].name.split(" · ")[0]).join(" · ")}</p>
              ) : null}
              <dl className="mt-3 grid gap-2 text-sm">
                {(
                  [
                    ["Data", detailIface.data],
                    ["Protocol", detailIface.protocol],
                    ["Cadence", detailIface.cadence],
                    ["Used in", detailIface.activities.map((a) => activityLabel[a]).join(", ")],
                  ] as const
                ).map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-2 border-t border-line pt-2">
                    <dt className="font-mono text-[0.68rem] text-muted uppercase">{k}</dt>
                    <dd className="text-foreground">{v}</dd>
                  </div>
                ))}
              </dl>
            </>
          ) : (
            <>
              <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-accent uppercase">How to read it</p>
              <ul className="mt-3 grid gap-2 text-sm leading-relaxed text-foreground">
                <li>
                  <b className="font-medium">Columns</b> are process stages, left to right as the steel moves.
                </li>
                <li>
                  <b className="font-medium">Rows</b> are software layers, from ERP (days) at the top to sensors (milliseconds) at the bottom.
                </li>
                <li>
                  <b className="font-medium">Each box</b> spans the stages that system touches. Dots show whether it serves planning, operations, or maintenance.
                </li>
                <li>
                  <b className="font-medium">Numbered arrows</b> are interfaces: what data moves, over which protocol, how often.
                </li>
                <li>Pick a lens above to see only the systems and flows for planning, operations, or maintenance.</li>
              </ul>
            </>
          )}
        </div>

        <div className="overflow-x-auto border border-line bg-surface">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead>
              <tr className="border-b border-line font-mono text-[0.68rem] tracking-[-0.015rem] text-muted uppercase">
                <th className="px-3 py-2 font-normal">#</th>
                <th className="px-3 py-2 font-normal">From → to</th>
                <th className="px-3 py-2 font-normal">Data</th>
                <th className="px-3 py-2 font-normal">Protocol</th>
                <th className="px-3 py-2 font-normal">Cadence</th>
              </tr>
            </thead>
            <tbody>
              {tableRows.map((f) => (
                <tr
                  key={f.n}
                  onClick={() => setSelected({ kind: "iface", id: String(f.n) })}
                  className={`cursor-pointer border-b border-line last:border-0 hover:bg-[#faf9f8] ${focusIface === f.n ? "bg-[#fff1e8]" : ""}`}
                >
                  <td className="px-3 py-2 align-top">
                    <span className="inline-flex size-5 items-center justify-center rounded-full bg-foreground font-mono text-[0.6rem] text-white">{f.n}</span>
                  </td>
                  <td className="px-3 py-2 align-top text-foreground">
                    {byId[f.from].name.split(" · ")[0]} {f.both ? "↔" : "→"} {toLabel(f)}
                    <span className="mt-1 flex gap-1">
                      {f.activities.map((a) => (
                        <span key={a} className="size-2 rounded-full" style={{ background: activityColor[a] }} title={activityLabel[a]} />
                      ))}
                    </span>
                  </td>
                  <td className="px-3 py-2 align-top text-foreground">{f.data}</td>
                  <td className="px-3 py-2 align-top font-mono text-[0.75rem] text-muted">{f.protocol}</td>
                  <td className="px-3 py-2 align-top font-mono text-[0.75rem] text-muted">{f.cadence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
