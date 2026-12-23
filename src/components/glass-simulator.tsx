import { Caption, Cards, Facts, Lede, Section, Table } from "@/components/domain-ui";

const inventory = [
  [
    "Şişecam Digital Twin Project",
    "Sensor and data twin",
    "Named plants, still rolling out",
    "The 2023 sustainability report named six plants, including Bursa Flat Glass and Yenişehir Glass Packaging, and about 40,000 sensor points. The 2024 and 2025 reports say the project covered 13 facilities, 60,000 data points, and 69.2% completion. The reports describe monitoring, forecasting, and optimization. They do not name a furnace solver.",
  ],
  [
    "Şişecam Digital Furnace Monitoring",
    "Real-time furnace monitoring",
    "Described with the digital-twin program",
    "The 2024 and 2025 sustainability reports say digital furnace monitoring tracks furnace performance in real time. The 2024 report also names analytics for furnace efficiency and thickness changeover. Neither report names the model behind that analytics.",
  ],
  [
    "Şişecam Furnace Model",
    "In-house furnace CFD",
    "Design studies, not a named production control",
    "Papers and conference abstracts describe the Şişecam Furnace Model, and earlier the Şişecam mathematical model, as the code used for furnace design. A 2015 parallelization paper says the model uses a revised SIMPLER method. The published uses are design and operating studies.",
  ],
  [
    "AGC COCOA, from CADTANK",
    "Online float-furnace simulator",
    "Production rollout described in 2023",
    "AGC announced COCOA in January 2023 as a digital twin of the glass melting process, built on CADTANK. BeeX wrote in October 2023 that the glass-melting simulation system had been rolled out to production, so process engineers could run a simulation in a day. A September 2025 AGC briefing still describes an online simulator of a float melting furnace while the plant runs.",
  ],
  [
    "Pilkington process models",
    "CFD and physical flow models",
    "Process development",
    "A Pilkington technology datasheet says computer modelling of combustion and glass flow, and room-temperature physical models of float furnaces, are used in process development. A 2024 graduate notice names Ansys FLUENT and in-house codes for manufacturing support. Neither source says those models set a running float line.",
  ],
  [
    "Pilkington UK5 quality model",
    "Learned quality model",
    "UK5 float plant, later more lines",
    "A University of Liverpool project note says a Gaussian-process model trained on UK5 sensor data predicts product quality up to 72 hours ahead, and that NSG transferred it into the UK5 MES. A December 2026 Pilkington note says the furnace-efficiency work is being rolled out across additional float lines. This is a learned model.",
  ],
  [
    "Guardian furnace surrogate",
    "CFD emulator",
    "DOE CRADA, completed 2022",
    "The LLNL final report says Guardian already ran CFD of a production glass furnace, and that the project delivered a fast surrogate trained on those simulations. The report says the surrogate was checked against further Guardian simulations. It does not say the surrogate releases production setpoints.",
  ],
  [
    "Saint-Gobain Glass Service",
    "GFM furnace CFD, sold as a product",
    "Acquired April 2024",
    "Saint-Gobain’s SEFPRO unit acquired Glass Service, including the Glass Furnace Model and the ESIII furnace control system. SEFPRO offers CFD furnace modelling as a service. The acquisition notice does not say Saint-Gobain float lines run GFM as production control.",
  ],
  [
    "Saint-Gobain Avignon furnace twin",
    "Machine-learning furnace model",
    "Avignon, reported 2024",
    "LeMagIT reported a digital twin on a furnace at Avignon, in Saint-Gobain’s ceramics activity. The article describes a machine-learning model that can recommend a melting temperature to the operator. It reports a 6% electricity saving. It does not name a CFD solver.",
  ],
  [
    "Şişecam packaging forming",
    "Glass forming simulations",
    "Packaging design, 2025",
    "The 2025 sustainability report lists 39 glass forming simulations among packaging design work, with blow molds, plungers, and cooling equipment. These are design simulations for containers.",
  ],
  [
    "O-I Veauche airflow study",
    "Building CFD",
    "Veauche, 2020",
    "EOLIOS published a CFD study of airflow and temperatures in the O-I glassworks at Veauche, including the furnaces and IS machines as heat sources. The study is about plant ventilation.",
  ],
  [
    "SCHOTT melting-tank models",
    "Digital models of tank changes",
    "Decarbonization work, 2023",
    "A December 2023 SCHOTT release says digital models help experts simulate changes in the melting tanks, in the context of electric and hydrogen melting. The release does not name the solver or say the model sets production.",
  ],
] as const;

