"use client";

import { Fragment, useState } from "react";
import { useTwinAccordions } from "@/lib/twin-accordions";
import {
  Caption,
  Cards,
  DomainShell,
  Facts,
  GlossaryList,
  Lede,
  Section,
  Table,
} from "@/components/domain-ui";
import {
  GenealogyDiagram,
  PotControlDiagram,
  PurdueDiagram,
  SwimlaneDiagram,
  TimeHorizonChart,
  ValueChainDiagram,
  swimlaneSteps,
} from "@/components/industry-diagrams";
import { AluminumSystemMap } from "@/components/aluminum-system-map";
import { AluminumCasthouseTwin } from "@/components/aluminum-casthouse-twin";
import { AluminumChainTwin } from "@/components/aluminum-chain-twin";
import { AluminumMillTwin } from "@/components/aluminum-mill-twin";
import { AluminumExtrusionTwin } from "@/components/aluminum-extrusion-twin";
import { AluminumSmelterTwin } from "@/components/aluminum-smelter-twin";
import { AluminumSimulator } from "@/components/aluminum-simulator";
import { AsasFacilityTwin } from "@/components/asas-facility-twin";
import { ManufacturingSlides } from "@/components/manufacturing-slides";

const views = [
  { id: "overview", label: "Overview" },
  { id: "glossary", label: "Glossary" },
  { id: "systems", label: "Systems" },
  { id: "flow", label: "Data flow" },
  { id: "map", label: "System map" },
  { id: "smelter", label: "Smelter" },
  { id: "operators", label: "Operators" },
  { id: "twin", label: "Digital twin" },
  { id: "simulator", label: "Simulator" },
  { id: "slides", label: "Slides" },
] as const;

const whyNotOne = [
  {
    title: "Different physics at each stage",
    body: "Mining is a fleet problem. Refining is continuous chemistry. Smelting is electrochemistry that runs without stopping for years. Casting and rolling are discrete orders with an ID on every slab and coil. No single product models all of them well.",
  },
  {
    title: "Different clocks",
    body: "A pot controller acts every second and a gauge loop every few milliseconds. ERP thinks in days and month-end closes. Hundreds of pots × dozens of signals × one sample per second is not a load an ERP is built to take.",
  },
  {
    title: "Safety and uptime come first",
    body: "If a potline loses power for a few hours, the bath and metal start to freeze and the pots can be lost. Control has to keep running when IT is down, so OT sits on its own segmented network.",
  },
  {
    title: "Specialists win each layer",
    body: "DCS vendors own refinery control. Mining has its own fleet and planning tools. Metals-specific MES vendors know coils, temper, and genealogy. The smelting technology owner often supplies the pot control system along with the cell design.",
  },
  {
    title: "Acquisitions and joint ventures",
    body: "Refineries and smelters are often co-owned or were bought from other producers. Each arrives with its own systems and sometimes its own books, and replacing working plant control is risky and slow.",
  },
  {
    title: "Energy is the biggest cost",
    body: "Power is often 30–40% of a smelter’s cash cost. Power contracts, demand response, and the line current setpoint are managed by dedicated energy systems that sit between ERP and the potline.",
  },
] as const;

const erpDoes = [
  [
    "Finance and controlling",
    "General ledger, cost centers, product cost per tonne by site and alloy, month-end close, group consolidation",
  ],
  [
    "Procurement",
    "Caustic soda, petroleum coke, pitch, aluminium fluoride, spares, contractors, and often the power contract",
  ],
  [
    "Sales and distribution",
    "Orders by alloy, temper, gauge, width; pricing tied to the LME aluminium price plus premiums; shipping and invoicing",
  ],
  [
    "Plant maintenance (EAM)",
    "Equipment hierarchy, work orders, spare parts, maintenance plans. Often SAP PM; some sites run IBM Maximo instead",
  ],
  [
    "Inventory and material ledger",
    "Value of stockpiles, alumina in silos, metal in process, finished coils",
  ],
  [
    "HR, safety, compliance",
    "People, shifts, training, incident records, emissions reporting, certification such as ASI",
  ],
] as const;

const erpDoesNot = [
  [
    "Process signals",
    "Pot voltage, digester temperature, mill force, collected every second or faster. These live in the historian",
  ],
  [
    "Setpoints and recipes",
    "Alloy recipes, casting practice, rolling pass schedules. These live in MES and Level 2",
  ],
  [
    "Shift-level execution",
    "Which pot to tap, which anode to change, which slab goes to which coil. This is MES",
  ],
  [
    "Lab detail",
    "Spectrometer readings, bath chemistry, tensile tests. These live in LIMS and are summarized up",
  ],
  [
    "Defect maps",
    "Surface inspection images and gauge profiles along a coil. These live in quality systems",
  ],
] as const;

const systemsRows = [
  [
    "L4",
    "ERP",
    "Finance, procurement, sales, inventory value, HR, consolidation",
    "SAP S/4HANA (most common), SAP ECC, Oracle Fusion / E-Business Suite",
  ],
  [
    "L4",
    "Asset maintenance (EAM)",
    "Equipment hierarchy, work orders, spares, reliability",
    "SAP PM, IBM Maximo, Hexagon EAM",
  ],
  [
    "L4",
    "Planning (APS, S&OP)",
    "Multi-site supply and demand, campaign planning",
    "SAP IBP, Kinaxis, o9, PSI Metals planning",
  ],
  [
    "L4",
    "Energy management",
    "Power contracts, load shedding, demand response",
    "Vendor energy systems and in-house tools",
  ],
  [
    "L4",
    "Sustainability",
    "CO2 per tonne, PFC emissions, ASI and customer reporting",
    "SAP sustainability products, Sphera, in-house",
  ],
  [
    "L3",
    "Mine fleet management",
    "Assigns trucks to shovels, tracks loads and grade",
    "Komatsu Modular DISPATCH, Hitachi Wenco, Hexagon MineOps, Cat MineStar",
  ],
  [
    "L3",
    "Mine planning and geology",
    "Block models, pit design, schedules",
    "Sandvik Deswik, Hexagon MinePlan, Datamine, Seequent Leapfrog",
  ],
  [
    "L3",
    "Process historian",
    "Stores every tag at high frequency for years",
    "AVEVA PI (formerly OSIsoft), Honeywell PHD, AspenTech IP.21, Canary",
  ],
  [
    "L3",
    "LIMS",
    "Samples, tests, specs, certificates",
    "LabWare, Thermo Fisher SampleManager, STARLIMS",
  ],
  [
    "L3",
    "MES (metals)",
    "Orders, scheduling, genealogy, quality, yield in casthouse and rolling",
    "PSI Metals, Siemens Opcenter, SMS digital, AVEVA MES, in-house",
  ],
  [
    "L3",
    "Mass balance, reconciliation",
    "Closes the material and caustic balance across the refinery",
    "AVEVA (Sigmafine), in-house models",
  ],
  [
    "L2",
    "DCS",
    "Runs continuous refinery and carbon plant loops",
    "Honeywell Experion, ABB 800xA, Emerson DeltaV, Yokogawa CENTUM, Siemens PCS 7",
  ],
  [
    "L2",
    "Advanced process control",
    "Model predictive control on digestion, precipitation, calcination",
    "AspenTech DMC, Honeywell Profit Suite, ABB",
  ],
  [
    "L2",
    "Pot control",
    "Feeds alumina, moves anodes, handles anode effects",
    "Supplied with the smelting technology (for example Rio Tinto AP / ALPSYS) or by Chinese design institutes such as GAMI and SAMI",
  ],
  [
    "L2",
    "Rolling and extrusion Level 2",
    "Pass schedules, thermal and flatness models",
    "Primetals, SMS group, Danieli, ABB",
  ],
  [
    "L1",
    "PLC and drives",
    "Machine-level control",
    "Siemens, Rockwell, Schneider, ABB",
  ],
  [
    "L1",
    "Safety systems (SIS)",
    "Shut down safely on dangerous conditions",
    "Schneider Triconex, HIMA, Honeywell Safety Manager",
  ],
] as const;

