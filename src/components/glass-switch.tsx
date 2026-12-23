"use client";

import { Fragment, useState } from "react";
import { useTwinAccordions } from "@/lib/twin-accordions";
import { Cards, DomainShell, Facts, GlossaryList, Lede, Section, Table } from "@/components/domain-ui";
import { GlassSlides } from "@/components/glass-slides";
import { GlassSystemMap } from "@/components/glass-system-map";
import { GlassSimulator } from "@/components/glass-simulator";
import { GlassTwin } from "@/components/glass-twin";
import { GlassChainTwin } from "@/components/glass-chain-twin";
import { GlassBatchTwin, GlassColdTwin, GlassFinishTwin, GlassFloatTwin, GlassFurnaceTwin } from "@/components/glass-node-twins";
import {
  FurnaceControlDiagram,
  GlassGenealogyDiagram,
  GlassPurdueDiagram,
  GlassSwimlaneDiagram,
  GlassValueChainDiagram,
} from "@/components/glass-diagrams";

const views = [
  { id: "overview", label: "Overview" },
  { id: "glossary", label: "Glossary" },
  { id: "systems", label: "Systems" },
  { id: "flow", label: "Data flow" },
  { id: "map", label: "System map" },
  { id: "furnace", label: "Furnace" },
  { id: "operators", label: "Operators" },
  { id: "twin", label: "Digital twin" },
  { id: "simulator", label: "Simulator" },
  { id: "slides", label: "Slides" },
] as const;

const whyNotOne = [
  {
    title: "Hot end meets cold end",
    body: "The hot end is continuous high-temperature chemistry (1,550 °C melting and tin-bath thermodynamics). The cold end is high-speed optical inspection, robotic cutting, coating, and discrete pallet packing.",
  },
  {
    title: "A 24–48 hour residence lag",
    body: "A batch-recipe or burner change takes 24–48 hours to travel through the furnace and show up at the cold-end scanners. ERP and standard BI tools are not built for time-shifted process correlation.",
  },
  {
    title: "15-year non-stop campaigns",
    body: "Once a glass furnace is lit, it runs continuously for 10–18 years. Control systems (L1–L2) must stay isolated behind a DMZ so melting never stops when corporate IT is down.",
  },
  {
    title: "Specialists win each layer",
    body: "Furnace DCS/APC vendors, IS container-machine OEMs (Bucher Emhart), and optical inspection vendors (ISRA, Tiama) each own specialized hardware and models.",
  },
  {
    title: "Cullet and raw-material swings",
    body: "Increasing recycled cullet cuts energy and CO2, but introduces color, moisture, and redox variability that must be compensated in real time.",
  },
  {
    title: "Transition scrap is expensive",
    body: "Changing glass tint or float ribbon thickness produces hours of unsellable transition glass unless pull rate, batch, and cutting schedules are tightly coordinated.",
  },
] as const;

const erpDoes = [
  ["Finance and controlling", "General ledger, cost per tonne packed by furnace and SKU, month-end close, consolidation"],
  ["Procurement", "Silica sand, soda ash, limestone, recycled cullet, natural gas, electricity, and packaging"],
  ["Sales and distribution", "Architectural, automotive, and beverage-packaging orders, stillage/pallet logistics, and invoicing"],
  ["Plant maintenance (EAM)", "Furnace rebuild capital plans, IS-mold lifecycle, work orders, and spare parts (SAP PM / Maximo)"],
  ["Inventory and valuation", "Raw-material silos, cullet yards, jumbo float packs, coated sheets, and bottle pallets"],
  ["Compliance and sustainability", "EU ETS / CBAM emissions, recycled-cullet certificates, safety, and quality audits"],
] as const;

const erpDoesNot = [
  ["Process signals", "Crown/bottom thermocouples, gas/air flows, electric boost, and tin-bath zones collected every second. These live in the historian"],
  ["Optical defect maps", "Sub-millimeter bubble, seed, stone, and distortion maps captured by cold-end vision scanners"],
  ["Cutting optimization", "Real-time float ribbon cutting layouts that route around defects to maximize prime sheet yield"],
  ["IS forming timing", "Millisecond gob-weight, shear, and mold-blowing timing on container glass lines"],
  ["Lab and redox chemistry", "XRF composition, seed counts, and annealing-stress tests. These live in LIMS"],
] as const;

