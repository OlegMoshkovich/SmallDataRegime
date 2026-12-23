import {
  Caption,
  Cards,
  Facts,
  Lede,
  Section,
  Table,
} from "@/components/domain-ui";

const inventory = [
  [
    "X-Pact process models",
    "Pass schedule, profile and flatness, cooling",
    "Çolakoğlu hot strip mill",
    "SMS supplied the mill with the full X-Pact package. The plant article names pass schedule calculation, profile and flatness control, and cooling section control as the mathematical-physical models that set the mill. A January 2025 SMS release says Çolakoğlu still relies on X-Pact process models, including the existing Cooling Section Control.",
  ],
  [
    "BFXpert",
    "Blast-furnace Level 2",
    "Kardemir BF5, in service",
    "SMS says BFXpert was installed for thermal and chemical control. Final acceptance was May 2023. Kardemir is outside the operator list on this page; it is the Turkish furnace where a public source says the package is running.",
  ],
  [
    "BFXpert",
    "Blast-furnace Level 2",
    "İsdemir BF1, 2019 order",
    "The Paul Wurth order for the new İsdemir furnace included Level 1 automation and a BFXpert package. The furnace later entered production. The commissioning notice describes advanced monitoring and analysis and does not repeat the package name.",
  ],
  [
    "Primetals BF Level 2",
    "Blast-furnace Level 2",
    "Erdemir and İsdemir, 2015",
    "A 2015 Primetals magazine said Level 2 would be upgraded on Erdemir BF2 and installed on Erdemir BF1, and that İsdemir BF3 and BF4 already ran the same Level 2. The note does not name the models. Erdemir BF2 was later replaced.",
  ],
  [
    "Erdemir BOF Level 2",
    "Blow model and flux calculation",
    "Erdemir converters, described 2016",
    "A 2016 METU thesis describes Level 2 tracking, lime calculated to a basicity of 3.5, sublance correction of the blow model, and Level 2 oxygen and blowing programs. The thesis does not name the vendor. No later public source restates that model set.",
  ],
  [
    "SMS Demag caster Level 2",
    "Dynamic cooling and soft reduction",
    "İsdemir slab caster, 2004 order",
    "The order included Level 2, a dynamic cooling model, quality surveillance, and SMS Demag soft reduction. Commissioning was scheduled for April 2006. No later public source restates the cooling-model name.",
  ],
  [
    "Erdemir Digital Twin",
    "Model not named",
    "Iron production, 2026",
    "The chairman said Digital Twin applications in iron distribution, and Digital Twin modeling in iron production, are lowering temperatures and cost. The release does not name the solver, the units, or the equations.",
  ],
  [
    "Primetals EAF Level 2",
    "Models not named",
    "Tosyalı İskenderun Quantum meltshop",
    "The 2020 order included automated scrap-yard management, charging, oxygen injection, and Level 2 automation. A second Quantum furnace was ordered in 2021. The releases do not name the energy, oxygen, or chemistry models.",
  ],
  [
    "Dynacs 3D and DynaGap",
    "Strand temperature and soft reduction",
    "Tosyalı İskenderun slab caster",
    "The 2020 caster order, repeated in the 2021 capacity expansion, names Dynacs 3D for the temperature profile along the strand and DynaGap Soft Reduction 3D, with the roll gap set from the Dynacs operating points.",
  ],
  [
    "SMS ladle and caster Level 2",
    "Temperature tracking and quality prediction",
    "Tosyalı Sarıseki, ordered 2021",
    "SMS supplied Level 2 for three ladle furnaces and a seven-strand caster: SynReg electrode regulation, refining tracking, slice-by-slice quality prediction, temperature tracking, and cut-length optimization. An ESTAD 2025 abstract says the billet caster started in June 2024. The releases do not call this a solidification model.",
  ],
  [
    "DynaPhase, Dynacs 3D, DynaGap",
    "Solidification, cooling, and soft reduction",
    "Tosyalı Algérie slab caster, ordered 2022",
    "The Algeria caster order names DynaPhase for solidification behavior, Dynacs 3D for the 3D strand temperature profile, and DynaGap Soft Reduction 3D. SteelOrbis reported in May 2024 that the flat-steel facility had started slab production. That note does not restate the model names.",
  ],
  [
    "Primetals cold-mill automation",
    "Gauge control named; mill models not named",
    "Tosyalı Toyo, in service 2017",
    "Primetals supplied the pickling line, tandem cold mill, tinplate annealing line, and temper mill, including electrical equipment and automation. The release names automatic gauge control and does not name a pass-schedule or flatness model.",
  ],
  [
    "SST Temperature AI",
    "Learned temperature model",
    "Çolakoğlu meltshop, from 2022",
    "The models recommend ladle-furnace and secondary-metallurgy exit temperatures and EAF energy from plant history. They are trained on Level 1 and Level 2 signals. They are not a physics solver.",
  ],
  [
    "X-Pact MPM",
    "Microstructure and mechanical properties",
    "Çolakoğlu, ordered January 2025",
    "SMS is supplying the Microstructure Property Model with the cooling and coiler upgrade. The modernized mill was scheduled to go into service in fall 2026. No later public note confirms that the model is in service.",
  ],
  [
    "Erdemir R&D pilots",
    "Physical process simulators",
    "Erdemir R&D Center",
    "The 2025 activity report lists pilot-scale simulators for coking, agglomeration, sintering, melting, rolling, heat treatment, and coating. These are laboratory plants used for grade development. They are not the Level 2 models on the production lines.",
  ],
] as const;