const standards = [
  [
    "ISA-95 (IEC 62264)",
    "Defines the levels and the objects exchanged between ERP and MES: orders, materials, equipment, personnel, performance. B2MML is its XML form.",
  ],
  [
    "Purdue model",
    "The reference picture for OT network segmentation. Each level only talks to the one next to it, through a DMZ between IT and OT.",
  ],
  [
    "OPC UA",
    "The common way to read and write tags between PLCs, SCADA, historians, and MES, with a typed information model.",
  ],
  [
    "MQTT and Unified Namespace",
    "A newer pattern: every system publishes its current state to one broker, organized by site, area, and line, instead of point-to-point interfaces.",
  ],
  [
    "SAP connectors",
    "SAP Digital Manufacturing, Plant Connectivity (PCo), and the older MII move orders and confirmations between S/4HANA and the plant.",
  ],
  [
    "IEC 62443",
    "The security standard for industrial control systems: zones, conduits, and security levels.",
  ],
] as const;

const dataGaps = [
  {
    title: "The blend boundary",
    body: "Bauxite, alumina, and liquid metal blend. Traceability is by mass and time, not by ID, until the casthouse gives the first slab or billet its number.",
  },
  {
    title: "Late lab results",
    body: "Bath chemistry and metal analysis arrive hours after the sample. Decisions in between are made on the last known value.",
  },
  {
    title: "Text that never reaches a table",
    body: "Shift logs, operator notes, maintenance comments, and incident reports carry most of the explanation. They rarely link to the tags they describe.",
  },
  {
    title: "Tag names",
    body: "Historians hold hundreds of thousands of tags named by plant code, area, and instrument number. Knowing what a tag means takes plant knowledge.",
  },
  {
    title: "Cost at the wrong grain",
    body: "ERP knows cost per tonne by month. The plant knows energy and anode use per pot per hour. Connecting the two is mostly done in spreadsheets.",
  },
  {
    title: "Many copies of the truth",
    body: "The same tonnage appears in the historian, MES, the lab, and ERP, each with its own timing and rounding. Metal accounting reconciles them.",
  },
] as const;

const smelterFacts: [string, string][] = [
  ["≈14 MWh", "of electricity per tonne of aluminium, at roughly 4 V per pot"],
  [
    "300–600 kA",
    "line current through a potline of several hundred pots in series",
  ],
  [
    "950–960 °C",
    "bath temperature, a few degrees above the bath’s freezing point",
  ],
  ["5–7 years", "typical pot life before relining"],
  ["≈0.4 t", "of carbon anode consumed per tonne of metal"],
  ["24–48 h", "between metal taps on a pot"],
  ["≈4 weeks", "between anode changes for each anode"],
  ["≈1.9 t", "of alumina per tonne of aluminium"],
];

const potLoop = [
  [
    "Read",
    "The controller reads line current and the voltage across each pot, about once a second.",
  ],
  [
    "Estimate",
    "It computes pseudo-resistance, R = (V − 1.65 V) / I. The 1.65 V removes the back-EMF of the reaction. Resistance tracks how much alumina is dissolved and the anode-to-cathode distance.",
  ],
  [
    "Feed",
    "Point feeders break the crust and add small shots of alumina every one to two minutes. The controller alternates between underfeeding and overfeeding to keep alumina in a narrow band.",
  ],
  [
    "Move",
    "If resistance drifts, it raises or lowers the anode beam to keep the anode-to-cathode distance, and so the pot’s heat balance, on target.",
  ],
  [
    "Protect",
    "If alumina runs too low, voltage spikes in an anode effect, which wastes energy and emits PFCs, strong greenhouse gases. The controller detects it and kills it with feed and beam moves.",
  ],
  [
    "Report",
    "Every pot’s state goes to SCADA and the historian. MES builds the tapping list and the anode change schedule. ERP gets metal tonnes and power cost.",
  ],
] as const;

const smelterSchedule = [
  [
    "Every second",
    "Pot controller",
    "Resistance, feed, beam moves, anode effect detection",
  ],
  [
    "Every few minutes",
    "SCADA, operators",
    "Alarms, noisy pots, abnormal voltage",
  ],
  [
    "Each shift",
    "Potroom MES",
    "Tapping list, anode changes, bath additions, crane jobs",
  ],
  [
    "Daily",
    "Bath lab, process engineers",
    "Bath ratio, AlF3, temperature, metal purity (Fe, Si) per pot",
  ],
  [
    "Weekly to monthly",
    "MES, ERP",
    "Current efficiency, energy per tonne, anode consumption, cost",
  ],
  [
    "Years",
    "Asset management, ERP",
    "Pot age, relining plan, potline capacity and power contracts",
  ],
] as const;

type OperatorDetail = {
  company: string;
  footprint: string;
  technology: string;
  notes: string;
  operations: string;
  stack: string;
  problems: readonly string[];
  aiValue: readonly string[];
  simulationValue: readonly string[];
};