const systemsRows = [
  ["L4", "ERP", "Finance, procurement, sales, inventory, HR, consolidation", "SAP S/4HANA (most common), SAP ECC, Oracle Fusion"],
  ["L4", "Asset maintenance (EAM)", "Furnace campaign/rebuild planning, mold shop, work orders", "SAP PM, IBM Maximo, Hexagon EAM"],
  ["L4", "Planning (APS, S&OP)", "Multi-furnace campaign scheduling, color/thickness transitions", "SAP IBP, Quintiq / DELMIA, OMP, o9"],
  ["L3", "Plant MES", "Batch tracking, cold-end pack-to-melt yield, pallet genealogy", "Siemens Opcenter, AVEVA MES, Glassline / Grenzebach, in-house"],
  ["L3", "Process historian", "High-frequency storage of furnace, lehr, and coater tags", "AVEVA PI, Honeywell PHD, AspenTech IP.21, Ignition"],
  ["L3", "LIMS", "Batch chemistry, XRF glass analysis, seed/stone lab counts", "LabWare, Thermo Fisher SampleManager, STARLIMS"],
  ["L2", "Furnace DCS & APC", "Combustion, regenerator reversals, electric boost, pull control", "Honeywell Experion, Siemens PCS 7, Eurotherm, PaneraTech, FIC"],
  ["L2", "Forming & cold-end", "Tin-bath control, IS forming (Emhart), optical scanners, cutting", "Bucher Emhart Glass, Grenzebach, Bottero, ISRA Vision, Tiama"],
  ["L1", "PLCs, burners, drives", "Batch weighing, gob feeders, lehr fans, cutting bridges, coaters", "Siemens, Rockwell, Schneider, ABB"],
  ["L1", "Safety systems (SIS)", "Gas-train, hydrogen/nitrogen tin-bath, and furnace safety trips", "Schneider Triconex, HIMA, Honeywell, Siemens"],
] as const;

const standards = [
  ["ISA-95 (IEC 62264)", "Structures orders, batch recipes, and pack-to-melt confirmations between ERP and plant MES."],
  ["Purdue model & DMZ", "Isolates 15-year continuous furnace control (L1–L2) from corporate IT (L4)."],
  ["OPC UA & MQTT", "Connects furnace PLCs, vision scanners, and coaters into plant historians and analytics."],
  ["EN 572 / ISO 9050", "Quality and optical/thermal performance standards for architectural float and Low-E coated glass."],
  ["IEC 62443", "Industrial cybersecurity standard for OT zones and remote OEM furnace support."],
] as const;

const dataGaps = [
  {
    title: "The 36-hour residence lag",
    body: "A seed or stone spike spotted at the cold end originated 24–48 hours earlier in the batch house or melter. Without residence-time alignment, root-cause analysis is guesswork.",
  },
  {
    title: "Cullet variability",
    body: "External recycled cullet arrives with shifting moisture, color mix, and contaminants that destabilize furnace redox and bubble counts.",
  },
  {
    title: "Vision-system silos",
    body: "ISRA and Tiama scanners reject defects in milliseconds, but defect classes rarely flow back automatically to tune hot-end setpoints.",
  },
  {
    title: "Text that never reaches a table",
    body: "Hot-end furnace logs, swabbing notes, and mold-change records explain yield drops but sit disconnected from historian tags.",
  },
  {
    title: "Energy vs. yield trade-off",
    body: "Furnace fuel and electric-boost costs are closed monthly in ERP, while pack-to-melt yield swings every shift.",
  },
  {
    title: "Transition waste",
    body: "Color and thickness changes create tonnes of cullet; tracking exact transition duration and cost across MES and ERP is often manual.",
  },
] as const;

