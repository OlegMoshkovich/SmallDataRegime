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
    "QForm Extrusion",
    "Coupled thermo-mechanical FEM",
    "Production die release",
    "ASAŞ states that every profile is simulated before the die is cut. An April 2026 die-shop posting still assigns QForm flow analysis to the die designers.",
  ],
  [
    "ANSYS",
    "Structural and thermal FEA",
    "R&D analysis",
    "Named by ASAŞ in a 2019 R&D capability note, next to QForm and SolidWorks. No public source says it runs a production line.",
  ],
  [
    "SolidWorks",
    "CAD, with simulation add-ins",
    "Die and product design",
    "Required for die designers. The public record does not say which SolidWorks simulation modules are used.",
  ],
  [
    "JMatPro",
    "CALPHAD metallurgical model",
    "Alloy development projects",
    "MARBEL assigned JMatPro to ASAŞ for a 6xxx battery-housing alloy, then QForm to approve the extrusion die. A SALIENT consortium note described the same sequence; that page now returns 404.",
  ],
  [
    "ANSYS Twin Builder",
    "CFD reduced-order furnace model",
    "RETROFEED demo, 2019–2023",
    "A melting-furnace digital twin was built, tested, and validated on the ASAŞ furnace. Public reports do not say it still runs day-to-day production.",
  ],
  [
    "Thermodynamic models",
    "Metallurgical process simulation",
    "ZinAL scrap project, to 2024",
    "ASAŞ reports metallurgical modelling and thermodynamic simulation for zinc removal from scrap. The output was a demo unit.",
  ],
  [
    "Milltec Level 2",
    "Cold-mill pass and gauge models",
    "Cold rolling production",
    "PSI reports Milltec as the cold-mill Level 2. Model updates can change the number of passes. Public sources do not describe that model as a rolling FEM.",
  ],
] as const;

const qformPhysics = [
  [
    "Metal flow",
    "Published QForm extrusion work treats the billet as an incompressible rigid-viscoplastic continuum and neglects elastic strain in the metal. The solver follows velocity, strain rate, and temperature as the metal splits through ports, welding chambers, and bearings.",
  ],
  [
    "Die and tooling",
    "The die set undergoes small elastic-plastic deformation. Contact pressure from the aluminium deflects the bearing, and that deflection feeds back into the flow. Bearing angles of a few arc-minutes can change the exit speed.",
  ],
  [
    "Heat",
    "Friction and plastic work heat the profile. Heat leaves into the die, container, and ram. Exit temperature and the speed balance across a multi-hole die are part of the result.",
  ],
  [
    "Welds and shape",
    "Hollow profiles form longitudinal seam welds where streams rejoin. The simulation also predicts bending, twist, and the length of the billet-to-billet charge weld.",
  ],
  [
    "What it is used for",
    "Before steel is cut, the die shop checks fill, flow balance, weld quality, exit temperature, press load, and profile shape, then changes ports, feeders, or bearings and runs the case again.",
  ],
] as const;

const notFound = [
  [
    "Direct-chill billet casting",
    "ASAŞ casts 6–14 inch billets and ultrasonically inspects them. MARBEL and SALIENT both used DC casting after alloy work. No public source names a solidification or casting FEM package on that line.",
  ],
  [
    "Hot rolling and foil",
    "The flat-rolling plant has a cold mill with gauge and flatness control. No public source names a hot-mill, foil-mill, or twin-roll-casting FEM used to release a production schedule.",
  ],
  [
    "Foundry casting",
    "An April 2026 metallurgy posting asks for gravity, low-pressure, and sand casting experience and for reading simulation results. It does not name MAGMA, ProCAST, or another solver.",
  ],
  [
    "Furnace twin after RETROFEED",
    "The project closed in October 2023. The 2024 sustainability report describes painted-scrap use, the oxygen equipment, and the delacquering system. It does not say the digital twin is still in production use.",
  ],
  [
    "Die-shop value stream",
    "A 2025 TÜBİTAK 2209-B student project announced a digital-twin-supported value stream map of extrusion die production. That is a process map. It was not reported as a physics solver or as plant software.",
  ],
] as const;

