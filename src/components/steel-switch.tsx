"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import { useTwinAccordions } from "@/lib/twin-accordions";
import { Cards, DomainShell, Facts, GlossaryList, Lede, Section, Table } from "@/components/domain-ui";
import { GlossaryText } from "@/components/glossary-tooltip";
import { SteelSimulator } from "@/components/steel-simulator";
import { SteelSlides } from "@/components/steel-slides";
import { SteelSystemMap } from "@/components/steel-system-map";
import { SteelChainTwin } from "@/components/steel-chain-twin";
import { TosyaliChainTwin } from "@/components/tosyali-chain-twin";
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
  report?: OperatorReport;
};

type OperatorReport = {
  title: string;
  summary: string;
  facts: readonly (readonly [string, string])[];
  timeline: readonly (readonly [string, string])[];
  platforms: readonly (readonly [string, string, string])[];
  split: { build: readonly string[]; buy: readonly string[] };
  whyStrategic: readonly { title: string; body: string }[];
  risks: readonly { title: string; body: string }[];
  path: readonly string[];
  bottomLine: string;
  sources: readonly { label: string; href: string }[];
};

const nipponReport: OperatorReport = {
  title: "Deep research · Nippon Steel’s custom systems strategy",
  summary:
    "Nippon Steel has built its own plant systems since 1968, when it ran the world’s first online steelworks system at the Kimitsu plate mill. The strategy today is not “build everything.” In its Information System Charter, the company formally dropped the old in-house principle for general business IT and moved those systems to cloud and vendor services. It kept building, and owning, the systems that hold steelmaking know-how: blast-furnace automation, the AI platforms that train plant models, and the edge platform that runs them at each works. Custom where the know-how is the advantage, standard everywhere else.",
  facts: [
    ["1968", "first online steelworks system in the world, built with in-house middleware at Kimitsu"],
    ["≈800M", "lines of in-house program code in operation; 47% of programs are more than 25 years old"],
    ["¥100B+", "committed to DX over FY2021–2025, aiming to be the most digitally advanced steelmaker"],
    ["20%", "target share of the group reaching citizen-data-scientist level"],
  ],
  timeline: [
    ["1968", "World’s first online steelworks system at Kimitsu. No middleware existed, so Nippon Steel wrote its own transaction and queue managers. This starts the “make what we don’t have” culture."],
    ["1990s", "Each steelworks builds its own distributed servers and applications. Good fit with each plant; many separate, hard-to-share systems."],
    ["2003", "NS-eSYS consolidates common business systems from every works onto one standard platform under a 60-page charter. Grows from about 100 to 582 applications."],
    ["2019", "NS-DIG launched: a company-wide AI and data-analysis platform with DataRobot and NS Solutions’ KAMONOHASHI deep-learning tool."],
    ["2020–2024", "BlastBrain blast-furnace automation built by an internal task force without outside resources; applied first at Muroran No. 1 and Nagoya No. 3."],
    ["April 2022", "NS-Lib goes live: a company-wide data catalog and access layer on Talend and Snowflake, built with NS Solutions. Denodo virtualization added in December 2023."],
    ["2022", "Information System Charter declares the end of the in-house principle for general IT. 44 systems already run in cloud environments."],
    ["2025", "NS-eSYS2019 reaches end of service life; NS-eSYS2025 is rebuilt under the new charter. New Knowledge Innovation Research Laboratory and Intelligent System Technology Department strengthen AI."],
  ],
  platforms: [
    ["BlastBrain", "Blast-furnace automation: predictive control from a reduced furnace model, PID control that encodes operator tacit knowledge, digital action guidance, and new tuyere and tapping image sensors", "Fully in-house. The core proprietary system"],
    ["NS-DIG", "Company-wide platform for data preparation, analysis, deep learning, and AI evaluation, used by data scientists and plant engineers", "In-house platform with DataRobot and NS Solutions’ KAMONOHASHI inside"],
    ["AIRON-EDGE", "Standard edge-computing environment so a model trained on NS-DIG can be deployed to any steelworks the same way", "In-house standard configuration"],
    ["NS-IoT", "Wireless sensor platform that collects equipment and operating data across very large sites", "In-house platform"],
    ["NS-Lib", "Company-wide data catalog and access control: the meaning and location of order, planning, and manufacturing data", "Built with NS Solutions on Talend, Snowflake, and Denodo"],
    ["NS-eSYS2025", "Core business-system platform, rebuilt in 2025 to follow the cloud-first charter", "Cloud and vendor services, minimal in-house layer"],
  ],
  split: {
    build: [
      "Blast-furnace control and operator knowledge (BlastBrain)",
      "Process models for electrical steel, automotive sheet, and high-grade grades",
      "AI development and plant deployment platforms (NS-DIG, AIRON-EDGE)",
      "Sensor and image analysis tied to specific plant phenomena",
      "Operating standards to replicate Japanese quality at overseas works",
    ],
    buy: [
      "Cloud infrastructure, storage, and networking (SD-WAN)",
      "Data management and virtualization (Talend, Snowflake, Denodo)",
      "AutoML and BI tools (DataRobot, Tableau)",
      "Email, scheduling, and common office systems",
      "General business-system platform, moved to cloud and vendor services",
    ],
  },
  whyStrategic: [
    {
      title: "The know-how is the product",
      body: "Nippon Steel competes on ultra-high-grade automotive sheet and non-oriented electrical steel for EV motors, where thermal and chemistry windows are very narrow. The control logic for those windows is what customers pay for. Sending it to a vendor platform turns a moat into a shared product.",
    },
    {
      title: "Losing veteran operators",
      body: "Blast-furnace operation has relied on the intuition of experienced operators. BlastBrain turns that tacit knowledge into control parameters, guidance, and predictive control. Only a team that owns the furnace models and the data can do that well.",
    },
    {
      title: "Overseas works need Japan’s standard",
      body: "The DX vision includes keeping operating standards and product quality at overseas sites equal to Japan’s, including the AM/NS India JV and the U.S. Steel assets. Owned models and a standard edge platform can be deployed to a new site without renegotiating vendor IP.",
    },
    {
      title: "Plants run 24/7 for decades",
      body: "Steelworks run continuously, and a stalled furnace or caster is expensive. Owning the plant layer means the company can fix and change it itself, on its own timetable, without waiting for a vendor release.",
    },
    {
      title: "Data compounds",
      body: "Nippon Steel calls its decades of high-quality production data a core strength. NS-Lib, NS-DIG, and AIRON-EDGE turn that history into a pipeline: catalog the data, train models on it, and push them to every works. Each new model makes the next one cheaper.",
    },
    {
      title: "It learned where custom hurts",
      body: "The same company carries 800 million lines of aging COBOL, PL/I, and Assembler code, and in-house middleware few people still understand. That experience is why it now limits custom work to the systems where it earns a return, and buys commodity IT.",
    },
  ],
  risks: [
    {
      title: "Legacy and black-box code",
      body: "70% of programs have run for more than 16 years. Engineers who know the old languages are retiring. Custom systems need modern code and documentation, or they become the next legacy problem.",
    },
    {
      title: "Talent concentration",
      body: "A strategy built on proprietary models depends on scarce furnace researchers, control engineers, and data scientists. Nippon Steel is answering with data-science training for all staff and dedicated AI labs.",
    },
    {
      title: "Slow change with waterfall",
      body: "The company’s own review says waterfall development made systems hard to change. BlastBrain used agile development; the lesson is that custom only works with small, fast teams and modern tooling.",
    },
    {
      title: "Integration at the seams",
      body: "Custom plant systems still have to exchange orders, quality, and cost with ERP and the cloud business platform. A clean data layer (NS-Lib) and clear interfaces are what keep the custom parts from becoming islands.",
    },
  ],
  path: [
    "Map the systems by advantage: keep custom only where process know-how sets yield, quality, energy, or safety. Buy everything else.",
    "Build the data foundation first: one catalog with meaning, owner, and access rules for plant and business data, as NS-Lib does.",
    "Run one company-wide AI platform for training and one standard edge platform for deployment, so a model built at one works runs at all of them.",
    "Start with one high-value unit, such as the blast furnace or annealing line, and turn operator tacit knowledge into guidance first, then closed-loop control.",
    "Use small agile teams that pair process engineers with data scientists, and train a broad base of citizen data scientists around them.",
    "Write a short charter that states what is built and what is bought, then keep custom code modern, documented, and owned by more than a few people.",
  ],
  bottomLine:
    "Nippon Steel’s path is advisable because it puts custom engineering exactly where it creates a lasting advantage, in the plant models and operator knowledge that decide quality and cost, while removing it from commodity IT where it only created cost and legacy risk. For a heavy-industry producer, the sound move is not to copy “build everything,” but to copy the split: own the process intelligence and the data pipeline behind it, and buy the rest.",
  sources: [
    { label: "Nippon Steel Technical Report No. 131 · Platforms to Realize Nippon Steel’s DX (2024)", href: "https://www.nipponsteel.com/common/secure/en/tech/report/pdf/131-18.pdf" },
    { label: "Nippon Steel Technical Report No. 131 · Promotion of Digital Transformation (2024)", href: "https://www.nipponsteel.com/common/secure/en/tech/report/pdf/131-02.pdf" },
    { label: "Nippon Steel · Introduction of NS-DIG (April 2019)", href: "https://www.nipponsteel.com/en/news/20190425_200.html" },
    { label: "Quarterly Nippon Steel · DXで進化する鉄づくり (BlastBrain, 2024)", href: "https://www.nipponsteel.com/company/publications/quarterly-nipponsteel/nipponsteel/pdf/2024_18_all.pdf" },
    { label: "Nippon Steel · Medium- to Long-term Management Plan (March 2021)", href: "https://www.nipponsteel.com/en/factbook/2022/05-01.html" },
    { label: "Nippon Steel · 2030 Medium- to Long-term Management Plan (December 2025)", href: "https://www.nipponsteel.com/en/ir/library/strategy/pdf/20251212_200.pdf" },
    { label: "Nippon Steel · Integrated Report 2025", href: "https://www.nipponsteel.com/en/ir/library/pdf/nsc_en_ir_2025_all.pdf" },
    { label: "Nippon Steel · Integrated Report 2026", href: "https://www.nipponsteel.com/en/ir/library/annual_report/pdf/3_E_print.pdf" },
  ],
};