const millPhysics = [
  [
    "Pass schedule",
    "SMS describes X-Pact Pass Schedule Calculation as a physical process model that generates the mill setup. On the Çolakoğlu mill, the SMS Siemag plant article says the pass-schedule model calculates the transfer-bar thickness, and the roughing stand rolls to that thickness in five to seven passes.",
  ],
  [
    "Profile and flatness",
    "SMS describes PCFC as the calculation of optimum setpoints for the CVC plus actuators and the bending system. The Çolakoğlu article names profile and flatness control among the models that set the mill from the material properties.",
  ],
  [
    "Cooling",
    "SMS describes Cooling Section Control as in-bar temperature control over the strip length. The January 2025 release says the existing Cooling Section Control at Çolakoğlu will be upgraded with the new laminar cooling equipment.",
  ],
  [
    "What the record supports",
    "SMS says these models are mathematical and physical, and that they set the mill actuators from the material properties. Çolakoğlu has not published its material cards, adaptation limits, or the equations running on the mill.",
  ],
] as const;

const tosyaliPhysics = [
  [
    "Dynacs 3D",
    "Primetals describes Dynacs 3D as the secondary-cooling system that dynamically calculates and controls the temperature profile along the entire strand. The 2020 İskenderun caster order names it, and the 2021 expansion repeats that description. The 2022 Algeria caster order calls Dynacs 3D a secondary-cooling model that calculates the full 3D temperature profile at any position along the strand and finds the point of final solidification.",
  ],
  [
    "DynaGap Soft Reduction 3D",
    "On the İskenderun caster, Primetals says the roll gap is adjusted during final solidification from the operating points calculated by Dynacs, to reduce center segregation. The Algeria order describes the same system as automatic roll-gap control for dynamic soft reduction.",
  ],
  [
    "DynaPhase",
    "The Algeria caster order names DynaPhase as a thermodynamic phase-transformation model. It uses thermal enthalpy, conductivity, and density to calculate how the liquid steel is composed and how it behaves during solidification. The İskenderun caster orders found for this note do not name DynaPhase.",
  ],
  [
    "Sarıseki billet tracking",
    "SMS Level 2 on the Sarıseki caster tracks quality-relevant parameters slice by slice, predicts quality, tracks temperature, and optimizes cut length. The June 2024 startup note says Level 2 tracks those parameters and writes a casting report for each billet. Neither source publishes a solidification equation.",
  ],
  [
    "What the record supports",
    "The named casting models set cooling and soft-reduction setpoints on the slab casters. Tosyalı has not published the grade cards, cooling curves, or acceptance limits used on those casters. A later company note says the İskenderun caster runs at 2.6 m/min and does not name the models.",
  ],
] as const;