const sources = [
  [
    "ASAŞ extrusion facility",
    "https://www.asastr.com/production-facilities-/aluminium-extrusion-production-facility/",
    "QForm before die manufacture, and the claim that trials are no longer required.",
  ],
  [
    "ASAŞ R&D centre",
    "https://www.asastr.com/rd/",
    "The R&D centre uses test and simulation capability for profiles and flat-rolled products. The page does not name the solvers.",
  ],
  [
    "ASAŞ Shift2Rail note, 2019",
    "https://rail-research.europa.eu/wp-content/uploads/2019/02/12.-Asa%C5%9F.pdf",
    "R&D simulation tools listed as ANSYS, QForm, and SolidWorks. Die production described as CAD/CAM/CAE.",
  ],
  [
    "ASAŞ die-design posting, 2026",
    "https://www.kariyer.net/is-ilani/asas-aluminyum-kalip-tasarim-uzmani-4330636",
    "Die designers run QForm flow analysis. QForm or HyperXtrude experience is preferred. The same posting still lists die correction after trial production.",
  ],
  [
    "ASAŞ metallurgy posting, 2026",
    "https://www.kariyer.net/is-ilani/asas-aluminyum-metalurji-ve-malzeme-muhendisi-4371160",
    "Foundry work covers gravity, low-pressure, and sand casting, and asks the engineer to interpret simulation and analysis. No solver is named.",
  ],
  [
    "QForm Extrusion method",
    "https://qform3d.com/software/extrusion-design-and-simulation",
    "Coupled flow, die deflection, seam welds, charge welds, and profile distortion.",
  ],
  [
    "QForm extrusion model study",
    "https://pmc.ncbi.nlm.nih.gov/articles/PMC12250970/",
    "A published QForm extrusion study treats the metal as rigid-viscoplastic and couples flow to die strain and temperature. It is not an ASAŞ paper.",
  ],
  [
    "MARBEL ASAŞ partner page",
    "https://marbel-project.eu/project/asas/",
    "JMatPro for the 6xxx alloy, QForm to approve the extrusion die, then DC casting and homogenization.",
  ],
  [
    "MARBEL D5.4 abstract",
    "https://marbel-project.eu/download/d5-4-optimized-profile-geometry-abstract/",
    "Battery-housing profile work included design simulations and metallurgical simulations. The abstract does not name the codes.",
  ],
  [
    "SALIENT alloy paper, 2025",
    "https://doi.org/10.1007/978-3-031-80676-6_51",
    "ASAŞ authors report a modified 6063 alloy, DC cast, homogenized, extruded, and tested for crash performance. The abstract does not name JMatPro or QForm.",
  ],
  [
    "RETROFEED final reporting",
    "https://cordis.europa.eu/project/id/869939/reporting",
    "ASAŞ digital twin and decision-support system tested and validated on the demo furnace.",
  ],
  [
    "Furnace twin paper, 2021",
    "https://doi.org/10.5281/zenodo.5897239",
    "CFD cases reduced to an ANSYS Twin Builder model of combustion, melting, and dross.",
  ],
  [
    "ASAŞ sustainability report, 2024",
    "https://www.asastr.com/sites/1/upload/files/ASAS_Corporate_Sustainability_2024-2356.pdf",
    "RETROFEED hardware and scrap use; ZinAL thermodynamic simulation; a water digital twin still at application stage.",
  ],
  [
    "PSImetals at ASAŞ, 2021",
    "https://www.asastr.com/sites/1/upload/files/Alpay_Eksi_PSI-2190.pdf",
    "Milltec is the cold-mill Level 2. Model updates can change the number of rolling passes.",
  ],
  [
    "ASAŞ cold mill",
    "https://www.asasaluroll.com.tr/uretim/soguk-hadde/",
    "Six-high CVC cold mill with entry and exit gauge control and an ABB flatness roll.",
  ],
  [
    "Die value-stream project, 2025",
    "https://tr.linkedin.com/posts/ka%C4%9Fan-g%C3%BCnd%C3%BCz-638a9b246_t%C3%BCbitak-2209b-dijitalikiz-activity-7315442952124678144-Ec9x",
    "Student announcement of a TÜBİTAK 2209-B digital-twin value stream map for extrusion die production.",
  ],
] as const;

