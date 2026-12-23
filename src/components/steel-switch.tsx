"use client";

import { Fragment, useState } from "react";
import { Cards, DomainShell, Facts, GlossaryList, Lede, Section, Table } from "@/components/domain-ui";
import { GlossaryText } from "@/components/glossary-tooltip";
import { SteelSimulator } from "@/components/steel-simulator";
import { SteelSlides } from "@/components/steel-slides";
import { SteelSystemMap } from "@/components/steel-system-map";
import { SteelTwin } from "@/components/steel-twin";
import { SteelChainTwin } from "@/components/steel-chain-twin";
import { SteelBfTwin, SteelCastTwin, SteelFinishTwin, SteelHsmTwin, SteelMeltTwin } from "@/components/steel-node-twins";
import {
  MeltshopControlDiagram,
  SteelGenealogyDiagram,
  SteelPurdueDiagram,
  SteelSwimlaneDiagram,
  SteelValueChainDiagram,
} from "@/components/steel-diagrams";

const views = [
  { id: "overview", label: "Overview" },
  { id: "glossary", label: "Glossary" },
  { id: "systems", label: "Systems" },
  { id: "flow", label: "Data flow" },
  { id: "map", label: "System map" },
  { id: "meltshop", label: "Meltshop" },
  { id: "operators", label: "Operators" },
  { id: "twin", label: "Digital twin" },
  { id: "simulator", label: "Simulator" },
  { id: "slides", label: "Slides" },
] as const;

const whyNotOne = [
  {
    title: "Continuous meets discrete",
    body: "A blast furnace runs continuously for 10–15 years. Downstream, the meltshop taps discrete 100–300 t heats, the caster cuts numbered slabs or billets, and the rolling mill produces custom customer coils.",
  },
  {
    title: "Extreme clocks",
    body: "Automatic gauge control on a hot strip mill acts in milliseconds. EAF/BOF Level 2 models update every second. ERP thinks in days and month-end closes.",
  },
  {
    title: "Safety and uptime come first",
    body: "Liquid steel at 1,600 °C cannot wait for an IT outage. Plant control (L1–L2) runs on an isolated OT network behind a DMZ so furnaces and casters stay safe when corporate IT is down.",
  },
  {
    title: "Specialists win each layer",
    body: "Equipment OEMs (SMS group, Primetals, Danieli) supply Level 2 physics models for furnaces, casters, and mills. Metals MES vendors know heats, coils, and surface defects.",
  },
  {
    title: "Scrap and ore variability",
    body: "Every scrap bucket, iron-ore blend, and coal shipment changes melt chemistry, slag volume, and energy draw. Blending and alloy trimming require specialized models.",
  },
  {
    title: "Energy and carbon pressure",
    body: "EAF mini-mills modulate power around real-time electricity tariffs, while integrated BF-BOF exporters face EU CBAM carbon costs that must be traced per heat and coil.",
  },
] as const;

const erpDoes = [
  ["Finance and controlling", "General ledger, cost per tonne by grade and mill, month-end close, group consolidation"],
  ["Procurement", "Iron ore, coking coal, scrap metal, DRI/HBI, ferroalloys, electrodes, refractories, and power contracts"],
  ["Sales and distribution", "Customer orders by grade, thickness, width, and coating; index pricing, shipping, and invoicing"],
  ["Plant maintenance (EAM)", "Equipment hierarchy, refractory reline plans, work orders, and spare parts (SAP PM / Maximo)"],
  ["Inventory and valuation", "Raw-material yards, slabs, billets, work-in-process coils, and finished stock"],
  ["Compliance and CBAM", "Safety records, Scope 1–3 emissions, EU CBAM reporting, and ResponsibleSteel certification"],
] as const;

const erpDoesNot = [
  ["Process signals", "Arc current, oxygen lance flow, mold thermocouples, and roll force collected every second or faster. These live in the historian"],
  ["Level 2 models", "BOF blow models, EAF power profiles, secondary metallurgy alloy trims, and mill pass schedules"],
  ["Heat and cast pacing", "Which ladle goes to which caster, slab cutting, and crane dispatch. This is metals MES"],
  ["Lab and chemistry", "Optical emission spectrometer readings, slag assays, and tensile tests. These live in LIMS"],
  ["Surface defect maps", "High-speed camera images and flatness profiles along every coil. These live in quality systems"],
] as const;