const furnaceFacts: [string, string][] = [
  ["1,500–1,600 °C", "melting furnace temperature, running continuously 24/7"],
  ["10–18 years", "furnace campaign life before a cold rebuild"],
  ["600–1,000 t/d", "typical pull rate of a modern float glass furnace"],
  ["24–48 h", "glass residence time from batch charge to cold-end cut"],
  ["85–92%", "target pack-to-melt yield on high-performing lines"],
  ["±0.1 mm", "thickness tolerance across a 3.2 m float glass ribbon"],
  ["≈25–30%", "melting energy saved per 10% increase in recycled cullet"],
  ["100s / min", "bottles formed per minute on a multi-section IS machine"],
];

const furnaceLoop = [
  ["Batch & charge", "Weigh silica sand, soda ash, limestone, dolomite, and cullet; mix with controlled moisture and feed the doghouse."],
  ["Melt & refine", "Control natural-gas burners, regenerator reversals, and electric boosting to homogenize glass and clear bubbles."],
  ["Form", "Float molten glass onto a molten tin bath (float) or shear gobs into IS-machine molds (container) at exact viscosity."],
  ["Anneal", "Cool the ribbon or bottles through the annealing lehr along a precise thermal curve to remove internal stress."],
  ["Inspect", "Scan every millimeter with high-speed optical cameras for seeds, stones, blisters, thickness, and distortion."],
  ["Cut, coat & pack", "Optimize float cutting around defects, apply Low-E coatings if required, pack onto stillages/pallets, and recycle cullet."],
] as const;

const furnaceSchedule = [
  ["Milliseconds", "Vision scanners, IS machines", "Defect rejection, gob weight, mold timing, cutting bridge"],
  ["Seconds to minutes", "Furnace DCS / APC", "Fuel/air ratio, regenerator reversal, electric boost, tin-bath heaters"],
  ["Each shift", "Cold-end MES, operators", "Pack-to-melt yield, mold swaps, coating checks, cullet ratio"],
  ["Daily", "Lab (LIMS), process engineers", "XRF chemistry, redox, seed counts, optical/stress tests"],
  ["Weekly to monthly", "APS, ERP", "Thickness/color transitions, cullet/soda-ash buying, energy cost"],
  ["Years", "EAM, capital planning", "Refractory hot repairs, 10–18 year cold furnace rebuilds"],
] as const;

type GlassOperatorDetail = {
  company: string;
  footprint: string;
  focus: string;
  notes: string;
  operations: string;
  stack: string;
  problems: readonly string[];
  aiValue: readonly string[];
  simulationValue: readonly string[];
};

