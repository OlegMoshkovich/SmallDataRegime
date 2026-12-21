import { SystemMap, type Iface, type System } from "@/components/system-map";

const stages = ["Alumina refinery", "Carbon plant", "Potlines", "Metal transport", "Casthouse furnaces", "DC casting", "Rolling & extrusion", "Warehouse & ship"];

const rows = [
  { label: "Enterprise", level: "L4" },
  { label: "Planning", level: "L3" },
  { label: "Maintenance", level: "L3/L4" },
  { label: "Execution", level: "L3" },
  { label: "Quality", level: "L3" },
  { label: "Energy & CO₂", level: "L3/L4" },
  { label: "Process models", level: "L2" },
  { label: "Inspection & health", level: "L2" },
  { label: "Control", level: "L1" },
  { label: "Sensors", level: "L0" },
  { label: "Data", level: "L2.5" },
  { label: "AIR", level: "overlay" },
] as const;

const R = { erp: 0, aps: 1, cmms: 2, exec: 3, quality: 4, energy: 5, models: 6, health: 7, control: 8, sensors: 9, data: 10, air: 11 } as const;

const systems: System[] = [
  { id: "erp", name: "ERP · SD · MM · PP · QM · PM · FI/CO", vendors: "SAP S/4HANA · Oracle Fusion", row: R.erp, span: [0, 7], activities: ["plan", "ops", "maint"], role: "Commercial and financial backbone: customer orders, bauxite, coke, pitch and alloy purchasing, LME-linked pricing, inventory valuation, maintenance cost, month-end close. Thinks in days and orders, never in seconds." },
  { id: "aps", name: "Planning & S&OP · metal, alloy & cast plans", vendors: "SAP IBP · Kinaxis · o9 · PSI Metals", row: R.aps, span: [0, 7], activities: ["plan"], role: "Balances what the potlines will make against what customers ordered: which alloys and products to cast, drop sequences, rolling campaigns, and when pot relines and outages fit." },
  { id: "cmms", name: "CMMS / EAM · work orders & spares", vendors: "SAP PM · IBM Maximo · Hexagon EAM", row: R.cmms, span: [0, 7], activities: ["maint", "plan"], role: "Pot relines, baking-furnace fire cycles, pot tending machines, crucible vehicles, casting tables, mill rolls, spare parts." },
  { id: "rmb", name: "Mass balance", vendors: "AVEVA Sigmafine · in-house", row: R.exec, span: [0, 0], activities: ["ops", "plan"], role: "Closes the alumina, caustic, and bauxite balance across the refinery every day." },
  { id: "pmes", name: "Potroom MES · anodes, pots, taps", vendors: "In-house · PSI Metals", row: R.exec, span: [1, 3], activities: ["ops"], role: "Owns the pots: anode change schedule, bath and metal chemistry per pot, tap lists, and current efficiency." },
  { id: "cmes", name: "Casthouse MES · alloy, drops, genealogy", vendors: "PSI Metals · Siemens Opcenter · in-house", row: R.exec, span: [4, 5], activities: ["ops"], role: "Owns the drop: alloy recipe, furnace batches, cast IDs, and genealogy from each billet or slab back to the pots it came from." },
  { id: "rmes", name: "Rolling MES", vendors: "PSI Metals · SMS digital", row: R.exec, span: [6, 6], activities: ["ops"], role: "Rolling and extrusion orders, coil and profile IDs, routing to finishing." },
  { id: "wms", name: "Warehouse & ship", vendors: "SAP EWM · TMS", row: R.exec, span: [7, 7], activities: ["ops"], role: "Locates every ingot stack, coil, and billet bundle, and loads trucks, rail, and vessels." },
  { id: "lims", name: "LIMS · alumina, bath & metal chemistry", vendors: "LabWare · Thermo SampleManager · STARLIMS", row: R.quality, span: [0, 4], activities: ["ops"], role: "Liquor and alumina quality, anode properties, bath ratio and metal purity per pot, and furnace spectrometer samples before casting." },
  { id: "qms", name: "QMS · release & certificates", vendors: "SAP QM · in-house", row: R.quality, span: [5, 7], activities: ["ops"], role: "Collects inspection results per cast and coil, makes release decisions, and issues certificates and ASI chain-of-custody records." },
  { id: "ems", name: "Energy · power contracts & load shedding", vendors: "Vendor energy systems · in-house", row: R.energy, span: [1, 3], activities: ["plan", "ops"], role: "A smelter uses about 14 MWh per tonne. Manages power contracts, line current, and demand-response requests from the grid." },
  { id: "sus", name: "Sustainability · CO₂ & PFC per tonne", vendors: "Sphera · SAP · in-house", row: R.energy, span: [4, 7], activities: ["plan", "ops"], role: "Calculates CO₂ and PFC emissions per tonne for ASI, customer, and regulatory reporting." },
  { id: "apc", name: "Refinery APC", vendors: "AspenTech DMC · Honeywell Profit", row: R.models, span: [0, 0], activities: ["ops"], role: "Model-predictive control of digestion, precipitation, and calcination." },
  { id: "bake", name: "Baking furnace", vendors: "Fives · Innovatherm", row: R.models, span: [1, 1], activities: ["ops"], role: "Fire-cycle control for the anode baking furnace." },
  { id: "potc", name: "Pot control", vendors: "Rio Tinto AP · GAMI · SAMI", row: R.models, span: [2, 2], activities: ["ops"], role: "Feeds alumina, moves the anode beam, and kills anode effects on every pot, every few seconds." },
  { id: "ptm", name: "Crucible logistics", vendors: "In-house · Hencon", row: R.models, span: [3, 3], activities: ["ops"], role: "Plans tapping rounds and tracks every crucible from pot to furnace." },
  { id: "furn", name: "Alloy calc", vendors: "Pyrotek · in-house", row: R.models, span: [4, 4], activities: ["ops"], role: "Calculates alloy additions and furnace firing to hit chemistry and temperature." },
  { id: "castl2", name: "DC caster L2", vendors: "Wagstaff · Hertwich · Almex", row: R.models, span: [5, 5], activities: ["ops"], role: "Casting speed, water flow, and start-up recipes for billets and slabs." },
  { id: "rolll2", name: "Rolling L2", vendors: "Primetals · SMS · ABB", row: R.models, span: [6, 6], activities: ["ops"], role: "Pass schedules, thermal and flatness models for each coil." },
  { id: "crane", name: "Cranes & AS/RS", vendors: "Konecranes · Demag", row: R.models, span: [7, 7], activities: ["ops"], role: "Automated crane moves and stack positions." },
  { id: "cm", name: "Pot & rectifier health", vendors: "In-house · SKF · Siemens", row: R.health, span: [1, 3], activities: ["maint"], role: "Potshell hot spots, cathode temperatures, cell-voltage noise, rectifier and fan health." },
  { id: "ins", name: "Ultrasonic & surface inspection", vendors: "ISRA · Parsytec · Olympus", row: R.health, span: [5, 6], activities: ["ops"], role: "Ultrasonic checks of billets and slabs; camera inspection of rolled surfaces." },
  { id: "plc", name: "DCS / PLC · rectifiers · drives · SIS", vendors: "Honeywell Experion · ABB 800xA · Siemens · Rockwell · Triconex", row: R.control, span: [0, 7], activities: ["ops", "maint"], role: "Refinery loops, rectifiers, pot tending machines, furnace burners, casting tables, mill drives, and safety trips. Keeps running when IT is down." },
  { id: "sens", name: "Sensors · scales · thermocouples · spectrometers · cameras", vendors: "Endress+Hauser · ABB · Yokogawa · Thermo", row: R.sensors, span: [0, 7], activities: ["ops", "maint"], role: "Raw measurements: flows, cell voltage and current, bath and metal temperatures, weights, gauge, vibration." },
  { id: "hist", name: "Process historian", vendors: "AVEVA PI · Honeywell PHD · AspenTech IP.21 · Canary", row: R.data, span: [0, 7], activities: ["ops", "maint", "plan"], role: "Stores every sensor and model tag (1-second resolution) for years, including the voltage of every pot. The memory of the plant floor." },
  { id: "air", name: "AIR · read-only agents across systems", vendors: "Reads historian, MES, CMMS, ERP · proposes, humans approve", row: R.air, span: [0, 7], activities: ["plan", "ops", "maint"], role: "Joins the data no single system holds: pot chemistry + tap weights + cast genealogy + maintenance history. Answers questions and drafts plans or work orders for people to approve.", air: true },
];