function OperatorReportPanel({ report }: { report: OperatorReport }) {
  return (
    <div className="border border-foreground bg-surface p-4 md:col-span-2 lg:p-6">
      <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
        <span className="size-1.5 bg-accent" aria-hidden />
        {report.title}
      </p>
      <p className="mt-3 max-w-4xl text-base leading-relaxed text-faint">
        <GlossaryText>{report.summary}</GlossaryText>
      </p>
      <Facts items={report.facts} />

      <p className="mt-10 font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">How it got here</p>
      <Table head={["When", "What happened"]} rows={report.timeline} mono={1} />

      <p className="mt-10 font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">The custom platform stack</p>
      <Table head={["System", "What it does", "Built how"]} rows={report.platforms} mono={1} />

      <p className="mt-10 font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">What they build, and what they buy</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="border border-accent/40 p-4">
          <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-accent uppercase">Build and own</p>
          <ul className="mt-2 grid gap-2">
            {report.split.build.map((item) => (
              <li key={item} className="flex gap-2 text-sm leading-relaxed text-faint">
                <span className="mt-2 size-1 shrink-0 bg-accent" aria-hidden />
                <span><GlossaryText>{item}</GlossaryText></span>
              </li>
            ))}
          </ul>
        </div>
        <div className="border border-line p-4">
          <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">Buy as standard</p>
          <ul className="mt-2 grid gap-2">
            {report.split.buy.map((item) => (
              <li key={item} className="flex gap-2 text-sm leading-relaxed text-faint">
                <span className="mt-2 size-1 shrink-0 bg-muted" aria-hidden />
                <span><GlossaryText>{item}</GlossaryText></span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="mt-10 font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">Why it is a strategic direction</p>
      <Cards items={report.whyStrategic} />

      <p className="mt-10 font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">Risks to manage</p>
      <Cards items={report.risks} />

      <p className="mt-10 font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">Why it is advisable to follow, and how</p>
      <ol className="mt-4 grid gap-2.5">
        {report.path.map((step, index) => (
          <li key={step} className="flex gap-3 text-sm leading-relaxed text-faint">
            <span className="font-mono text-[0.75rem] text-accent">{String(index + 1).padStart(2, "0")}</span>
            <span><GlossaryText>{step}</GlossaryText></span>
          </li>
        ))}
      </ol>
      <div className="mt-8 border-l-2 border-accent pl-4">
        <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">Bottom line</p>
        <p className="mt-1 max-w-4xl text-base leading-relaxed text-foreground">{report.bottomLine}</p>
      </div>

      <p className="mt-10 font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">Sources</p>
      <ul className="mt-3 grid gap-1.5">
        {report.sources.map((source) => (
          <li key={source.href} className="text-sm leading-relaxed">
            <a href={source.href} target="_blank" rel="noreferrer" className="text-faint underline hover:text-foreground">
              {source.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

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
    report: nipponReport,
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
    notes: "SAP ERP is reported across OYAK Mining Metallurgy, paired with metals MES and OEM Level 2 automation. worldsteel ranked Erdemir Group 52nd in 2025 with 8.09 million tonnes of crude steel.",
    operations:
      "Türkiye's largest integrated steel group, running iron-ore mining (Ermaden), coking plants, blast furnaces, BOFs, hot/cold strip mills, and tinplate/galvanizing lines at Erdemir (flat) and İsdemir (flat + long). worldsteel recorded 8.09 million tonnes of group crude steel in 2025, second among Türkiye-based producers.",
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
    footprint: "Türkiye-based group: Osmaniye and İskenderun works, Tosyalı Algérie DRI-EAF, Angola iron ore, Spain spiral-pipe mill, Libya DRI project, Senegal mill project",
    route: "Scrap EAF and DRI-EAF, with flat, long, and pipe rolling",
    notes: "worldsteel ranked Tosyali Holding 32nd in 2025 with 12.11 million tonnes of crude steel, the highest-ranked Türkiye-based producer. SAP S/4HANA launched at the start of 2023.",
    operations:
      "Highest-ranked Türkiye-based producer on worldsteel’s 2025 list. The holding describes the group as Europe’s second-largest steel producer. Group crude-steel output rose from 9.12 million tonnes in 2024 to 12.11 million tonnes in 2025, a climb of 14 places from 46th. The holding reports about 15 million tonnes of liquid-steel capacity and about $9 billion of 2025 revenue. Domestic companies in İskenderun and Osmaniye make liquid steel, hot-rolled coil, merchant bar, rebar, wire rod, and pipe; Tosyalı Toyo in Osmaniye cold-rolls, galvanizes, and tins sheet. The İskenderun flat works, commissioned in 2023, is rated at 4 million tonnes a year and uses Quantum arc furnaces. Tosyalı Algérie runs pellet, MIDREX DRI, EAF, and long and flat rolling; DRI module 2 produced 2.43 million tonnes in 2025. In 2026 the Algerian works started galvanized sheet and began EU exports. Rooftop solar reached 235 MWp in 2023, with a stated path to 1.5 GWp by 2027. The group also holds Angola iron-ore work, the STS spiral-pipe mill in Spain, a Benghazi DRI complex under construction with first production targeted for 2028, and a Senegal rebar and wire-rod project designed for 750 thousand tonnes a year.",
    stack:
      "SAP S/4HANA, launched at the start of 2023 after the 2021 digital-transformation project, covering production planning, variant pricing, and bank integration; product and quality records are also kept in SAP. İskenderun Quantum meltshop: Primetals Level 2, scrap-yard management, charging, and oxygen injection. Sarıseki: SMS Level 2 on three ladle furnaces and a seven-strand caster, including electrode regulation, temperature tracking, and slice-by-slice quality prediction. Algeria DRI: MIDREX modules supplied with Paul Wurth, with hot DRI conveyed into the EAF.",
    problems: [
      "Coordinating the 2025 output step-up across İskenderun, Osmaniye, and Algeria while keeping heat, coil, and KPI data on one group record.",
      "Matching rooftop and planned solar generation with EAF meltshop load and Turkish and Algerian power tariffs.",
      "Optimizing scrap and DRI charge mixes for low-carbon flat-steel exports under EU CBAM, including the new Algerian galvanized line.",
    ],
    aiValue: [
      "Solar-and-EAF dispatch agents aligning furnace melting windows with captive solar output and Turkish and Algerian power tariffs.",
      "DRI and scrap charge-mix agents balancing metallic yield, kWh/t, and target chemistry on the Quantum furnaces and the Algerian DRI-fed EAFs.",
      "Cross-site performance agents benchmarking kWh/t, electrode consumption, and yield across the Turkish works and Tosyalı Algérie.",
    ],
    simulationValue: [
      "Captive-solar and EAF-load simulators modeling renewable intermittency, grid buffering, and low-carbon CBAM premiums.",
      "DRI-to-EAF metallic-mix simulators testing gas prices, pellet grades, and scrap availability across Algeria and Türkiye.",
      "Ramp-up simulators stress-testing the İskenderun caster and hot mill, and the Algerian cold mill and galvanizing line, against a shifting export book.",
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
  ["S&OP", "Sales and operations planning: the monthly balance of orders, capacity, and stock that sets each works’ rate and product mix."],
  ["ERP", "Enterprise resource planning: orders, inventory, purchasing, and finance. Second-by-second plant control stays below it."],
  ["MIDREX", "Direct-reduction technology that turns iron-ore pellets into DRI with reformed natural gas, without melting the iron."],
  ["Pellet", "Iron ore formed into small balls, so a reduction shaft can be charged with an even feed that gas can pass through."],
  ["Ladle furnace", "Secondary steelmaking in the ladle: reheating and alloy additions to hit chemistry and temperature before casting."],
  ["Galvanizing (galvanized / galvanizes)", "Zinc coating on steel sheet, applied so the finished surface resists corrosion."],
  ["Scrap", "Recycled steel charged to an EAF. It is graded by size and chemistry before melting."],
  ["Caster", "Continuous caster: liquid steel is solidified into a strand and cut into slabs, blooms, or billets."],
  ["Slab", "A thick rectangular cast used as the feed for a plate mill or hot strip mill."],
  ["Billet", "A square cast used as the feed for bar, rebar, and wire-rod mills."],
  ["Hot band", "Hot-rolled coil that ships without cold rolling or a metallic coating."],
  ["Cold rolling (cold rolled / cold-rolls / cold-rolled)", "Rolling cooled strip to a thinner gauge and a smoother surface after the hot mill."],
  ["Hot-rolled coil (hot-rolled)", "Coil wound straight off the hot strip mill, still carrying mill scale."],
  ["Tinplate (tinned / tins)", "Thin steel sheet coated with tin, used mainly for cans and packaging."],
  ["Rebar", "Ribbed reinforcing bar cast into concrete."],
  ["Wire rod (wire-rod)", "Hot-rolled rod sold in coils and drawn later into wire."],
  ["Meltshop", "The furnaces and ladle stations that melt scrap or DRI and refine the steel into heats."],
  ["Hot metal", "Liquid iron tapped from a blast furnace, before oxygen refining turns it into steel."],
  ["Coke", "Coal baked without air. In a blast furnace it is both the fuel and the reductant."],
  ["Burden", "The blend of iron-bearing materials charged to a blast furnace."],
  ["Tundish", "The vessel between ladle and caster that keeps a steady flow of steel into the mould."],
  ["Pickling (pickled)", "Acid cleaning that removes oxide scale from hot-rolled strip before cold rolling."],
  ["Charge mix", "The shares of scrap, DRI, and other metallics in one furnace charge."],
  ["Quantum", "Primetals electric-arc furnace design used at the İskenderun flat works."],
  ["MWp", "Megawatt-peak: the rated output of a solar plant under standard test conditions."],
] as const;

function Overview() {
  return (
    <div className="grid min-w-0 gap-6">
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
    <div className="grid min-w-0 gap-6">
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
    <div className="grid min-w-0 gap-6">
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
    <div className="grid min-w-0 gap-6">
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
      <div className="mt-8 min-w-0 max-w-full overflow-x-auto border border-line">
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
                        <div className="grid min-w-0 gap-6 md:grid-cols-2">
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
                          {op.report ? <OperatorReportPanel report={op.report} /> : null}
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
        <span className="shrink-0 font-mono text-[0.72rem] text-muted uppercase">{open ? "− Hide" : "+ Open"}</span>
      </button>
      {open ? <div className="min-w-0 border-t border-line px-5 pt-6 pb-7 sm:px-7 sm:pb-9">{children}</div> : null}
    </div>
  );
}

function Twin() {
  const [open, setOpen] = useTwinAccordions("air-twin-accordions:steel");

  function toggle(id: string) {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="grid min-w-0 gap-4">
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
          <SteelChainTwin />
        </div>
      </TwinAccordion>
      <TwinAccordion
        id="tosyali-twin"
        kicker="Tosyalı operations, group chain"
        summary="60-day model of the Tosyalı works — Algeria pellet, MIDREX DRI, and galvanizing; İskenderun Quantum and flat mill; Osmaniye, Sarıseki, and Toyo; Spain spiral pipe."
        open={open.has("tosyali-twin")}
        onToggle={() => toggle("tosyali-twin")}
      >
        <Lede>
          A 60-day model of Tosyalı Holding’s running works. Algeria turns pellets into DRI and feeds a DRI-EAF with long and flat rolling, then galvanizing. İskenderun melts scrap in Quantum furnaces and rolls flat coil. Osmaniye and Sarıseki make bar, rebar, and wire rod; Tosyalı Toyo cold-rolls, galvanizes, and tins sheet; the Spain mill makes spiral pipe. Libya and Senegal are shown as projects and make no tonnes in this horizon. Rates are planning figures anchored to the published numbers on this page. Click a facility to see how it is structured and who it coordinates with, and switch on disruptions to watch them move through the yards.
        </Lede>
        <p className="mt-4">
          <Link href="/steel/quantum/detail" className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase underline decoration-accent/40 underline-offset-2 hover:decoration-accent">
            Open the Quantum detail
          </Link>
        </p>
        <div className="mt-8">
          <TosyaliChainTwin />
        </div>
      </TwinAccordion>
    </div>
  );
}

function SystemMap() {
  return (
    <div className="grid min-w-0 gap-6">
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
