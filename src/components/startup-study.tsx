import { Cards, Facts, Lede, Section, Table } from "@/components/domain-ui";

type Stance = "Direct" | "Overlap" | "Adjacent";

type Startup = {
  name: string;
  href: string;
  hq: string;
  does: string;
  funding: string;
  footprint: string;
  stance: Stance;
  vsSap: string;
};

type StartupGroup = {
  title: string;
  sapArea: string;
  intro: string;
  startups: readonly Startup[];
};

const stanceStyle: Record<Stance, string> = {
  Direct: "border-accent bg-accent text-background",
  Overlap: "border-foreground text-foreground",
  Adjacent: "border-line text-muted",
};

function StanceBadge({ stance }: { stance: Stance }) {
  return <span className={`inline-flex h-5 items-center border px-1.5 font-mono text-[0.65rem] tracking-[-0.015rem] uppercase ${stanceStyle[stance]}`}>{stance}</span>;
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

function StartupTable({ group }: { group: StartupGroup }) {
  return (
    <div className="mt-8">
      <p className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">{group.title}</p>
      <p className="mt-1 font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">SAP area · {group.sapArea}</p>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-faint">{group.intro}</p>
      <div className="mt-4 overflow-x-auto border border-line">
        <table className="w-full min-w-[76rem] border-collapse text-left">
          <thead className="bg-[#f4f3f2] font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
            <tr>
              <th className="px-4 py-3 font-normal text-muted">Startup</th>
              <th className="px-4 py-3 font-normal text-muted">What it builds</th>
              <th className="px-4 py-3 font-normal text-muted">Funding · stage</th>
              <th className="px-4 py-3 font-normal text-muted">Steel and glass footprint</th>
              <th className="px-4 py-3 font-normal text-muted">Against SAP</th>
            </tr>
          </thead>
          <tbody>
            {group.startups.map((startup) => (
              <tr key={startup.name} className="border-t border-line align-top">
                <td className="w-[12rem] px-4 py-3">
                  <a href={startup.href} target="_blank" rel="noreferrer" className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase underline">
                    {startup.name}
                  </a>
                  <span className="mt-1 block text-xs text-muted">{startup.hq}</span>
                </td>
                <td className="min-w-[18rem] px-4 py-3 text-sm text-faint">{startup.does}</td>
                <td className="w-[12rem] px-4 py-3 text-sm text-faint">{startup.funding}</td>
                <td className="w-[14rem] px-4 py-3 text-sm text-faint">{startup.footprint}</td>
                <td className="w-[18rem] px-4 py-3 text-sm text-faint">
                  <StanceBadge stance={startup.stance} />
                  <span className="mt-1.5 block">{startup.vsSap}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const facts = [
  ["30", "AI startups selling into steel, glass, or the ERP layers SAP sells to those plants"],
  ["≈$460M", "raised in 2026 by the companies here, across 20 disclosed rounds"],
  ["$1.4B", "Tractian's October 2026 valuation, the largest company in the set"],
  ["0", "AI-native ERPs here that name an integrated steel mill or float-glass maker as a customer"],
] as const;

const sapMap = [
  ["S/4HANA core: orders, inventory, finance", "Hercules, DOSS, Bonx, Sutton, Steelhead", "Replace the ERP outright, starting with mid-market makers, fabricators, and finishers"],
  ["PP/DS · Production Planning and Operations Agent", "Smart Steel Technologies, Phantasma Labs, Juna AI, 1872", "Schedule heats, casts, and lines with optimization or RL models, then hand the plan to the ERP"],
  ["IBP · Supply Chain Planning Assistant", "Metalynk, Atomic", "A planning layer that runs alongside SAP IBP instead of inside it"],
  ["PM · Asset Operations Assistant", "Tractian, MaintainX", "Tractian sends diagnosed work orders into SAP PM; MaintainX replaces the CMMS where SAP PM is not used"],
  ["QM · AI-assisted defect creation", "Cerrion, Cortex Glass, Smart Steel Technologies, Ripik.ai", "Catch the defect on the line, before an SAP defect record exists"],
  ["Ariba · Procurement assistants", "Didero, Lio, CloudForge", "Agents that do the buying work on top of whatever ERP is there"],
  ["SD · Quotes, order entry, mill certificates", "turian, Modern Industrials, Nox Metals, Vanilla Steel", "Read the email, PDF, or certificate and write the quote or order into the ERP"],
  ["Sustainability Footprint Management", "Isometric, sentra.world", "Plant-level CBAM emission reports and verification prep"],
  ["Not in SAP's catalog: process control", "Fero Labs, Ripik.ai, Gigaton, DataProphet, Glasent, Indao", "Set furnace, EAF, and forming parameters, the layer SAP's agents do not read"],
] as const;

const groups: readonly StartupGroup[] = [
  {
    title: "AI-native ERP and factory operating systems",
    sapArea: "S/4HANA core, Business One, Public Edition",
    intro:
      "These sell as the system of record itself. All of them start with smaller discrete makers, fabricators, and finishers, so today they meet SAP Business One, S/4HANA Public Edition, and NetSuite, not the S/4HANA Private Edition or ECC landscapes at integrated mills and float lines.",
    startups: [
      {
        name: "Hercules",
        href: "https://ai.zhiliao168.com/en/article/2026/12/hercules-41m-series-a-ai-native-erp/",
        hq: "San Francisco, US",
        does: "AI-built ERP and CRM. Customers describe the system and Hercules generates, hosts, and runs it, with exportable code.",
        funding: "$41M Series A, Dec 2026 (General Catalyst, a16z) · $46M total",
        footprint: "Manufacturers and distributors; no named metals or glass customer",
        stance: "Direct",
        vsSap: "Pitches itself as a replacement for SAP and Salesforce. Former SAP CTO Quentin Clark joined the board.",
      },
      {
        name: "DOSS",
        href: "https://www.linkedin.com/feed/update/urn:li:activity:7443353743233847296",
        hq: "Seattle, US",
        does: "AI-native operations cloud: inventory, orders, production, and fulfillment for physical-product companies.",
        funding: "$55M Series B, Mar 2026 (Madrona, Premji Invest)",
        footprint: "Consumer and physical goods; not process industry",
        stance: "Direct",
        vsSap: "Replaces legacy ERP at growth companies. Far from mill-scale S/4HANA today.",
      },
      {
        name: "Bonx",
        href: "https://www.linkedin.com/posts/manufacturing40_weve-raised-10m-to-disrupt-a-45-year-old-activity-7452613148026642432-uyuo",
        hq: "Paris, France",
        does: "AI-native manufacturing ERP with custom planning and procurement logic built per customer.",
        funding: "$10M, Apr 2026",
        footprint: "Industrial goods and packaging makers in Europe",
        stance: "Direct",
        vsSap: "Positioned against 'legacy giants' and their integration cost, in SAP's European mid-market.",
      },
      {
        name: "Sutton (Digit)",
        href: "https://heysutton.com/blog/we-raised-3m-in-new-capital-as-manufacturers-seek-a-modern-alternative-to-netsuite",
        hq: "Atlanta, US",
        does: "AI operations and ERP platform: inventory, production tracking, scheduling, and accounting sync.",
        funding: "$3M, Mar 2026 · $6.3M total",
        footprint: "Small and mid-size manufacturers",
        stance: "Direct",
        vsSap: "Targets NetSuite migrations first. SAP Business One is the nearest SAP product.",
      },
      {
        name: "Steelhead Technologies",
        href: "https://mainsailpartners.com/steelhead-technologies-announces-84m-growth-capital-investment-from-mainsail-partners/",
        hq: "Calumet, Michigan, US",
        does: "Vertical ERP for metal finishers and fabricators: quoting, scheduling, inventory, quality, accounting, with AI tools for labor and job cost.",
        funding: "$84M growth, Dec 2025 (Mainsail Partners)",
        footprint: "250+ finishing and fabrication shops; downstream of the mill",
        stance: "Direct",
        vsSap: "Wins shops that would otherwise buy Business One or an Epicor-class ERP. Not a mill system.",
      },
      {
        name: "1872",
        href: "https://www.businesswire.com/news/home/20260722906712/en/1872-Launches-Autonomous-Steel-Fabrication-Factory-Model-in-Cincinnati-and-Closes-%2415-million-Seed-Funding-Round",
        hq: "Cincinnati, US",
        does: "Runs its own autonomous steel fabrication plant on a Factory OS with agents acting as buyers, planners, and logistics staff.",
        funding: "$15M seed, Jul 2026",
        footprint: "Structural steel fabrication",
        stance: "Direct",
        vsSap: "Builds the ERP, MES, and planning in-house instead of buying them. A model, not a vendor, for now.",
      },
    ],
  },
  {
    title: "Planning and scheduling",
    sapArea: "PP/DS, IBP, Production Planning and Operations Agent",
    intro:
      "The closest overlap with SAP's 2026 Manufacturing Assistant. These tools model campaigns, cast sequences, and line constraints that SAP's planning agents do not, and most write the result back into the ERP.",
    startups: [
      {
        name: "Smart Steel Technologies",
        href: "https://www.smart-steel-technologies.com/news",
        hq: "Berlin, Germany",
        does: "Short-term scheduler, long-product scheduler, mid-term planner, and material allocator for steel, plus AI temperature control and surface inspection.",
        funding: "≈$2.3M seed and early-stage (LEA Partners, Heraeus, Diehl)",
        footprint: "thyssenkrupp Steel scheduling, ArcelorMittal Bremen quality; 24/7 in integrated and electric mills",
        stance: "Direct",
        vsSap: "Replaces SAP PP/DS-style scheduling for heats and rolling with a steel-native model.",
      },
      {
        name: "Phantasma Labs",
        href: "https://www.phantasma.global/blogs/phantasma-labs-raises-investment-to-advance-ai-powered-production-scheduling",
        hq: "Berlin, Germany",
        does: "AI planning and scheduling (AiPS) trained in simulated twins with RL and graph neural networks; replans in seconds.",
        funding: "€2.6M, Sep 2026 (Jet Investment)",
        footprint: "Fortune 500 manufacturers; not metals-specific",
        stance: "Overlap",
        vsSap: "Runs standalone or beside the ERP and MES, taking over the APS role.",
      },
      {
        name: "Juna AI",
        href: "https://juna.ai/articles/seed-funding-announcement",
        hq: "Berlin, Germany",
        does: "Agentic Factory OS: agents for production planning, resource allocation, and real-time process control.",
        funding: "$7.5M seed, Dec 2026 (Kleiner Perkins, Norrsken VC)",
        footprint: "Chemicals, steel, paper, cement",
        stance: "Overlap",
        vsSap: "Spans planning and control, so it covers both SAP's planning agents and the plant layer below them.",
      },
      {
        name: "Metalynk",
        href: "https://metalynk.ai/",
        hq: "Chennai, India",
        does: "AI decision platform for metals S&OP, production planning, and inventory.",
        funding: "Not disclosed · incorporated May 2026",
        footprint: "Cites an EU steel producer: ~95% fulfilment, 30% less surplus",
        stance: "Overlap",
        vsSap: "Sold as 'ERP-friendly': works on top of SAP or Oracle, taking the IBP planning role.",
      },
      {
        name: "Atomic",
        href: "https://www.atomic.supply/news",
        hq: "Boston, US",
        does: "AI supply chain planning: purchasing, production by SKU and site, and inventory placement, with the Nucleus agent.",
        funding: "$12.5M Series A, Sep 2026 (Klass Capital, Madrona)",
        footprint: "Physical-goods companies; not metals-specific",
        stance: "Overlap",
        vsSap: "Runs alongside SAP IBP, Kinaxis, or o9 and goes live in about 30 days.",
      },
    ],
  },
  {
    title: "Process optimization and plant control",
    sapArea: "None. SAP's agents stop at the ERP layer",
    intro:
      "The most active area for steel and glass, and the layer the SAP and Oracle studies show is empty in both vendors' catalogs. These companies read historians, DCS, and Level 2, and set parameters on the furnace or line.",
    startups: [
      {
        name: "Fero Labs",
        href: "https://www.ferolabs.com",
        hq: "New York, US",
        does: "White-box Bayesian ML for engineers: EAF slag and alloy prediction, charge optimization, automated investigation reports.",
        funding: "$15M growth, 2023 (Climate Investment) · ≈$30M total",
        footprint: "Gerdau, CELSA Nordic; three EAF mills validated in 2026 (lime −12%, chrome $1–5/t)",
        stance: "Adjacent",
        vsSap: "Works below SAP on heat-level decisions SAP does not model.",
      },
      {
        name: "Ripik.ai",
        href: "https://www.startupsraised.com/news/ripik-ai-raises-series-b",
        hq: "Noida, India",
        does: "200+ vision agents on raw materials, equipment, and process; writes back to legacy equipment. Building James, an agentic digital twin.",
        funding: "$14M Series B, Nov 2026 (Gaja Capital, Accel)",
        footprint: "Six of the ten largest steelmakers; 250+ deployments in steel, metals, cement",
        stance: "Adjacent",
        vsSap: "Plugs into SCADA, DCS, and MES, not ERP. James twin contracts signed in steel.",
      },
      {
        name: "Gigaton",
        href: "https://gigaton.co/",
        hq: "London, UK",
        does: "Self-learning control that simulates each action before taking it and adjusts fuel mix, speed, and oxygen; aims to replace the control stack. Formerly Carbon Re.",
        funding: "$26M Series A, Jun 2026 (Plural) · $35M+ total",
        footprint: "Proven in cement (Holcim, Heidelberg, Adani); funding is for steel, glass, chemicals",
        stance: "Adjacent",
        vsSap: "Competes with APC vendors, not SAP. Cost and CO₂ savings would show up in SAP reports.",
      },
      {
        name: "DataProphet",
        href: "https://dataprophet.com",
        hq: "Cape Town, South Africa",
        does: "Prescriptive AI for process setpoints plus a factory data platform (Connect) for PLC and historian data.",
        funding: "Reported $18.1M, Oct 2026 · $10M Series A 2022",
        footprint: "Foundries and castings in 30+ countries",
        stance: "Adjacent",
        vsSap: "Plant data platform and setpoint AI; no ERP role.",
      },
      {
        name: "Glasent",
        href: "https://www.glasent.com",
        hq: "London, UK",
        does: "Agent OS for glass: GPU-accelerated simulation and agents that make policy-bounded setpoint changes in melting, forming, and annealing.",
        funding: "$1M seed, 2026 (10xC)",
        footprint: "Glass only",
        stance: "Adjacent",
        vsSap: "Works on furnace and forming physics, which SAP does not touch.",
      },
      {
        name: "Indao",
        href: "https://www.indao.ai/en/glass",
        hq: "France",
        does: "Explainable process analytics: thermal monitoring, glass-quality soft sensors, furnace energy optimization.",
        funding: "Not disclosed",
        footprint: "Glass furnaces, feeders, forming lines",
        stance: "Adjacent",
        vsSap: "Connects to DCS, gas analyzers, and the lab; no ERP role.",
      },
    ],
  },
  {
    title: "Quality and vision",
    sapArea: "QM, AI-assisted defect creation",
    intro: "SAP's defect agent creates a record from a photo or a note after the fact. These systems see the defect at the line, act on it, and could feed SAP the record.",
    startups: [
      {
        name: "Cerrion",
        href: "https://www.glass-international.com/news/cerrion-raises-18-million-funding-to-boost-ai-use-in-glass-production",
        hq: "Zurich, Switzerland",
        does: "Video AI agents on standard cameras that detect hot-end and cold-end issues and stop sections, reject ware, or alert staff.",
        funding: "$18M Series A, Nov 2025 (Creandum, Y Combinator)",
        footprint: "Container glass: Verallia, Sisecam, Stoelzle, Encirc, Vidrala, Riedel",
        stance: "Adjacent",
        vsSap: "Acts on the line. SAP QM only sees the result.",
      },
      {
        name: "Cortex Glass",
        href: "https://linkedin.com/company/cortex-glass",
        hq: "Groningen, Netherlands",
        does: "AI infrared camera systems for gob, blank, and IS-machine inspection, with automatic reject and control.",
        funding: "Not disclosed · ~10 staff",
        footprint: "Container, pharmaceutical, and tableware glass",
        stance: "Adjacent",
        vsSap: "Hot-end control and inspection hardware with AI; no ERP role.",
      },
    ],
  },
  {
    title: "Maintenance and asset health",
    sapArea: "PM, Asset Operations Assistant",
    intro: "SAP's strongest plant-side agents are in maintenance, so this is where startups meet SAP most directly. The leader chose to integrate with SAP rather than replace it.",
    startups: [
      {
        name: "Tractian",
        href: "https://tractian.com/en/blog/tractian-connects-multimodal-asset-health-monitoring-to-the-cmms-and-eam-systems-teams-already-use",
        hq: "Atlanta, US · São Paulo, Brazil",
        does: "Sensors plus the Janus physical AI model: diagnoses machine condition and root cause, then sends work orders to the CMMS.",
        funding: "$130M Series D, Oct 2026 (Sapphire) · $1.4B valuation",
        footprint: "2,000+ facilities, including heavy industry; reads AVEVA PI",
        stance: "Overlap",
        vsSap: "Sunset its own CMMS in Dec 2026; official SAP connector. Competes with SAP's Equipment Insights agent, not with SAP PM.",
      },
      {
        name: "MaintainX",
        href: "https://www.getmaintainx.com/newsroom/maintainx-raises-150m",
        hq: "San Francisco, US",
        does: "AI maintenance and asset management (CMMS moving to EAM) with machine health monitoring.",
        funding: "$150M Series D, Jul 2025 · $2.5B valuation",
        footprint: "Broad manufacturing, including steel fabricators",
        stance: "Direct",
        vsSap: "Replaces SAP PM and EAM at sites that do not run maintenance in SAP.",
      },
    ],
  },
  {
    title: "Procurement, sales, and the order desk",
    sapArea: "Ariba, SD, procurement and logistics assistants",
    intro:
      "Agents that do back-office work inside email, PDFs, and the ERP. Several are steel-specific, aimed at service centers and traders rather than mills.",
    startups: [
      {
        name: "Didero",
        href: "https://www.didero.ai/blog/series-a-announcement",
        hq: "New York, US",
        does: "Procurement agents for manufacturers and distributors: supplier communication, order tracking, exceptions, sourcing.",
        funding: "$30M Series A, Feb 2026 (Chemistry, Headline, M12)",
        footprint: "Raw-material and input buying; not metals-specific",
        stance: "Overlap",
        vsSap: "Sits on top of the ERP and takes the work SAP's procurement assistants target.",
      },
      {
        name: "Lio",
        href: "https://techcrunch.com/2026/03/05/lio-ai-series-a-a16z-30m-raise-automate-enterprise-procurement/",
        hq: "New York, US · Munich, Germany",
        does: "A virtual procurement department: agents triage, compare quotes, negotiate, onboard vendors, and place orders.",
        funding: "$30M Series A, Mar 2026 (a16z) · $33M total",
        footprint: "Enterprise; one global manufacturer automated 75% of outsourced procurement",
        stance: "Direct",
        vsSap: "Names SAP Ariba and Oracle as its competitors.",
      },
      {
        name: "CloudForge",
        href: "https://www.cloudforgesoftware.com/blog/cloudforge-raises-3-95-million",
        hq: "New York, US",
        does: "AI sales and procurement for metals, built on a database of 165,000+ North American metal companies.",
        funding: "$3.95M, Feb 2026",
        footprint: "Metal service centers, fabricators, machine shops",
        stance: "Overlap",
        vsSap: "CRM plus sourcing for metals; overlaps SAP Sales Cloud and Ariba at small service centers.",
      },
      {
        name: "turian",
        href: "https://www.turian.ai/steel-and-metal-distribution",
        hq: "Berlin, Germany",
        does: "Agents for steel inside sales: quote requests, order entry, and EN 10204 mill-certificate checks, written into the ERP.",
        funding: "$3.8M seed, 2022 (Cherry Ventures, Visionaries Club)",
        footprint: "Steel and metal distributors such as Köstner Stahlzentrum",
        stance: "Overlap",
        vsSap: "Writes into SAP S/4HANA, ECC, and Business One; automates SD entry rather than replacing it.",
      },
      {
        name: "Modern Industrials",
        href: "https://www.theconveyor.co/p/modern-industrials-6m-seed-distributor-ai-agents",
        hq: "New York, US",
        does: "Reads RFQs and POs, matches catalog items, applies pricing, freight, and inventory rules, and drafts quotes and orders.",
        funding: "$6M seed, Nov 2026 (Glasswing, TMV, a16z speedrun)",
        footprint: "Industrial and building-materials distributors",
        stance: "Overlap",
        vsSap: "Order-desk agent on top of NetSuite, Dynamics, JD Edwards, Epicor, Infor.",
      },
      {
        name: "Nox Metals",
        href: "https://noxmetals.com/blog/nox-metals-seed-round",
        hq: "Detroit, US",
        does: "An AI-run metal service center: the WAYNE engine nests cuts across orders, prices instantly, and runs quote-to-ship.",
        funding: "$11.5M seed, Jun 2026 (Hyperion, Y Combinator)",
        footprint: "Aluminum plate for CNC, aerospace, defense",
        stance: "Direct",
        vsSap: "Builds its own stack instead of a service-center ERP.",
      },
      {
        name: "Vanilla Steel",
        href: "https://eurometal.net/vanilla-steel-receives-7-figure-funding-from-the-eu-for-ai-project/",
        hq: "Berlin, Germany",
        does: "Digital steel trader buying surplus stock, building Smart Forecaster for prime and excess steel price and demand.",
        funding: "$4M seed 2021 · EU Pro FIT grant 2024",
        footprint: "Sells to and buys from ArcelorMittal SSC, Gonvarri, Bilstein",
        stance: "Adjacent",
        vsSap: "A trading counterparty, not software; competes for the excess-stock decisions SAP leaves to planners.",
      },
    ],
  },
  {
    title: "Carbon and CBAM",
    sapArea: "Sustainability Footprint Management",
    intro: "CBAM entered its definitive period in 2026, and the first declarations are due 30 September 2027. Steel exporters need plant-level emissions that SAP's group-level agents do not compute.",
    startups: [
      {
        name: "Isometric",
        href: "https://www.esgtoday.com/isometric-launches-new-cbam-preparation-service-for-exporters/",
        hq: "London, UK",
        does: "AI certification platform; Ready for CBAM prepares each plant's monitoring plan and emissions report before verification.",
        funding: "$40M Series A, Jun 2026 (AVP, Plural, Lowercarbon)",
        footprint: "All CBAM sectors including iron, steel, and aluminum",
        stance: "Overlap",
        vsSap: "Covers the per-plant CBAM work SAP's footprint agent leaves to the customer.",
      },
      {
        name: "sentra.world",
        href: "https://www.trysignalbase.com/news/funding/sentraworld-secures-2",
        hq: "Bangalore, India",
        does: "Sector-specific carbon accounting (sentra.calculus) for worldsteel, ResponsibleSteel, and CBAM.",
        funding: "$2M seed, Feb 2026 (Avaana, RPG Ventures)",
        footprint: "Indian steel and heavy industry exporting to the EU",
        stance: "Direct",
        vsSap: "A steel-specific substitute for SAP Sustainability Footprint Management.",
      },
    ],
  },
];

const industries = [
  {
    industry: "Steel",
    clusters: [
      "EAF and secondary metallurgy: Fero Labs, Smart Steel Technologies, Ripik.ai.",
      "Mill scheduling: Smart Steel Technologies at thyssenkrupp and ArcelorMittal.",
      "Service-center order desk and sourcing: turian, CloudForge, Nox Metals, Vanilla Steel.",
      "CBAM: Isometric and sentra.world.",
    ],
    open: [
      "An agent that ties a heat-level root cause to the SAP order, notification, or claim.",
      "One model from melt shop to finishing; tools are split by stage.",
      "On-premise deployment for ECC plants with strict OT isolation.",
    ],
  },
  {
    industry: "Glass",
    clusters: [
      "Container hot-end vision: Cerrion and Cortex Glass at Verallia, Sisecam, Stoelzle, Encirc.",
      "Furnace and melting: Glasent, Indao, and Gigaton as it expands from cement.",
    ],
    open: [
      "Float and flat glass are thin; most traction is in containers.",
      "Nobody models the 24–48 hour lag from batch to cold-end defect end to end.",
      "Maintenance, defects, and orders still reach SAP by hand.",
    ],
  },
  {
    industry: "ERP and back office",
    clusters: [
      "AI-native ERPs raised over $100M in 2026: DOSS, Hercules, Bonx, Sutton.",
      "Procurement agents: Didero and Lio, $30M each.",
      "Maintenance AI: Tractian, now feeding SAP PM instead of replacing it.",
    ],
    open: [
      "No AI-native ERP names a large steel or glass producer as a customer.",
      "The ECC deadline of 31 December 2027 is the opening, but these vendors target mid-market migrations first.",
      "Agents built for distributors do not handle grades, heats, or certificates unless built for steel, like turian.",
    ],
  },
] as const;

const reads = [
  {
    title: "Nobody replaces SAP at a mill",
    body: "The AI-native ERPs win fabricators, finishers, and consumer-goods makers. Integrated steel and float-glass producers stay on S/4HANA or ECC, and startups work around it.",
  },
  {
    title: "Most agents sit on top of SAP",
    body: "Tractian dropped its own CMMS to feed SAP PM. Didero, turian, Atomic, and Metalynk are sold as layers over the existing ERP. That is cooperation with SAP's data and competition with Joule's agents.",
  },
  {
    title: "The plant layer is crowded and split",
    body: "Fero Labs, Ripik.ai, Smart Steel Technologies, Gigaton, and DataProphet each own one stage or one method. None connects the plant answer to the ERP action across a whole mill.",
  },
  {
    title: "Glass is underserved",
    body: "Two vision companies and three furnace optimizers, most of them small. Float glass and the batch-to-defect lag are open.",
  },
  {
    title: "Money goes to horizontal players",
    body: "Tractian, DOSS, Hercules, Didero, and Lio took most of the 2026 capital. Steel- and glass-specific companies raised $1M to $26M each.",
  },
  {
    title: "Closest to AIR: agentic plant OS",
    body: "Juna AI's Agentic Factory OS, Ripik.ai's James twin, Glasent's simulation agents, and Gigaton's simulate-then-act control are the nearest overlaps with AIR's plant layer and twins.",
  },
] as const;

const air = [
  "Be the layer that links them: read historian, Level 2, DCS, and LIMS like Fero Labs or Ripik.ai, then write the action into SAP like turian or Tractian. No startup here does both for steel and glass.",
  "Sell into S/4HANA Private Edition and ECC plants on machines the producer owns, where the AI-native ERPs and cloud-only agents do not go.",
  "Treat Juna AI, Ripik.ai's James, Glasent, and Gigaton as the direct competitors to watch; treat Tractian, Cerrion, and turian as integration partners or data sources.",
  "Lead with glass, where funded competition is thinnest, and with steel CBAM, where the September 2027 deadline forces plant-level data work.",
] as const;

const sources = [
  { label: "signal/raise · Ripik.ai raises $14M Series B (Nov 2026)", href: "https://www.startupsraised.com/news/ripik-ai-raises-series-b" },
  { label: "Juna AI · $7.5M seed for the Agentic Factory OS (Dec 2026)", href: "https://juna.ai/articles/seed-funding-announcement" },
  { label: "Business Wire · 1872 closes $15M seed (Jul 2026)", href: "https://www.businesswire.com/news/home/20260722906712/en/1872-Launches-Autonomous-Steel-Fabrication-Factory-Model-in-Cincinnati-and-Closes-%2415-million-Seed-Funding-Round" },
  { label: "Phantasma Labs · €2.6M for AI production scheduling (Sep 2026)", href: "https://www.phantasma.global/blogs/phantasma-labs-raises-investment-to-advance-ai-powered-production-scheduling" },
  { label: "Cambridge Enterprise · Gigaton raises $26M (Jun 2026)", href: "https://www.enterprise.cam.ac.uk/news/gigaton-raises-26m-to-build-fully-autonomous-plants-in-energy-intensive-industries/" },
  { label: "PitchBook · Glasent profile (Oct 2026)", href: "https://pitchbook.com/profiles/company/1566272-17" },
  { label: "AI Pulse · Hercules $41M Series A for AI-native ERP (Dec 2026)", href: "https://ai.zhiliao168.com/en/article/2026/12/hercules-41m-series-a-ai-native-erp/" },
  { label: "Sutton · $3M to build a modern ERP alternative (Mar 2026)", href: "https://heysutton.com/blog/we-raised-3m-in-new-capital-as-manufacturers-seek-a-modern-alternative-to-netsuite" },
  { label: "Mainsail Partners · Steelhead Technologies $84M (Dec 2025)", href: "https://mainsailpartners.com/steelhead-technologies-announces-84m-growth-capital-investment-from-mainsail-partners/" },
  { label: "Business Wire · CloudForge $3.95M for metals supply chain AI (Feb 2026)", href: "https://www.businesswire.com/news/home/20260202589324/en/CloudForge-Secures-%243.95-Million-to-Bring-AI-to-the-Metals-Supply-Chain" },
  { label: "Tractian · $130M Series D at $1.4B (Oct 2026)", href: "https://tractian.com/en/newsroom/tractian-raises-series-d-to-scale-physical-ai" },
  { label: "Tractian · Connects to the CMMS and EAM teams already use (Dec 2026)", href: "https://tractian.com/en/blog/tractian-connects-multimodal-asset-health-monitoring-to-the-cmms-and-eam-systems-teams-already-use" },
  { label: "PitchBook · Smart Steel Technologies profile (Mar 2026)", href: "https://pitchbook.com/profiles/company/343419-04" },
  { label: "EEC 2026 · Fero Labs EAF slag and alloy prediction at three producers", href: "https://submit.m-n.marketing/event/66/contributions/5431/" },
  { label: "Glass International · Cerrion raises $18M (Nov 2025)", href: "https://www.glass-international.com/news/cerrion-raises-18-million-funding-to-boost-ai-use-in-glass-production" },
  { label: "TechCrunch · Didero $30M for agentic procurement (Feb 2026)", href: "https://techcrunch.com/2026/02/12/didero-lands-30m-to-put-manufacturing-procurement-on-agentic-autopilot/" },
  { label: "TechCrunch · Lio $30M from a16z (Mar 2026)", href: "https://techcrunch.com/2026/03/05/lio-ai-series-a-a16z-30m-raise-automate-enterprise-procurement/" },
  { label: "Distribution Strategy Group · AI startups for distributor quoting and orders (Dec 2026)", href: "https://distributionstrategy.com/2026/12/three-ai-startups-raise-44-5-million-for-distributor-quoting-orders-and-payables/" },
  { label: "Operator Collective · Nox Metals $11.5M seed (Jun 2026)", href: "https://www.operatorcollective.com/blog-posts/the-metal-shop-that-thinks-like-a-software-company-meet-nox-metals" },
  { label: "Atomic · $12.5M Series A (Sep 2026)", href: "https://www.atomic.supply/news" },
  { label: "ESG Today · Isometric launches Ready for CBAM (Nov 2026)", href: "https://www.esgtoday.com/isometric-launches-new-cbam-preparation-service-for-exporters/" },
  { label: "Signalbase · sentra.world $2M seed (Feb 2026)", href: "https://www.trysignalbase.com/news/funding/sentraworld-secures-2" },
  { label: "LeadIQ · DataProphet reported 2026 financing", href: "https://leadiq.com/c/dataprophet/5a1d9fdc2300005b00909eb4" },
] as const;

export function StartupStudy() {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <Section kicker="Startup landscape · AI for steel and glass against SAP">
        <p className="mt-5 max-w-3xl text-base leading-relaxed text-faint">
          AI startups that compete with SAP, or work next to it, at steel and glass producers. Some replace an SAP module outright. Most take over work that SAP&apos;s 2026 Joule agents now target,
          or run the plant layer below SAP that no SAP agent reads. The list covers companies with funding, named customers, or live plant deployments as of December 2026.
        </p>
        <Facts items={facts} />
      </Section>

      <Section kicker="Where they hit SAP">
        <Lede>Each SAP product or Joule agent, the startups going after the same work, and how they go about it.</Lede>
        <Table head={["SAP product or agent", "Startups", "How they compete"]} rows={sapMap} mono={1} />
      </Section>

      <Section kicker="Startup catalog">
        <Lede>
          Grouped by the SAP area each one touches. The stance is our assessment: direct means it is sold as a replacement for the SAP product, overlap means it runs on top of SAP and takes over
          work Joule agents target, adjacent means it works in the plant layer SAP does not reach.
        </Lede>
        <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-faint">
          <span className="flex items-center gap-2">
            <StanceBadge stance="Direct" /> replaces the SAP product
          </span>
          <span className="flex items-center gap-2">
            <StanceBadge stance="Overlap" /> on top of SAP, same work as Joule
          </span>
          <span className="flex items-center gap-2">
            <StanceBadge stance="Adjacent" /> plant layer below SAP
          </span>
        </div>
        {groups.map((group) => (
          <StartupTable key={group.title} group={group} />
        ))}
      </Section>

      <Section kicker="Readout by industry">
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {industries.map((item) => (
            <div key={item.industry} className="border border-line p-4">
              <p className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">{item.industry}</p>
              <p className="mt-4 flex items-center gap-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-accent uppercase">
                <span className="size-1.5 bg-accent" aria-hidden />
                Where startups cluster
              </p>
              <Bullets items={item.clusters} accent />
              <p className="mt-4 font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">Still open</p>
              <Bullets items={item.open} />
            </div>
          ))}
        </div>
      </Section>

      <Section kicker="Read of the landscape">
        <Cards items={reads} />
      </Section>

      <Section kicker="Where AIR fits">
        <Bullets items={air} accent />
        <div className="mt-8 border-l-2 border-accent pl-4">
          <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">Bottom line</p>
          <p className="mt-1 max-w-4xl text-base leading-relaxed text-foreground">
            Startups are not displacing SAP at steel and glass producers. They are taking the work around it: plant optimization below it, and agents for planning, maintenance, procurement, and the
            order desk on top of it. The open position is the one that connects plant data to SAP actions across a whole mill or furnace, on the producer&apos;s own machines.
          </p>
        </div>
      </Section>

      <Section kicker="Sources">
        <Lede>Company announcements, press, and funding databases as of December 2026. Funding figures are as reported and may differ between sources.</Lede>
        <ul className="mt-6 grid gap-2">
          {sources.map((source) => (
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