const operators: readonly OperatorDetail[] = [
  {
    company: "Rio Tinto",
    footprint:
      "Bauxite in Australia and Guinea, alumina refineries, smelters in Canada, Australia, New Zealand, Iceland",
    technology: "AP technology (AP30, AP40, AP60)",
    notes:
      "Long-standing SAP customer. Partner with Alcoa in Elysis, a carbon-free smelting venture.",
    operations:
      "Runs a global hydro-powered smelting base in Canada and Iceland alongside large bauxite mines (Weipa, Amrun, CBG) and refineries in Australia. Licenses its own AP potline technology to third-party smelters worldwide.",
    stack:
      "SAP S/4HANA core ERP and SAP PM for asset management; AVEVA PI historians across sites; proprietary AP / ALPSYS pot control systems; Honeywell and ABB DCS in refineries; mine fleet systems (Modular DISPATCH) at bauxite operations.",
    problems: [
      "Harmonizing data and maintenance practices across dozens of legacy sites in different countries and power markets.",
      "Managing potline energy stability, anode quality variation, and early cathode failure across thousands of cells.",
      "Proving low-carbon provenance and Scope 1–3 emissions per cast for automotive and packaging buyers.",
    ],
    aiValue: [
      "Cross-site pot-health agents that read PI historian tags, bath LIMS results, and shift logs to flag sick pots before anode effects or tap-outs.",
      "Maintenance agents that correlate vibration/thermal alerts with SAP PM history and draft work orders with the right spares.",
      "Automated carbon-accounting agents that trace power mix, anode consumption, and alumina origin to each casthouse batch.",
    ],
    simulationValue: [
      "Multi-cell AP potline digital twins that simulate amperage boosts, anode-quality shifts, and bath-chemistry changes before rolling out new setpoints across sites.",
      "Relining and outage scenario simulators that stress-test potline capacity, spares inventory, and hydro-power allocation across multi-year capital plans.",
      "Scope 1–3 decarbonization simulators modeling Elysis inert-anode adoption, power-contract mixes, and bauxite-source swaps on per-cast carbon intensity.",
    ],
  },
  {
    company: "Alcoa",
    footprint:
      "Bauxite in Australia, Brazil, Guinea; refineries in Western Australia and elsewhere; smelters in North America, Europe, Australia",
    technology: "Own cell designs",
    notes: "SAP-based ERP is publicly reported. Partner in Elysis.",
    operations:
      "One of the world’s largest alumina producers alongside primary smelters across the Americas, Europe, and Australia. Manages complex Bayer refineries processing variable bauxite grades and long-term bauxite residue (red mud) storage.",
    stack:
      "SAP ERP for finance, procurement, and maintenance; DCS (Honeywell / Emerson / ABB) and advanced process control in refineries; process historians (AVEVA PI) and LIMS for liquor chemistry; site-level pot control and casthouse MES.",
    problems: [
      "Bauxite ore variability causing caustic soda losses, scaling, and steam inefficiency in Bayer digestion and precipitation.",
      "High energy-price volatility in European and US smelters requiring rapid load modulation without freezing pots.",
      "Manual reconciliation between refinery mass balances, lab samples, and monthly ERP cost-per-tonne closes.",
    ],
    aiValue: [
      "Refinery process-copilots that combine DCS trends, liquor lab assays, and operator logs to recommend digestion/caustic setpoints.",
      "Energy-dispatch agents that model power-price curves against potline thermal limits to guide load-shedding decisions.",
      "Mass-balance and metal-accounting agents that reconcile historian totals, LIMS assays, and SAP inventory automatically.",
    ],
    simulationValue: [
      "Bayer-circuit process simulators that run what-if bauxite-grade blends to predict caustic soda consumption, precipitation yield, and heat-exchanger scaling.",
      "Thermal-inertia potline simulators that test rapid power-modulation and load-shedding schedules against pot freeze-up risk under volatile EU/US electricity prices.",
      "Red-mud residue and water-balance simulators modeling long-term storage capacity, filtration changes, and environmental compliance scenarios.",
    ],
  },
  {
    company: "Norsk Hydro",
    footprint:
      "Bauxite at Paragominas and the Alunorte refinery in Brazil, Albras smelter, smelters in Norway, a large extrusion business",
    technology: "HAL4e",
    notes:
      "Hit by LockerGoga ransomware in March 2019. IT was shut down and several plants ran manually while potlines kept going, a public case of why OT is segmented.",
    operations:
      "Vertically integrated from Brazilian bauxite and the world’s largest alumina refinery outside China (Alunorte) to hydro-powered Norwegian smelters and a vast global extrusion and recycling network.",
    stack:
      "SAP ERP across corporate functions; proprietary HAL4e smelting control; strong IT/OT DMZ segmentation post-2019; process historians, LIMS, and extrusion-specific MES/scheduling across dozens of press plants.",
    problems: [
      "Coordinating hundreds of small, custom extrusion orders and scrap-alloy blends across dozens of European and US press plants.",
      "Maintaining strict OT/IT isolation while still giving engineers and planners fast access to plant performance data.",
      "Tracking recycled content and verified low-carbon aluminium (CIRCAL / REDUXA) across remelt and extrusion sites.",
    ],
    aiValue: [
      "Scrap-blending and furnace-charge agents that optimize recycled scrap mix against target alloy chemistry and LME/scrap prices.",
      "Extrusion scheduling agents that sequence die changes, billet alloys, and customer delivery dates across presses.",
      "Read-only DMZ analytics agents that summarize plant historian and MES data for IT planners without touching OT control.",
    ],
    simulationValue: [
      "Multi-plant extrusion network simulators that test press allocation, die-changeover sequences, and urgent customer orders across European and US sites.",
      "Remelt and scrap-mix simulators that model CIRCAL/REDUXA recycled-content targets against fluctuating scrap availability, alloy specs, and LME spreads.",
      "IT/OT resilience simulators that rehearse manual-fallback and DMZ-isolation scenarios so plants can maintain throughput during cyber or network disruptions.",
    ],
  },
  {
    company: "EGA (Emirates Global Aluminium)",
    footprint:
      "Bauxite in Guinea (GAC), Al Taweelah alumina refinery, smelters at Jebel Ali and Al Taweelah",
    technology: "DX and DX+",
    notes: "Develops and licenses its own smelting technology.",
    operations:
      "Operates two of the world’s largest single-site smelters in the UAE fed by its own Al Taweelah alumina refinery and Guinea bauxite mine, with captive gas-fired power plants and growing recycling capacity.",
    stack:
      "Tier-1 ERP paired with proprietary DX/DX+ pot control, extensive industrial IoT/historian infrastructure, in-house digital manufacturing analytics, and modern refinery DCS.",
    problems: [
      "Running ultra-high-amperage potlines in extreme ambient heat while keeping current efficiency high and PFC emissions low.",
      "Coordinating captive power generation, desalination, refinery steam, and potline load as one tightly coupled system.",
      "Managing long ocean supply chains from Guinea bauxite to UAE refinery and global casthouse customers.",
    ],
    aiValue: [
      "Potline optimization agents that monitor thousands of DX+ cells to predict anode effects, bath-temperature drift, and potlife end.",
      "Supply-chain agents linking vessel arrivals, bauxite moisture/grade, and refinery blending schedules.",
      "Casthouse quality agents that correlate spectrometer readings, furnace logs, and ultrasonic inspection to cut off-spec casts.",
    ],
    simulationValue: [
      "Coupled power-desalination-potline simulators that stress-test summer ambient-heat peaks, gas-turbine maintenance, and DX+ amperage profiles together.",
      "Guinea-to-UAE ocean-logistics simulators modeling vessel delays, monsoon bauxite-moisture swings, and Al Taweelah refinery stockpile buffers.",
      "DX+ cell-design and PFC-mitigation simulators that evaluate magnetic, thermal, and alumina-feeding tweaks before licensing or deploying potroom upgrades.",
    ],
  },
  {
    company: "Rusal",
    footprint:
      "Bauxite and alumina in Russia, Guinea, Jamaica and elsewhere; large Siberian smelters on hydropower",
    technology: "RA cells (own design)",
    notes: "SAP has been reported as the core ERP.",
    operations:
      "Operates massive hydropower-fed Siberian smelters (Bratsk, Krasnoyarsk, Sayanogorsk, Taishet) alongside global bauxite/alumina assets and casthouses producing value-added alloys and wire rod.",
    stack:
      "Reported SAP core ERP with domestic/in-house extensions; proprietary RA-series pot controllers; plant historians, DCS, and casthouse MES across geographically dispersed sites.",
    problems: [
      "Managing alumina logistics and raw-material bottlenecks across long rail and sea distances into Siberia.",
      "Operating legacy and modern potlines side by side with different control hardware and data maturity.",
      "Integrating local plant systems with central planning and financial reporting under changing software vendor availability.",
    ],
    aiValue: [
      "Logistics and inventory-buffering agents that flag alumina, coke, and pitch shortages weeks ahead across rail corridors.",
      "Shift-handover agents that turn unstructured operator logs and potroom alarms into structured daily action lists.",
      "Predictive maintenance agents for cranes, rectifiers, and fume-treatment plants where downtime directly cuts potline output.",
    ],
    simulationValue: [
      "Siberian rail-and-port supply simulators that stress-test alumina, coke, and pitch routing under winter congestion, port disruptions, and inventory-buffer constraints.",
      "Mixed-fleet potline simulators comparing RA-series upgrade paths and operating regimes across legacy and modern Siberian smelters.",
      "Critical-asset outage simulators modeling rectifier, crane, and fume-treatment downtime impacts on potline stability and casthouse output.",
    ],
  },
  {
    company: "Hindalco and Novelis",
    footprint:
      "Hindalco: bauxite, refineries, and smelters in India. Novelis: rolling and recycling in North America, Europe, Asia, Brazil",
    technology: "Hindalco runs smelters; Novelis buys and recycles metal",
    notes:
      "SAP has been reported for both. Novelis is a leading rolled-products and recycling business.",
    operations:
      "Two distinct models under one group: Hindalco runs integrated mine-to-metal upstream assets in India; Novelis is the world’s largest flat-rolled aluminium producer and recycler serving beverage-can, automotive, and aerospace markets.",
    stack:
      "SAP ERP across both businesses; rolling-mill MES (e.g., metals MES and Level 2 pass-schedule/gauge/flatness models) at Novelis; process historians, surface-inspection cameras, and LIMS across casthouses and mills.",
    problems: [
      "Surface defects, gauge drift, and flatness rejections on high-speed can-body and automotive-sheet rolling mills.",
      "Closed-loop scrap sorting and alloy chemistry control when remelting high-recycled-content automotive and UBC scrap.",
      "End-to-end coil genealogy and mill-certificate compliance for strict aerospace and automotive OEM audits.",
    ],
    aiValue: [
      "Coil-quality agents that fuse surface-inspection defects, Level 2 mill parameters, and slab chemistry to find root causes fast.",
      "Closed-loop recycling agents that optimize scrap-pile blending and furnace additions to minimize primary-metal sweetening.",
      "Customer-claim and certificate agents that trace any coil complaint back through rolling passes, cast drop, and LIMS tests in seconds.",
    ],
    simulationValue: [
      "High-speed rolling-mill pass-schedule simulators that test roll-force, coolant, and tension changes to minimize gauge drift and flatness rejections before running new alloys.",
      "Closed-loop UBC and automotive-scrap recycling simulators modeling impurity buildup, sorting accuracy, and primary-metal sweetening costs.",
      "Global order-book and mill-capacity simulators balancing automotive, can-body, and aerospace demand across North American, European, Asian, and Brazilian plants.",
    ],
  },
  {
    company: "Chalco and China Hongqiao",
    footprint:
      "Bauxite, alumina, and smelting in China, with imported bauxite largely from Guinea",
    technology: "Chinese cell designs (GAMI, SAMI)",
    notes:
      "Mixes domestic Chinese software and international systems. Specific stacks are less often public.",
    operations:
      "Massive-scale integrated producers dominating global primary aluminium output, combining imported Guinea bauxite, coastal and inland refineries, ultra-large potlines (400–600 kA), and captive or provincial power grids.",
    stack:
      "Mix of domestic ERP/MES platforms and international software; Chinese design-institute pot control (GAMI/SAMI); industrial historians, DCS, and growing domestic cloud/industrial-AI platforms.",
    problems: [
      "Managing massive imported bauxite blending and power-grid curtailment (especially during dry hydropower seasons in Yunnan).",
      "Balancing cost per tonne under tight environmental, energy-intensity, and carbon-trading rules.",
      "Standardizing operational visibility across dozens of rapidly built or acquired refineries and smelters.",
    ],
    aiValue: [
      "Power-curtailment and restart planning agents that coordinate potline amperage adjustments with seasonal hydro availability.",
      "Energy-intensity agents benchmarking kWh/tonne and anode consumption across hundreds of pots and shifts.",
      "Procurement and blending agents optimizing imported vs. domestic bauxite mixes for refinery yield.",
    ],
    simulationValue: [
      "Seasonal Yunnan hydro-curtailment simulators modeling potline ramp-down, hibernation, and restart costs against provincial power-allocation forecasts.",
      "Ultra-high-amperage (400–600 kA) potline simulators testing energy-intensity reductions and carbon-trading exposure under tightening emissions caps.",
      "Multi-refinery bauxite-blending simulators optimizing Guinea vs. domestic ore mixes across coastal and inland plants as freight and ore grades shift.",
    ],
  },
  {
    company: "Eti Alüminyum (Cengiz Holding)",
    footprint:
      "Turkey’s only fully integrated producer: bauxite mines, alumina refinery, smelter, casthouse, and rolling at Seydişehir (Konya)",
    technology: "Pre-baked anode cells (modernized from legacy Söderberg)",
    notes:
      "SAP ERP is reported across Cengiz Holding / Eti Alüminyum, paired with modernized DCS and plant automation.",
    operations:
      "Single-site mine-to-metal complex at Seydişehir covering bauxite mining, Bayer refining, primary smelting, casthouse, and downstream rolling, alongside captive renewable/power investments to manage energy costs.",
    stack:
      "SAP ERP (group-wide at Cengiz Holding); modernized DCS and pre-baked pot control systems; plant historians, lab systems, and casthouse/rolling automation.",
    problems: [
      "Managing electricity cost and renewable intermittency as the single largest driver of smelter margin in Turkey.",
      "Bridging data across five distinct stages (mine, refinery, smelter, casthouse, rolling) on one site with different legacy and modern systems.",
      "Meeting EU CBAM (Carbon Border Adjustment Mechanism) carbon-reporting rules for exports into Europe.",
    ],
    aiValue: [
      "Cross-stage mass-balance and cost agents connecting bauxite grade, refinery steam/caustic, potline kWh, and casthouse yield into live cost-per-tonne.",
      "EU CBAM and ASI reporting agents that automatically assemble verified emissions data per cast and coil from historian and ERP records.",
      "Potroom and refinery anomaly-triage agents that read DCS/historian trends and shift notes to catch drift early.",
    ],
    simulationValue: [
      "Mine-to-rolling single-site digital twins simulating how Seydişehir bauxite grade, refinery steam, and potline load ripple into casthouse and rolling margins.",
      "Captive renewable and grid-tariff simulators testing solar/hydro generation intermittency against smelter load flexibility and Turkish power-market prices.",
      "EU CBAM carbon-cost simulators modeling how energy-mix shifts, anode efficiency, and recycling share change landed export competitiveness in Europe.",
    ],
  },
  {
    company: "Assan Alüminyum (Kibar Holding)",
    footprint:
      "Major Turkish downstream producer: continuous casting, flat-rolled coil, sheet, foil, and recycling in Tuzla and Dilovası",
    technology: "Downstream only (no primary smelter)",
    notes:
      "SAP ERP (Kibar Holding) with casthouse and rolling-mill MES and Level 2 automation.",
    operations:
      "One of Europe’s largest continuous-casting (twin-roll) flat-rolled aluminium producers, supplying packaging foil, automotive, construction, and consumer-durables customers globally from Tuzla and Dilovası.",
    stack:
      "SAP ERP (Kibar Holding); casthouse and rolling-mill MES; Level 2 mill automation (gauge, flatness, pass schedules); process historians, spectrometer/LIMS, and quality-inspection systems.",
    problems: [
      "High-mix, make-to-order scheduling across continuous casters, cold mills, foil mills, and slitting lines with tight European delivery windows.",
      "Minimizing scrap, edge trim, and pinhole/surface defects in thin-gauge foil and flat-rolled coils.",
      "Tracking metal hedging (LME), scrap-remelt chemistry, and EU CBAM embedded emissions for export customers.",
    ],
    aiValue: [
      "Mill-scheduling agents that sequence orders by alloy, width, and temper to minimize roll changes and edge-trim scrap.",
      "Defect-investigation agents correlating foil pinholes or flatness issues with caster speed, alloy chemistry, and rolling-mill tags.",
      "Automated order-to-certificate agents that validate LIMS tests, coil genealogy, and CBAM emissions before shipment.",
    ],
    simulationValue: [
      "End-to-end Tuzla/Dilovası plant-flow simulators testing twin-roll caster, cold-mill, foil-mill, and slitter schedules against rush European orders and roll-changeover bottlenecks.",
      "Thin-gauge foil and edge-trim yield simulators evaluating alloy/width nesting and caster-speed tweaks to cut scrap and pinhole rates before trial runs.",
      "LME-hedging, scrap-remelt, and CBAM margin simulators stress-testing metal-price volatility and recycled-content targets on export order profitability.",
    ],
  },
  {
    company: "ASAŞ Alüminyum",
    footprint:
      "Major Turkish downstream producer: profile, composite, PVC, and shutter plants in Akyazı, and flat-rolled products in Karapürçek (Sakarya)",
    technology: "Downstream only (no primary smelter)",
    notes: "SAP ERP paired with plant-level MES and press/mill automation.",
    operations:
      "Akyazı runs billet casting, seven published extrusion presses, two anodizing lines, powder coating, and fabrication. Karapürçek runs continuous casting, a 6-high CVC cold mill, foil, and paint.",
    stack:
      "SAP ERP for orders, inventory, and finance; plant-level MES for extrusion presses, rolling, and coating; PLC/SCADA press and furnace control; lab and quality systems.",
    problems: [
      "Managing thousands of active extrusion dies, frequent alloy/profile changeovers, and press bottlenecks.",
      "Balancing billet-casting campaigns with downstream press demand and scrap-return loops from extrusion butts and offcuts.",
      "Quoting accurate lead times and tracking WIP across extrusion, heat-treatment, anodizing, and painting stages.",
    ],
    aiValue: [
      "Press-scheduling and die-lifecycle agents that optimize extrusion sequences and predict die wear before profile tolerances drift.",
      "WIP and lead-time agents that combine SAP orders with live MES press/coating status to give sales realistic delivery promises.",
      "Scrap-recovery agents that track extrusion butts and painted/anodized scrap back into billet-casting furnace recipes.",
    ],
    simulationValue: [
      "Multi-press campus simulators modeling die changeovers, billet-casting campaigns, and anodizing/powder-coating queues to eliminate WIP bottlenecks at Akyazı.",
      "Lead-time and order-promising simulators that test incoming architectural/industrial quotes against live press and surface-treatment capacity.",
      "Billet-furnace scrap-loop simulators optimizing extrusion-butt and coated-scrap return ratios to lower primary-ingot spend without risking profile defects.",
    ],
  },
];