export function AluminumSimulator() {
  return (
    <div className="grid min-w-0 gap-6 [&>section]:min-w-0">
      <Section kicker="Simulator · ASAŞ Alüminyum, public record">
        <Lede>
          ASAŞ does not publish an internal simulation inventory. What can be
          checked from the company site, project reports, and die-shop postings
          is narrower than a full plant model. The physics-based simulation that
          is clearly in the production path is extrusion: every new profile is
          run in QForm before the die is manufactured.
        </Lede>
        <Facts
          items={[
            ["QForm", "named production extrusion solver"],
            ["FEM", "coupled flow, heat, and die deflection"],
            ["Each die", "simulated before the steel is cut"],
            ["2019–23", "furnace CFD twin, validated on the demo"],
          ]}
        />
        <Caption>
          ASAŞ is a downstream producer in Akyazı: billet casting, extrusion,
          flat rolling, foil, and surface treatment. The notes below separate
          what is used to release production work from what was built for R&D or
          a finished EU project.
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

      <Section kicker="Production physics · QForm on the extrusion die">
        <Lede>
          QForm Extrusion is a finite-element process model. ASAŞ says the die
          shop analyses each profile before manufacture and that this removed
          the need for die trials. That is an engineering release step for
          production dies. An April 2026 die-design posting still assigns QForm
          flow analysis to the die shop, and it also lists technical support for
          die correction after trial production.
        </Lede>
        <Table
          head={["Part of the model", "What is solved"]}
          rows={qformPhysics}
          mono={1}
        />
        <Caption>
          The metal model used in published QForm extrusion work treats the
          aluminium as an incompressible rigid-viscoplastic continuum and
          neglects elastic strain in the metal. Flow, die deformation, and
          temperature are solved together. ASAŞ has not published its own
          material cards, friction values, or acceptance limits.
        </Caption>
      </Section>

      <Section kicker="R&D and project models">
        <Cards
          items={[
            {
              title: "ANSYS and SolidWorks",
              body: "ASAŞ listed both, with QForm, as R&D analysis tools in 2019. Die designers are still hired for SolidWorks. These are design and analysis seats. They are not shown as the system that releases a press campaign.",
            },
            {
              title: "JMatPro",
              body: "In MARBEL, ASAŞ planned to design a 6xxx battery-housing alloy with JMatPro, a CALPHAD model of phases, solidification, and properties, then approve the die in QForm. The project ran from 2021 to March 2025. The public D5.4 abstract mentions metallurgical simulations and does not name the code. A SALIENT note described the same JMatPro-then-QForm sequence; that consortium page now returns 404. ASAŞ authors later published the SALIENT 6063 alloy work without naming either solver.",
            },
            {
              title: "Furnace digital twin",
              body: "RETROFEED built a reduced-order model from CFD of the melting furnace: burner combustion, heat transfer, melting, and dross. Inputs included fuel, air, charge mass, scrap share, contamination, and oxygen. The twin and its decision support were validated on the ASAŞ furnace during the project.",
            },
            {
              title: "Scrap thermodynamics",
              body: "The ZinAL project used metallurgical modelling and thermodynamic simulation to evaporate zinc from 7xxx scrap and furnace residues. ASAŞ completed it in 2024 with a low-pressure demo unit.",
            },
            {
              title: "HyperXtrude",
              body: "The 2026 die-design posting prefers experience with QForm or HyperXtrude. The listed duty is QForm flow analysis. HyperXtrude is not confirmed as the solver ASAŞ runs.",
            },
            {
              title: "Water digital twin",
              body: "The 2024 report describes a planned TÜBİTAK application for an AI and digital-twin platform covering water recovery and footprint. That platform was not reported as operating.",
            },
          ]}
        />
      </Section>

      <Section kicker="Not found in public sources">
        <Table head={["Process", "What is missing"]} rows={notFound} mono={1} />
        <Caption>
          University papers have reused ASAŞ die geometry and press measurements
          in DEFORM and Simufact, and have used ASAŞ weld samples to check QForm
          seam-weld criteria. Those studies do not show that ASAŞ runs DEFORM or
          Simufact in production.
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