const systemsRows = [
  ["L4", "ERP", "Finance, procurement, sales, inventory, HR, consolidation", "SAP S/4HANA (most common), SAP ECC, Oracle Fusion"],
  ["L4", "Asset maintenance (EAM)", "Work orders, spares, refractory and roll-shop maintenance", "SAP PM, IBM Maximo, Hexagon EAM"],
  ["L4", "Planning (APS, S&OP)", "Multi-site order allocation, cast-sequence and mill-campaign planning", "PSI Metals planning, Quintiq / DELMIA, SAP IBP, o9"],
  ["L4", "Energy and carbon", "Power-tariff optimization, off-gas dispatch, EU CBAM reporting", "Vendor energy platforms, Sphera, SAP Sustainability, in-house"],
  ["L3", "Metals MES", "Heat scheduling, slab/coil genealogy, quality release, yield", "PSI Metals, Primetals, SMS digital, Danieli Automation, Siemens Opcenter"],
  ["L3", "Process historian", "High-frequency storage of furnace, caster, and mill tags", "AVEVA PI, Honeywell PHD, ibaPDA / ibaHD-Server, AspenTech IP.21"],
  ["L3", "LIMS", "Spectrometer chemistry, mechanical tests, mill test certificates", "LabWare, Thermo Fisher SampleManager, STARLIMS"],
  ["L3", "Yard & scrap tracking", "Scrap grading, radiation portals, slab/coil crane yard management", "Metals MES yard modules, computer-vision scrap systems, in-house"],
  ["L2", "Meltshop Level 2", "BF burden/thermal models, BOF blow control, EAF power & alloy models", "Primetals, SMS group, Danieli, Paul Wurth, Tenova"],
  ["L2", "Caster & mill Level 2", "Secondary cooling, breakout prevention, pass schedules, flatness models", "SMS group, Primetals, Danieli, ABB, TMEIC"],
  ["L1", "PLC, drives, AGC", "Machine control, hydraulic gauge control, high-speed drives", "Siemens, ABB, TMEIC, Rockwell, Schneider"],
  ["L1", "Safety systems (SIS)", "Furnace, gas-handling, and hot-metal emergency shutdowns", "Siemens, Schneider Triconex, HIMA, Honeywell"],
] as const;

const standards = [
  ["ISA-95 (IEC 62264)", "Defines the levels and objects exchanged between ERP and metals MES: orders, heats, slabs, coils, and consumption."],
  ["Purdue model & DMZ", "Separates corporate IT (L4) from plant OT (L1–L3) so meltshop and mill control keep running if IT is disrupted."],
  ["OPC UA & iba", "Common ways to read high-speed PLC/drive signals into historians, ibaPDA diagnostics, and MES."],
  ["EN 10204 (3.1 / 3.2)", "Standard for mill test certificates proving chemical composition and mechanical properties for every coil or batch."],
  ["IEC 62443", "Industrial cybersecurity standard governing OT zones, conduits, and remote vendor access."],
] as const;

const dataGaps = [
  {
    title: "Scrap-yard blindness",
    body: "Incoming scrap grades, moisture, and copper/tin residuals are estimated visually at the gate and only known accurately after the heat is melted.",
  },
  {
    title: "Meltshop-to-caster handoffs",
    body: "Ladle temperature loss, crane waits, or spectrometer delays force downgraded heats or aborted cast sequences.",
  },
  {
    title: "Surface-inspection overload",
    body: "High-speed cameras log thousands of coil defects that rarely link back automatically to upstream caster or furnace tags.",
  },
  {
    title: "Cost at the wrong grain",
    body: "ERP closes cost per tonne monthly, while EAF power, scrap mix, and ferroalloy decisions happen every 45-minute heat.",
  },
  {
    title: "Text that never reaches a table",
    body: "Melter shift logs, refractory inspection notes, and mill cobble reports explain root causes but rarely link to historian tags.",
  },
  {
    title: "Many copies of the truth",
    body: "Liquid tonnes, slab weights, and prime coil yield appear in Level 2, MES, weighbridges, and ERP with different timing and rounding.",
  },
] as const;

const meltshopFacts: [string, string][] = [
  ["≈1,600 °C", "liquid steel temperature at tap and ladle refining"],
  ["350–450 kWh", "electricity per tonne of liquid steel in a scrap EAF"],
  ["40–60 min", "tap-to-tap cycle time for a modern EAF heat"],
  ["100–300 t", "typical heat size in a BOF converter or large EAF"],
  ["≈1.9 vs 0.6 t", "CO2 per tonne of steel: BF-BOF vs. scrap EAF"],
  ["10–15 years", "blast furnace campaign life before major reline"],
  ["≈15 m/s", "exit speed of hot strip leaving a finishing mill"],
  ["±20 μm", "typical gauge tolerance held by automatic gauge control"],
];

const meltshopLoop = [
  ["Charge", "Weigh scrap buckets (or hot metal + scrap for BOF), lime, and carbon into the furnace based on target grade and yard stock."],
  ["Melt & blow", "Control electric-arc power profiles or oxygen lance blowing to reach target temperature and carbon quickly."],
  ["Sample", "Take immersion temperature and spectrometer readings; send chemistry to LIMS and Level 2."],
  ["Refine", "Trim ferroalloys, desulfurize, and degas in the ladle furnace (LF/RH) to hit exact customer chemistry."],
  ["Cast", "Deliver the ladle to the continuous caster on time; control mold level, cooling, and strand speed to avoid breakouts."],
  ["Roll & release", "Reheat slabs/billets, roll to gauge and flatness, inspect surface cameras, and issue EN 10204 mill certificates."],
] as const;