const glossary = [
  [
    "Bauxite",
    "The ore. A mix of aluminium hydroxides, iron oxides, and silica.",
  ],
  [
    "Bayer process",
    "Refining bauxite to alumina: dissolve in hot caustic soda (digestion), remove the residue (clarification), grow crystals (precipitation), and heat them to about 1,000 °C (calcination).",
  ],
  [
    "Alumina",
    "Aluminium oxide, Al2O3. A white powder and the feed to the smelter.",
  ],
  [
    "Red mud",
    "Bauxite residue left after digestion, roughly 1–1.5 t per tonne of alumina. Stored and managed for decades.",
  ],
  [
    "Hall–Héroult",
    "The smelting process. Alumina dissolves in molten cryolite and electric current splits it into aluminium and oxygen, which burns the carbon anode to CO2.",
  ],
  [
    "Pot / cell",
    "One electrolytic cell. Hundreds are wired in series into a potline.",
  ],
  [
    "Anode effect",
    "A voltage spike when alumina runs low. Wastes energy and emits PFCs.",
  ],
  [
    "Current efficiency",
    "Share of the current that actually produces metal. Good lines are above 94%.",
  ],
  [
    "DC casting",
    "Direct-chill casting of rolling slabs and extrusion billets. Each cast makes a drop of several ingots.",
  ],
  [
    "Temper",
    "The condition of the metal after work and heat treatment, for example O, H19, T6.",
  ],
  [
    "Gauge",
    "Sheet thickness. AGC (automatic gauge control) holds it within microns.",
  ],
  [
    "Level 1 / 2 / 3 / 4",
    "Purdue and ISA-95 levels: control, supervision, operations (MES), business (ERP).",
  ],
  [
    "MES",
    "Manufacturing Execution System. Runs orders, schedules, genealogy, and quality on the plant floor.",
  ],
  [
    "Historian",
    "A time-series database for process tags. Stores every signal for years with compression.",
  ],
  [
    "Tag",
    "One signal in the historian or DCS, for example the voltage of pot 412.",
  ],
  [
    "LIMS",
    "Laboratory Information Management System. Samples, tests, specs, certificates.",
  ],
  [
    "DCS / SCADA",
    "Distributed control for continuous processes, and supervisory control over many devices.",
  ],
  [
    "APC",
    "Advanced process control, usually model predictive control above the basic loops.",
  ],
  ["APS", "Advanced planning and scheduling across plants and constraints."],
  [
    "EAM",
    "Enterprise asset management. Maintenance work orders, spares, reliability.",
  ],
  [
    "Genealogy",
    "The parent-child record of material: which pots fed which crucible, which slab became which coil.",
  ],
  [
    "Metal accounting",
    "Reconciling tonnage across stages, systems, and inventories.",
  ],
  [
    "DMZ (L3.5)",
    "The buffer network between plant and business IT. Nothing passes straight through.",
  ],
  [
    "LME",
    "London Metal Exchange. The aluminium price most contracts reference.",
  ],
] as const;