const cocoaPhysics = [
  [
    "What is simulated",
    "AGC says COCOA checks changes in temperature distribution inside a float furnace and the flow of molten glass, from a simulation model generated from float-furnace operation data.",
  ],
  [
    "Who runs it",
    "The January 2023 release says process technicians can assess conditions and study production conditions, work that previously needed simulation specialists. BeeX says factory process staff can obtain a result in a day, where a specialist study had taken two or three months.",
  ],
  [
    "Online simulator",
    "AGC defines the online simulator as a system that automatically updates simulation models in real time, and the digital prototyping tool as the simulator used for sensitivity analysis and preliminary study.",
  ],
  [
    "What is still open",
    "In January 2023 AGC said data assimilation, to estimate quantities that are hard to measure, was the next step. The 2025 briefing describes the online simulator while the plant runs. Neither source publishes the equations or says the simulator writes setpoints back to the furnace.",
  ],
] as const;

const sisecamPhysics = [
  [
    "Container combustion space",
    "The 2019 Glass Technology paper by Burçin Gül used the Şişecam Furnace Model to study crown height, port design, burner type and gas velocity, and burner-to-glass distance, and their effect on flame form, temperature, and velocity. The abstract says recently commissioned Şişecam container furnaces realized an additional 7% energy reduction, 4% from combustion-space design.",
  ],
  [
    "Float furnace design",
    "A 2023 Şişecam Glass Conference abstract by Tolga Uysal says modelling studies with the in-house Şişecam Furnace Model supported the design of a new float line in Turkey with a nominal capacity of 1,200 tonnes per day of clear glass. The abstract is a design study.",
  ],
  [
    "Fiber-furnace boosting",
    "A 2017 Şişecam paper used the Şişecam mathematical model to study electric boosting and bubblers on an oxy-fuel glass-fiber furnace, including convection, temperature, and residence time. The furnace in the paper is a design case.",
  ],
  [
    "What the record supports",
    "These sources show an in-house furnace model used for design and for comparison with operating feedback. They do not say the model is the production controller on a named float or container line.",
  ],
] as const;

const notFound = [
  [
    "Şişecam digital-twin solver",
    "The sustainability and annual reports name digital twins, furnace monitoring, and analytical models. They do not name CFD, CADTANK, or the Şişecam Furnace Model as the system behind those twins.",
  ],
  [
    "AGC float plant",
    "The COCOA sources say float furnaces and business-unit rollout. They do not name the float plant.",
  ],
  [
    "Saint-Gobain float line",
    "No public source found for this note says a named Saint-Gobain float line runs a furnace CFD model in production.",
  ],
  [
    "Guardian production setpoint",
    "The DOE report does not say the furnace surrogate was put into production control.",
  ],
  [
    "Ardagh furnace model",
    "Public Ardagh material describes the NextGen hybrid furnace at Obernkirchen. No furnace CFD or online simulator was found for this note.",
  ],
  [
    "Corning production solver",
    "Public Corning modelling talks describe thermal and fluids analysis of manufacturing processes. No current source found for this note names a production furnace simulator.",
  ],
  [
    "Tin-bath production model",
    "Vendor papers describe tin-bath models. No operator on this page publishes a named tin-bath model running in production.",
  ],
] as const;