const operators: readonly GlassOperatorDetail[] = [
  {
    company: "Şişecam",
    footprint: "Global Turkish glass and chemicals giant: float, automotive, glassware, packaging, and soda ash across 14 countries",
    focus: "Flat glass, glass packaging, glassware, automotive, soda ash",
    notes: "SAP S/4HANA ERP across global operations, paired with furnace DCS, vision inspection, and in-house digital manufacturing.",
    operations:
      "One of the world's only producers spanning all core glass segments (architectural float, automotive, container packaging, glassware) plus captive natural soda-ash and chromium chemicals across Türkiye, Europe, Russia, India, and the US.",
    stack:
      "SAP S/4HANA ERP and SAP PM; Honeywell/Siemens furnace DCS and APC; ISRA/Tiama optical inspection; Bucher Emhart IS machines; AVEVA PI historians and plant MES.",
    problems: [
      "Harmonizing furnace efficiency, pack-to-melt yield, and quality KPIs across 40+ plants in 14 countries.",
      "Managing natural-gas and electricity price volatility alongside EU ETS/CBAM decarbonization across European and Turkish furnaces.",
      "Coordinating captive soda-ash supply, recycled cullet sourcing, and high-mix architectural/packaging order books.",
    ],
    aiValue: [
      "Cross-plant hot-to-cold defect agents time-shifting furnace and batch tags to isolate seed/stone root causes within minutes.",
      "Furnace-energy copilots optimizing gas/electric-boost ratios and regenerator reversals per pull rate and cullet mix.",
      "Multi-site CBAM and sustainability agents automating Scope 1–3 emissions and recycled-content certificates per order.",
    ],
    simulationValue: [
      "Multi-country furnace-campaign simulators modeling hybrid-electric rebuilds, soda-ash supply, and EU CBAM margins across Türkiye and Europe.",
      "Color and thickness transition simulators sequencing float and container campaigns to cut transition cullet waste.",
      "Cullet-ratio and batch-chemistry simulators testing higher recycled-glass targets against bubble/redox risk before plant trials.",
    ],
  },
  {
    company: "Saint-Gobain",
    footprint: "Global leader in architectural flat glass, Low-E coatings, and automotive glazing across Europe, Americas, and Asia",
    focus: "Float glass, Low-E coated architectural, automotive glass",
    notes: "SAP ERP paired with proprietary float/coating control, high-speed optical inspection, and low-carbon ORAÉ glass.",
    operations:
      "Runs dozens of float lines, magnetron Low-E coaters, and automotive glazing plants worldwide, leading low-carbon architectural glass (high-cullet ORAÉ) and complex acoustic/heated EV windshields.",
    stack:
      "SAP ERP across regions; proprietary float/tin-bath and magnetron-coater automation; ISRA optical scanners; process historians and multi-site S&OP/MES.",
    problems: [
      "Running ultra-high cullet ratios (60–70%+) for low-carbon architectural glass without triggering optical defects or furnace instability.",
      "Holding nanometer-scale uniformity on multi-layer Low-E magnetron coaters across wide jumbo sheets.",
      "Meeting zero-defect optical distortion specs for heads-up-display (HUD) automotive windshields.",
    ],
    aiValue: [
      "High-cullet batch and furnace agents compensating for recycled-glass redox and contaminant swings in real time.",
      "Magnetron-coater agents correlating color/emissivity drift with cathode power, vacuum, and gas-flow tags.",
      "Automotive bending-furnace agents linking thermal profiles to HUD optical distortion scanner outputs.",
    ],
    simulationValue: [
      "High-cullet and zero-carbon float simulators testing 70%+ recycled glass and electric/hydrogen firing on furnace life and optical yield.",
      "European float-network simulators balancing jumbo-sheet campaigns, coater bottlenecks, and construction demand across plants.",
      "HUD windshield forming simulators testing sag-bending thermal curves for new EV models before physical tooling trials.",
    ],
  },
  {
    company: "AGC & NSG (Pilkington)",
    footprint: "Major global Japanese-headquartered flat and automotive glass groups across Asia, Europe, and Americas",
    focus: "Float glass, architectural coatings, automotive, display/specialty",
    notes: "Combine deep in-house furnace/tin-bath engineering with regional ERP/MES and optical inspection.",
    operations:
      "Global architectural and automotive glass powerhouses (inventors/pioneers of the float process at Pilkington and display/specialty glass at AGC) running continuous float lines, coaters, and precision automotive fabrication.",
    stack:
      "SAP / regional ERP; proprietary float/tin-bath Level 2 models; high-speed optical inspection and cutting optimizers; AVEVA PI / plant historians.",
    problems: [
      "Extending 15-year float furnace campaigns safely while reducing natural-gas consumption and NOx/CO2 emissions.",
      "Minimizing cutting-bridge waste and ribbon-break downtime during rapid thickness changes.",
      "Managing complex global automotive OEM schedules and model changeovers.",
    ],
    aiValue: [
      "Tin-bath and thickness-transition agents guiding top-roller and lehr adjustments to shorten off-spec ramps.",
      "Cutting-optimization agents combining live optical defect maps with urgent customer orders to boost prime yield.",
      "Refractory-monitoring agents predicting crown/throat wear from thermal cameras and thermocouple trends.",
    ],
    simulationValue: [
      "Furnace-rebuild and campaign-extension simulators modeling hot repairs, oxy-fuel conversions, and capex timing.",
      "Thickness-transition simulators testing pull-rate and tin-bath thermal ramps to minimize unsellable ribbon tonnes.",
      "Automotive supply-chain simulators stress-testing OEM volume swings against float and lamination capacity.",
    ],
  },
  {
    company: "Guardian Glass",
    footprint: "Global float, coated architectural, and residential glass producer across North America, Europe, Middle East, and Asia",
    focus: "Float glass and high-performance coated architectural glass",
    notes: "Koch Industries subsidiary; heavy focus on operational excellence, APC, and data-driven furnace optimization.",
    operations:
      "Operates large float glass and magnetron-sputter coating plants globally, serving commercial facades, residential windows, and specialty interior glass with high-efficiency continuous lines.",
    stack:
      "Enterprise ERP; modern furnace DCS and model-predictive APC; AVEVA PI historians; ISRA optical inspection and automated jumbo-glass warehouse/cutting MES.",
    problems: [
      "Maximizing pack-to-melt yield and energy efficiency across geographically dispersed float furnaces with varying local sand and gas quality.",
      "Synchronizing float production with downstream sputter-coater campaigns and regional construction seasonality.",
      "Reducing unplanned cold-end stops and stillage/warehouse handling damage.",
    ],
    aiValue: [
      "Furnace APC copilots continuously tuning burner profiles and electric boost against sand moisture and pull-rate shifts.",
      "Coater-yield agents correlating substrate cleanliness and vacuum telemetry with pinhole/color rejects.",
      "Cross-plant benchmarking agents comparing energy per tonne packed and transition losses across global float lines.",
    ],
    simulationValue: [
      "Float-to-coater campaign simulators optimizing jumbo-sheet inventory, coater changeovers, and seasonal facade demand.",
      "Fuel-and-tariff simulators testing natural-gas vs. electric-boost dispatch across US, European, and Middle Eastern energy markets.",
      "Sand-and-cullet blend simulators evaluating alternative local raw-material suppliers on melting energy and optical clarity.",
    ],
  },
  {
    company: "O-I Glass & Ardagh Glass",
    footprint: "World's largest glass container producers across Americas, Europe, and APAC",
    focus: "Glass bottles and jars for beverage, food, and spirits",
    notes: "High-speed IS-machine plants with SAP ERP, Tiama/Emhart inspection, and heavy focus on cullet and lightweighting.",
    operations:
      "Run hundreds of high-speed container furnaces and IS forming lines producing billions of bottles and jars annually for global brewers, vintners, spirits brands, and food companies.",
    stack:
      "SAP ERP; Bucher Emhart IS-machine controls; Tiama / Emhart cold-end vision and cavity-tracking systems; furnace DCS, historians, and container MES.",
    problems: [
      "Tracing bottle defects (checks, thin walls, stones) across 12-section, triple-gob IS machines running hundreds of bottles per minute.",
      "Minimizing job-changeover downtime and startup scrap across thousands of custom bottle molds and colors.",
      "Hitting ambitious beverage-brand recycled-cullet and lightweighting targets without causing line breakage.",
    ],
    aiValue: [
      "Cavity-level defect agents correlating Tiama cold-end rejects with specific IS mold numbers, gob weight, and swabbing intervals.",
      "Job-changeover copilots guiding operators through startup thermal and timing profiles to reach 90%+ pack-to-melt faster.",
      "Cullet-quality agents flagging off-color or contaminated external cullet loads before they destabilize furnace redox.",
    ],
    simulationValue: [
      "Multi-furnace job-scheduling simulators sequencing mold changes and color campaigns across plants to minimize downtime and freight.",
      "Lightweighting and cullet simulators modeling bottle wall-thickness distribution and breakage risk before cutting new mold sets.",
      "Hybrid-electric furnace simulators testing decarbonization investments against European/US power tariffs and brand carbon targets.",
    ],
  },
  {
    company: "Corning & Schott",
    footprint: "Global specialty glass leaders (display substrates, Gorilla Glass, pharmaceutical tubing/vials, optics)",
    focus: "Precision specialty, display, pharma, and technical glass",
    notes: "Extreme purity, proprietary fusion-draw/tubing processes, and strict semiconductor/pharma traceability.",
    operations:
      "Produce ultra-thin display/cover glass (fusion draw), borosilicate pharmaceutical vials/syringes, and precision optical/aerospace glass where micron-level defects or trace impurities scrap entire lots.",
    stack:
      "SAP ERP; proprietary precision-melting and fusion-draw/tubing control; cleanroom MES, LIMS, and ultra-high-resolution optical/laser inspection.",
    problems: [
      "Holding sub-micron thickness and zero-inclusion purity across continuous specialty melters.",
      "Meeting strict FDA/EMA pharmaceutical traceability and zero-defect cosmetic standards on glass tubing and vials.",
      "Managing high capital intensity and long qualification cycles when launching new glass compositions.",
    ],
    aiValue: [
      "Precision-yield agents correlating laser/optical defect maps with platinum-delivery and forming-zone micro-fluctuations.",
      "Pharma batch-release agents assembling LIMS, cleanroom MES, and inspection records for automated lot release.",
      "Materials-R&D copilots mining historical melt trials and lab assays to speed up new glass-composition formulation.",
    ],
    simulationValue: [
      "Composition-and-viscosity simulators predicting thermal expansion, liquidus temperature, and forming behavior before costly pilot melts.",
      "Precision-forming thermal twins simulating fusion-draw or tubing dimensional drift under tiny ambient or flow disturbances.",
      "Global cleanroom capacity simulators balancing display, mobile, and pharma-vial demand across Asian, US, and European plants.",
    ],
  },
];