function Overview() {
  return (
    <div className="grid min-w-0 gap-6">
      <Section kicker="Mine to metal">
        <Lede>
          A fully integrated aluminium producer mines bauxite, refines it to
          alumina, smelts primary aluminium, and rolls or extrudes finished
          products. It almost never runs on a single ERP. The typical shape is
          one tier-1 ERP, most often SAP S/4HANA or Oracle, across the company,
          with specialized MES and process historians at each plant.
        </Lede>
        <ValueChainDiagram />
        <Caption>
          One ERP sits across every site. Under it, each stage runs a different
          set of operations and control systems because each stage does
          different work. Roughly 4–5 tonnes of bauxite become about 2 tonnes of
          alumina and then 1 tonne of aluminium.
        </Caption>
      </Section>
      <Section kicker="The levels">
        <Lede>
          The industry describes this split with the Purdue model and the ISA-95
          standard. Orders and recipes go down the levels. Actuals, quality, and
          energy come back up. Each level runs on a different clock, and the
          business network is kept apart from the control network by a DMZ.
        </Lede>
        <PurdueDiagram />
      </Section>
      <Section kicker="Why not one system">
        <Cards items={whyNotOne} />
      </Section>
      <Section kicker="What the ERP owns">
        <Table head={["Area", "What it covers"]} rows={erpDoes} mono={1} />
        <Lede>What stays below the ERP:</Lede>
        <Table head={["Data", "Where it lives"]} rows={erpDoesNot} mono={1} />
      </Section>
    </div>
  );
}