const furnacePhysics = [
  [
    "Burden tracking",
    "SMS describes Advanced Raw Material Tracking as a digital map of material moving through the furnace, built from bulk-material feed models. The stated uses are permeability, stockhouse problems, and the chemistry of charged batches.",
  ],
  [
    "Thermal and chemical control",
    "The Kardemir release says BFXpert was installed for high-precision thermal and chemical control, and that the package covers chemical and thermal control of the blast furnace.",
  ],
  [
    "Hearth models",
    "A 2013 Paul Wurth paper describes a hearth lining model for thermal status and wear, and a hearth liquids model that tracks hot metal and slag from a mass balance of produced and tapped quantities. The Kardemir and İsdemir releases do not say which of these modules were installed.",
  ],
  [
    "Supervision",
    "A 2010 Paul Wurth paper describes control, process, and simulation models together with the SACHEM guidance system. SMS also describes monitoring, simulation, and optimization models. The plant releases do not publish the model equations.",
  ],
] as const;

const notFound = [
  [
    "Erdemir Digital Twin solver",
    "The 2026 results release names Digital Twin modeling in iron production and does not name the software, the furnace, or the physics.",
  ],
  [
    "İsdemir BF1 model list",
    "The 2019 order names BFXpert. The later commissioning notice does not.",
  ],
  [
    "Current Erdemir BOF and caster models",
    "Public notes name Level 1–2 modernization of the steel shop and continuous casting. They do not name the blow model, the cooling model, or the vendor now in service.",
  ],
  [
    "Erdemir hot strip mill models",
    "No public source names the pass-schedule, cooling, or flatness models on the Erdemir hot mills. A March 2026 Primetals release describes a Level 2 upgrade and a Contour and Flatness Optimizer at an unnamed Turkish hot-strip mill. The producer is not named, so that mill is not assigned here.",
  ],
  [
    "Tosyalı EAF models",
    "Primetals names Level 2 automation on the Quantum furnaces and does not name the energy, oxygen, or chemistry models.",
  ],
  [
    "Tosyalı Algérie DRI models",
    "Midrex and Paul Wurth supplied the Algeria DRI modules, and hot DRI is conveyed into the EAF. The production releases do not name a shaft-furnace Level 2 model.",
  ],
  [
    "Tosyalı hot-strip models",
    "No public source names the pass-schedule, cooling, or flatness models on the İskenderun or Algeria hot mills. A March 2026 Primetals release describes a Level 2 upgrade at an unnamed Turkish hot-strip mill, so that mill is not assigned here.",
  ],
  [
    "Tosyalı Toyo coating models",
    "Danieli supplied the galvanizing line and its automation, and reported final acceptance in 2019. The notes name coating control equipment and do not name a furnace or coating simulation.",
  ],
  [
    "DynaPhase on the İskenderun caster",
    "The Algeria caster order names DynaPhase. The İskenderun caster orders name Dynacs 3D and DynaGap and do not name DynaPhase.",
  ],
  [
    "İçdaş process models",
    "Public notes cover Nite-Vision sensor monitoring and the June 2026 Falcon measurement system for oxygen, carbon, and temperature in the EAF. They do not name a furnace, caster, or mill physics model. The 2025 sustainability report describes data analytics and does not name a simulation.",
  ],
  [
    "Çolakoğlu MPM in service",
    "The model was ordered with a mill restart scheduled for fall 2026. No later public note says the upgraded mill, or the property model, has entered service.",
  ],
  [
    "Production casting FEM",
    "Erdemir R&D reports modeling and process simulations for slab quality. The 2025 report does not name the solver, and it does not say the model releases a caster sequence.",
  ],
] as const;