const meltshopSchedule = [
  ["Milliseconds", "AGC, drives, PLCs", "Strip gauge, flatness, coiler tension, mold level"],
  ["Seconds", "Furnace & mill Level 2", "EAF power/oxygen, BOF blow model, pass schedules"],
  ["Every 45–60 min", "Meltshop MES", "Heat pacing, ladle crane dispatch, caster sequence"],
  ["Each shift", "Quality & roll shop", "Surface defect disposition, roll changes, refractory checks"],
  ["Daily to weekly", "APS, procurement", "Scrap/ore blending, campaign scheduling, power hedging"],
  ["Monthly to years", "ERP, EAM", "Cost per tonne, CBAM reporting, furnace reline planning"],
] as const;

type SteelOperatorDetail = {
  company: string;
  footprint: string;
  route: string;
  notes: string;
  operations: string;
  stack: string;
  problems: readonly string[];
  aiValue: readonly string[];
  simulationValue: readonly string[];
};

const operators: readonly SteelOperatorDetail[] = [
  {
    company: "ArcelorMittal",
    footprint: "Global producer across Europe, Americas, Africa, and India (AM/NS)",
    route: "BF-BOF, DRI-EAF, and scrap EAF",
    notes: "Runs SAP ERP across major regions alongside site-level metals MES and OEM Level 2 automation.",
    operations:
      "One of the world's largest steel and mining groups, running iron-ore mines, integrated BF-BOF flat-steel plants for automotive/packaging, and expanding DRI-EAF decarbonization projects in Europe and North America.",
    stack:
      "SAP S/4HANA / ECC ERP and SAP PM; PSI Metals / in-house MES across flat and long mills; AVEVA PI / iba historians; Primetals, SMS group, and Danieli Level 2 automation.",
    problems: [
      "Harmonizing data, quality standards, and maintenance across dozens of acquired plants with different MES and Level 2 stacks.",
      "Managing EU ETS / CBAM decarbonization economics while transitioning integrated sites toward DRI-EAF.",
      "Meeting strict automotive OEM surface-quality and advanced high-strength steel (AHSS) traceability requirements.",
    ],
    aiValue: [
      "Cross-site coil-quality agents correlating surface-camera defects with caster and hot-mill tags to cut automotive rejections.",
      "Alloy and charge-mix agents optimizing ferroalloy trims and scrap/DRI blends across meltshops.",
      "Automated EU CBAM and Scope 1–3 reporting agents tracing emissions per heat and coil across sites.",
    ],
    simulationValue: [
      "BF-BOF to DRI-EAF transition simulators modeling capex, green-hydrogen/power pricing, and EU ETS/CBAM carbon costs per site.",
      "Multi-plant automotive order-allocation simulators balancing caster sequences, galvanizing-line bottlenecks, and delivery windows.",
      "AHSS grade-trial simulators testing rolling pass schedules and cooling curves virtually before running costly physical mill trials.",
    ],
  },
  {
    company: "Nippon Steel",
    footprint: "Japan's largest steelmaker with global JVs (AM/NS India, US Steel acquisition)",
    route: "Integrated BF-BOF and expanding EAF",
    notes: "Known for deep in-house process control, proprietary Level 2 models, and high-grade electrical/automotive steel.",
    operations:
      "Integrated steelmaking leader producing ultra-high-grade automotive sheet, non-oriented electrical steel for EVs, rails, and seamless pipes across major Japanese coastal works and international JVs.",
    stack:
      "Hybrid enterprise ERP with deep in-house Japanese MES/scheduling systems; proprietary blast-furnace and rolling Level 2 models; high-frequency historians and AI-assisted BF condition monitoring.",
    problems: [
      "Operating aging coastal blast furnaces with shrinking experienced-operator headcount while maintaining ultra-tight quality.",
      "Producing zero-defect electrical steel and ultra-high-strength automotive grades with narrow thermal and chemistry windows.",
      "Integrating operations and planning across domestic works and expanding overseas assets.",
    ],
    aiValue: [
      "Blast-furnace advisor agents synthesizing burden profiles, tuyere cameras, and shift logs to preserve veteran operator know-how.",
      "Electrical-steel quality agents correlating annealing-line thermal profiles with magnetic-loss lab tests.",
      "Predictive maintenance agents flagging caster-roll and hot-mill bearing wear before unplanned stops.",
    ],
    simulationValue: [
      "Blast-furnace digital twins simulating burden distribution, hydrogen/PCI injection, and thermal-state recovery before setpoint changes.",
      "Electrical-steel annealing and cold-rolling simulators optimizing strip texture and core-loss specs with fewer trial coils.",
      "Global supply-network simulators balancing Japanese coastal works and overseas JVs against tariff and freight shifts.",
    ],
  },
  {
    company: "POSCO",
    footprint: "Pohang and Gwangyang mega-works in South Korea plus global processing centers",
    route: "Integrated BF-BOF, FINEX, and HyREX development",
    notes: "Publicly showcases smart-factory AI across its Pohang and Gwangyang works.",
    operations:
      "Operates two of the world's largest, most automated coastal steelworks (Pohang and Gwangyang), pioneering FINEX ironmaking and hydrogen-based HyREX alongside high-value automotive, shipbuilding, and battery-materials supply chains.",
    stack:
      "Enterprise ERP paired with POSCO's in-house smart-factory MES (PosFrame), real-time historians, AI-driven blast-furnace/coating control, and OEM Level 2 systems.",
    problems: [
      "Coordinating massive continuous material flows across dozens of furnaces, casters, and rolling/coating lines on mega-sites.",
      "Scaling low-carbon ironmaking (FINEX / HyREX) while keeping cost per tonne competitive in Asian export markets.",
      "Preventing zinc-coating weight drift and surface blemishes on high-speed automotive galvanizing lines.",
    ],
    aiValue: [
      "Coating-weight and galvanizing agents tuning air-knife pressure and line speed from live gauge and camera feedback.",
      "Mega-site logistics agents coordinating hot-metal torpedo cars, slab yards, and crane moves to cut reheat fuel.",
      "Energy-balance agents optimizing byproduct coke-oven/BF gas across captive power plants and reheating furnaces.",
    ],
    simulationValue: [
      "Hot-charge and slab-yard simulators testing direct hot-charging schedules to cut reheating-furnace fuel and scale loss.",
      "HyREX and FINEX decarbonization simulators modeling fluidized-bed hydrogen reduction economics under Korean power/H2 scenarios.",
      "Byproduct-gas network simulators balancing BF/COG/LDG gas holders and captive power generation during furnace turnarounds.",
    ],
  },
  {
    company: "Nucor",
    footprint: "Largest US steelmaker: EAF mini-mills, DRI plants, and downstream products across North America",
    route: "Scrap and DRI EAF mini-mills",
    notes: "Decentralized mill autonomy paired with modern EAF automation and scrap-recycling networks.",
    operations:
      "North America's largest recycler and EAF steelmaker, operating dozens of decentralized sheet, bar, plate, and structural mini-mills fed by its David J. Joseph scrap business and DRI facilities.",
    stack:
      "Decentralized site-level ERP/MES integrations; SMS/Danieli/Primetals EAF and thin-slab caster Level 2; AVEVA PI / iba historians; scrap-yard logistics and power-market dispatch tools.",
    problems: [
      "Managing scrap-price volatility and residual elements (copper, tin) when making automotive-grade flat steel in EAFs.",
      "Optimizing EAF electricity consumption and demand-response curtailment across diverse US regional power grids.",
      "Balancing decentralized mill speed with enterprise-wide visibility into scrap, DRI, and multi-mill customer orders.",
    ],
    aiValue: [
      "Scrap-blending and DRI-ratio agents minimizing raw-material cost per heat while holding copper/nitrogen residuals in spec.",
      "Power-dispatch agents aligning EAF melt schedules with real-time regional electricity prices and utility curtailment credits.",
      "Thin-slab caster pacing agents keeping tunnel-furnace temperatures and rolling speeds synchronized.",
    ],
    simulationValue: [
      "Regional scrap-and-DRI network simulators testing shredder/yard routing and charge mixes against LME/scrap spreads and grade demand.",
      "Grid-tariff and EAF demand-response simulators modeling power-price spikes against meltshop throughput and on-time delivery.",
      "Thin-slab caster and hot-mill bottleneck simulators evaluating grade-change sequences to maximize prime sheet yield.",
    ],
  },
  {
    company: "Erdemir & İsdemir (OYAK)",
    footprint: "Türkiye's largest integrated flat and long steel producer (Karadeniz Ereğli and İskenderun)",
    route: "Integrated BF-BOF",
    notes: "SAP ERP is reported across OYAK Mining Metallurgy, paired with metals MES and OEM Level 2 automation.",
    operations:
      "Türkiye's flagship integrated steel group running iron-ore mining (Ermaden), coking plants, blast furnaces, BOFs, hot/cold strip mills, and tinplate/galvanizing lines at Erdemir (flat) and İsdemir (flat + long).",
    stack:
      "SAP ERP and SAP PM across group sites; metals MES for meltshop, slab yards, and rolling; process historians, LIMS, and Primetals/SMS/Danieli Level 2 control.",
    problems: [
      "Meeting EU CBAM embedded-emissions reporting and decarbonization targets as a major BF-BOF exporter into Europe.",
      "Managing imported iron-ore and coking-coal blending costs, port demurrage, and FX volatility.",
      "Minimizing reheating-furnace fuel, ferroalloy spend, and surface downgrades on high-mix flat-rolled orders.",
    ],
    aiValue: [
      "EU CBAM and carbon-accounting agents automating heat-to-coil emissions verification from historian, lab, and SAP records.",
      "Ore-and-coal blending agents optimizing sinter/coke blends against blast-furnace permeability and landed raw-material cost.",
      "Coil-quality and claim agents tracing surface/gauge issues back through rolling passes, slab cast, and BOF chemistry.",
    ],
    simulationValue: [
      "Net-zero and EU CBAM simulators modeling EAF additions, scrap ratios, and captive solar/wind investments on European export margins.",
      "Port-to-blast-furnace raw-material simulators testing vessel delays, coal/ore blend swaps, and stockpile buffers at Ereğli and İskenderun.",
      "Integrated meltshop-to-hot-mill simulators optimizing hot-charging ratios and campaign schedules to cut gas consumption.",
    ],
  },
  {
    company: "Tosyalı Holding",
    footprint: "Major Turkish and international steelmaker (İskenderun, Osmaniye, Algeria DRI-EAF, Senegal, Spain)",
    route: "EAF and DRI-EAF (green steel focus)",
    notes: "Rapidly expanding modern EAF/DRI plants with heavy investments in captive solar power and automation.",
    operations:
      "One of Türkiye's largest and fastest-growing steel producers, running modern EAF flat/long mills in İskenderun and Osmaniye, large DRI-EAF complexes in Algeria, and major captive solar-power capacity for low-carbon steel.",
    stack:
      "SAP ERP paired with modern OEM Level 2 (Quantum EAF, thin-slab/billet casters, hot mills), metals MES, process historians, and energy-management platforms.",
    problems: [
      "Coordinating rapid capacity ramp-ups across Türkiye and Algeria while standardizing plant data and KPIs.",
      "Matching captive solar-power generation profiles with EAF meltshop load and grid tariffs.",
      "Optimizing scrap vs. DRI charge mixes for low-carbon flat-steel exports under EU CBAM.",
    ],
    aiValue: [
      "Solar-and-EAF dispatch agents aligning furnace melting windows with captive solar output and Turkish/Algerian power tariffs.",
      "DRI/scrap charge-mix agents balancing metallic yield, kWh/t, and target chemistry across Quantum EAFs.",
      "Cross-site performance agents benchmarking kWh/t, electrode consumption, and yield across Turkish and Algerian plants.",
    ],
    simulationValue: [
      "Captive-solar and EAF-load simulators modeling renewable intermittency, battery/grid buffering, and low-carbon CBAM premiums.",
      "DRI-to-EAF metallic-mix simulators testing gas prices, ore pellet grades, and scrap availability across Algeria and Türkiye.",
      "New-mill ramp-up simulators stress-testing caster, tunnel-furnace, and hot-mill throughput under shifting export order books.",
    ],
  },
  {
    company: "İçdaş & Çolakoğlu Metalurji",
    footprint: "Leading Turkish EAF producers (Çanakkale/Biga and Dilovası/Kocaeli) supplying rebar, wire rod, and HRC",
    route: "Scrap-based EAF mini-mills",
    notes: "Operate large deep-sea scrap ports, captive power/renewables, and high-throughput EAF flat and long mills.",
    operations:
      "Major Turkish EAF steelmakers turning imported and domestic scrap into rebar, wire rod, billets, and hot-rolled coils (Çolakoğlu HRC), backed by captive ports and power generation serving domestic construction and global exports.",
    stack:
      "SAP / enterprise ERP; meltshop and rolling MES; modern EAF/caster/hot-mill Level 2 automation; process historians, spectrometer LIMS, and port/yard logistics.",
    problems: [
      "Navigating tight scrap-to-rebar/HRC spreads where 10–20 kWh/t or 1% metallic yield swings decide profitability.",
      "Managing imported scrap-vessel arrivals, yard sorting, and quality variability across dozens of grades.",
      "Responding to Turkish electricity-tariff peaks while keeping continuous casters and rolling mills fed.",
    ],
    aiValue: [
      "Scrap-recipe and yield agents predicting liquid-steel yield and kWh/t from incoming scrap-yard mixes before charging.",
      "EAF power-profile agents reducing electricity and electrode consumption per heat while protecting refractory linings.",
      "Order-to-vessel logistics agents linking mill schedules, yard stock, and port loading to cut demurrage.",
    ],
    simulationValue: [
      "Scrap-spread and tariff simulators stress-testing Turkish power-price curves, scrap-grade mixes, and export margins shift by shift.",
      "Port-to-meltshop yard simulators modeling vessel queues, scrap-pile segregation, and furnace charging bottlenecks.",
      "Rolling-mill campaign simulators testing section/width changeovers to cut cobbles and boost prime yield.",
    ],
  },
];