function Systems() {
  return (
    <div className="grid min-w-0 gap-6">
      <Section kicker="System map">
        <Lede>
          The systems by level, with vendors commonly found in alumina
          refineries, smelters, and rolling mills. Most sites run several of
          these side by side. The vendor names are typical examples from public
          sources, and specific sites differ.
        </Lede>
        <Table
          head={["Level", "System", "Job", "Typical vendors"]}
          rows={systemsRows}
          mono={1}
        />
      </Section>
      <Section kicker="How they connect">
        <Table head={["Standard", "What it does"]} rows={standards} mono={1} />
      </Section>
    </div>
  );
}

function Flow() {
  return (
    <div className="grid min-w-0 gap-6">
      <Section kicker="Order to coil">
        <Lede>
          One rolled-products order touches every level. The black path is the
          plan going down. The orange path is actual data coming back up to
          close the order and the cost.
        </Lede>
        <SwimlaneDiagram />
        <ol className="mt-6 grid max-w-4xl gap-2">
          {swimlaneSteps.map((step, index) => (
            <li
              key={index}
              className="grid grid-cols-[2rem_minmax(0,1fr)] border-t border-line pt-2 text-sm leading-relaxed text-faint"
            >
              <span className="font-mono text-[0.75rem] text-foreground">
                {index + 1}
              </span>
              {step.text}
            </li>
          ))}
        </ol>
      </Section>
      <Section kicker="Clocks">
        <Lede>
          Each system works on a different time scale, which is the main reason
          they stay separate. The historian is the exception: it records at
          control speed and keeps the data for years, so it becomes the bridge
          between the plant and the business.
        </Lede>
        <TimeHorizonChart />
      </Section>
      <Section kicker="Genealogy">
        <Lede>
          Customers, especially in automotive, aerospace, and packaging, want to
          trace a coil back to its cast and chemistry. Upstream of the casthouse
          that trace is a blend, estimated from mass and time. From the first
          slab or billet onward, every unit carries an ID and MES records each
          parent and child.
        </Lede>
        <GenealogyDiagram />
      </Section>
      <Section kicker="Where the data breaks">
        <Cards items={dataGaps} />
      </Section>
    </div>
  );
}

function Smelter() {
  return (
    <div className="grid min-w-0 gap-6">
      <Section kicker="The potline">
        <Lede>
          The smelter is the heart of an integrated producer and its most
          demanding control problem. Hundreds of pots run in series on one DC
          current, all day, for years. Each pot has its own controller, and
          everything above it is built around that loop.
        </Lede>
        <Facts items={smelterFacts} />
        <PotControlDiagram />
        <Table head={["Step", "What happens"]} rows={potLoop} mono={1} />
      </Section>
      <Section kicker="Who decides what, and when">
        <Table
          head={["Cadence", "System", "Decision"]}
          rows={smelterSchedule}
          mono={1}
        />
      </Section>
    </div>
  );
}