const sources = [
  ["Şişecam sustainability report, 2023", "https://sustainability.sisecam.com/sites/catalogs/en/Documents/Sisecam-2023-Sustainability-Report.pdf", "Digital Twin Project, named plants, sensor points, and digital furnace monitoring."],
  ["Şişecam sustainability report, 2024", "https://sustainability.sisecam.com/sites/catalogs/en/Documents/sisecam_2024_sustainability_report.pdf", "Digital twin completion, 60,000 data points, furnace monitoring, and thickness-changeover analytics."],
  ["Şişecam sustainability report, 2025", "https://sustainability.sisecam.com/sites/catalogs/en/Documents/Sisecam_2025_Sustainability_Report.pdf", "Digital twins used for simulation, forecasting, and optimization, and packaging forming simulations."],
  ["Şişecam annual report, 2025", "https://www.sisecam.com/en/s-investor-relations/Documents/Annual%20Reports/SCAM_FRAE_2025_UYG_uyg_11.pdf", "Digital twins of glass furnaces, analytical models, and a self-optimizing furnace concept described as physical AI and machine learning."],
  ["Şişecam furnace paper, 2019", "https://www.ingentaconnect.com/contentone/sgt/gta/2019/00000060/00000005/art00001", "Şişecam Furnace Model used on container combustion-space design, with operating feedback and the reported energy reduction."],
  ["Şişecam Glass Conference abstract, 2023", "https://glassconference.sisecam.com/en/Documents/Abstract%20Books/38.%20International%20Glass%20Conference.pdf", "In-house Furnace Model used in the design of a 1,200 t/day clear float furnace."],
  ["Şişecam fiber-furnace paper", "https://www.gsl.cz/wp-content/uploads/2017/08/paper-durubal-merve-sisecam.pdf", "Şişecam mathematical model used for electric boosting and bubblers on an oxy-fuel fiber furnace."],
  ["Şişecam model parallelization, 2015", "https://avesis.bogazici.edu.tr/yayin/5e371da6-4563-404f-883d-3f471f73360b/parallelization-of-a-glass-furnace-mathematical-model-for-multi-core-systems", "The Şişecam furnace model described as a SIMPLER code used for furnace design and operation."],
  ["AGC COCOA announcement, 2023", "https://www.agc.com/en/news/detail/1203711_2814.html", "Digital twin of the glass melting process, online simulator, and operational verification planned for float furnaces."],
  ["BeeX on the AGC rollout, 2023", "https://www.beex-inc.com/news/1016_agc_cocoa", "Production rollout of the glass-melting simulation system, and simulations run by process engineers in a day."],
  ["AGC ESG briefing, 2025", "https://www.agc.com/en/ir/library/bizbriefing/pdf/2025_0926eesg_transcript.pdf", "Digital twin of a float melting furnace and an online simulator while the plant runs."],
  ["Pilkington modelling datasheet", "https://www.pilkington.com/-/media/pilkington/site-content/global-website/about/education/datasheet7modellingandsimulation.pdf", "Combustion and glass-flow modelling, and physical float-furnace models, described as process development."],
  ["Liverpool and Pilkington UK5 note", "https://tfinetworkplus.org/improved-energy-efficiency-of-float-glass-production/", "Learned quality model transferred into the UK5 MES."],
  ["Guardian and LLNL CRADA report", "https://www.osti.gov/servlets/purl/3000138", "Guardian production-furnace CFD and the delivered surrogate model."],
  ["SEFPRO acquisition of Glass Service", "https://www.sefpro.com/articles/sefpro-has-entered-definitive-agreement-acquire-glass-service", "Saint-Gobain unit acquiring Glass Service simulation software and furnace controls."],
  ["LeMagIT on Saint-Gobain twins", "https://www.lemagit.fr/etude/Jumeaux-numeriques-Saint-Gobain-pret-a-scaler", "Avignon furnace twin and the machine-learning melting-temperature recommendation."],
  ["EOLIOS on O-I Veauche", "https://eolios.eu/industries/glassware/glass-factory-of-the-loire/", "CFD of glassworks airflow around furnaces and IS machines."],
  ["SCHOTT climate release, 2023", "https://www.schott.com/en-gb/news-and-media/media-releases/2023/climate-protection-schott-drives-transformation-forward-and-takes-stock", "Digital models used to simulate changes in melting tanks."],
] as const;