const glossary = [
  ["BF-BOF", "Integrated steelmaking: Blast Furnace turns iron ore and coke into liquid hot metal; Basic Oxygen Furnace blows oxygen to refine it into steel."],
  ["EAF", "Electric Arc Furnace: melts scrap steel and/or DRI using high-power electric arcs. Lower CO2 and more flexible than BF-BOF."],
  ["DRI / HBI", "Direct Reduced Iron (and Hot Briquetted Iron): iron ore reduced with natural gas or hydrogen without melting, used as virgin iron feed for EAFs."],
  ["Heat", "One batch of liquid steel tapped from a BOF or EAF (typically 100–300 tonnes). Every downstream slab and coil traces to a heat ID."],
  ["Ladle metallurgy (LF)", "Secondary refining in a ladle to hit exact chemistry, temperature, and cleanliness before casting."],
  ["Continuous casting", "Solidifying liquid steel continuously into slabs (for flat steel), blooms, or billets (for long steel)."],
  ["Hot strip mill (HSM)", "Rolls reheated slabs into hot-rolled coils (HRC) at speeds up to ~15 m/s."],
  ["AGC", "Automatic Gauge Control: millisecond hydraulic loop holding strip thickness within microns."],
  ["Cobble", "A rolling-mill jam where hot strip buckles off the line, causing scrap and downtime."],
  ["Breakout", "A caster failure where the solidifying steel shell ruptures below the mold, spilling liquid steel."],
  ["EN 10204 (3.1)", "Mill test certificate proving chemistry and mechanical test results for each delivered coil or batch."],
  ["CBAM", "EU Carbon Border Adjustment Mechanism: carbon tariff on steel imported into the EU based on embedded emissions."],
] as const;