const sources = [
  [
    "Erdemir first-half results, 2026",
    "https://www.erdemir.com.tr/en/corporate/media/press-release/strong-performance-in-the-first-half-of-the-year",
    "Chairman’s statement that Erdemir has entered a Digital Twin era in iron production. The release does not name the model.",
  ],
  [
    "Erdemir activity report, 2025",
    "https://www.erdemir.com.tr/storage/uploads/2026/02/88f63a414833208d0a38324d6df56ecb.pdf",
    "Pilot-scale simulators for coking, sintering, melting, rolling, heat treatment, and coating, and a crane-cabin training simulator.",
  ],
  [
    "Erdemir integrated report, 2024",
    "https://www.erdemir.com.tr/storage/uploads/2025/06/26804cfc8dc5272708c86319ff73b8ca.pdf",
    "Simufact and ANSYS forming, quench, and weld studies; a cold-rolling finite-element model of work-roll deformation; casting-lab process simulations.",
  ],
  [
    "Erdemir integrated report, 2025",
    "https://kap.org.tr/en/api/file/download/4028328d9cc9d32c019d1a42640c1f44",
    "Hot-rolling simulator work in 2025; casting modeling and process simulations; a coke-blend model whose sharing with operations was still planned; digital twins listed among digital-transformation technologies.",
  ],
  [
    "Paul Wurth order, Erdemir and İsdemir, 2019",
    "https://www.aist.org/AIST/aist/AIST/SteelNews/20190521-Press-Release_Paul-Wurth_Erdemir_EN-(2).pdf",
    "New furnaces at Ereğli and İskenderun. The İsdemir scope includes Level 1 automation and BFXpert. The Erdemir furnace scope in that release does not name BFXpert.",
  ],
  [
    "İsdemir BF1 commissioning",
    "https://isdemir.com.tr/en/corporate/media/press-releases/erdemir-and-isdemir-launch-strategic-investments",
    "The new No. 1 furnace entered production. The notice describes monitoring and analysis and does not name BFXpert.",
  ],
  [
    "Kardemir BF5 and BFXpert, 2023",
    "https://www.sms-group.com/press-and-media/press-releases/press-release-detail/sms-group-successfully-digitalizes-kardemirs-blast-furnace-5-with-bfxpert-solution-from-paul-wurth",
    "BFXpert installed for thermal and chemical control. Final acceptance in May 2023.",
  ],
  [
    "BFXpert product note",
    "https://www.sms-group.com/services/bfxpert",
    "Real-time control models; monitoring, simulation, and optimization models; raw-material tracking from burden-feed models.",
  ],
  [
    "BFXpert hearth models, 2013",
    "https://abmproceedings.com.br/en/publications/proceedings-of-the-ironmaking-iron-ore-and-agglomeration-seminars/event/proceedings-of-the-ironmaking-iron-ore-and-agglomeration-seminars/article/blast-furnace-hearth-management",
    "Hearth lining model and hearth liquids mass-balance model in the BFXpert package. The paper is not a Kardemir or İsdemir installation report.",
  ],
  [
    "BFXpert Level 2 paper, 2010",
    "https://abmproceedings.com.br/en/article/bfxperttm-the-benefits-of-paul-wurths-integrated-blast-furnace-level-2-system",
    "Control, process, and simulation models integrated with SACHEM operator guidance.",
  ],
  [
    "Primetals magazine, 2015",
    "https://doczz.net/doc/1843261/creating-the-future-of-metals-as-one",
    "Erdemir BF1 and BF2 Level 2 work announced, and İsdemir BF3 and BF4 reported on the same Level 2. The models are not named.",
  ],
  [
    "Erdemir BOF thesis, 2016",
    "https://open.metu.edu.tr/bitstream/handle/11511/25671/index.pdf",
    "Plant description of Erdemir converter Level 2: flux calculation, blow-model correction from the sublance, and oxygen and lance programs.",
  ],
  [
    "İsdemir converters and slab caster, 2004",
    "https://www.aist.org/sms-demag-to-supply-converters-and-slab-caster-for-isdemir",
    "Level 2 for the steel plant, and caster Level 2 with a dynamic cooling model and soft reduction.",
  ],
  [
    "Çolakoğlu hot strip mill article",
    "https://doczz.net/doc/1865412/hot-strip-from-istanbul",
    "SMS Siemag plant article. X-Pact Level 2 process models named as pass schedule calculation, profile and flatness control, and cooling section control.",
  ],
  [
    "SMS hot-strip references",
    "https://www.sms-group.com/flexible-high-performance-plants-545/download",
    "Çolakoğlu received the complete X-Pact package. Commissioning is dated June 2010. The brochure describes PSC, PCFC, and CSC as mathematical and physical models in that package.",
  ],
  [
    "SMS hot-mill process automation",
    "https://www.sms-group.com/services/process-automation-for-hot-flat-rolling-mills-for-steel-and-copper",
    "PSC as a physical setup model; PCFC setpoints for CVC and bending; Cooling Section Control as in-bar temperature control; MPM as microstructure and strip-property calculation.",
  ],
  [
    "Çolakoğlu strip-guidance upgrade, 2024",
    "https://www.sms-group.com/press-and-media/press-releases/press-release-detail/sms-groups-advanced-technology-upgrade-ensures-unparalleled-rolling-stability-and-high-quality-strip-production-at-colakoglu-metalurji",
    "Centerline control and finishing-mill cameras. The release dates SMS commissioning of the mill to 2011 and gives finished strip width as 800 to 1,650 mm.",
  ],
  [
    "Çolakoğlu cooling upgrade order, 2025",
    "https://www.sms-group.com/press-and-media/press-releases/press-release-detail/sms-group-to-upgrade-hot-strip-mill-at-colakoglu-and-expand-product-portfolio-to-include-wear-resistant-steel-grades",
    "Existing Cooling Section Control to be upgraded, and MPM to be supplied. Service was scheduled for fall 2026.",
  ],
  [
    "Tosyalı Quantum order, 2020",
    "https://www.primetals.com/en/news/tosyali-orders-eaf-quantum-electric-arc-furnace-secondary-metallurgy-and-continuous-slab-caster-from-primetals-technologies/",
    "Level 2 automation, scrap-yard management, charging, and oxygen injection. Metallurgical models are not named.",
  ],
  [
    "Tosyalı ladle furnaces and caster, 2021",
    "https://www.sms-group.com/insights/all-insights/tosyali-orders-three-ladle-furnaces-and-a-seven-strand-high-speed-combi-caster",
    "Level 2 refining tracking, SynReg electrode regulation, temperature tracking, slice-by-slice quality prediction, and cut-length optimization.",
  ],
  [
    "Tosyalı second Quantum furnace, 2021",
    "https://www.primetals.com/en/news/primetals-technologies-to-supply-second-eaf-quantum-electric-arc-furnace-and-expand-recently-ordered-slab-caster-capacity-for-tosyali-in-turkey/",
    "Second Quantum furnace and slab-caster expansion at İskenderun. Dynacs 3D and DynaGap Soft Reduction 3D are named again.",
  ],
  [
    "Tosyalı Algérie slab caster, 2022",
    "https://www.primetals.com/en/news/tosyali-holding-orders-second-slab-caster-from-primetals-technologies/",
    "Bethioua slab caster with Level 2. DynaPhase, Dynacs 3D, and DynaGap Soft Reduction 3D are named.",
  ],
  [
    "Tosyalı Algérie slab production, 2024",
    "https://www.steelorbis.com/steel-news/latest-news/tosyali-algerie-commissions-new-flat-steel-facility-begins-slab-production-1342231.htm",
    "The Algeria flat-steel facility was commissioned and slab production had started. The note does not name the caster models.",
  ],
  [
    "Tosyalı Sarıseki billet caster, ESTAD 2025",
    "https://submit.m-n.marketing/event/65/contributions/5308/",
    "SMS abstract: the Sarıseki billet caster started in June 2024, and Level 2 tracks casting parameters and writes a report for each billet.",
  ],
  [
    "Tosyalı Toyo cold-rolling complex, 2017",
    "https://www.primetals.com/en/news/tosyali-toyo-starts-sheet-production-with-cold-rolling-complex-supplied-by-primetals-technologies/",
    "PL-TCM, tinplate annealing, and temper mill in service, with automation and automatic gauge control. Mill process models are not named.",
  ],
  [
    "Tosyalı Toyo galvanizing order, 2015",
    "https://www.dca.it/en/news/danieli-wean-united-signed-the-contract-for-the-new-hdgl-for-tosyali-toyo-turkey_12_5.htm",
    "Danieli Automation was to supply the line electrics and automation. A coating model is not named.",
  ],
  [
    "Tosyalı Toyo galvanizing line, 2019",
    "https://www.danieli.com/en/news-media/news/continuous-galvanizing-line-completed-tosyali-toyo-turkey_37_400.htm",
    "Final acceptance of the Danieli galvanizing line. A coating simulation is not named.",
  ],
  [
    "Tosyalı sustainability report, 2022",
    "https://www.tosyaliholding.com.tr/uploads/file/7530db1580559e23ee5c7e5106f4bb3e-1714130666562.pdf",
    "R&D product-development simulation and modeling, and VR training for maintenance tasks. No production solver is named.",
  ],
  [
    "Tosyalı Holding magazine, issue 40",
    "https://www.tosyaliholding.com.tr/uploads/file/e6f584046c8fe532d7dfbecd05eb2418-1717742062918.pdf",
    "İskenderun slab casting described at 2.6 m/min, with a digitized mold and segment system. The note does not name Dynacs.",
  ],
  [
    "Midrex on Tosyalı Algérie DRI, 2026",
    "https://www.midrex.com/press-releases/tosyali-algerie-sets-new-world-dri-production-record-in-2025-with-second-module-first-tosyali-dri-module-also-ranks-3rd-globally/",
    "Module 2 produced 2.43 million tonnes of DRI in 2025. Hot DRI is conveyed into the EAF. A DRI process model is not named.",
  ],
  [
    "Çolakoğlu temperature models",
    "https://www.heraeus-electro-nite.com/dam/jcr:b87cb418-9ad0-4bf5-82a4-9e77f032abba/2-july-042-049-digtrans-aist-ai-driven-temperature-control-in-secondary-metallurgy.pdf",
    "SST Temperature AI deployed at the Çolakoğlu meltshop from mid-2022, trained on plant signals.",
  ],
  [
    "Primetals Turkish hot-strip upgrade, 2026",
    "https://www.primetals.com/en/news/primetals-technologies-modernization-of-automation-systems-boosts-reliability-at-hot-strip-mill-in-t-rkiye/",
    "Final acceptance of a Level 2 upgrade and Contour and Flatness Optimizer. The steel producer is not named.",
  ],
  [
    "İçdaş Nite-Vision, 2024",
    "https://www.heraeus-electro-nite.com/tr/electro-nite-at-a-glance/news/nite-vision/",
    "Sensor monitoring and temperature, oxygen, and hydrogen tracking. The note does not describe a process simulation.",
  ],
  [
    "İçdaş Falcon measurement, 2026",
    "https://www.steelradar.com/en/haber/automated-measurement-system-commissioned-at-icdass-canakkale-plant-in-cooperation-with-heraeus-electro-nite/",
    "Unmanned EAF measurement of oxygen, carbon, and temperature.",
  ],
  [
    "İçdaş sustainability report, 2025",
    "https://www.icdas.com.tr/uploads/attachments/ICDAS%20S%C3%BCrd%C3%BCr%C3%BClebilirlik%20Raporu%202025.pdf",
    "Digital transformation described as data, analytics, and a longer-term AI operating model. No process simulator is named.",
  ],
] as const;

