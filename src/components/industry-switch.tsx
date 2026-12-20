"use client";

import type { ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  GenealogyDiagram,
  PotControlDiagram,
  PurdueDiagram,
  SwimlaneDiagram,
  TimeHorizonChart,
  ValueChainDiagram,
  swimlaneSteps,
} from "@/components/industry-diagrams";

const views = [
  { id: "overview", label: "Overview" },
  { id: "systems", label: "Systems" },
  { id: "flow", label: "Data flow" },
  { id: "smelter", label: "Smelter" },
  { id: "operators", label: "Operators" },
  { id: "glossary", label: "Glossary" },
] as const;

type View = (typeof views)[number]["id"];

function isView(value: string | null): value is View {
  return views.some((item) => item.id === value);
}

function Section({ kicker, children }: { kicker: string; children: ReactNode }) {
  return (
    <section className="w-full border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
      <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
        <span className="size-1.5 bg-accent" aria-hidden />
        {kicker}
      </p>
      {children}
    </section>
  );
}

function Lede({ children }: { children: ReactNode }) {
  return <p className="mt-5 max-w-3xl text-base leading-relaxed text-faint">{children}</p>;
}

function Caption({ children }: { children: ReactNode }) {
  return <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">{children}</p>;
}

function Table({ head, rows, mono = 0 }: { head: string[]; rows: readonly (readonly string[])[]; mono?: number }) {
  return (
    <div className="mt-8 overflow-x-auto border border-line">
      <table className="w-full min-w-[44rem] border-collapse text-left">
        <thead className="bg-[#f4f3f2] font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
          <tr>
            {head.map((cell) => (
              <th key={cell} className="px-4 py-3 font-normal text-muted">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.join("|")} className="border-t border-line align-top">
              {row.map((cell, index) => (
                <td
                  key={index}
                  className={
                    index < mono
                      ? "px-4 py-3 font-mono text-[0.75rem] tracking-[-0.015rem] whitespace-nowrap uppercase"
                      : "px-4 py-3 text-sm text-faint"
                  }
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Cards({ items }: { items: readonly { title: string; body: string }[] }) {
  return (
    <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <div key={item.title} className="border border-line px-4 py-4">
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">{item.title}</p>
          <p className="mt-2 text-sm leading-relaxed text-faint">{item.body}</p>
        </div>
      ))}
    </div>
  );
}

function Facts({ items }: { items: readonly [string, string][] }) {
  return (
    <dl className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
      {items.map(([value, label]) => (
        <div key={label} className="bg-surface px-4 py-4">
          <dt className="text-2xl tracking-[-0.03em]">{value}</dt>
          <dd className="mt-1 text-sm leading-snug text-faint">{label}</dd>
        </div>
      ))}
    </dl>
  );
}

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
  ["Finance and controlling", "General ledger, cost centers, product cost per tonne by site and alloy, month-end close, group consolidation"],
  ["Procurement", "Caustic soda, petroleum coke, pitch, aluminium fluoride, spares, contractors, and often the power contract"],
  ["Sales and distribution", "Orders by alloy, temper, gauge, width; pricing tied to the LME aluminium price plus premiums; shipping and invoicing"],
  ["Plant maintenance (EAM)", "Equipment hierarchy, work orders, spare parts, maintenance plans. Often SAP PM; some sites run IBM Maximo instead"],
  ["Inventory and material ledger", "Value of stockpiles, alumina in silos, metal in process, finished coils"],
  ["HR, safety, compliance", "People, shifts, training, incident records, emissions reporting, certification such as ASI"],
] as const;

const erpDoesNot = [
  ["Process signals", "Pot voltage, digester temperature, mill force, collected every second or faster. These live in the historian"],
  ["Setpoints and recipes", "Alloy recipes, casting practice, rolling pass schedules. These live in MES and Level 2"],
  ["Shift-level execution", "Which pot to tap, which anode to change, which slab goes to which coil. This is MES"],
  ["Lab detail", "Spectrometer readings, bath chemistry, tensile tests. These live in LIMS and are summarized up"],
  ["Defect maps", "Surface inspection images and gauge profiles along a coil. These live in quality systems"],
] as const;

const systemsRows = [
  ["L4", "ERP", "Finance, procurement, sales, inventory value, HR, consolidation", "SAP S/4HANA (most common), SAP ECC, Oracle Fusion / E-Business Suite"],
  ["L4", "Asset maintenance (EAM)", "Equipment hierarchy, work orders, spares, reliability", "SAP PM, IBM Maximo, Hexagon EAM"],
  ["L4", "Planning (APS, S&OP)", "Multi-site supply and demand, campaign planning", "SAP IBP, Kinaxis, o9, PSI Metals planning"],
  ["L4", "Energy management", "Power contracts, load shedding, demand response", "Vendor energy systems and in-house tools"],
  ["L4", "Sustainability", "CO2 per tonne, PFC emissions, ASI and customer reporting", "SAP sustainability products, Sphera, in-house"],
  ["L3", "Mine fleet management", "Assigns trucks to shovels, tracks loads and grade", "Komatsu Modular DISPATCH, Hitachi Wenco, Hexagon MineOps, Cat MineStar"],
  ["L3", "Mine planning and geology", "Block models, pit design, schedules", "Sandvik Deswik, Hexagon MinePlan, Datamine, Seequent Leapfrog"],
  ["L3", "Process historian", "Stores every tag at high frequency for years", "AVEVA PI (formerly OSIsoft), Honeywell PHD, AspenTech IP.21, Canary"],
  ["L3", "LIMS", "Samples, tests, specs, certificates", "LabWare, Thermo Fisher SampleManager, STARLIMS"],
  ["L3", "MES (metals)", "Orders, scheduling, genealogy, quality, yield in casthouse and rolling", "PSI Metals, Siemens Opcenter, SMS digital, AVEVA MES, in-house"],
  ["L3", "Mass balance, reconciliation", "Closes the material and caustic balance across the refinery", "AVEVA (Sigmafine), in-house models"],
  ["L2", "DCS", "Runs continuous refinery and carbon plant loops", "Honeywell Experion, ABB 800xA, Emerson DeltaV, Yokogawa CENTUM, Siemens PCS 7"],
  ["L2", "Advanced process control", "Model predictive control on digestion, precipitation, calcination", "AspenTech DMC, Honeywell Profit Suite, ABB"],
  ["L2", "Pot control", "Feeds alumina, moves anodes, handles anode effects", "Supplied with the smelting technology (for example Rio Tinto AP / ALPSYS) or by Chinese design institutes such as GAMI and SAMI"],
  ["L2", "Rolling and extrusion Level 2", "Pass schedules, thermal and flatness models", "Primetals, SMS group, Danieli, ABB"],
  ["L1", "PLC and drives", "Machine-level control", "Siemens, Rockwell, Schneider, ABB"],
  ["L1", "Safety systems (SIS)", "Shut down safely on dangerous conditions", "Schneider Triconex, HIMA, Honeywell Safety Manager"],
] as const;

const standards = [
  ["ISA-95 (IEC 62264)", "Defines the levels and the objects exchanged between ERP and MES: orders, materials, equipment, personnel, performance. B2MML is its XML form."],
  ["Purdue model", "The reference picture for OT network segmentation. Each level only talks to the one next to it, through a DMZ between IT and OT."],
  ["OPC UA", "The common way to read and write tags between PLCs, SCADA, historians, and MES, with a typed information model."],
  ["MQTT and Unified Namespace", "A newer pattern: every system publishes its current state to one broker, organized by site, area, and line, instead of point-to-point interfaces."],
  ["SAP connectors", "SAP Digital Manufacturing, Plant Connectivity (PCo), and the older MII move orders and confirmations between S/4HANA and the plant."],
  ["IEC 62443", "The security standard for industrial control systems: zones, conduits, and security levels."],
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
  ["300–600 kA", "line current through a potline of several hundred pots in series"],
  ["950–960 °C", "bath temperature, a few degrees above the bath’s freezing point"],
  ["5–7 years", "typical pot life before relining"],
  ["≈0.4 t", "of carbon anode consumed per tonne of metal"],
  ["24–48 h", "between metal taps on a pot"],
  ["≈4 weeks", "between anode changes for each anode"],
  ["≈1.9 t", "of alumina per tonne of aluminium"],
];

const potLoop = [
  ["Read", "The controller reads line current and the voltage across each pot, about once a second."],
  ["Estimate", "It computes pseudo-resistance, R = (V − 1.65 V) / I. The 1.65 V removes the back-EMF of the reaction. Resistance tracks how much alumina is dissolved and the anode-to-cathode distance."],
  ["Feed", "Point feeders break the crust and add small shots of alumina every one to two minutes. The controller alternates between underfeeding and overfeeding to keep alumina in a narrow band."],
  ["Move", "If resistance drifts, it raises or lowers the anode beam to keep the anode-to-cathode distance, and so the pot’s heat balance, on target."],
  ["Protect", "If alumina runs too low, voltage spikes in an anode effect, which wastes energy and emits PFCs, strong greenhouse gases. The controller detects it and kills it with feed and beam moves."],
  ["Report", "Every pot’s state goes to SCADA and the historian. MES builds the tapping list and the anode change schedule. ERP gets metal tonnes and power cost."],
] as const;

const smelterSchedule = [
  ["Every second", "Pot controller", "Resistance, feed, beam moves, anode effect detection"],
  ["Every few minutes", "SCADA, operators", "Alarms, noisy pots, abnormal voltage"],
  ["Each shift", "Potroom MES", "Tapping list, anode changes, bath additions, crane jobs"],
  ["Daily", "Bath lab, process engineers", "Bath ratio, AlF3, temperature, metal purity (Fe, Si) per pot"],
  ["Weekly to monthly", "MES, ERP", "Current efficiency, energy per tonne, anode consumption, cost"],
  ["Years", "Asset management, ERP", "Pot age, relining plan, potline capacity and power contracts"],
] as const;

const operators = [
  ["Rio Tinto", "Bauxite in Australia and Guinea, alumina refineries, smelters in Canada, Australia, New Zealand, Iceland", "AP technology (AP30, AP40, AP60)", "Long-standing SAP customer. Partner with Alcoa in Elysis, a carbon-free smelting venture."],
  ["Alcoa", "Bauxite in Australia, Brazil, Guinea; refineries in Western Australia and elsewhere; smelters in North America, Europe, Australia", "Own cell designs", "SAP-based ERP is publicly reported. Partner in Elysis."],
  ["Norsk Hydro", "Bauxite at Paragominas and the Alunorte refinery in Brazil, Albras smelter, smelters in Norway, a large extrusion business", "HAL4e", "Hit by LockerGoga ransomware in March 2019. IT was shut down and several plants ran manually while potlines kept going, a public case of why OT is segmented."],
  ["EGA (Emirates Global Aluminium)", "Bauxite in Guinea (GAC), Al Taweelah alumina refinery, smelters at Jebel Ali and Al Taweelah", "DX and DX+", "Develops and licenses its own smelting technology."],
  ["Rusal", "Bauxite and alumina in Russia, Guinea, Jamaica and elsewhere; large Siberian smelters on hydropower", "RA cells (own design)", "SAP has been reported as the core ERP."],
  ["Hindalco and Novelis", "Hindalco: bauxite, refineries, and smelters in India. Novelis: rolling and recycling in North America, Europe, Asia, Brazil", "Hindalco runs smelters; Novelis buys and recycles metal", "SAP has been reported for both. Novelis is a leading rolled-products and recycling business."],
  ["Chalco and China Hongqiao", "Bauxite, alumina, and smelting in China, with imported bauxite largely from Guinea", "Chinese cell designs (GAMI, SAMI)", "Mixes domestic Chinese software and international systems. Specific stacks are less often public."],
] as const;

const glossary = [
  ["Bauxite", "The ore. A mix of aluminium hydroxides, iron oxides, and silica."],
  ["Bayer process", "Refining bauxite to alumina: dissolve in hot caustic soda (digestion), remove the residue (clarification), grow crystals (precipitation), and heat them to about 1,000 °C (calcination)."],
  ["Alumina", "Aluminium oxide, Al2O3. A white powder and the feed to the smelter."],
  ["Red mud", "Bauxite residue left after digestion, roughly 1–1.5 t per tonne of alumina. Stored and managed for decades."],
  ["Hall–Héroult", "The smelting process. Alumina dissolves in molten cryolite and electric current splits it into aluminium and oxygen, which burns the carbon anode to CO2."],
  ["Pot / cell", "One electrolytic cell. Hundreds are wired in series into a potline."],
  ["Anode effect", "A voltage spike when alumina runs low. Wastes energy and emits PFCs."],
  ["Current efficiency", "Share of the current that actually produces metal. Good lines are above 94%."],
  ["DC casting", "Direct-chill casting of rolling slabs and extrusion billets. Each cast makes a drop of several ingots."],
  ["Temper", "The condition of the metal after work and heat treatment, for example O, H19, T6."],
  ["Gauge", "Sheet thickness. AGC (automatic gauge control) holds it within microns."],
  ["Level 1 / 2 / 3 / 4", "Purdue and ISA-95 levels: control, supervision, operations (MES), business (ERP)."],
  ["MES", "Manufacturing Execution System. Runs orders, schedules, genealogy, and quality on the plant floor."],
  ["Historian", "A time-series database for process tags. Stores every signal for years with compression."],
  ["Tag", "One signal in the historian or DCS, for example the voltage of pot 412."],
  ["LIMS", "Laboratory Information Management System. Samples, tests, specs, certificates."],
  ["DCS / SCADA", "Distributed control for continuous processes, and supervisory control over many devices."],
  ["APC", "Advanced process control, usually model predictive control above the basic loops."],
  ["APS", "Advanced planning and scheduling across plants and constraints."],
  ["EAM", "Enterprise asset management. Maintenance work orders, spares, reliability."],
  ["Genealogy", "The parent-child record of material: which pots fed which crucible, which slab became which coil."],
  ["Metal accounting", "Reconciling tonnage across stages, systems, and inventories."],
  ["DMZ (L3.5)", "The buffer network between plant and business IT. Nothing passes straight through."],
  ["LME", "London Metal Exchange. The aluminium price most contracts reference."],
] as const;

function Overview() {
  return (
    <div className="grid gap-6">
      <Section kicker="Mine to metal">
        <Lede>
          A fully integrated aluminium producer mines bauxite, refines it to alumina, smelts primary aluminium, and rolls or extrudes finished products. It almost never runs on a single ERP. The typical shape is one tier-1 ERP, most often SAP S/4HANA or Oracle, across the company, with specialized MES and process historians at each plant.
        </Lede>
        <ValueChainDiagram />
        <Caption>
          One ERP sits across every site. Under it, each stage runs a different set of operations and control systems because each stage does different work. Roughly 4–5 tonnes of bauxite become about 2 tonnes of alumina and then 1 tonne of aluminium.
        </Caption>
      </Section>
      <Section kicker="The levels">
        <Lede>
          The industry describes this split with the Purdue model and the ISA-95 standard. Orders and recipes go down the levels. Actuals, quality, and energy come back up. Each level runs on a different clock, and the business network is kept apart from the control network by a DMZ.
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
    <div className="grid gap-6">
      <Section kicker="System map">
        <Lede>
          The systems by level, with vendors commonly found in alumina refineries, smelters, and rolling mills. Most sites run several of these side by side. The vendor names are typical examples from public sources, and specific sites differ.
        </Lede>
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
          One rolled-products order touches every level. The black path is the plan going down. The orange path is actual data coming back up to close the order and the cost.
        </Lede>
        <SwimlaneDiagram />
        <ol className="mt-6 grid max-w-4xl gap-2">
          {swimlaneSteps.map((step, index) => (
            <li key={index} className="grid grid-cols-[2rem_minmax(0,1fr)] border-t border-line pt-2 text-sm leading-relaxed text-faint">
              <span className="font-mono text-[0.75rem] text-foreground">{index + 1}</span>
              {step.text}
            </li>
          ))}
        </ol>
      </Section>
      <Section kicker="Clocks">
        <Lede>
          Each system works on a different time scale, which is the main reason they stay separate. The historian is the exception: it records at control speed and keeps the data for years, so it becomes the bridge between the plant and the business.
        </Lede>
        <TimeHorizonChart />
      </Section>
      <Section kicker="Genealogy">
        <Lede>
          Customers, especially in automotive, aerospace, and packaging, want to trace a coil back to its cast and chemistry. Upstream of the casthouse that trace is a blend, estimated from mass and time. From the first slab or billet onward, every unit carries an ID and MES records each parent and child.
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
    <div className="grid gap-6">
      <Section kicker="The potline">
        <Lede>
          The smelter is the heart of an integrated producer and its most demanding control problem. Hundreds of pots run in series on one DC current, all day, for years. Each pot has its own controller, and everything above it is built around that loop.
        </Lede>
        <Facts items={smelterFacts} />
        <PotControlDiagram />
        <Table head={["Step", "What happens"]} rows={potLoop} mono={1} />
      </Section>
      <Section kicker="Who decides what, and when">
        <Table head={["Cadence", "System", "Decision"]} rows={smelterSchedule} mono={1} />
      </Section>
    </div>
  );
}

function Operators() {
  return (
    <Section kicker="Integrated producers">
      <Lede>
        The largest producers that run all or most of the chain. The systems column lists only what has been made public. Treat it as a starting point and confirm it against current sources before relying on it.
      </Lede>
      <Table head={["Company", "Footprint", "Smelting technology", "Public systems notes"]} rows={operators} mono={1} />
    </Section>
  );
}

function Glossary() {
  return (
    <Section kicker="Glossary">
      <dl className="mt-8 grid border-b border-line">
        {glossary.map(([term, meaning]) => (
          <div key={term} className="grid gap-1 border-t border-line py-3 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-6">
            <dt className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">{term}</dt>
            <dd className="text-sm leading-relaxed text-faint">{meaning}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

export function IndustrySwitch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requested = searchParams.get("view");
  const view: View = isView(requested) ? requested : "overview";

  function select(next: View) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "overview") params.delete("view");
    else params.set("view", next);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <div className="min-w-0">
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-muted uppercase">Industry · integrated aluminium</p>
        <div
          className="ml-auto flex w-fit max-w-full flex-wrap justify-end gap-2 lg:gap-0 lg:border lg:border-line"
          role="group"
          aria-label="Industry view"
        >
          {views.map((item, index) => {
            const selected = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => select(item.id)}
                className={`h-[31px] px-3.5 font-mono text-[0.75rem] tracking-[-0.015rem] uppercase max-lg:border max-lg:border-line ${
                  index > 0 ? "lg:border-l lg:border-line" : ""
                } ${selected ? "bg-foreground text-background" : "bg-surface text-muted"}`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
      {view === "overview" ? <Overview /> : null}
      {view === "systems" ? <Systems /> : null}
      {view === "flow" ? <Flow /> : null}
      {view === "smelter" ? <Smelter /> : null}
      {view === "operators" ? <Operators /> : null}
      {view === "glossary" ? <Glossary /> : null}
    </div>
  );
}
