import type { ReactNode } from "react";
import { Facts, Lede, Section, Table } from "@/components/domain-ui";

type Fit = "High" | "Medium" | "Low";

type Agent = {
  name: string;
  does: string;
  runs: string;
  fit: Fit;
  why: string;
};

type AgentGroup = {
  title: string;
  intro: string;
  agents: readonly Agent[];
};

type IndustryRead = {
  industry: string;
  helps: readonly string[];
  missing: readonly string[];
};

type Study = {
  vendor: string;
  href: string;
  lede: ReactNode;
  facts: readonly (readonly [string, string])[];
  platform: readonly (readonly [string, string, string])[];
  connectivity?: {
    kicker: string;
    lede: string;
    rows: readonly (readonly [string, string, string, string])[];
    steps: readonly string[];
  };
  groups: readonly AgentGroup[];
  industries: readonly IndustryRead[];
  costs: {
    intro: string;
    rows: readonly (readonly [string, string, string])[];
    total: string;
  };
  gaps: readonly { title: string; body: string }[];
  air: readonly string[];
  bottomLine: string;
  sources: readonly { label: string; href: string }[];
};

const fitStyle: Record<Fit, string> = {
  High: "border-accent bg-accent text-background",
  Medium: "border-foreground text-foreground",
  Low: "border-line text-muted",
};

function FitBadge({ fit }: { fit: Fit }) {
  return <span className={`inline-flex h-5 items-center border px-1.5 font-mono text-[0.65rem] tracking-[-0.015rem] uppercase ${fitStyle[fit]}`}>{fit}</span>;
}