const glossary = [
  ["Float process", "Molten glass (~1,100 °C) floats on a bath of molten tin to form a perfectly flat, parallel-sided continuous ribbon."],
  ["Tin bath", "Enclosed chamber of molten tin under a nitrogen/hydrogen atmosphere where the float glass ribbon is shaped to exact thickness."],
  ["Annealing lehr", "Long temperature-controlled tunnel that cools glass slowly to remove internal stresses so it can be cut without shattering."],
  ["Cullet", "Crushed recycled glass (internal plant scrap + post-consumer) added to the batch. Cuts melting energy and CO2 significantly."],
  ["Pull rate", "Tonnes of glass drawn from a furnace per day (typically 600–1,000 t/d on a large float line)."],
  ["Campaign", "The continuous operating life of a glass furnace between cold rebuilds, typically 10–18 years."],
  ["Pack-to-melt yield", "Percentage of melted glass that ends up as sellable packed sheets or bottles. The core KPI of every glass plant."],
  ["IS machine", "Individual Section forming machine used in container glass to blow hundreds of bottles per minute from molten gobs."],
  ["Gob", "A precisely weighed drop of molten glass sheared from the forehearth and dropped into an IS-machine mold."],
  ["Seeds and stones", "Microscopic gas bubbles (seeds) or unmelted refractory/batch particles (stones) that cause optical rejects."],
  ["Low-E coating", "Microscopic metallic layers sputtered onto float glass to reflect heat while letting daylight through."],
  ["Residence time", "Time it takes for raw batch charged into the furnace to reach the cold end — typically 24–48 hours."],
] as const;