function Overview() {
  return (
    <div className="grid gap-6">
      <Section kicker="Ore or scrap to coil">
        <Lede>
          A steelmaker turns iron ore and coal (BF-BOF) or scrap and DRI (EAF) into liquid steel at 1,600 °C, casts it into numbered slabs or billets, and rolls it into coils, plate, or rebar. Like aluminum, it never runs on one ERP: a tier-1 ERP sits at the top, while metals MES, process historians, and OEM Level 2 physics models run the plant.
        </Lede>
        <SteelValueChainDiagram />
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
    <div className="grid gap-6">
      <Section kicker="System map">
        <Lede>
          The systems by Purdue/ISA-95 level, with vendors commonly found in integrated BF-BOF steelworks and EAF mini-mills.
        </Lede>
        <SteelPurdueDiagram />
        <Table head={["Level", "System", "Job", "Typical vendors"]} rows={systemsRows} mono={1} />
      </Section>
      <Section kicker="How they connect">
        <Table head={["Standard", "What it does"]} rows={standards} mono={1} />
      </Section>
    </div>
  );
}

function Flow() {
  return (
    <div className="grid gap-6">
      <Section kicker="Order to coil">
        <Lede>
          Customer orders flow down from ERP into meltshop heat schedules, continuous caster sequences, and rolling-mill pass schedules. Actual chemistry, gauge, surface-camera maps, and weights flow back up to close yield, cost per tonne, and EN 10204 certificates.
        </Lede>
        <SteelSwimlaneDiagram />
      </Section>
      <Section kicker="Where the data breaks">
        <SteelGenealogyDiagram />
        <Cards items={dataGaps} />
      </Section>
    </div>
  );
}