function TwinAccordion({
  id,
  kicker,
  summary,
  open,
  onToggle,
  children,
}: {
  id?: string;
  kicker: string;
  summary: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div id={id} className="min-w-0 scroll-mt-24 border border-line bg-surface">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-background/60 sm:px-7 sm:py-5"
      >
        <div className="min-w-0">
          <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
            <span className="size-1.5 shrink-0 bg-accent" aria-hidden />
            {kicker}
          </p>
          <p className="mt-1 text-sm text-muted">{summary}</p>
        </div>
        <span className="shrink-0 font-mono text-[0.72rem] text-muted uppercase">
          {open ? "− Hide" : "+ Open"}
        </span>
      </button>
      {open ? (
        <div className="min-w-0 border-t border-line px-5 pt-6 pb-7 sm:px-7 sm:pb-9">
          {children}
        </div>
      ) : null}
    </div>
  );
}

function Twin() {
  const [open, setOpen] = useTwinAccordions("air-twin-accordions:aluminum");

  function toggle(id: string) {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function openTwin(id: string) {
    setOpen((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }

  return (
    <div className="grid min-w-0 gap-4">
      <TwinAccordion
        id="chain-twin"
        kicker="Whole value chain, mine to customer"
        summary="60-day model across five sites — mine, refinery, port, smelter, casthouse, and rolling mill."
        open={open.has("chain-twin")}
        onToggle={() => toggle("chain-twin")}
      >
        <Lede>
          A 60-day model of an integrated aluminum group across five sites: a
          bauxite mine, an alumina refinery, an export port with two vessels, a
          smelter with its power and carbon supply, a casthouse, and a rolling
          mill, plus extruders as customers. Each site runs its own MES; the
          group ERP and a logistics desk coordinate them through stockpiles and
          shipping. Click a facility to see how it is structured and who it
          coordinates with, and switch on disruptions to watch them ripple down
          the chain.
        </Lede>
        <div className="mt-8">
          <AluminumChainTwin onOpenTwin={openTwin} />
        </div>
      </TwinAccordion>
      <TwinAccordion
        id="smelter-twin"
        kicker="Smelter potlines, one day"
        summary="24-hour model of 300 pots in series, alumina scrubber, carbon anodes, rectifiers, and tapping."
        open={open.has("smelter-twin")}
        onToggle={() => toggle("smelter-twin")}
      >
        <Lede>
          A 24-hour model of the smelter node in the chain above: 300 pots in
          one electrical series, fed with alumina through the dry scrubber,
          carbon anodes from the carbon plant, and DC current from the
          rectifiers. The potroom MES schedules an anode change about every
          fifteen minutes and a tapping every few minutes, and the crucibles go
          to the casthouse below. Click a unit to see what it does and who it
          coordinates with, and try a power interruption to see why every other
          plan protects this line.
        </Lede>
        <div className="mt-8">
          <AluminumSmelterTwin />
        </div>
      </TwinAccordion>
      <TwinAccordion
        id="casthouse-twin"
        kicker="Casthouse, one cast day"
        summary="24-hour model of crucibles, holding furnaces, melt treatment, and DC slab & billet casters."
        open={open.has("casthouse-twin")}
        onToggle={() => toggle("casthouse-twin")}
      >
        <Lede>
          A 24-hour model of the casthouse node in the chain above. The potroom
          sends an 8 t crucible every twelve minutes; two holding furnaces per
          line take turns filling, alloying, waiting for lab release, and
          feeding the slab or billet caster. Slab goes by train to the rolling
          mill, and billet is homogenized, sawn, and trucked to extruders. Click
          a unit to see what it does and who it coordinates with, and try the
          disruptions and the billet share to find where the casthouse runs out
          of room.
        </Lede>
        <div className="mt-8">
          <AluminumCasthouseTwin />
        </div>
      </TwinAccordion>
      <TwinAccordion
        id="mill-twin"
        kicker="Rolling mill, one day"
        summary="24-hour model of slab trains, slab yard, scalper, preheat furnaces, hot & cold mills, and dispatch."
        open={open.has("mill-twin")}
        onToggle={() => toggle("mill-twin")}
      >
        <Lede>
          A 24-hour model of the rolling mill node in the chain above. Slab
          trains from the casthouse fill the slab yard; slabs are scalped,
          soaked for hours in the preheat furnaces, and hot rolled in campaigns
          between work roll changes. Hot coils cool for a day or two before the
          cold mill, finishing, and trucks to can, auto, and building customers.
          Click a unit to see what it does and who it coordinates with, and try
          the disruptions and levers to see which buffer absorbs what.
        </Lede>
        <div className="mt-8">
          <AluminumMillTwin />
        </div>
      </TwinAccordion>
      <TwinAccordion
        id="extrusion-twin"
        kicker="Extruders, one day"
        summary="24-hour model of billet trucks, billet store, log heaters, two presses, die shop, ageing ovens, and dispatch."
        open={open.has("extrusion-twin")}
        onToggle={() => toggle("extrusion-twin")}
      >
        <Lede>
          A 24-hour model of the extruder node in the chain above. Billet trucks
          from the casthouse fill the billet store; logs are heated, sheared,
          and pushed through steel dies on two presses, then quenched,
          stretched, sawn, and racked. Racks are aged in batch ovens to temper,
          packed, and trucked to window, automotive, and solar customers. Click
          a unit to see what it does and who it coordinates with, and try the
          disruptions and the order size to see where the press hours go.
        </Lede>
        <div className="mt-8">
          <AluminumExtrusionTwin />
        </div>
      </TwinAccordion>
    </div>
  );
}

function Operators() {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [asasTwinOpen, setAsasTwinOpen] = useState(false);

  function toggle(company: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(company)) next.delete(company);
      else next.add(company);
      return next;
    });
  }

  const allOpen = expanded.size === operators.length;

  return (
    <Section kicker="Integrated producers">
      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <p className="max-w-3xl text-base leading-relaxed text-faint">
          The largest producers that run all or most of the chain, plus major
          Turkish operators. Select any row to inspect operations, technology
          stack, likely bottlenecks, where AI agents deliver value, and where AI
          simulation provides value. Public system notes are a starting point
          and should be confirmed against current sources.
        </p>
        <button
          type="button"
          onClick={() =>
            setExpanded(
              allOpen ? new Set() : new Set(operators.map((op) => op.company)),
            )
          }
          className="h-[31px] shrink-0 border border-line px-3 font-mono text-[0.75rem] tracking-[-0.015rem] text-muted uppercase hover:border-foreground hover:text-foreground"
        >
          {allOpen ? "Collapse all" : "Expand all"}
        </button>
      </div>
      <div className="mt-8 min-w-0 max-w-full overflow-x-auto border border-line">
        <table className="w-full min-w-[48rem] border-collapse text-left">
          <thead className="bg-[#f4f3f2] font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
            <tr>
              <th
                className="w-10 px-3 py-3 font-normal text-muted"
                aria-label="Expand"
              />
              <th className="px-4 py-3 font-normal text-muted">Company</th>
              <th className="px-4 py-3 font-normal text-muted">Footprint</th>
              <th className="px-4 py-3 font-normal text-muted">
                Smelting technology
              </th>
              <th className="px-4 py-3 font-normal text-muted">
                Public systems notes
              </th>
            </tr>
          </thead>
          <tbody>
            {operators.map((op) => {
              const open = expanded.has(op.company);
              return (
                <Fragment key={op.company}>
                  <tr
                    onClick={() => toggle(op.company)}
                    className={`cursor-pointer border-t border-line align-top transition-colors hover:bg-[#f4f3f2]/60 ${open ? "bg-[#f4f3f2]/60" : ""}`}
                  >
                    <td className="px-3 py-3 text-center">
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-label={
                          open
                            ? `Collapse ${op.company}`
                            : `Expand ${op.company}`
                        }
                        onClick={(event) => {
                          event.stopPropagation();
                          toggle(op.company);
                        }}
                        className="inline-flex size-5 items-center justify-center border border-line bg-surface font-mono text-[0.75rem] text-foreground"
                      >
                        {open ? "−" : "+"}
                      </button>
                    </td>
                    <td className="px-4 py-3 font-mono text-[0.75rem] tracking-[-0.015rem] whitespace-nowrap uppercase">
                      {op.company}
                    </td>
                    <td className="px-4 py-3 text-sm text-faint">
                      {op.footprint}
                    </td>
                    <td className="px-4 py-3 text-sm text-faint">
                      {op.technology}
                    </td>
                    <td className="px-4 py-3 text-sm text-faint">{op.notes}</td>
                  </tr>
                  {open ? (
                    <tr className="border-t border-line bg-background">
                      <td colSpan={5} className="px-4 py-6 lg:px-8">
                        <div className="grid min-w-0 gap-6 md:grid-cols-2">
                          <div className="border border-line bg-surface p-4">
                            <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">
                              Operations
                            </p>
                            <p className="mt-2 text-sm leading-relaxed text-faint">
                              {op.operations}
                            </p>
                          </div>
                          <div className="border border-line bg-surface p-4">
                            <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">
                              Technology stack
                            </p>
                            <p className="mt-2 text-sm leading-relaxed text-faint">
                              {op.stack}
                            </p>
                          </div>
                          <div className="border border-line bg-surface p-4">
                            <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">
                              Potential problems
                            </p>
                            <ul className="mt-2 grid gap-2">
                              {op.problems.map((problem) => (
                                <li
                                  key={problem}
                                  className="flex gap-2 text-sm leading-relaxed text-faint"
                                >
                                  <span
                                    className="mt-2 size-1 shrink-0 bg-muted"
                                    aria-hidden
                                  />
                                  <span>{problem}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="border border-accent/40 bg-surface p-4">
                            <p className="flex items-center gap-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-accent uppercase">
                              <span
                                className="size-1.5 bg-accent"
                                aria-hidden
                              />
                              Where AI agents deliver value
                            </p>
                            <ul className="mt-2 grid gap-2">
                              {op.aiValue.map((item) => (
                                <li
                                  key={item}
                                  className="flex gap-2 text-sm leading-relaxed text-faint"
                                >
                                  <span
                                    className="mt-2 size-1 shrink-0 bg-accent"
                                    aria-hidden
                                  />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="border border-accent/40 bg-surface p-4 md:col-span-2">
                            <p className="flex items-center gap-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-accent uppercase">
                              <span
                                className="size-1.5 bg-accent"
                                aria-hidden
                              />
                              Simulation · where AI systems provide value
                            </p>
                            <ul className="mt-2 grid gap-2">
                              {op.simulationValue.map((item) => (
                                <li
                                  key={item}
                                  className="flex gap-2 text-sm leading-relaxed text-faint"
                                >
                                  <span
                                    className="mt-2 size-1 shrink-0 bg-accent"
                                    aria-hidden
                                  />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : null}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      {expanded.has("ASAŞ Alüminyum") ? (
        <div className="mt-6 min-w-0">
          <TwinAccordion
            id="asas-facility-twin"
            kicker="ASAŞ Alüminyum · Akyazı and Karapürçek, one day"
            summary="Campus twin of billet casting, seven presses, two anodize lines, eight Jumbo casters, the cold mill, foil, and paint."
            open={asasTwinOpen}
            onToggle={() => setAsasTwinOpen((open) => !open)}
          >
            <Lede>
              A campus twin of the two sites. Akyazı casts 6–14 inch billet,
              homogenizes and ultrasonically checks it, and runs seven published
              presses, two anodizing lines, powder coating, CNC, and assembly.
              Karapürçek melts, mixes, and casts on eight Jumbo 3CM lines, then
              cold-rolls, anneals, stretches, cuts, foils, and paints. Click a
              unit, run the day, and switch on a furnace, press, caster,
              anodize, mill, or foil stop.
            </Lede>
            <div className="mt-8">
              <AsasFacilityTwin />
            </div>
          </TwinAccordion>
        </div>
      ) : null}
    </Section>
  );
}

function SystemMap() {
  return (
    <div className="grid min-w-0 gap-6">
      <Section kicker="System map · who touches what, and how data moves">
        <Lede>
          One picture of an integrated aluminum producer’s software. Columns
          follow the metal from alumina refinery through the potlines and
          casthouse to shipping; rows go from ERP, which thinks in days, down to
          sensors, which think in milliseconds. Every box spans the stages that
          system touches, and every numbered arrow is a real interface with its
          data, protocol, and cadence. Switch the lens to see only the systems
          and flows used for planning, operations, or maintenance.
        </Lede>
        <div className="mt-8">
          <AluminumSystemMap />
        </div>
      </Section>
    </div>
  );
}

export function IndustrySwitch() {
  return (
    <DomainShell
      title="Aluminum · integrated producer"
      label="Aluminum view"
      views={views}
      glossary={glossary}
      panels={{
        overview: <Overview />,
        glossary: <GlossaryList items={glossary} />,
        systems: <Systems />,
        flow: <Flow />,
        map: <SystemMap />,
        smelter: <Smelter />,
        operators: <Operators />,
        twin: <Twin />,
        simulator: <AluminumSimulator />,
        slides: <ManufacturingSlides />,
      }}
    />
  );
}