function Overview() {
  return (
    <div className="grid min-w-0 gap-6">
      <Section kicker="Sand to sheet and bottle">
        <Lede>
          A glassmaker melts silica sand, soda ash, limestone, and recycled cullet at 1,550 °C in a furnace that runs non-stop for 10–18 years, then forms it on a molten tin bath (float) or IS machines (containers) and inspects every millimeter optically. Like aluminum and steel, it pairs a tier-1 ERP at the top with specialist furnace DCS, vision scanners, and plant MES below.
        </Lede>
        <GlassValueChainDiagram />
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
          The systems by Purdue/ISA-95 level, with vendors commonly found in float, container, and specialty glass plants.
        </Lede>
        <GlassPurdueDiagram />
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
      <Section kicker="Batch to pack">
        <Lede>
          Orders flow down from ERP into furnace pull-rate, thickness/color campaigns, and cutting/packing schedules. Cold-end optical scanners, cutting optimizers, and palletizers report pack-to-melt yield back up — separated from hot-end causes by a 24–48 hour residence lag.
        </Lede>
        <GlassSwimlaneDiagram />
      </Section>
      <Section kicker="Where the data breaks">
        <GlassGenealogyDiagram />
        <Cards items={dataGaps} />
      </Section>
    </div>
  );
}