const ifaces: Iface[] = [
  { n: 1, from: "erp", to: "aps", x: 0.35, activities: ["plan"], data: "Sales orders, alloy and product mix, forecasts", protocol: "IDoc · OData", cadence: "Hourly" },
  { n: 2, from: "aps", to: "pmes", x: 1.5, activities: ["plan"], data: "Metal demand by purity; anode-change and tapping plan", protocol: "ISA-95 B2MML · REST", cadence: "Daily" },
  { n: 3, from: "aps", to: "cmes", x: 4.5, activities: ["plan"], data: "Cast plan: alloy, drop sequence, billet / slab / ingot mix", protocol: "ISA-95 B2MML · REST", cadence: "Per shift" },
  { n: 4, from: "cmms", to: "aps", x: 7.4, activities: ["maint", "plan"], data: "Pot relines, caster and mill outage windows", protocol: "REST · SAP PM", cadence: "Weekly / on change" },
  { n: 5, from: "lims", to: "apc", x: 0.3, activities: ["ops"], data: "Liquor and alumina chemistry", protocol: "OPC UA · DB link", cadence: "Per sample" },
  { n: 6, from: "rmb", to: "erp", x: 0.6, activities: ["ops", "plan"], data: "Alumina tonnes, bauxite and caustic consumption", protocol: "IDoc · BAPI", cadence: "Daily" },
  { n: 7, from: "pmes", to: "potc", x: 2.3, activities: ["ops"], data: "Pot targets: bath ratio, anode-change list", protocol: "OPC UA · DB link", cadence: "Per shift" },
  { n: 8, from: "ems", to: "potc", x: 2.6, activities: ["plan", "ops"], data: "Line-current setpoint, load-shed requests", protocol: "OPC UA · IEC 61850", cadence: "Minutes" },
  { n: 9, from: "potc", to: "plc", x: 2.75, both: true, activities: ["ops"], data: "Alumina feed and anode-beam moves ↔ cell voltage and current", protocol: "Profinet · Modbus", cadence: "ms – seconds" },
  { n: 10, from: "lims", to: "pmes", x: 1.7, activities: ["ops"], data: "Bath chemistry and metal purity per pot", protocol: "REST · DB link", cadence: "Per sample" },
  { n: 11, from: "pmes", to: "ptm", x: 3.4, activities: ["ops"], data: "Tap list: pot, metal weight, purity", protocol: "REST", cadence: "Per tapping round" },
  { n: 12, from: "ptm", to: "furn", x: 3.9, activities: ["ops"], data: "Crucible arrivals: weight, purity, temperature", protocol: "REST · RFID", cadence: "Per crucible" },
  { n: 13, from: "cmes", to: "furn", x: 4.3, activities: ["ops"], data: "Alloy recipe and drop targets", protocol: "OPC UA", cadence: "Per drop" },
  { n: 14, from: "furn", to: "castl2", x: 4.9, activities: ["ops"], data: "Metal ready: alloy, temperature, hydrogen", protocol: "OPC UA", cadence: "Per drop" },
  { n: 15, from: "castl2", to: "cmes", x: 5.5, activities: ["ops"], data: "Cast IDs, lengths, genealogy back to drop and pots", protocol: "TCP telegrams · REST", cadence: "Per drop" },
  { n: 16, from: "cmms", to: "erp", x: 1.1, both: true, activities: ["maint"], data: "Work orders, spares, reline and repair cost", protocol: "SAP PM native · IDoc", cadence: "Daily / on event" },
  { n: 17, from: "pmes", to: "erp", x: 2.0, activities: ["ops"], data: "Production: tonnes tapped, current efficiency, energy", protocol: "IDoc · BAPI", cadence: "Per shift" },
  { n: 18, from: "qms", to: "erp", x: 6.8, activities: ["ops"], data: "Usage decisions, certificates, ASI records", protocol: "SAP QM · IDoc", cadence: "Per cast / coil" },
  { n: 19, from: "wms", to: "erp", x: 7.65, activities: ["ops"], data: "Goods issue, deliveries, shipping docs", protocol: "IDoc · EDI", cadence: "Per truck / vessel" },
  { n: 20, from: "hist", to: "air", x: 4.0, activities: ["plan", "ops", "maint"], data: "Time-series context for any pot, drop, or asset", protocol: "PI Web API · SQL", cadence: "On demand" },
  { n: 21, from: "air", to: "erp", reach: ["erp", "aps", "cmms", "rmb", "pmes", "cmes", "rmes", "wms", "lims", "qms", "ems", "sus"], x: 6.85, both: true, activities: ["plan", "ops", "maint"], data: "Reads ERP, APS, CMMS, every MES, warehouse, LIMS, QMS, energy, and sustainability; returns draft plans and work orders for approval", protocol: "Read APIs · drafts", cadence: "On demand" },
  { n: 22, from: "sens", to: "plc", x: 6.2, activities: ["ops", "maint"], data: "Raw measurements: flows, voltages, temperatures, weights, vibration", protocol: "4–20 mA · IO-Link · Profinet", cadence: "Milliseconds" },
  { n: 23, from: "cmes", to: "rmes", x: 6, activities: ["ops"], data: "Slabs and billets handed over with genealogy", protocol: "MES API · REST", cadence: "Per cast" },
  { n: 24, from: "rmes", to: "rolll2", x: 6.3, activities: ["ops"], data: "PDI: alloy, target gauge, temper", protocol: "TCP telegrams", cadence: "Per coil" },
  { n: 25, from: "cm", to: "cmms", x: 1.9, activities: ["maint"], data: "Hot spots, cathode failures, rectifier alarms → notifications", protocol: "REST · MQTT", cadence: "On event" },
  { n: 26, from: "ins", to: "qms", x: 5.8, activities: ["ops"], data: "Ultrasonic and surface defect results", protocol: "REST · file", cadence: "Per cast / coil" },
  { n: 27, from: "hist", to: "sus", x: 4.5, activities: ["plan", "ops"], data: "Energy, anode effects, tonnes → CO₂ and PFC per tonne", protocol: "PI Web API · SQL", cadence: "Daily" },
  { n: 28, from: "apc", to: "plc", x: 0.5, both: true, activities: ["ops"], data: "Digestion, precipitation, calcination setpoints ↔ actuals", protocol: "OPC UA", cadence: "Seconds" },
  { n: 29, from: "plc", to: "hist", x: 3.5, activities: ["ops", "maint"], data: "All process tags, including every pot’s voltage", protocol: "OPC UA · PI connectors", cadence: "1 s, continuous" },
  { n: 30, from: "wms", to: "crane", x: 7.3, activities: ["ops"], data: "Crane moves and stack positions", protocol: "OPC UA · TCP", cadence: "Per move" },
];

export function AluminumSystemMap() {
  return <SystemMap stages={stages} rows={rows} systems={systems} ifaces={ifaces} label="Aluminum plant system and data-flow map" material="metal" />;
}
