import { SystemMap, type Iface, type System } from "@/components/system-map";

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

export function SteelSystemMap() {
  return <SystemMap stages={stages} rows={rows} systems={systems} ifaces={ifaces} label="Steel plant system and data-flow map" material="steel" />;
}
