import { SystemMap, type Iface, type System } from "@/components/system-map";

const stages = ["Batch house", "Furnace", "Tin bath", "Lehr", "Inspection", "Cutting & stacking", "Coat & laminate", "Warehouse & ship"];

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
  { id: "erp", name: "ERP · SD · MM · PP · QM · PM · FI/CO", vendors: "SAP S/4HANA · Oracle Fusion", row: R.erp, span: [0, 7], activities: ["plan", "ops", "maint"], role: "Commercial and financial backbone: customer orders, sand, soda ash and cullet purchasing, inventory valuation, rebuild capex, invoicing, month-end close. Thinks in days and orders, never in seconds." },
  { id: "aps", name: "Campaign planning & scheduling (APS)", vendors: "SAP IBP · DELMIA Quintiq · OMP · o9", row: R.aps, span: [0, 7], activities: ["plan"], role: "Sequences thickness and tint campaigns on a furnace that never stops, plans cut patterns, and slots coater and laminator runs. Every change costs hours of off-spec cullet, so the order of campaigns is the plan." },
  { id: "cmms", name: "CMMS / EAM · work orders & spares", vendors: "SAP PM · IBM Maximo · Hexagon EAM", row: R.cmms, span: [0, 7], activities: ["maint", "plan"], role: "Furnace campaign and cold-repair plans, regenerator and crown hot repairs, tin-bath and lehr roll maintenance, coater target changes, spare parts." },
  { id: "bmes", name: "Batch house control", vendors: "Zippe · EME · in-house", row: R.exec, span: [0, 0], activities: ["ops"], role: "Weighs and mixes sand, soda ash, dolomite, limestone, and cullet to the recipe and feeds the furnace doghouse." },
  { id: "hmes", name: "Hot-end MES · pull, thickness, campaigns", vendors: "Siemens Opcenter · AVEVA MES · in-house", row: R.exec, span: [1, 3], activities: ["ops"], role: "Owns the ribbon: pull rate, thickness and tint campaign, transition logging, tonnes melted, and hot-end yield." },
  { id: "cmes", name: "Cold-end MES · plate & pack tracking", vendors: "Grenzebach · Glassline · Bottero", row: R.exec, span: [4, 5], activities: ["ops"], role: "Gives every plate and stack an ID, links it to the ribbon position and defect map, and tracks cut yield and grade." },
  { id: "pmes", name: "Coating MES", vendors: "Von Ardenne · Bystronic · in-house", row: R.exec, span: [6, 6], activities: ["ops"], role: "Runs coater and laminator orders: layer stacks, PVB interlayers, and genealogy back to the base glass." },
  { id: "wms", name: "Warehouse & ship", vendors: "Grenzebach · SAP EWM · TMS", row: R.exec, span: [7, 7], activities: ["ops"], role: "Locates every stack on racks, plans rack returns, and loads inloader trailers against deliveries." },
  { id: "lims", name: "LIMS · batch & glass chemistry", vendors: "LabWare · Thermo SampleManager · in-house", row: R.quality, span: [0, 3], activities: ["ops"], role: "Raw-material and cullet chemistry, glass composition, redox, seeds and stones counts. The truth for melt quality." },
  { id: "qms", name: "QMS · grading & certificates", vendors: "SAP QM · in-house", row: R.quality, span: [4, 7], activities: ["ops"], role: "Grades plates against optical and coating specs, makes release and downgrade decisions, and issues EN 572 / CE declarations." },
  { id: "ems", name: "Energy management · gas, O₂, power", vendors: "Siemens · ABB · Schneider", row: R.energy, span: [1, 3], activities: ["plan", "ops"], role: "Gas and oxygen contracts, electric-boost power, and CO₂ accounting. The furnace is most of the plant’s energy bill." },
  { id: "bcalc", name: "Batch calc", vendors: "In-house · Glass Service", row: R.models, span: [0, 0], activities: ["plan", "ops"], role: "Calculates the recipe that hits target composition and tint from current raw-material chemistry and cullet ratio." },
  { id: "fapc", name: "Furnace APC", vendors: "Glass Service · PaneraTech · FIC", row: R.models, span: [1, 1], activities: ["ops"], role: "Model-predictive control of combustion, boost, and glass temperature; manages regenerator reversals." },
  { id: "tinl2", name: "Tin bath L2", vendors: "Fives · Grenzebach · in-house", row: R.models, span: [2, 2], activities: ["ops"], role: "Top-roller speeds and angles, bath temperatures, and atmosphere to hold thickness and width." },
  { id: "lehrl2", name: "Lehr L2", vendors: "Fives · Grenzebach", row: R.models, span: [3, 3], activities: ["ops"], role: "Annealing profile by zone so the ribbon cools without stress and cuts cleanly." },
  { id: "cutopt", name: "Cutting optimizer", vendors: "Grenzebach · Bottero · LiSEC", row: R.models, span: [5, 5], activities: ["ops"], role: "Places cuts around defects to maximise prime plates for the order mix." },
  { id: "coatl2", name: "Coater L2", vendors: "Von Ardenne · Leybold", row: R.models, span: [6, 6], activities: ["ops"], role: "Magnetron power, gas flows, and line speed per layer to hit Low-E optical specs." },
  { id: "asrs", name: "Stackers & AS/RS", vendors: "Grenzebach · Bottero", row: R.models, span: [7, 7], activities: ["ops"], role: "Robotic stackers and automated rack storage for jumbo plates." },
  { id: "cm", name: "Condition & refractory monitoring", vendors: "PaneraTech · thermal cameras · SKF", row: R.health, span: [1, 3], activities: ["maint"], role: "Refractory wear, crown and regenerator hot spots, and health of fans, drives, and tin-bath rolls." },
  { id: "ois", name: "Optical inspection", vendors: "ISRA · Pilkington · Softsolution", row: R.health, span: [4, 5], activities: ["ops"], role: "Line-scan cameras that map bubbles, stones, and distortion along every metre of ribbon." },
  { id: "plc", name: "PLC / DCS · burners · drives · SIS", vendors: "Honeywell Experion · Siemens PCS 7 · Rockwell · HIMA", row: R.control, span: [0, 7], activities: ["ops", "maint"], role: "Burners, reversals, tin-bath atmosphere, lehr fans, cutting bridges, and safety trips. Keeps running when IT is down." },
  { id: "sens", name: "Sensors · scales · thermocouples · pyrometers · cameras", vendors: "Endress+Hauser · LumaSense · Yokogawa · Mikron", row: R.sensors, span: [0, 7], activities: ["ops", "maint"], role: "Raw measurements: batch weights, crown and bath temperatures, glass level, thickness, stress, vibration." },
  { id: "hist", name: "Process historian", vendors: "AVEVA PI · Honeywell PHD · AspenTech IP.21", row: R.data, span: [0, 7], activities: ["ops", "maint", "plan"], role: "Stores every sensor and model tag (1-second resolution) for the whole furnace campaign. The memory of the plant floor." },
  { id: "air", name: "AIR · read-only agents across systems", vendors: "Reads historian, MES, CMMS, ERP · proposes, humans approve", row: R.air, span: [0, 7], activities: ["plan", "ops", "maint"], role: "Joins the data no single system holds: batch chemistry + furnace temperatures + defect maps + maintenance history. Answers questions and drafts plans or work orders for people to approve.", air: true },
];