function Meltshop() {
  return (
    <div className="grid gap-6">
      <Section kicker="The meltshop and mill">
        <Lede>
          The meltshop and continuous caster set the plant&apos;s pace and chemistry; the rolling mill sets surface quality and gauge. Every 45-minute heat is a live optimization problem across scrap, alloys, electricity, and crane timing.
        </Lede>
        <Facts items={meltshopFacts} />
        <MeltshopControlDiagram />
        <Table head={["Step", "What happens"]} rows={meltshopLoop} mono={1} />
      </Section>
      <Section kicker="Who decides what, and when">
        <Table head={["Cadence", "System", "Decision"]} rows={meltshopSchedule} mono={1} />
      </Section>
    </div>
  );
}

function Operators() {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());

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
    <Section kicker="Steelmakers">
      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <p className="max-w-3xl text-base leading-relaxed text-faint">
          Major global steelmakers and leading Turkish BF-BOF and EAF producers. Select any row to inspect operations, technology stack, likely bottlenecks, where AI agents deliver value, and where AI simulation provides value.
        </p>
        <button
          type="button"
          onClick={() => setExpanded(allOpen ? new Set() : new Set(operators.map((op) => op.company)))}
          className="h-[31px] shrink-0 border border-line px-3 font-mono text-[0.75rem] tracking-[-0.015rem] text-muted uppercase hover:border-foreground hover:text-foreground"
        >
          {allOpen ? "Collapse all" : "Expand all"}
        </button>
      </div>
      <div className="mt-8 overflow-x-auto border border-line">
        <table className="w-full min-w-[48rem] border-collapse text-left">
          <thead className="bg-[#f4f3f2] font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
            <tr>
              <th className="w-10 px-3 py-3 font-normal text-muted" aria-label="Expand" />
              <th className="px-4 py-3 font-normal text-muted">Company</th>
              <th className="px-4 py-3 font-normal text-muted">Footprint</th>
              <th className="px-4 py-3 font-normal text-muted">Route</th>
              <th className="px-4 py-3 font-normal text-muted">Public systems notes</th>
            </tr>
          </thead>
          <tbody>
            {operators.map((op) => {
              const open = expanded.has(op.company);
              return (
                <Fragment key={op.company}>
                  <tr
                    onClick={() => toggle(op.company)}
                    className={`cursor-pointer border-t border-line align-top transition-colors hover:bg-[#f4f3f2]/60 ${
                      open ? "bg-[#f4f3f2]/60" : ""
                    }`}
                  >
                    <td className="px-3 py-3 text-center">
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-label={open ? `Collapse ${op.company}` : `Expand ${op.company}`}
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
                    <td className="px-4 py-3 text-sm text-faint"><GlossaryText>{op.footprint}</GlossaryText></td>
                    <td className="px-4 py-3 text-sm text-faint"><GlossaryText>{op.route}</GlossaryText></td>
                    <td className="px-4 py-3 text-sm text-faint"><GlossaryText>{op.notes}</GlossaryText></td>
                  </tr>
                  {open ? (
                    <tr className="border-t border-line bg-background">
                      <td colSpan={5} className="px-4 py-6 lg:px-8">
                        <div className="grid gap-6 md:grid-cols-2">
                          <div className="border border-line bg-surface p-4">
                            <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">Operations</p>
                            <p className="mt-2 text-sm leading-relaxed text-faint"><GlossaryText>{op.operations}</GlossaryText></p>
                          </div>
                          <div className="border border-line bg-surface p-4">
                            <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">Technology stack</p>
                            <p className="mt-2 text-sm leading-relaxed text-faint"><GlossaryText>{op.stack}</GlossaryText></p>
                          </div>
                          <div className="border border-line bg-surface p-4">
                            <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">Potential problems</p>
                            <ul className="mt-2 grid gap-2">
                              {op.problems.map((problem) => (
                                <li key={problem} className="flex gap-2 text-sm leading-relaxed text-faint">
                                  <span className="mt-2 size-1 shrink-0 bg-muted" aria-hidden />
                                  <span><GlossaryText>{problem}</GlossaryText></span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="border border-accent/40 bg-surface p-4">
                            <p className="flex items-center gap-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-accent uppercase">
                              <span className="size-1.5 bg-accent" aria-hidden />
                              Where AI agents deliver value
                            </p>
                            <ul className="mt-2 grid gap-2">
                              {op.aiValue.map((item) => (
                                <li key={item} className="flex gap-2 text-sm leading-relaxed text-faint">
                                  <span className="mt-2 size-1 shrink-0 bg-accent" aria-hidden />
                                  <span><GlossaryText>{item}</GlossaryText></span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="border border-accent/40 bg-surface p-4 md:col-span-2">
                            <p className="flex items-center gap-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-accent uppercase">
                              <span className="size-1.5 bg-accent" aria-hidden />
                              Simulation · where AI systems provide value
                            </p>
                            <ul className="mt-2 grid gap-2">
                              {op.simulationValue.map((item) => (
                                <li key={item} className="flex gap-2 text-sm leading-relaxed text-faint">
                                  <span className="mt-2 size-1 shrink-0 bg-accent" aria-hidden />
                                  <span><GlossaryText>{item}</GlossaryText></span>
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
    </Section>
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
    <div id={id} className="scroll-mt-24 border border-line bg-surface">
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
        <span className="shrink-0 font-mono text-[0.72rem] text-muted uppercase">{open ? "− Hide" : "+ Open"}</span>
      </button>
      {open ? <div className="border-t border-line px-5 pt-6 pb-7 sm:px-7 sm:pb-9">{children}</div> : null}
    </div>
  );
}

function Twin() {
  const [open, setOpen] = useState<Set<string>>(() => new Set(["chain-twin"]));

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
    <div className="grid gap-4">
      <TwinAccordion
        id="chain-twin"
        kicker="Whole value chain, ore to coil"
        summary="60-day model of an integrated works — ore yard, coke ovens, blast furnace, BOF, caster, hot mill, and finishing."
        open={open.has("chain-twin")}
        onToggle={() => toggle("chain-twin")}
      >
        <Lede>
          A 60-day model of a mid-size integrated steelworks. Ore and coke feed a blast furnace that runs continuously; hot metal and scrap become heats in the BOF; the caster cuts slabs; the hot strip mill rolls coil; finishing pickles, cold rolls, and coats the share of the book that needs it. Rates are planning figures, not a named plant. Click a facility to see how it is structured and who it coordinates with, and switch on disruptions to watch them move through the yards.
        </Lede>
        <div className="mt-8">
          <SteelChainTwin onOpenTwin={openTwin} />
        </div>
      </TwinAccordion>
      <TwinAccordion
        id="bf-twin"
        kicker="Blast furnace, one day"
        summary="24-hour model of the burden yard, coke ovens, hot-blast stoves, furnace, casthouse, and torpedo ladles."
        open={open.has("bf-twin")}
        onToggle={() => toggle("bf-twin")}
      >
        <Lede>
          A 24-hour model of the ironmaking node in the chain above. The furnace runs continuously. Stoves heat the blast, the casthouse taps hot metal into torpedo ladles, and those ladles feed the meltshop. Click a unit to see what it does and who it coordinates with, and try a stove outage or a held runner.
        </Lede>
        <div className="mt-8">
          <SteelBfTwin />
        </div>
      </TwinAccordion>
      <TwinAccordion
        id="melt-twin"
        kicker="BOF meltshop, one day"
        summary="24-hour model of the hot-metal mixer, scrap bay, charging crane, BOF, ladle furnace, and caster handoff."
        open={open.has("melt-twin")}
        onToggle={() => toggle("melt-twin")}
      >
        <Lede>
          A 24-hour model of the meltshop node. Hot metal from the furnace waits in the mixer, scrap stretches the charge, the BOF blows a heat, and the ladle furnace trims chemistry and temperature before the caster. Click a unit, and try a BOF stop or a crane hold.
        </Lede>
        <div className="mt-8">
          <SteelMeltTwin />
        </div>
      </TwinAccordion>
      <TwinAccordion
        id="caster-twin"
        kicker="Slab caster, one day"
        summary="24-hour model of the ladle, tundish, mould, strand, cut-off, and slab yard."
        open={open.has("caster-twin")}
        onToggle={() => toggle("caster-twin")}
      >
        <Lede>
          A 24-hour model of the caster node. Heats cast back to back on one tundish, the strand is cut into numbered slabs, and the slab yard buffers the hot mill. Click a unit, and try a breakout stop or a shorter sequence.
        </Lede>
        <div className="mt-8">
          <SteelCastTwin />
        </div>
      </TwinAccordion>
      <TwinAccordion
        id="hsm-twin"
        kicker="Hot strip mill, one day"
        summary="24-hour model of the slab yard, reheat furnace, roughing and finishing stands, downcoiler, and roll shop."
        open={open.has("hsm-twin")}
        onToggle={() => toggle("hsm-twin")}
      >
        <Lede>
          A 24-hour model of the hot mill node. Slabs are soaked, rolled in a campaign, and coiled. A work-roll change ends the campaign. Click a unit, and try a cobble or a shorter campaign.
        </Lede>
        <div className="mt-8">
          <SteelHsmTwin />
        </div>
      </TwinAccordion>
      <TwinAccordion
        id="finish-twin"
        kicker="Finishing, one day"
        summary="24-hour model of the hot-coil store, pickle line, cold mill, anneal, galvanizing, and dispatch."
        open={open.has("finish-twin")}
        onToggle={() => toggle("finish-twin")}
      >
        <Lede>
          A 24-hour model of the finishing node. Hot coil is pickled, the cold share is rolled to gauge, and the coated share goes through galvanizing before dispatch. Click a unit, and try a cold mill or galvanizing stop.
        </Lede>
        <div className="mt-8">
          <SteelFinishTwin />
        </div>
      </TwinAccordion>
      <TwinAccordion
        id="eaf-twin"
        kicker="EAF flat-steel mini-mill, one day"
        summary="The existing 24-hour scrap-route model: EAF, ladle furnaces, caster, reheat, hot mill, cold mill, and galvanizing."
        open={open.has("eaf-twin")}
        onToggle={() => toggle("eaf-twin")}
      >
        <Lede>
          An abstracted 24-hour model of one scrap-route plant: scrap is melted in the EAF, refined in two ladle furnaces, cast into slabs, reheated, and rolled into coils that ship as hot band or go on to the cold mill and galvanizing line. Live operations replays the shift; Planning lets you change the levers and see the new schedule, unit loading, and bottleneck.
        </Lede>
        <div className="mt-8">
          <SteelTwin />
        </div>
      </TwinAccordion>
    </div>
  );
}

function SystemMap() {
  return (
    <div className="grid gap-6">
      <Section kicker="System map · who touches what, and how data moves">
        <Lede>
          One picture of a steel plant’s software. Columns follow the steel from scrap to shipping; rows go from ERP, which thinks in days, down to sensors, which think in milliseconds. Every box spans the stages that system touches, and every numbered arrow is a real interface with its data, protocol, and cadence. Switch the lens to see only the systems and flows used for planning, operations, or maintenance.
        </Lede>
        <div className="mt-8">
          <SteelSystemMap />
        </div>
      </Section>
    </div>
  );
}

export function SteelSwitch() {
  return (
    <DomainShell
      title="Steel · integrated and EAF producer"
      label="Steel view"
      views={views}
      glossary={glossary}
      panels={{
        overview: <Overview />,
        glossary: <GlossaryList items={glossary} />,
        systems: <Systems />,
        flow: <Flow />,
        map: <SystemMap />,
        meltshop: <Meltshop />,
        operators: <Operators />,
        twin: <Twin />,
        simulator: <SteelSimulator />,
        slides: <SteelSlides />,
      }}
    />
  );
}