function Furnace() {
  return (
    <div className="grid min-w-0 gap-6">
      <Section kicker="The furnace and forming line">
        <Lede>
          A glass furnace is a 15-year continuous thermal reactor. Holding melting stability, cullet chemistry, tin-bath/IS forming, and cold-end pack-to-melt yield together is the heart of the operation.
        </Lede>
        <Facts items={furnaceFacts} />
        <FurnaceControlDiagram />
        <Table head={["Step", "What happens"]} rows={furnaceLoop} mono={1} />
      </Section>
      <Section kicker="Who decides what, and when">
        <Table head={["Cadence", "System", "Decision"]} rows={furnaceSchedule} mono={1} />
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
    <Section kicker="Glassmakers">
      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <p className="max-w-3xl text-base leading-relaxed text-faint">
          Global leaders across float, architectural, automotive, container, and specialty glass, including Türkiye&apos;s Şişecam. Select any row to inspect operations, technology stack, likely bottlenecks, where AI agents deliver value, and where AI simulation provides value.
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
              <th className="px-4 py-3 font-normal text-muted">Focus</th>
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
                    <td className="px-4 py-3 text-sm text-faint">{op.footprint}</td>
                    <td className="px-4 py-3 text-sm text-faint">{op.focus}</td>
                    <td className="px-4 py-3 text-sm text-faint">{op.notes}</td>
                  </tr>
                  {open ? (
                    <tr className="border-t border-line bg-background">
                      <td colSpan={5} className="px-4 py-6 lg:px-8">
                        <div className="grid min-w-0 gap-6 md:grid-cols-2">
                          <div className="border border-line bg-surface p-4">
                            <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">Operations</p>
                            <p className="mt-2 text-sm leading-relaxed text-faint">{op.operations}</p>
                          </div>
                          <div className="border border-line bg-surface p-4">
                            <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">Technology stack</p>
                            <p className="mt-2 text-sm leading-relaxed text-faint">{op.stack}</p>
                          </div>
                          <div className="border border-line bg-surface p-4">
                            <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">Potential problems</p>
                            <ul className="mt-2 grid gap-2">
                              {op.problems.map((problem) => (
                                <li key={problem} className="flex gap-2 text-sm leading-relaxed text-faint">
                                  <span className="mt-2 size-1 shrink-0 bg-muted" aria-hidden />
                                  <span>{problem}</span>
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
                                  <span>{item}</span>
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
  const [open, setOpen] = useTwinAccordions("air-twin-accordions:glass");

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
        kicker="Whole value chain, batch to packed glass"
        summary="60-day model of a float works — batch house, melting furnace, tin bath, cold end, and coating or laminating."
        open={open.has("chain-twin")}
        onToggle={() => toggle("chain-twin")}
      >
        <Lede>
          A 60-day model of a mid-size float works. Raw batch and cullet feed a furnace that runs continuously; the tin bath forms a ribbon; the cold end cuts jumbo packs; coating and laminating take the share of the book that needs them. Rates are planning figures, not a named plant. Click a facility to see how it is structured and who it coordinates with, and switch on disruptions to watch them move through the yards.
        </Lede>
        <div className="mt-8">
          <GlassChainTwin onOpenTwin={openTwin} />
        </div>
      </TwinAccordion>
      <TwinAccordion
        id="batch-twin"
        kicker="Batch house, one day"
        summary="24-hour model of the raw silos, cullet bay, mixer, and day bin."
        open={open.has("batch-twin")}
        onToggle={() => toggle("batch-twin")}
      >
        <Lede>
          A 24-hour model of the batch-house node in the chain above. Silos and the cullet bay feed the mixer, and the day bin feeds a furnace that keeps melting. Click a unit, and try a mixer hold or a cullet hold.
        </Lede>
        <div className="mt-8">
          <GlassBatchTwin />
        </div>
      </TwinAccordion>
      <TwinAccordion
        id="furnace-twin"
        kicker="Melting furnace, one day"
        summary="24-hour model of the doghouse, melting tank, regenerators, electric boost, and working canal."
        open={open.has("furnace-twin")}
        onToggle={() => toggle("furnace-twin")}
      >
        <Lede>
          A 24-hour model of the furnace node. Batch enters at the doghouse, the tank melts and refines the glass, and the canal carries the pull to the tin bath. Click a unit, and try a boost outage or a held regenerator reversal.
        </Lede>
        <div className="mt-8">
          <GlassFurnaceTwin />
        </div>
      </TwinAccordion>
      <TwinAccordion
        id="float-twin"
        kicker="Float forming, one day"
        summary="24-hour model of the canal, tin bath, annealing lehr, and handoff to the cold end."
        open={open.has("float-twin")}
        onToggle={() => toggle("float-twin")}
      >
        <Lede>
          A 24-hour model of the forming node. Glass leaves the canal onto molten tin, the ribbon is stretched to thickness, and the lehr anneals it. Click a unit, and try a ribbon break or a held lehr.
        </Lede>
        <div className="mt-8">
          <GlassFloatTwin />
        </div>
      </TwinAccordion>
      <TwinAccordion
        id="cold-twin"
        kicker="Cold end, one day"
        summary="24-hour model of the defect scanner, cutting bridge, jumbo stacker, and return cullet."
        open={open.has("cold-twin")}
        onToggle={() => toggle("cold-twin")}
      >
        <Lede>
          A 24-hour model of the cold-end node. The scanner marks the ribbon, the cutter snaps plates, and edges and rejects return as cullet. Click a unit, and try a cutter stop or a scanner hold.
        </Lede>
        <div className="mt-8">
          <GlassColdTwin />
        </div>
      </TwinAccordion>
      <TwinAccordion
        id="finish-twin"
        kicker="Finishing, one day"
        summary="24-hour model of the jumbo store, coater, laminating line, autoclave, and dispatch yard."
        open={open.has("finish-twin")}
        onToggle={() => toggle("finish-twin")}
      >
        <Lede>
          A 24-hour model of the finishing node. Prime packs are coated or laminated, and the rest ship clear. Click a unit, and try a coater stop or a held autoclave cycle.
        </Lede>
        <div className="mt-8">
          <GlassFinishTwin />
        </div>
      </TwinAccordion>
      <TwinAccordion
        id="line-twin"
        kicker="Float-glass line, one day"
        summary="The existing 24-hour float-line model: batch, furnace, tin bath, lehr, cutter, coater, laminator, and yard."
        open={open.has("line-twin")}
        onToggle={() => toggle("line-twin")}
      >
        <Lede>
          An abstracted 24-hour model of one float-glass plant: raw batch and cullet melt continuously at 1,550 °C, float onto molten tin into a flat ribbon, anneal through the lehr, and are inspected and cut into jumbo packs that ship clear or go on to Low-E coating or laminating. The twin replays the day; Planning lets you change the levers and see the new schedule, unit loading, and bottleneck. Use the step guide to walk through what happens at each unit.
        </Lede>
        <div className="mt-8">
          <GlassTwin />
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
          One picture of a float-glass plant’s software. Columns follow the glass from batch house to shipping; rows go from ERP, which thinks in days, down to sensors, which think in milliseconds. Every box spans the stages that system touches, and every numbered arrow is a real interface with its data, protocol, and cadence. Switch the lens to see only the systems and flows used for planning, operations, or maintenance.
        </Lede>
        <div className="mt-8">
          <GlassSystemMap />
        </div>
      </Section>
    </div>
  );
}

export function GlassSwitch() {
  return (
    <DomainShell
      title="Glass · float, container, and specialty"
      label="Glass view"
      views={views}
      glossary={glossary}
      panels={{
        overview: <Overview />,
        glossary: <GlossaryList items={glossary} />,
        systems: <Systems />,
        flow: <Flow />,
        map: <SystemMap />,
        furnace: <Furnace />,
        operators: <Operators />,
        twin: <Twin />,
        simulator: <GlassSimulator />,
        slides: <GlassSlides />,
      }}
    />
  );
}