const ifaces: Iface[] = [
  { n: 1, from: "erp", to: "aps", x: 0.35, activities: ["plan"], data: "Sales orders, forecasts, mix by thickness and coating", protocol: "IDoc · OData", cadence: "Hourly" },
  { n: 2, from: "aps", to: "hmes", x: 1.5, activities: ["plan"], data: "Campaign plan: thickness, tint, pull-rate changes", protocol: "ISA-95 B2MML · REST", cadence: "Daily, re-plan on events" },
  { n: 3, from: "aps", to: "cmes", x: 4.5, activities: ["plan"], data: "Cut plans: jumbo and split sizes per order", protocol: "ISA-95 B2MML · REST", cadence: "Per shift" },
  { n: 4, from: "cmms", to: "aps", x: 7.4, activities: ["maint", "plan"], data: "Hot-repair and cold-repair windows, coater target changes", protocol: "REST · SAP PM", cadence: "Weekly / on change" },
  { n: 5, from: "lims", to: "bcalc", x: 0.3, activities: ["plan", "ops"], data: "Raw-material and cullet chemistry", protocol: "REST · DB link", cadence: "Per delivery / shift" },
  { n: 6, from: "bcalc", to: "bmes", x: 0.7, activities: ["ops"], data: "Recipe: weight per component, cullet ratio", protocol: "OPC UA · DB link", cadence: "Per recipe change" },
  { n: 7, from: "hmes", to: "fapc", x: 1.3, activities: ["ops"], data: "Pull rate, glass level, tint targets", protocol: "OPC UA", cadence: "Per change" },
  { n: 8, from: "ems", to: "fapc", x: 1.05, activities: ["plan", "ops"], data: "Gas and O₂ prices, electric-boost limits", protocol: "OPC UA · REST", cadence: "15 minutes" },
  { n: 9, from: "fapc", to: "plc", x: 1.75, both: true, activities: ["ops"], data: "Burner, boost, and reversal setpoints ↔ crown and bottom temperatures", protocol: "Profinet · OPC UA", cadence: "Seconds" },
  { n: 10, from: "hmes", to: "tinl2", x: 2.5, activities: ["ops"], data: "Target thickness and width, top-roller settings", protocol: "OPC UA · TCP telegrams", cadence: "Per campaign change" },
  { n: 11, from: "ois", to: "cutopt", x: 5.3, activities: ["ops"], data: "Defect map per metre of ribbon", protocol: "TCP · vendor API", cadence: "Milliseconds" },
  { n: 12, from: "cutopt", to: "cmes", x: 5.5, activities: ["ops"], data: "Plate IDs, sizes, grades, stack assignment", protocol: "TCP telegrams · REST", cadence: "Per plate" },
  { n: 13, from: "ois", to: "qms", x: 4.3, activities: ["ops"], data: "Defect classes and counts per plate", protocol: "REST · file", cadence: "Per plate" },
  { n: 14, from: "plc", to: "hist", x: 3.5, activities: ["ops", "maint"], data: "All process tags", protocol: "OPC UA · PI connectors", cadence: "1 s, continuous" },
  { n: 15, from: "cm", to: "cmms", x: 2.9, activities: ["maint"], data: "Refractory wear and hot-spot alarms → maintenance notifications", protocol: "REST · MQTT", cadence: "On event" },
  { n: 16, from: "cmms", to: "erp", x: 0.7, both: true, activities: ["maint"], data: "Work orders, spares, rebuild and repair cost", protocol: "SAP PM native · IDoc", cadence: "Daily / on event" },
  { n: 17, from: "hmes", to: "erp", x: 2.2, activities: ["ops"], data: "Production confirmations: tonnes pulled, yield, energy", protocol: "IDoc · BAPI", cadence: "Per shift" },
  { n: 18, from: "qms", to: "erp", x: 6.8, activities: ["ops"], data: "Usage decisions, EN 572 / CE declarations", protocol: "SAP QM · IDoc", cadence: "Per stack" },
  { n: 19, from: "wms", to: "erp", x: 7.65, activities: ["ops"], data: "Goods issue, deliveries, rack returns", protocol: "IDoc · EDI", cadence: "Per truck" },
  { n: 20, from: "hist", to: "air", x: 4.0, activities: ["plan", "ops", "maint"], data: "Time-series context for any campaign, plate, or asset", protocol: "PI Web API · SQL", cadence: "On demand" },
  { n: 21, from: "air", to: "erp", reach: ["erp", "aps", "cmms", "bmes", "hmes", "cmes", "pmes", "wms", "lims", "qms", "ems"], x: 6.85, both: true, activities: ["plan", "ops", "maint"], data: "Reads ERP, APS, CMMS, every MES, warehouse, LIMS, QMS, and energy; returns draft plans and work orders for approval", protocol: "Read APIs · drafts", cadence: "On demand" },
  { n: 22, from: "sens", to: "plc", x: 6.2, activities: ["ops", "maint"], data: "Raw measurements: weights, temperatures, glass level, thickness, vibration", protocol: "4–20 mA · IO-Link · Profinet", cadence: "Milliseconds" },
  { n: 23, from: "cmes", to: "pmes", x: 6, activities: ["ops"], data: "Stacks routed to coating or laminating, with plate genealogy", protocol: "MES API · REST", cadence: "Per stack" },
  { n: 24, from: "pmes", to: "coatl2", x: 6.3, activities: ["ops"], data: "Coating recipe: layer stack, line speed", protocol: "OPC UA", cadence: "Per recipe" },
  { n: 25, from: "wms", to: "asrs", x: 7.3, activities: ["ops"], data: "Rack moves and stack positions", protocol: "OPC UA · TCP", cadence: "Per move" },
];

export function GlassSystemMap() {
  return <SystemMap stages={stages} rows={rows} systems={systems} ifaces={ifaces} label="Float-glass plant system and data-flow map" material="glass" />;
}