export function SteelSimulator() {
  return (
    <div className="grid min-w-0 gap-6 [&>section]:min-w-0">
      <Section kicker="Simulator · steel production, public record">
        <Lede>
          Steelmakers do not publish an internal simulation inventory. What can
          be checked from company reports, vendor releases, and plant papers is
          narrower than a full works model. The physics that is clearly tied to
          a running mill is the hot-strip model set on the Çolakoğlu line. The
          blast-furnace package that a public source places in service is
          BFXpert at Kardemir. Erdemir has said it now uses Digital Twin
          modeling in iron production, and that release does not name the
          model. On the Tosyalı route, the named production physics is slab
          casting: Dynacs 3D and DynaGap on the İskenderun caster, and
          DynaPhase with the same cooling and soft-reduction models on the
          Algeria caster order.
        </Lede>
        <Facts
          items={[
            ["X-Pact", "hot-mill process models at Çolakoğlu"],
            ["BFXpert", "blast-furnace Level 2 in service at Kardemir"],
            ["Dynacs 3D", "named cooling model on the Tosyalı slab casters"],
            ["2026", "Erdemir Digital Twin named for iron production"],
          ]}
        />
        <Caption>
          The notes below cover the integrated and EAF producers on this page,
          plus Kardemir where a furnace Level 2 package is publicly confirmed
          in service. Planning figures on the Digital twin tab are separate
          works models. They are not these plant systems.
        </Caption>
      </Section>

      <Section kicker="What is in place">
        <Table
          head={[
            "Tool",
            "Physics",
            "Where it sits",
            "What the public record says",
          ]}
          rows={inventory}
          mono={1}
        />
      </Section>

      <Section kicker="Production physics · hot-strip models at Çolakoğlu">
        <Lede>
          SMS supplied the Çolakoğlu hot strip mill with the complete X-Pact
          electrical and automation package. The SMS reference list dates
          commissioning to June 2010. A later SMS release dates commissioning
          to 2011. The plant article names three mathematical-physical models:
          pass schedule calculation, profile and flatness control, and cooling
          section control. In January 2025 SMS wrote that Çolakoğlu relies on
          X-Pact process models, and that the existing Cooling Section Control
          would be upgraded with the new cooling equipment.
        </Lede>
        <Table
          head={["Part of the model", "What is solved"]}
          rows={millPhysics}
          mono={1}
        />
        <Caption>
          Before delivery, SMS tested the automation against a real-time
          simulation of the mill mechanics, drives, and rolling process. That
          Plug &amp; Work run was a commissioning test. The models that set the
          mill in production are the Level 2 process models.
        </Caption>
      </Section>

      <Section kicker="Production physics · blast-furnace Level 2">
        <Lede>
          BFXpert is the Paul Wurth Level 2 package for blast-furnace control.
          SMS says it was installed on Kardemir BF5, with final acceptance in
          May 2023. The 2019 order for the new İsdemir No. 1 furnace included
          the same package. That furnace has since entered production. The
          commissioning notice does not name BFXpert.
        </Lede>
        <Table
          head={["Part of the model", "What is solved"]}
          rows={furnacePhysics}
          mono={1}
        />
        <Caption>
          The hearth-model paper and the 2010 BFXpert paper describe the
          package. They are not installation reports for Kardemir or İsdemir.
        </Caption>
      </Section>

      <Section kicker="Production physics · Tosyalı slab casters">
        <Lede>
          Tosyalı does not publish an internal simulation inventory. The
          physics that vendor orders tie to its casters is the slab-casting
          model set. Primetals named Dynacs 3D and DynaGap Soft Reduction 3D
          on the İskenderun two-strand caster ordered in 2020 and expanded in
          2021. The 2022 order for the Bethioua caster in Algeria names
          DynaPhase, Dynacs 3D, and DynaGap, and says that machine has the
          same design as the İskenderun caster. SteelOrbis reported in May
          2024 that the Algeria flat-steel facility had started slab
          production. Tosyalı’s own 2024 magazine note says the İskenderun
          caster reaches 2.6 m/min.
        </Lede>
        <Table
          head={["Part of the model", "What is solved"]}
          rows={tosyaliPhysics}
          mono={1}
        />
        <Caption>
          The Quantum furnace orders name Level 2 automation and do not name
          the furnace models. Primetals describes an EAF Optimizer on its
          product pages. That product page is not an installation record for
          İskenderun. Sarıseki Level 2 is a tracking and quality-prediction
          system on the ladle furnaces and the billet caster.
        </Caption>
      </Section>

      <Section kicker="Converter practice described in 2016">
        <Lede>
          A 2016 METU thesis describes the Erdemir converters as 120-tonne
          vessels whose tracking and calculations run on Level 2. Lime is
          calculated to a basicity of 3.5. At about 81 percent of the blow, a
          sublance measurement corrects the blow model for end temperature and
          carbon. Level 2 also selects the oxygen-flow and lance-height
          program for the grade. This is a plant description from that thesis.
          The vendor and the current model are not named in a later public
          source found for this note.
        </Lede>
      </Section>

      <Section kicker="R&D and project models">
        <Cards
          items={[
            {
              title: "Erdemir pilot simulators",
              body: "The R&D Center runs pilot-scale simulators for coking, agglomeration, sintering, melting, rolling, heat treatment, and coating. In 2024 the hot-rolling simulator ran 258 trials for plate, pipe, and long products. The 2025 report continues grade and process work on that hot-rolling simulator, and on cold-rolled and coated products.",
            },
            {
              title: "Simufact and ANSYS",
              body: "The 2024 integrated report says computational studies of deep drawing, Nakajima forming, a quenching unit, and butt welding used Simufact and ANSYS. Those are R&D calculations. The report does not place them on a production line.",
            },
            {
              title: "Cold-rolling finite element model",
              body: "The same 2024 report says a finite-element model of cold rolling was developed, and that work-roll surface deformation in contact with the strip was calculated. The solver is not named, and the model is not described as the cold-mill Level 2.",
            },
            {
              title: "Casting and coke models",
              body: "Erdemir R&D reports modeling and process simulations used to anticipate process deviations and improve slab quality. The solver is not named. In 2025 a coke-blend model was developed to predict coke products and coke quality. The report said the model would be shared with operations and purchasing, with data additions through 2026.",
            },
            {
              title: "Temperature AI at Çolakoğlu",
              body: "SST Temperature AI has been in the Çolakoğlu meltshop since mid-2022. It recommends exit temperatures and EAF energy from historical Level 1 and Level 2 signals. It is a learned model used in production temperature control.",
            },
            {
              title: "Training simulators",
              body: "The 2025 Erdemir activity report says a cabin-controlled crane simulator was commissioned for operator training. That simulator teaches crane handling. It is not a model of the meltshop or the mill.",
            },
            {
              title: "Tosyalı R&D modeling",
              body: "The 2022 sustainability report says the Osmaniye R&D Center works on product-development simulation studies and modeling. The report does not name the solver, and it does not place that work on a caster or a mill.",
            },
            {
              title: "Tosyalı VR training",
              body: "The same 2022 report says Tosyalı Academy used a VR app for plant tours and for simulated training in crane handling, firefighting, and work at height. Two maintenance lessons were commissioned: looper-roll replacement in the rolling shop, and fitting couplings on ERW coated lines. These are training simulators.",
            },
            {
              title: "Tosyalı Toyo line control",
              body: "The Toyo cold-rolling complex started sheet production in 2017 with Primetals automation and automatic gauge control. Danieli reported final acceptance of the galvanizing line in 2019. Neither note names a rolling or coating simulation.",
            },
          ]}
        />
      </Section>

      <Section kicker="Not found in public sources">
        <Table head={["Process", "What is missing"]} rows={notFound} mono={1} />
        <Caption>
          Vendor pages describe Primetals, SMS, Danieli, and Paul Wurth Level 2
          models in general. A general product page is not evidence that a
          named Turkish plant runs that model.
        </Caption>
      </Section>

      <Section kicker="Sources">
        <div className="mt-8 grid border-b border-line">
          {sources.map(([name, href, note]) => (
            <div
              key={href}
              className="grid min-w-0 gap-1 border-t border-line py-3 sm:grid-cols-[16rem_minmax(0,1fr)] sm:gap-6"
            >
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-[0.75rem] tracking-[-0.015rem] break-words text-accent uppercase hover:underline"
              >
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