export function GlassSimulator() {
  return (
    <div className="grid min-w-0 gap-6 [&>section]:min-w-0">
      <Section kicker="Simulator · glass production, public record">
        <Lede>
          Glassmakers do not publish an internal simulation inventory. What can be checked from company reports, vendor notes, and plant papers is narrower than a full float-works model. The clearest public physics twin on a float furnace is AGC’s COCOA system, built on the CADTANK melting simulation. Şişecam publishes a digital-twin and furnace-monitoring program, and separately publishes an in-house furnace model used for design. Those two Şişecam records are not the same system unless a source says so.
        </Lede>
        <Facts
          items={[
            ["COCOA", "AGC online simulator of float-furnace melting"],
            ["69.2%", "Şişecam digital-twin completion, 2025"],
            ["Design", "Şişecam Furnace Model in published studies"],
            ["R&D", "Pilkington, Guardian, and SCHOTT models, separate from a named line controller"],
          ]}
        />
        <Caption>
          The notes below cover the operators on this page. Planning figures on the Digital twin tab are a separate mid-size float-works model. They are not these plant systems.
        </Caption>
      </Section>

      <Section kicker="What is in place">
        <Table head={["Tool", "Physics", "Where it sits", "What the public record says"]} rows={inventory} mono={1} />
      </Section>

      <Section kicker="Production physics · AGC float-furnace melting">
        <Lede>
          AGC has published the longest record of a melting simulation tied to float furnaces. CADTANK is the glass-melting simulation AGC says it developed in the 1970s. COCOA is the later digital twin that generates a simulation model from float-furnace operation data. The January 2023 release scheduled operational verification for February 2023. The October 2023 BeeX note is the source that says the simulation system was rolled out to production.
        </Lede>
        <Table head={["Part of the model", "What the source says"]} rows={cocoaPhysics} mono={1} />
        <Caption>
          AGC says the furnace interior is near 1,600 °C and hard to measure, which is why the melting simulation is used. The public sources do not publish CADTANK’s equations.
        </Caption>
      </Section>

      <Section kicker="Design physics · Şişecam Furnace Model">
        <Lede>
          Şişecam’s published furnace physics is an in-house model used in design studies. The 2019 container paper, the 2023 float-furnace abstract, and the 2017 fiber-furnace paper each describe computations with that model. The company sustainability reports describe a different digital-twin program built from plant data points.
        </Lede>
        <Table head={["Study", "What was modelled"]} rows={sisecamPhysics} mono={1} />
      </Section>

      <Section kicker="Şişecam furnace twins, as the company reports them">
        <Lede>
          The 2025 annual report says digital twins of glass furnaces supported new optimization initiatives, that advanced analytical models guided those implementations, and that the work led to a self-optimizing glass furnace concept. The report describes those projects as physical AI and machine learning. The 2025 sustainability report says digital twin technologies improved simulation, forecasting, and optimization. Neither report names the solver.
        </Lede>
      </Section>

      <Section kicker="R&D and project models">
        <Cards
          items={[
            {
              title: "Pilkington process development",
              body: "Pilkington describes combustion modelling, glass-flow modelling, and physical float-furnace models as process-development tools. The UK5 quality model that entered the MES is a learned predictor, separate from those flow models.",
            },
            {
              title: "Guardian surrogate",
              body: "The LLNL report says Guardian supplied CFD results from a production glass furnace, covering burner heat distribution and other control variables. The delivered tool is a surrogate of those simulations.",
            },
            {
              title: "SCHOTT melting tanks",
              body: "SCHOTT says digital models help simulate changes in melting tanks while it develops electric and hydrogen melting. The 2023 release places that work with the melting-research program.",
            },
            {
              title: "Saint-Gobain furnace twin",
              body: "The Avignon case reported by LeMagIT combines a furnace twin with a machine-learning model. The reported action is a melting-temperature recommendation to the operator.",
            },
          ]}
        />
      </Section>

      <Section kicker="Not found in public sources">
        <Table head={["Process", "What is missing"]} rows={notFound} mono={1} />
        <Caption>
          Vendor pages describe CelSian, Glass Service, and Siemens furnace CFD in general. A general product page is not evidence that a named operator on this page runs that model.
        </Caption>
      </Section>

      <Section kicker="Sources">
        <div className="mt-8 grid border-b border-line">
          {sources.map(([name, href, note]) => (
            <div key={href} className="grid min-w-0 gap-1 border-t border-line py-3 sm:grid-cols-[16rem_minmax(0,1fr)] sm:gap-6">
              <a href={href} target="_blank" rel="noreferrer" className="font-mono text-[0.75rem] tracking-[-0.015rem] break-words text-accent uppercase hover:underline">
                {name}
              </a>
              <p className="text-sm leading-relaxed text-faint">{note}</p>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}