function AgentTable({ group }: { group: AgentGroup }) {
  return (
    <div className="mt-8">
      <p className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">{group.title}</p>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-faint">{group.intro}</p>
      <div className="mt-4 overflow-x-auto border border-line">
        <table className="w-full min-w-[68rem] border-collapse text-left">
          <thead className="bg-[#f4f3f2] font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
            <tr>
              <th className="px-4 py-3 font-normal text-muted">Agent</th>
              <th className="px-4 py-3 font-normal text-muted">What it does</th>
              <th className="px-4 py-3 font-normal text-muted">Runs on · status</th>
              <th className="px-4 py-3 font-normal text-muted">Fit for steel, aluminum, glass</th>
            </tr>
          </thead>
          <tbody>
            {group.agents.map((agent) => (
              <tr key={agent.name} className="border-t border-line align-top">
                <td className="w-[14rem] px-4 py-3 font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">{agent.name}</td>
                <td className="min-w-[18rem] px-4 py-3 text-sm text-faint">{agent.does}</td>
                <td className="w-[12rem] px-4 py-3 text-sm text-faint">{agent.runs}</td>
                <td className="w-[18rem] px-4 py-3 text-sm text-faint">
                  <FitBadge fit={agent.fit} />
                  <span className="mt-1.5 block">{agent.why}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Bullets({ items, accent = false }: { items: readonly string[]; accent?: boolean }) {
  return (
    <ul className="mt-2 grid gap-2">
      {items.map((item) => (
        <li key={item} className="flex gap-2 text-sm leading-relaxed text-faint">
          <span className={`mt-2 size-1 shrink-0 ${accent ? "bg-accent" : "bg-muted"}`} aria-hidden />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function StudyView({ study }: { study: Study }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <Section kicker={`Deep study · ${study.vendor} AI agents for heavy industry`}>
        <p className="mt-5 max-w-3xl text-base leading-relaxed text-faint">
          <a href={study.href} target="_blank" rel="noreferrer" className="text-foreground underline">
            {study.vendor}
          </a>{" "}
          {study.lede}
        </p>
        <Facts items={study.facts} />
      </Section>

      <Section kicker="The agent platform">
        <Lede>The pieces an agent is built from, and the job each one does.</Lede>
        <Table head={["Piece", "What it is", "Why it matters for a plant"]} rows={study.platform} mono={1} />
      </Section>

      {study.connectivity ? (
        <Section kicker={study.connectivity.kicker}>
          <Lede>{study.connectivity.lede}</Lede>
          <Table
            head={["System & path", "Protocol / interface", "What data you get", "Auth & prerequisites"]}
            rows={study.connectivity.rows}
            mono={1}
          />
          <div className="mt-6 border border-line bg-[#f4f3f2] px-4 py-4">
            <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">Minimum setup sequence</p>
            <ol className="mt-2 grid gap-2">
              {study.connectivity.steps.map((step, index) => (
                <li key={step} className="flex gap-2.5 text-sm leading-relaxed text-faint">
                  <span className="font-mono text-[0.75rem] text-accent">{String(index + 1).padStart(2, "0")}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </Section>
      ) : null}

      <Section kicker="Agent catalog for heavy industry">
        <Lede>
          Delivered agents grouped by plant function, filtered to what matters for steel, aluminum, and glass producers. The fit rating is our assessment, not the vendor&apos;s: high means the agent
          addresses a daily pain in these plants as shipped, medium means it helps with configuration or only part of the chain, low means it is mostly generic.
        </Lede>
        <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-faint">
          <span className="flex items-center gap-2">
            <FitBadge fit="High" /> daily plant pain, as shipped
          </span>
          <span className="flex items-center gap-2">
            <FitBadge fit="Medium" /> partial or needs work
          </span>
          <span className="flex items-center gap-2">
            <FitBadge fit="Low" /> generic back office
          </span>
        </div>
        {study.groups.map((group) => (
          <AgentTable key={group.title} group={group} />
        ))}
      </Section>

      <Section kicker="Readout by industry">
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {study.industries.map((item) => (
            <div key={item.industry} className="border border-line p-4">
              <p className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">{item.industry}</p>
              <p className="mt-4 flex items-center gap-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-accent uppercase">
                <span className="size-1.5 bg-accent" aria-hidden />
                Where the agents help
              </p>
              <Bullets items={item.helps} accent />
              <p className="mt-4 font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">What they do not reach</p>
              <Bullets items={item.missing} />
            </div>
          ))}
        </div>
      </Section>

      <Section kicker="Approximate costs for a large producer">
        <Lede>{study.costs.intro}</Lede>
        <Table head={["Cost line", "List / unit price", "Approximate cost for a large producer"]} rows={study.costs.rows} mono={1} />
        <div className="mt-6 border border-line bg-[#f4f3f2] px-4 py-4">
          <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">Order of magnitude</p>
          <p className="mt-1 max-w-4xl text-sm leading-relaxed text-foreground">{study.costs.total}</p>
        </div>
      </Section>

      <Section kicker="Gaps and constraints">
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {study.gaps.map((gap) => (
            <div key={gap.title} className="border border-line px-4 py-4">
              <p className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">{gap.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-faint">{gap.body}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section kicker="Where AIR fits">
        <Bullets items={study.air} accent />
        <div className="mt-8 border-l-2 border-accent pl-4">
          <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">Bottom line</p>
          <p className="mt-1 max-w-4xl text-base leading-relaxed text-foreground">{study.bottomLine}</p>
        </div>
      </Section>

      <Section kicker="Sources">
        <Lede>Vendor documentation and press as of December 2026. Availability changes by release, so confirm against the vendor before relying on it.</Lede>
        <ul className="mt-6 grid gap-2">
          {study.sources.map((source) => (
            <li key={source.href} className="text-sm leading-relaxed">
              <a href={source.href} target="_blank" rel="noreferrer" className="text-faint underline hover:text-foreground">
                {source.label}
              </a>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}

const sap: Study = {
  vendor: "SAP",
  href: "https://news.sap.com/2026/10/ai-release-highlights-q3-2026/",
  lede: "is the ERP most steel, aluminum, and glass producers in our vertical studies report running. Its agent offer is Joule: role-level Joule Assistants that coordinate specialized Joule Agents inside S/4HANA, grounded by the SAP Knowledge Graph and Business Data Cloud. The 2026 releases moved agents into production, maintenance, quality, planning, and sustainability, which is the first time SAP's agents reach the plant side of the business.",
  facts: [
    ["Q3 2026", "Manufacturing Assistant and Asset Operations Assistant agents released, general availability phased in from October 2026"],
    ["19%", "SAP's own estimate of scrap and defect reduction from the Manufacturing Assistant, alongside 14% shorter cycle time"],
    ["31 Dec 2027", "end of mainstream maintenance for SAP ECC 6.0, still the ERP at many heavy-industry plants"],
    ["≈50%", "of maintenance spend that must move to SAP Cloud ERP before ECC or on-prem S/4HANA customers get select Joule agents, as reported in May 2026"],
  ],
  platform: [
    [
      "Joule Work",
      "The AI front end on desktop, web, and mobile. Connects to SAP and non-SAP tools over MCP and Agent2Agent (A2A)",
      "One place for a planner or engineer to ask and act, generally available since November 2026",
    ],
    ["Joule Assistants", "Role-level orchestrators, for example the Manufacturing Assistant or Asset Operations Assistant", "They coordinate several specialist agents across one end-to-end job"],
    ["Joule Agents", "Specialist agents that read and write S/4HANA objects such as orders, notifications, and defects", "The actual work: create, release, reschedule, debrief"],
    ["Joule Studio", "Builder for custom agents and for extending SAP-delivered ones", "Where plant-specific agents would be built on SAP's stack"],
    [
      "SAP Knowledge Graph",
      "A semantic map of 15,000+ business processes, 260,000+ callable APIs, and about 500,000 tables. It holds meaning, not data",
      "Agents find the right API and filter instead of guessing",
    ],
    ["Business Data Cloud", "Governed data products on SAP HANA Cloud and Databricks, with zero-copy sharing", "Cross-domain questions, for example energy cost by order, run here"],
    ["SAP AI Agent Hub", "Registry and governance for SAP and non-SAP agents, LLMs, and MCP servers", "One inventory and risk record for every agent in the company"],
    [
      "Signavio process atoms",
      "Reusable rules, constraints, and goals that act as guardrails, with conformance checks",
      "Plant SOPs and compliance rules can bound what agents do (GA planned Q4 2026)",
    ],
  ],
  connectivity: {
    kicker: "Connecting to SAP Knowledge Graph & Business Data Cloud",
    lede: "How an external application or agent connects to SAP to read governed data and metadata. SAP Knowledge Graph holds semantics and lineage (not row data), Business Data Cloud exposes curated analytical data products, and S/4HANA serves live operational records.",
    rows: [
      [
        "Business Data Cloud · Delta Sharing",
        "Delta Sharing (HTTPS / REST)",
        "Zero-copy access to curated SAP Data Products (finance, orders, inventory, sustainability) from Databricks, Python, Spark, or DuckDB without ETL",
        "BDC subscription, Delta Sharing recipient token or OIDC federation, and data-product share granted by a BDC admin",
      ],
      [
        "SAP Datasphere · SQL & OData",
        "HANA SQL (ODBC / JDBC / hdbcli) · OData v4 Consumption API",
        "Live analytical queries against exposed Datasphere views, semantic models, and federated spaces",
        "Open SQL Schema database user or SAP BTP OAuth 2.0 client credentials; IP allowlisting",
      ],
      [
        "SAP HANA Cloud · Knowledge Graph",
        "SPARQL 1.1 over HTTPS · HANA SQLScript (SPARQL_TABLE)",
        "Semantic graph queries over RDF triples: business-object relationships, CDS view lineage, API mappings, and custom plant ontologies",
        "SAP HANA Cloud instance with Knowledge Graph Engine enabled; DB user or BTP JWT / OAuth 2.0",
      ],
      [
        "S/4HANA · Operational APIs",
        "OData v2/v4 · REST · SOAP (SAP Business Accelerator Hub)",
        "Live read/write of production orders, PM maintenance notifications, QM inspection lots, stock, and goods movements",
        "Communication Arrangement + OAuth 2.0 / mTLS user in S/4HANA Cloud; SAP Cloud Connector + BTP Destination for on-prem or Private Cloud",
      ],
      [
        "Joule & AI Agent Hub",
        "MCP (Model Context Protocol) · Agent2Agent (A2A)",
        "Tool-level invocation of SAP capabilities and bidirectional delegation between external agents (such as AIR) and Joule Agents",
        "Agent/server registered in SAP AI Agent Hub; BTP OAuth 2.0 / IAS principal propagation so actions honor user RBAC",
      ],
      [
        "ECC 6.0 / Private Cloud · Bulk & CDC",
        "Datasphere Replication Flows · ODP (RFC / OData)",
        "Incremental change-data-capture from legacy ECC or S/4HANA tables and CDS extractors into BDC or an external lakehouse",
        "SAP Cloud Connector in the DMZ, ODP-enabled extractors, and SAP data-extraction licensing for non-SAP targets",
      ],
    ],
    steps: [
      "Provision an SAP BTP subaccount with IAS (Identity Authentication Service) and create an OAuth 2.0 client — or request a Delta Sharing recipient profile in Business Data Cloud.",
      "If targeting on-prem ECC or S/4HANA Private Cloud, deploy SAP Cloud Connector in the DMZ and expose only allowlisted OData/RFC endpoints as BTP Destinations.",
      "Grant least-privilege read access: share specific BDC Data Products via Delta Sharing, assign read-only Open SQL / OData roles in Datasphere, or bind scoped Business Catalogs in S/4HANA.",
      "Query Knowledge Graph (SPARQL / Business Accelerator Hub) to resolve the exact CDS view or API, pull data via Delta Sharing, HANA SQL, or OData, and route any write-backs through S/4HANA OData or Joule A2A/MCP.",
    ],
  },
  groups: [
    {
      title: "Production · Manufacturing Assistant",
      intro: "Released Q3 2026 for SAP S/4HANA Cloud Public Edition. These work on production and process orders in ERP, not on furnace or line control.",
      agents: [
        {
          name: "Production Planning and Operations Agent",
          does: "Releases production orders after checking component availability and work-center capacity, and proposes rescheduling, which the planner confirms. SAP cites order release in as little as half the time.",
          runs: "S/4HANA Cloud Public Edition only, off by default · GA phased from Oct 2026",
          fit: "Medium",
          why: "Useful for discrete orders in casthouses, rolling, extrusion, and glass processing. Does not plan heats, potlines, or furnace pull.",
        },
        {
          name: "Production Master Data Readiness Agent",
          does: "Checks that materials are fully set up for production without manual work.",
          runs: "S/4HANA Cloud Public Edition · GA phased",
          fit: "High",
          why: "High-mix grades, alloys, tempers, coatings, and glass thicknesses create constant master-data gaps.",
        },
        {
          name: "Production Planning Order Progress Agent",
          does: "Monitors sales, production, and process orders and flags coverage issues at every order level.",
          runs: "S/4HANA Cloud Public Edition · GA phased",
          fit: "High",
          why: "Make-to-order coils, plate, and coated glass need early warning when an order will miss its date.",
        },
        {
          name: "Workplace Safety Agent",
          does: "Takes hazard reports in plain language, checks incident completeness, updates risk assessments, and drafts safety instructions.",
          runs: "S/4HANA Cloud Public Edition · GA phased",
          fit: "High",
          why: "Molten metal, molten glass, cranes, and gas trains make incident capture a daily job.",
        },
      ],
    },
    {
      title: "Maintenance · Asset Operations Assistant",
      intro: "Released Q3 2026 for SAP S/4HANA Cloud Private Edition from 2025 FPS01. This is the strongest fit for heavy industry because maintenance runs in SAP PM at most plants.",
      agents: [
        {
          name: "Maintenance Request Initiation Agent",
          does: "Creates maintenance notifications and emergency orders from text or voice, enriched with context, without SAP knowledge.",
          runs: "S/4HANA Cloud Private Edition 2025 FPS01+ · GA phased",
          fit: "High",
          why: "Operators on the potline, caster, or furnace floor can report damage in their own words.",
        },
        {
          name: "Operational Maintenance Planning Agent",
          does: "Turns preventive, predictive, and corrective work into weekly and biweekly plans from one backlog.",
          runs: "S/4HANA Cloud Private Edition 2025 FPS01+ · GA phased",
          fit: "High",
          why: "Cranes, rectifiers, mill stands, and forming lines carry large backlogs.",
        },
        {
          name: "Maintenance Event Planning Agent",
          does: "Creates and manages maintenance events, reprioritizes when conditions change, and flags parts or services that will not arrive on time.",
          runs: "S/4HANA Cloud Private Edition 2025 FPS01+ · GA phased",
          fit: "High",
          why: "Fits pot relining campaigns, blast-furnace and caster outages, and glass-furnace hot repairs and rebuilds.",
        },
        {
          name: "Maintenance Job Debrief Agent",
          does: "Guides technicians through a post-job debrief, by voice if wanted, posting time, materials, and failure details.",
          runs: "S/4HANA Cloud Private Edition 2025 FPS01+ · GA phased",
          fit: "High",
          why: "Better failure data is the raw material for reliability work in hot, noisy areas.",
        },
        {
          name: "Equipment Insights Agent",
          does: "Gives a complete view of a piece of equipment to support decisions.",
          runs: "S/4HANA Cloud Private Edition · GA phased",
          fit: "Medium",
          why: "Only as good as the condition data reaching SAP. Historian and vibration signals usually stay in OT.",
        },
        {
          name: "Maintenance Task List Management Agent",
          does: "Creates and updates task lists from structured and unstructured sources, with validation.",
          runs: "S/4HANA Cloud Private Edition 2025 FPS01+ · GA phased",
          fit: "High",
          why: "Turns OEM manuals and veteran know-how into standard task lists.",
        },
      ],
    },
    {
      title: "Quality, EHS, and sustainability",
      intro: "A mix of Joule capabilities and agents. Quality items are generally available on Private Edition 2025 FPS02; the sustainability agents are planned for general availability in Q4 2026.",
      agents: [
        {
          name: "AI-assisted defect creation",
          does: "Creates generic, production, and warehouse defects from a description, a delivery note, or a photo of the defective part, through the Defects API.",
          runs: "S/4HANA Cloud Private Edition 2025 FPS02 · GA (uses an Anthropic Claude model)",
          fit: "High",
          why: "Coil and sheet claims, glass breakage, and customer complaints arrive as photos and PDFs.",
        },
        {
          name: "AI-assisted incoming quality certificates",
          does: "Extracts and validates data from supplier quality certificates.",
          runs: "S/4HANA Cloud Private Edition · GA",
          fit: "High",
          why: "Ferroalloys, scrap, alumina, coke, soda ash, and sand all arrive with certificates.",
        },
        {
          name: "Sustainability Footprint Management agent",
          does: "Pinpoints Scope 1, 2, and 3 emissions, energy, and waste, runs reduction-strategy simulations, and triggers supplier requests.",
          runs: "SAP Sustainability Footprint Management · GA planned Q4 2026",
          fit: "High",
          why: "EU CBAM covers steel and aluminum exports and buyers want per-product carbon for glass too.",
        },
        {
          name: "Sustainability Regulatory Readiness Agent",
          does: "Maps a materiality assessment to the disclosures required under regulations such as the EU CSRD and links them to SAP data.",
          runs: "SAP Sustainability Control Tower · GA planned Q4 2026",
          fit: "Medium",
          why: "Group-level reporting value. It does not compute emissions per heat, cast, or melt.",
        },
      ],
    },
    {
      title: "Planning, logistics, procurement, and finance",
      intro: "Cross-industry agents that still matter in heavy industry because raw materials, energy, and inventory dominate cost.",
      agents: [
        {
          name: "Supply Chain Planning Assistant",
          does: "Exception Management, Inventory Investment Allocation, and Planning Orchestration agents with one-click scenario simulation and root-cause analysis.",
          runs: "SAP IBP · released Q3 2026",
          fit: "Medium",
          why: "Helps multi-site order and inventory planning. Does not model campaigns, cast sequences, or furnace transitions.",
        },
        {
          name: "Logistics Assistant",
          does: "Batch Optimization, Warehouse Workload Optimization, Fixed Bin Maintenance, and Material Reservation Processing agents.",
          runs: "S/4HANA · released Q3 2026",
          fit: "Medium",
          why: "Useful in finished-goods warehouses. Slab, coil, and scrap yards are usually run by MES yard modules.",
        },
        {
          name: "Procurement assistants",
          does: "Market Insights, Category Strategy, Contract Analysis, Compliance Monitoring, and Renewal agents across S/4HANA and Ariba.",
          runs: "S/4HANA and SAP Ariba · released Q3 2026",
          fit: "Medium",
          why: "Helps with ore, coal, scrap, alumina, soda ash, and power contracts. Does not price scrap grades or ore blends.",
        },
        {
          name: "Financial Closing Assistant",
          does: "Journal Entry, Accruals, Clearing, Asset Accounting Anomaly, Consistency, and Analytical Insights agents.",
          runs: "S/4HANA · released Q3 2026",
          fit: "Low",
          why: "Speeds the close. Cost per tonne still arrives monthly, after the plant decisions that set it.",
        },
      ],
    },
    {
      title: "Industry AI roadmap for mill products",
      intro: "SAP's industry scenarios start in other industries and list mill products and mining (which includes metals and glass) as an expansion target. Treat these as roadmap.",
      agents: [
        {
          name: "Asset and Service Assistant",
          does: "Autonomous asset management that turns asset signals and service requests into prioritized, scheduled work.",
          runs: "Starts in oil, gas, and energy · mill products later",
          fit: "Medium",
          why: "Right direction for asset-heavy plants, but the first wave does not target metals or glass.",
        },
        {
          name: "Commodity Trading Assistant",
          does: "Connects traders, planners, and logistics across origination, trading, freight, and risk.",
          runs: "Starts in agribusiness · GA planned Q4 2026 · mill products later",
          fit: "Medium",
          why: "Could matter for aluminum LME hedging and scrap trading once it reaches metals.",
        },
        {
          name: "Batch Release Assistant",
          does: "Orchestrates production execution and quality compliance up to batch release.",
          runs: "Starts in life sciences · GA planned Q4 2026 · mill products later",
          fit: "Low",
          why: "Built for regulated batch industries, not for heats, casts, or continuous glass.",
        },
      ],
    },
  ],
  industries: [
    {
      industry: "Aluminum",
      helps: [
        "Maintenance agents for pot-tending cranes, rectifiers, fume treatment, and relining campaigns.",
        "Defect creation from coil and extrusion claims, and certificate checks on alumina, coke, and pitch.",
        "Footprint agent for low-carbon metal claims and EU CBAM.",
      ],
      missing: [
        "Pot controllers, bath chemistry, and the historian. No agent reads potline signals.",
        "Energy dispatch against line current and pot thermal limits.",
        "Metal accounting across the blend before the casthouse.",
      ],
    },
    {
      industry: "Steel",
      helps: [
        "Order release and progress for finishing lines, coating, and service centers.",
        "Outage planning for blast furnaces, casters, and mill stands.",
        "Mill test certificates and customer-claim defects.",
      ],
      missing: [
        "Heat-level decisions: scrap charge mix, alloy trim, EAF power profiles.",
        "Caster and mill Level 2 models and surface-inspection data.",
        "Heat pacing and ladle logistics, which live in metals MES.",
      ],
    },
    {
      industry: "Glass",
      helps: [
        "Maintenance event planning for hot repairs and furnace rebuilds.",
        "Safety reporting around furnaces, gas trains, and tin baths.",
        "Order progress for coated, laminated, and processed glass.",
      ],
      missing: [
        "The 24–48 hour lag between batch and furnace changes and cold-end defects.",
        "Furnace DCS, combustion, cullet redox, and vision-scanner data.",
        "Color and thickness transition planning.",
      ],
    },
  ],
  costs: {
    intro:
      "Illustrative order of magnitude for a multi-plant steel, aluminum, or glass producer (~5,000 ERP users, 10,000–15,000 employees, $5B–$10B revenue). List prices are from SAP's 2026 commercial terms; enterprise discounts of 40–70% are common on RISE, while migration and SI costs are separate.",
    rows: [
      [
        "RISE with SAP (prerequisite)",
        "€220–€280 / FUE / month list (~50–70% off at global scale → €66–€140 / FUE / month)",
        "$7M–$10M / year negotiated median ($21.8M–$30M over a 3-year deal for ~5,000 users)",
      ],
      [
        "Joule Agents (Premium AI)",
        "~€7 / AI Unit list (SKU 8019164, annual pool, expires after 12 months). Standard agent: 0.02 AI Units/action (~€0.14); Advanced: 0.05 AI Units/action (~€0.35). Assistants themselves are $0.",
        "$200K–$1M+ / year depending on action volume (e.g. 2M–10M actions/year across maintenance, quality, planning, and finance)",
      ],
      [
        "Business Data Cloud & Signavio",
        "Capacity-based subscription; BTP credits bundled in RISE are usually too small for multi-plant analytics",
        "$500K–$2M / year for cross-plant data products, HANA Cloud / Databricks, and process governance",
      ],
      [
        "ECC → S/4HANA migration & SI",
        "One-time project (not included in SAP subscription)",
        "$20M–$100M+ over 2–4 years for a multi-plant heavy-industry producer; ECC-only plants must commit ~50% of maintenance spend to cloud to unlock select agents early",
      ],
    ],
    total:
      "If already on S/4HANA Cloud Private Edition: roughly $0.7M–$3M/year incremental for AI Units, Business Data Cloud, and rollout. If migrating from ECC: $7M–$10M+/year recurring for RISE + AI, plus a $20M–$100M+ one-time migration.",
  },
  gaps: [
    {
      title: "Stops at the ERP layer",
      body: "Joule agents act on S/4HANA objects. None of the delivered agents read historian tags, Level 2 models, pot controllers, or furnace DCS, which is where most of the cost in these plants is set.",
    },
    {
      title: "Edition decides access",
      body: "Manufacturing Assistant agents target S/4HANA Cloud Public Edition, while most heavy industry runs Private Edition, on-prem S/4HANA, or ECC. Asset agents need Private Edition 2025 FPS01 or later.",
    },
    {
      title: "ECC customers pay to get in",
      body: "ECC and on-prem S/4HANA customers get select agents only after a cloud ERP commitment, reported as about half of maintenance spend. ECC mainstream maintenance ends 31 December 2027.",
    },
    {
      title: "Much of it is new",
      body: "The plant-side agents reached general availability in phases from October 2026, with Private Edition rollout running into Q1 2027. Real reference customers in metals and glass are still thin.",
    },
    {
      title: "Industry AI is not here yet",
      body: "Mill products is an expansion target for SAP's industry scenarios, not the first wave. Metals-specific and glass-specific agents are not in the catalog.",
    },
    {
      title: "Runs in SAP's cloud",
      body: "Agents run on the SAP Business AI Platform with SAP-chosen models. Plants with strict OT isolation or data-sovereignty rules need to check regions and what data leaves the site.",
    },
  ],
  air: [
    "Read the layers SAP does not reach: historian, LIMS, metals MES, Level 2, and furnace DCS, read-only through the DMZ, on machines the producer owns.",
    "Hand actions to SAP instead of duplicating them: an AIR agent finds the cause in plant data, then creates the notification, defect, or order change through SAP APIs or Joule over A2A and MCP.",
    "Serve ECC and on-prem plants now, without waiting for a cloud ERP commitment or the 2027 maintenance deadline.",
    "Add process simulation that SAP does not offer: potline, meltshop, and furnace twins that test setpoints, blends, and transitions before the plant.",
  ],
  bottomLine:
    "SAP's 2026 agents are strongest in maintenance, safety, quality paperwork, and sustainability reporting, and they will become the default for ERP-side work at SAP plants. They do not touch the process data that sets yield and energy, and access depends on the S/4HANA edition and a cloud commitment. AIR's opening is the plant layer below SAP, connected to Joule rather than competing with it.",
  sources: [
    {
      label: "SAP News · AI Release Highlights Q3 2026",
      href: "https://news.sap.com/2026/10/ai-release-highlights-q3-2026/",
    },
    {
      label: "SAP News · Joule Assistants and Agents for autonomous supply chain (Oct 2026)",
      href: "https://news.sap.com/2026/10/joule-assistants-agents-advance-autonomous-scm/",
    },
    {
      label: "SAP · Connect 2026 Innovation News Guide",
      href: "https://www.sap.com/topics/events/connect/innovation-news-guide-2026",
    },
    {
      label: "SAP · Sapphire 2026 Innovation News Guide",
      href: "https://www.sap.com/topics/events/sapphire/innovation-news-guide-2026",
    },
    {
      label: "SAP Community · AI in SAP Cloud ERP Private 2025 FPS2",
      href: "https://community.sap.com/t5/technology-blog-posts-by-sap/exploring-ai-and-key-innovations-in-sap-cloud-erp-private-2025-fps2/ba-p/14497888",
    },
    {
      label: "SAP Community · What SAP Knowledge Graph adds to Business Data Cloud",
      href: "https://community.sap.com/t5/data-and-ai-professionals-blog-posts/what-sap-knowledge-graph-adds-to-sap-business-data-cloud/ba-p/14516204",
    },
    {
      label: "Sven Romijn · Joule in SAP Production Planning, honest limitations",
      href: "https://svenromijn.com/sap-ai-pp.html",
    },
    {
      label: "CIO · SAP's AI offer to legacy customers comes with a catch",
      href: "https://www.cio.com/article/4170701/saps-ai-offer-to-legacy-customers-comes-with-a-catch.html",
    },
    {
      label: "The Register · SAP brings AI features to ECC and on-prem S/4HANA",
      href: "https://www.theregister.com/ai-ml/2026/05/13/sap-u-turn-brings-ai-features-to-ecc-and-on-prem-s/4hana/5239040",
    },
    {
      label: "SAP · Business AI Software Packages and Pricing",
      href: "https://www.sap.com/products/artificial-intelligence/pricing.html",
    },
    {
      label: "Redress Compliance · RISE with SAP Private Cloud licensing guide",
      href: "https://redresscompliance.com/complete-licensing-guide-for-sap-erp-private-cloud-rise-with-sap",
    },
    {
      label: "VendorBenchmark · SAP RISE 2026 pricing benchmarks",
      href: "https://vendorbenchmark.com/blog/sap-rise-pricing-benchmark-data",
    },
  ],
};

const oracle: Study = {
  vendor: "Oracle",
  href: "https://docs.oracle.com/en/cloud/saas/fusion-ai/aiafl/ai-scm.html",
  lede: "ships AI agents inside Oracle Fusion Cloud Applications at no additional cost, and in 2026 moved from single agents to agentic applications: workspaces where a team of agents works toward an outcome. Fusion Claw, added in September 2026, lets those applications run long, multi-step work under explicit authority. Oracle's manufacturing catalog is broad in maintenance, shop-floor execution, inventory, and cost, but it is built for discrete and batch-process manufacturing rather than metals or glass.",
  facts: [
    ["75", "Fusion agentic applications by September 2026, 25 of them powered by Fusion Claw"],
    ["$0 / $500K", "basic seeded Fusion agents on OCI models are $0 extra; Agentic Applications (with Fusion Claw) lists at $500K/yr plus AI Units"],
    ["26D", "the Fusion release that introduced Fusion Claw, with autonomy set per process from recommend-only to full auto"],
    ["3 types", "of E-Business Suite agents (data, decision, action) on the Oracle AI Data Platform for customers not yet on Fusion"],
  ],
  platform: [
    ["Fusion AI agents", "Prebuilt agents embedded in Fusion ERP, SCM, HCM, and CX workflows", "Included in the subscription, so the adoption barrier is low"],
    [
      "Fusion Agentic Applications",
      "Outcome-based workspaces coordinated by a team of agents, for example Maintenance Operations Workspace",
      "Work is organized around a goal such as fewer breakdowns, not around screens",
    ],
    [
      "Fusion Claw",
      "A runtime where a frontier model plans, then deterministic computation executes. Reasoning, authority, execution, and enforcement are separate layers",
      "The model cannot grant itself permission. Every run ends with an auditable Outcome Receipt",
    ],
    [
      "AI Agent Studio",
      "Builder with an Agentic Applications Builder, workflow orchestration, contextual memory, observability, and an ROI dashboard",
      "Custom plant agents can be composed from Oracle, partner, and external agents",
    ],
    ["Fusion Data Intelligence", "Analytics with deep-insight agents for questions such as supplier performance or fulfillment delays", "Cross-domain root-cause questions over ERP and SCM data"],
    [
      "Oracle AI Database 26ai",
      "Select AI Agent, MCP server support, and a Private Agent Factory that runs in an environment the customer controls",
      "A route to agents over plant data held in Oracle databases",
    ],
    ["E-Business Suite agents", "Customizable data, decision, and action agents for EBS on the Oracle AI Data Platform", "Covers plants still on EBS, but as a separate, configure-it-yourself set"],
  ],
  groups: [
    {
      title: "Maintenance",
      intro: "Oracle's strongest heavy-industry area, delivered in Fusion Maintenance from 25C onward.",
      agents: [
        {
          name: "Maintenance Advisor",
          does: "Answers maintenance questions from procedures, history, and asset context.",
          runs: "Fusion SCM · 25C",
          fit: "High",
          why: "Gives technicians the veteran's answer for cranes, casters, mills, and furnace auxiliaries.",
        },
        {
          name: "Maintenance Work Order Builder",
          does: "Drafts work orders from a description of the problem.",
          runs: "Fusion SCM · 25D",
          fit: "High",
          why: "Faster, more complete work orders from the plant floor.",
        },
        {
          name: "Postmaintenance Work Recorder",
          does: "Captures what was done, parts used, and findings after the job.",
          runs: "Fusion SCM · 25D",
          fit: "High",
          why: "Improves failure history that reliability analysis depends on.",
        },
        {
          name: "Work Order Cost Estimation Advisor",
          does: "Estimates work order cost from planned materials, labor, and resources.",
          runs: "Fusion SCM · 26A",
          fit: "Medium",
          why: "Helps budget relines and outages, which are large and lumpy.",
        },
        {
          name: "Maintenance Operations Workspace",
          does: "Agentic app that triages and prioritizes work orders to cut unplanned downtime.",
          runs: "Fusion SCM · 26B agentic app",
          fit: "High",
          why: "Moves a reactive backlog to priority-based execution.",
        },
        {
          name: "Maintenance Planning Workspace",
          does: "Claw-powered planning workspace for maintenance schedules.",
          runs: "Fusion SCM · 27A Fusion Claw",
          fit: "Medium",
          why: "Promising for outage planning but not yet released.",
        },
      ],
    },
    {
      title: "Production and shop floor",
      intro: "Fusion Manufacturing agents cover discrete work orders and batch process manufacturing. They assume orders, operations, and lots, not heats, potlines, or continuous furnaces.",
      agents: [
        {
          name: "Production Shift Operations Workspace",
          does: "Agentic app for supervisors to run the shift, with enhanced advisors from 26C.",
          runs: "Fusion SCM · 26B agentic app",
          fit: "Medium",
          why: "Shift handover and exceptions matter everywhere, but plant signals still have to be fed in.",
        },
        {
          name: "Batch Process Manufacturing Workspace",
          does: "Brings production, quality, and cost for batch processes into one workflow, with batch-conformance insight.",
          runs: "Fusion SCM · 26C agentic app",
          fit: "Medium",
          why: "Closest fit to casting drops and glass batch, but designed for chemicals, food, and pharma batches.",
        },
        {
          name: "Disposition Assistant for Rejects",
          does: "Recommends what to do with rejected material.",
          runs: "Fusion SCM · 25D",
          fit: "High",
          why: "Downgrade, rework, or remelt decisions for coils, slabs, and glass happen every shift.",
        },
        {
          name: "Work Instructions Authoring Advisor",
          does: "Drafts work instructions for an operation.",
          runs: "Fusion SCM · 25C",
          fit: "High",
          why: "Standard procedures for hazardous hot-end tasks are hard to keep current.",
        },
        {
          name: "Operational Procedure Advisor",
          does: "Answers how-to questions from operational procedures.",
          runs: "Fusion SCM · 25C",
          fit: "Medium",
          why: "Useful for new operators, limited by how good the procedure library is.",
        },
        {
          name: "Product Genealogy Workspace",
          does: "Agentic app to trace lot and serial genealogy.",
          runs: "Fusion SCM · 26D agentic app",
          fit: "Medium",
          why: "Customer claims need heat-to-coil and melt-to-pack tracing, but that genealogy usually lives in MES.",
        },
        {
          name: "Work Order Completion Assistant",
          does: "Helps complete and report work orders.",
          runs: "Fusion SCM · 26B",
          fit: "Low",
          why: "Discrete reporting. Continuous lines report through MES.",
        },
      ],
    },
    {
      title: "Quality, inventory, and cost",
      intro: "Agents around lots, inventory, and cost close. Valuable where Fusion holds the inventory and cost ledger.",
      agents: [
        {
          name: "Quality Inspection Standards Advisor",
          does: "Advises on inspection standards and plans.",
          runs: "Fusion SCM · 25C",
          fit: "Medium",
          why: "Helps set up inspection plans. Lab and spectrometer data usually live in LIMS.",
        },
        {
          name: "Lot Management Advisor",
          does: "Advises on lot status, attributes, and handling.",
          runs: "Fusion SCM · 26B",
          fit: "Medium",
          why: "Lots map to heats, casts, and coils only if the plant models them that way.",
        },
        {
          name: "Inventory Aging Advisor",
          does: "Finds slow-moving stock, assesses holding cost, and recommends and executes returns or transfers.",
          runs: "Fusion SCM · 26A",
          fit: "Medium",
          why: "Spares and finished-goods stock are large in these plants.",
        },
        {
          name: "Cost Accounting Close Workspace",
          does: "Agentic app for the cost close, with gross-margin analysis through Fusion Claw from 26D.",
          runs: "Fusion SCM · 26B agentic app",
          fit: "Medium",
          why: "Faster cost per tonne, still monthly and after the fact.",
        },
        {
          name: "Landed Cost Estimation Advisor",
          does: "Estimates landed cost of purchased goods.",
          runs: "Fusion SCM · 26A",
          fit: "Medium",
          why: "Imported ore, coal, alumina, and soda ash carry large freight and duty costs.",
        },
      ],
    },
    {
      title: "Planning and procurement",
      intro: "Supply planning and sourcing agents, some now with Fusion Claw scenario simulation.",
      agents: [
        {
          name: "Planning Advisor for Exceptions and Order Release Assistant",
          does: "Explains planning exceptions and releases planned orders, with root-cause analysis from 26C.",
          runs: "Fusion SCM · 25D to 26C",
          fit: "Medium",
          why: "Helps order-level planning. Campaign and cast sequencing stay outside.",
        },
        {
          name: "Production Level Loading Workspace",
          does: "Claw-powered workspace to level production load across resources.",
          runs: "Fusion SCM · 27A Fusion Claw",
          fit: "Medium",
          why: "Relevant to mill and line loading, not yet released.",
        },
        {
          name: "Sourcing Command Center",
          does: "Agentic app for sourcing, with award-scenario simulation through Fusion Claw from 26D.",
          runs: "Fusion Procurement · 26B agentic app",
          fit: "Medium",
          why: "Supports raw-material and energy tenders. Does not value scrap grades or ore blends by chemistry.",
        },
        {
          name: "Supplier Qualification Workspace",
          does: "Agentic app that runs supplier qualification.",
          runs: "Fusion Procurement · 26C agentic app",
          fit: "Medium",
          why: "Useful for qualifying scrap, cullet, and refractory suppliers.",
        },
      ],
    },
  ],
  industries: [
    {
      industry: "Aluminum",
      helps: [
        "Maintenance agents and the Maintenance Operations Workspace for cranes, rectifiers, and casthouse equipment.",
        "Reject disposition and genealogy for downstream extrusion and rolling, if Fusion holds lots.",
        "Landed-cost and sourcing agents for alumina, coke, and pitch.",
      ],
      missing: ["Potline and pot-control data, and energy dispatch against line current.", "Metal accounting across the blend before the casthouse.", "A metals or smelter industry model in Fusion."],
    },
    {
      industry: "Steel",
      helps: [
        "Maintenance triage and outage cost estimation for casters, mills, and furnaces.",
        "Reject disposition for downgraded coils and plate.",
        "Sourcing and supplier qualification for scrap, ferroalloys, and refractories.",
      ],
      missing: ["Heat and cast data from metals MES and Level 2.", "Scrap charge-mix and alloy-trim decisions.", "Surface-inspection and mill-certificate flows, which sit in MES and LIMS."],
    },
    {
      industry: "Glass",
      helps: [
        "Work instructions and procedure advisors for hazardous hot-end tasks.",
        "Batch Process Manufacturing Workspace as a starting point for batch-house conformance.",
        "Maintenance planning for forming lines and cold-end equipment.",
      ],
      missing: ["Furnace combustion, cullet redox, and the 24–48 hour residence lag.", "Vision-scanner defect data and cutting optimization.", "Pack-to-melt yield, which is computed in plant MES."],
    },
  ],
  costs: {
    intro:
      "Illustrative order of magnitude for a multi-plant steel, aluminum, or glass producer (~5,000 ERP/SCM users, 10,000–15,000 employees, $5B–$10B revenue). List prices are from Oracle's December 10, 2026 Fusion Cloud Global Price List; enterprise discounts of 40–65% are common on 3-year deals, while SI and migration costs are separate.",
    rows: [
      [
        "Fusion ERP & SCM (prerequisite)",
        "ERP $625/user/mo list (self-service $20/user/mo); SCM modules $350–$1,250/user/mo list (3-year standard term)",
        "$4M–$9M / year negotiated for ~5,000 mixed ERP/SCM users across plants",
      ],
      [
        "Seeded AI agents (basic LLM)",
        "$0 extra on Oracle-hosted OCI models for general actions; custom/extended agent access lists at $150/user/mo or $5/employee/mo",
        "$0 extra for basic seeded agents; $300K–$900K / year list if licensing AI Agents Cloud Service across the workforce",
      ],
      [
        "Agentic Applications & Fusion Claw",
        "Fusion Agentic Applications Cloud Service: $500,000/year list (B112535); Fusion AI Units: $1,000 per 100,000 pooled units list (B112536). Claw requires frontier models and underlying agents bill separately.",
        "$500K–$1.5M+ / year (base SKU plus AI Unit top-ups as Claw workloads scale)",
      ],
      [
        "Fusion Data Intelligence & OCI",
        "SCM Analytics $450/user/mo or $15/employee/mo list; Operational Analytics $100/user/mo or $3/employee/mo list",
        "$400K–$1.5M / year for cross-plant analytics, plus OCI / AI Database 26ai for any plant-floor data ingestion",
      ],
      [
        "EBS → Fusion migration & SI",
        "One-time project (not included in Oracle subscription)",
        "$15M–$60M+ over 2–3 years for a multi-plant producer; plants staying on EBS pay separately for Oracle AI Data Platform and custom agent build",
      ],
    ],
    total:
      "If already on Fusion Cloud: basic seeded agents are $0 extra, while Agentic Applications, Fusion Claw, AI Units, and Fusion Data Intelligence add roughly $0.9M–$3M/year. If migrating from EBS or another ERP: $5M–$11M+/year recurring, plus a $15M–$60M+ one-time migration.",
  },
  gaps: [
    {
      title: "Fusion Cloud first",
      body: "The full catalog, agentic applications, and Fusion Claw need Oracle Fusion Cloud. Plants on E-Business Suite get a separate, customizable set of EBS agents on the Oracle AI Data Platform.",
    },
    {
      title: "Discrete and batch, not continuous",
      body: "Fusion Manufacturing models work orders, operations, and batches. There is no delivered agent for heats, potlines, continuous casters, or glass furnaces.",
    },
    {
      title: "No plant-floor data",
      body: "No delivered agent reads historians, DCS, Level 2, or vision systems. Getting that data in means custom work on OCI or the AI Database.",
    },
    {
      title: "Business simulation, not process",
      body: "Fusion Claw simulates business choices, for example sourcing awards or warehouse reservations. It does not model melting, casting, rolling, or forming physics.",
    },
    {
      title: "Smaller heavy-industry base",
      body: "Across the producers in our Aluminum, Steel, and Glass operator tables, SAP is the reported ERP far more often than Oracle, so fewer metals and glass references exist for Oracle's agents.",
    },
    {
      title: "Fast release pace",
      body: "Agents ship every quarter, and several plant-relevant workspaces are only in 27A. Availability needs to be checked per release.",
    },
  ],
  air: [
    "Bring the plant layer to Oracle customers: historian, LIMS, MES, Level 2, and furnace DCS, read-only, on machines the producer owns.",
    "Feed Fusion rather than replace it: AIR finds the cause, and Oracle agents or AI Agent Studio workflows create the work order, disposition, or sourcing action.",
    "Serve EBS and mixed-ERP groups, common after acquisitions, with one agent layer across ERPs.",
    "Add process simulation alongside Fusion Claw's business simulation: test blends, setpoints, and transitions on a twin before they reach the plant.",
  ],
  bottomLine:
    "Oracle's agents are free to Fusion customers, well governed through Fusion Claw, and strongest in maintenance, reject disposition, inventory, and cost. They are built for discrete and batch manufacturing and stop at the ERP layer, and fewer metals and glass producers run Fusion. For Oracle sites, AIR adds the continuous-process plant data and simulation that Fusion does not model.",
  sources: [
    {
      label: "Oracle Docs · Supply Chain & Manufacturing features with AI",
      href: "https://docs.oracle.com/en/cloud/saas/fusion-ai/aiafl/ai-scm.html",
    },
    {
      label: "Oracle · AI Agent Studio Agentic Applications Builder (Mar 2026)",
      href: "https://www.oracle.com/news/announcement/oracle-expands-ai-agent-studio-for-fusion-applications-with-agentic-applications-builder-2026-03-24/",
    },
    {
      label: "Oracle · Fusion Agentic Applications for finance and supply chain (Apr 2026)",
      href: "https://www.oracle.com/news/announcement/oracle-introduces-fusion-agentic-applications-for-finance-and-supply-chain-2026-04-09/",
    },
    {
      label: "Oracle · New Fusion Agentic Applications for supply chain (Jun 2026)",
      href: "https://www.oracle.com/news/announcement/oracle-adds-new-fusion-agentic-applications-to-help-customers-improve-supply-chain-performance-2026-06-29/",
    },
    {
      label: "Oracle · Introduction of Fusion Claw (Sep 2026)",
      href: "https://www.oracle.com/news/announcement/oracle-extends-fusion-agentic-applications-with-introduction-of-fusion-claw-2026-09-29/",
    },
    {
      label: "Oracle · Understanding Fusion Claw, technical brief",
      href: "https://www.oracle.com/a/ocom/docs/oracle-fusion-claw-technical-brief.pdf",
    },
    {
      label: "Oracle AI Agent Studio docs · Fusion Claw",
      href: "https://oracle.github.io/fusion-ai-studio/fusion-claw/",
    },
    {
      label: "Oracle Blogs · AI agents for E-Business Suite",
      href: "https://blogs.oracle.com/ai-data-platform/ai-agents-oracle-e-business-suite",
    },
    {
      label: "Oracle Blogs · Oracle AI Database 26ai",
      href: "https://blogs.oracle.com/database/oracle-announces-oracle-ai-database-26ai",
    },
    {
      label: "Oracle · Fusion Cloud Service Global Price List (Dec 2026)",
      href: "https://www.oracle.com/a/ocom/docs/corporate/pricing/oracle-fusion-cloud-global-price-list.pdf",
    },
    {
      label: "Oracle · How Oracle Selects, Manages, and Bills for AI Models",
      href: "https://www.oracle.com/a/ocom/docs/applications/how-oracle-selects-manages-bills-for-ai-models.pdf",
    },
  ],
};

export function SapAgentStudy() {
  return <StudyView study={sap} />;
}

export function OracleAgentStudy() {
  return <StudyView study={oracle} />;
}
