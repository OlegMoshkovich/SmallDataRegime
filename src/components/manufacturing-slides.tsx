"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

type Slide = {
  kicker: string;
  title: string;
  content: ReactNode;
  takeaway: string;
};

type DeckId = "industry" | "asas";

function Label({ children }: { children: ReactNode }) {
  return <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">{children}</p>;
}

function Bullets({ items, accent = false }: { items: readonly string[]; accent?: boolean }) {
  return (
    <ul className="mt-2 grid gap-2">
      {items.map((item) => (
        <li key={item} className="flex gap-2 text-sm leading-relaxed text-faint lg:text-[0.95rem]">
          <span className={`mt-2 size-1 shrink-0 ${accent ? "bg-accent" : "bg-muted"}`} aria-hidden />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Box({ label, children, accent = false }: { label: string; children: ReactNode; accent?: boolean }) {
  return (
    <div className={`border bg-surface p-4 ${accent ? "border-accent/40" : "border-line"}`}>
      {accent ? (
        <p className="flex items-center gap-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-accent uppercase">
          <span className="size-1.5 bg-accent" aria-hidden />
          {label}
        </p>
      ) : (
        <Label>{label}</Label>
      )}
      {children}
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="bg-surface px-4 py-4">
      <p className="text-2xl tracking-[-0.03em] lg:text-3xl">{value}</p>
      <p className="mt-1 text-sm leading-snug text-faint">{label}</p>
    </div>
  );
}

const chain = [
  ["Mine", "Bauxite ore", "Fleet and geology"],
  ["Refinery", "Alumina (Bayer)", "Continuous chemistry"],
  ["Smelter", "Primary aluminium", "Electrochemistry, 24/7"],
  ["Casthouse", "Slabs and billets", "First unit with an ID"],
  ["Rolling / extrusion", "Coils and profiles", "Discrete customer orders"],
] as const;

const levels = [
  ["L4", "Business", "ERP, maintenance, planning, energy, sustainability", "Days to months"],
  ["L3", "Operations", "MES, historian, LIMS, mine fleet, mass balance", "Minutes to shifts"],
  ["L2", "Supervision", "DCS, advanced control, pot control, mill Level 2", "Seconds"],
  ["L1", "Control", "PLCs, drives, safety systems", "Milliseconds"],
] as const;

const industrySlides: readonly Slide[] = [
  {
    kicker: "01 · The business",
    title: "An integrated aluminium producer turns rock into rolled metal",
    content: (
      <div className="grid gap-6">
        <div className="grid gap-px border border-line bg-line sm:grid-cols-5">
          {chain.map(([stage, output, nature], index) => (
            <div key={stage} className="bg-surface px-4 py-4">
              <p className="font-mono text-[0.7rem] text-muted">{String(index + 1).padStart(2, "0")}</p>
              <p className="mt-1 font-mono text-[0.8rem] tracking-[-0.015rem] uppercase">{stage}</p>
              <p className="mt-2 text-sm text-foreground">{output}</p>
              <p className="mt-1 text-sm text-faint">{nature}</p>
            </div>
          ))}
        </div>
        <div className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          <Stat value="4–5 t → 2 t → 1 t" label="Bauxite to alumina to aluminium" />
          <Stat value="≈14 MWh" label="Electricity per tonne of aluminium" />
          <Stat value="30–40%" label="Share of smelter cash cost that is power" />
          <Stat value="5–7 years" label="A pot runs non-stop before relining" />
        </div>
      </div>
    ),
    takeaway:
      "Five very different operations under one company. Each stage does different physics, on a different clock, and that shapes everything about its systems.",
  },
  {
    kicker: "02 · The architecture",
    title: "It never runs on one system, and that is by design",
    content: (
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="border border-line">
          <div className="grid grid-cols-[3rem_minmax(0,1fr)_7rem] bg-[#f4f3f2] px-4 py-2 font-mono text-[0.7rem] text-muted uppercase">
            <span>Level</span>
            <span>Systems</span>
            <span className="text-right">Clock</span>
          </div>
          {levels.map(([level, name, systems, clock]) => (
            <div key={level} className="grid grid-cols-[3rem_minmax(0,1fr)_7rem] items-start gap-2 border-t border-line px-4 py-3">
              <span className="font-mono text-[0.8rem]">{level}</span>
              <span className="text-sm text-faint">
                <span className="text-foreground">{name}.</span> {systems}
              </span>
              <span className="text-right font-mono text-[0.7rem] text-muted uppercase">{clock}</span>
            </div>
          ))}
          <p className="border-t border-line px-4 py-3 text-sm text-faint">
            A DMZ separates the business network (L4) from the control network (L1–L3). This is the Purdue model and ISA-95.
          </p>
        </div>
        <Box label="Why not one ERP for everything">
          <Bullets
            items={[
              "Different physics: fleets, chemistry, electrochemistry, and discrete orders need different models.",
              "Different clocks: a pot controller acts every second, ERP thinks in month-end closes.",
              "Safety first: control must keep running when IT is down, so OT is segmented.",
              "Specialists win each layer: DCS, metals MES, and pot-control vendors.",
              "Acquisitions and JVs bring their own systems, and swapping plant control is risky.",
            ]}
          />
        </Box>
      </div>
    ),
    takeaway:
      "The typical shape is one tier-1 ERP (usually SAP S/4HANA) across the company, with specialist MES, historians, and control systems at each plant.",
  },
  {
    kicker: "03 · The data",
    title: "Data flows up and down the levels, and breaks in predictable places",
    content: (
      <div className="grid gap-6 md:grid-cols-2">
        <Box label="How one order flows">
          <Bullets
            items={[
              "Plan goes down: ERP order → MES schedule → Level 2 recipe and pass schedule → machines.",
              "Actuals come up: historian tags, lab results, and MES confirmations close the order and the cost.",
              "The historian is the bridge: it records at control speed and keeps data for years.",
              "Genealogy: from the first slab or billet, every unit has an ID and a parent-child record.",
            ]}
          />
        </Box>
        <Box label="Where it breaks" accent>
          <Bullets
            accent
            items={[
              "The blend boundary: bauxite, alumina, and liquid metal mix, so upstream traceability is by mass and time only.",
              "Late lab results: bath and metal chemistry arrive hours after sampling.",
              "Text that never reaches a table: shift logs and maintenance notes rarely link to the tags they describe.",
              "Cryptic tag names: hundreds of thousands of signals that need plant knowledge to interpret.",
              "Cost at the wrong grain, and many copies of the truth across historian, MES, lab, and ERP.",
            ]}
          />
        </Box>
      </div>
    ),
    takeaway:
      "Most of the value is locked in the gaps between systems: joining tags, lab results, logs, and ERP records is still done by people and spreadsheets.",
  },
  {
    kicker: "04 · The smelter",
    title: "The smelter is the heart, and the hardest control problem",
    content: (
      <div className="grid gap-6">
        <div className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          <Stat value="300–600 kA" label="Line current through hundreds of pots in series" />
          <Stat value="950–960 °C" label="Bath temperature, a few degrees above freezing" />
          <Stat value="≈1 s" label="How often each pot controller acts" />
          <Stat value="Hours" label="Without power before pots start to freeze and can be lost" />
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Box label="The pot control loop">
            <Bullets
              items={[
                "Read current and voltage on every pot, about once a second.",
                "Estimate alumina and anode distance from pot resistance.",
                "Feed alumina in small shots and move the anode beam to hold heat balance.",
                "Protect against anode effects, which waste energy and emit PFCs.",
              ]}
            />
          </Box>
          <Box label="Who decides what, and when">
            <Bullets
              items={[
                "Every second: pot controller.",
                "Every few minutes: SCADA and operators watching alarms.",
                "Each shift: potroom MES builds tapping and anode-change lists.",
                "Daily to monthly: lab, engineers, MES, and ERP track efficiency, energy, and cost.",
              ]}
            />
          </Box>
        </div>
      </div>
    ),
    takeaway:
      "Small gains in current efficiency, energy per tonne, and pot life are worth millions a year, which is why the potline is where AI pays off first.",
  },
  {
    kicker: "05 · AI agents",
    title: "Where AI agents deliver value for operators today",
    content: (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Box label="Process and potline" accent>
          <Bullets
            accent
            items={[
              "Pot-health agents that read historian tags, bath lab results, and shift logs to flag sick pots early.",
              "Refinery copilots recommending digestion and caustic setpoints.",
            ]}
          />
        </Box>
        <Box label="Maintenance and reliability" accent>
          <Bullets
            accent
            items={[
              "Correlate vibration and thermal alerts with maintenance history and draft work orders.",
              "Predictive maintenance for cranes, rectifiers, and fume treatment.",
            ]}
          />
        </Box>
        <Box label="Quality and genealogy" accent>
          <Bullets
            accent
            items={[
              "Coil-quality agents that trace defects back through rolling passes, cast, and chemistry.",
              "Order-to-certificate agents validating lab tests and genealogy before shipment.",
            ]}
          />
        </Box>
        <Box label="Planning and scheduling" accent>
          <Bullets
            accent
            items={[
              "Mill and extrusion scheduling that minimizes roll and die changes.",
              "Realistic lead-time promises from live MES status and ERP orders.",
            ]}
          />
        </Box>
        <Box label="Cost and carbon" accent>
          <Bullets
            accent
            items={[
              "Live cost-per-tonne linking bauxite grade, steam, potline kWh, and casthouse yield.",
              "Automated CBAM, ASI, and Scope 1–3 reporting per cast and coil.",
            ]}
          />
        </Box>
        <Box label="Shift knowledge" accent>
          <Bullets
            accent
            items={[
              "Shift-handover agents that turn operator logs and alarms into structured action lists.",
              "Read-only DMZ analytics, so IT planners get answers without touching OT.",
            ]}
          />
        </Box>
      </div>
    ),
    takeaway:
      "Agents read across the systems that never talk to each other, and hand people a decision-ready answer instead of five screens and a spreadsheet.",
  },
  {
    kicker: "06 · AI simulation",
    title: "Simulation lets operators test decisions before they touch the plant",
    content: (
      <div className="grid gap-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Box label="Potline digital twins" accent>
            <Bullets
              accent
              items={[
                "Test amperage boosts, anode quality, and bath chemistry changes before rollout.",
                "Compare upgrade paths across legacy and modern potlines.",
              ]}
            />
          </Box>
          <Box label="Energy and power" accent>
            <Bullets
              accent
              items={[
                "Stress-test load shedding and power curtailment against pot-freeze risk.",
                "Model renewable intermittency and tariffs against smelter flexibility.",
              ]}
            />
          </Box>
          <Box label="Supply chain and blending" accent>
            <Bullets
              accent
              items={[
                "What-if bauxite blends for caustic use, yield, and scaling.",
                "Vessel, rail, and stockpile disruption scenarios.",
              ]}
            />
          </Box>
          <Box label="Plant flow and carbon" accent>
            <Bullets
              accent
              items={[
                "Mill, press, and coating schedules against rush orders.",
                "CBAM and decarbonization scenarios on per-cast carbon and export margin.",
              ]}
            />
          </Box>
        </div>
        <div className="grid gap-px border border-line bg-line sm:grid-cols-3">
          <Stat value="1 · Connect" label="Read-only access to historian, LIMS, MES, and ERP through the DMZ" />
          <Stat value="2 · Advise" label="Agents explain and recommend, people approve and act" />
          <Stat value="3 · Simulate" label="Test setpoints, schedules, and contracts on a twin before the plant" />
        </div>
      </div>
    ),
    takeaway:
      "Start read-only and advisory, prove value on one potline or mill, then add simulation so every change is tested before it reaches live control.",
  },
];

const asasTools = [
  ["QForm", "Coupled extrusion FEM", "Each die, before the steel is cut"],
  ["ANSYS", "Structural and thermal FEA", "R&D analysis, named in 2019"],
  ["SolidWorks", "Die and product CAD", "Die-shop design seat"],
  ["JMatPro", "CALPHAD alloy model", "MARBEL 6xxx battery-housing work"],
  ["Twin Builder", "Furnace reduced-order CFD", "RETROFEED demo, 2019–2023"],
  ["Milltec", "Cold-mill pass and gauge", "Karapürçek Level 2"],
] as const;

const asasSlides: readonly Slide[] = [
  {
    kicker: "01 · The company",
    title: "ASAŞ turns purchased metal into profiles, coils, foil, and finished surfaces",
    content: (
      <div className="grid gap-6">
        <div className="grid gap-px border border-line bg-line lg:grid-cols-2">
          <div className="bg-surface px-4 py-4">
            <p className="font-mono text-[0.7rem] text-muted">01</p>
            <p className="mt-1 font-mono text-[0.8rem] tracking-[-0.015rem] uppercase">Akyazı · profile plant</p>
            <p className="mt-2 text-sm text-foreground">Billet casting, seven presses, anodize, powder, fabrication</p>
            <p className="mt-1 text-sm text-faint">
              6–14 inch billet, homogenize, extrude, stretch, saw, and age. Two anodizing lines sit after the press.
            </p>
          </div>
          <div className="bg-surface px-4 py-4">
            <p className="font-mono text-[0.7rem] text-muted">02</p>
            <p className="mt-1 font-mono text-[0.8rem] tracking-[-0.015rem] uppercase">Karapürçek · flat plant</p>
            <p className="mt-2 text-sm text-foreground">Eight Jumbo casters, cold mill, foil, and paint</p>
            <p className="mt-1 text-sm text-faint">
              Continuous cast coil gets an ID, then runs through the six-high CVC mill, anneal, foil, and coating.
            </p>
          </div>
        </div>
        <div className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          <Stat value="7 presses" label="Published Akyazı lines, from 1,250 t to 5,500 t" />
          <Stat value="8 casters" label="Jumbo 3CM lines on the flat-rolled plant" />
          <Stat value="SAP + MES" label="Orders in ERP, routes and presses on plant systems" />
          <Stat value="Downstream" label="No primary smelter. Metal arrives as ingot and scrap" />
        </div>
      </div>
    ),
    takeaway:
      "A die release, a press campaign, and a coil route are different decisions. AI simulation has to match the physics, the queue, and the clock of each one.",
  },
  {
    kicker: "02 · What is already simulated",
    title: "Production physics sits in the extrusion die shop",
    content: (
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="min-w-0 max-w-full overflow-x-auto border border-line">
          <div className="grid min-w-[32rem] grid-cols-[7.5rem_minmax(0,1fr)_minmax(0,1.1fr)] bg-[#f4f3f2] px-4 py-2 font-mono text-[0.7rem] text-muted uppercase">
            <span>Tool</span>
            <span>Model</span>
            <span>Where the public record puts it</span>
          </div>
          {asasTools.map(([tool, model, where]) => (
            <div
              key={tool}
              className="grid min-w-[32rem] grid-cols-[7.5rem_minmax(0,1fr)_minmax(0,1.1fr)] items-start gap-2 border-t border-line px-4 py-3"
            >
              <span className="font-mono text-[0.8rem]">{tool}</span>
              <span className="text-sm text-foreground">{model}</span>
              <span className="text-sm text-faint">{where}</span>
            </div>
          ))}
        </div>
        <Box label="What QForm solves on a die" accent>
          <Bullets
            accent
            items={[
              "Metal flow through ports, welding chambers, and bearings.",
              "Die deflection under contact pressure, which changes exit speed.",
              "Heat from friction and plastic work, and the temperature leaving the die.",
              "Seam welds, charge welds, bending, and twist on the profile.",
            ]}
          />
        </Box>
      </div>
    ),
    takeaway:
      "ASAŞ says every profile is simulated before the die is cut. An April 2026 die-shop posting still lists QForm flow analysis, and it still lists correction after trial production.",
  },
  {
    kicker: "03 · The open decisions",
    title: "The costly questions sit between the solver and the live plant",
    content: (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Box label="Die shop">
          <Bullets
            items={[
              "A new section still needs fill, flow balance, weld quality, press load, and shape.",
              "Trial correction remains a named duty, so a passed QForm case is the start of the loop.",
            ]}
          />
        </Box>
        <Box label="Presses and dies">
          <Bullets
            items={[
              "Seven presses take different billet diameters. A die change stops the line.",
              "Thousands of active dies, alloy windows, and short runs set the day’s capacity.",
            ]}
          />
        </Box>
        <Box label="Furnace and scrap">
          <Bullets
            items={[
              "Butts, painted returns, and foil scrap come back into the charge.",
              "Scrap share changes chemistry risk. The furnace twin from RETROFEED is not shown as daily software.",
            ]}
          />
        </Box>
        <Box label="Mill, foil, and finish">
          <Bullets
            items={[
              "Milltec can change the number of cold-mill passes. Foil and paint follow their own queues.",
              "Anodize and powder sit after age, and they set the promise date as much as the press does.",
            ]}
          />
        </Box>
        <Box label="Order promise">
          <Bullets
            items={[
              "SAP holds the order. The date depends on die readiness, billet, press, age, and surface treatment.",
              "Sales still needs a lead time that the live queues can actually keep.",
            ]}
          />
        </Box>
        <Box label="What is missing" accent>
          <Bullets
            accent
            items={[
              "No public source names a casting, hot-mill, or foil FEM used to release a schedule.",
              "The campus flow, from yard to dispatch, is planned across systems that do not share one model.",
            ]}
          />
        </Box>
      </div>
    ),
    takeaway:
      "QForm answers whether a die can make the section. The plant still has to answer which die, which press, which charge, and which date.",
  },
  {
    kicker: "04 · AI simulation",
    title: "AI makes the solver and the campus fast enough to test a decision first",
    content: (
      <div className="grid gap-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Box label="Keep the FEM" accent>
            <Bullets
              accent
              items={[
                "QForm stays the release check for a production die.",
                "A full case still solves flow, heat, die strain, and shape together.",
              ]}
            />
          </Box>
          <Box label="Learn from past cases" accent>
            <Bullets
              accent
              items={[
                "A surrogate trained on prior QForm results predicts fill, exit speed, and load in seconds.",
                "The designer tries ports and bearings, then runs the FEM on the short list.",
              ]}
            />
          </Box>
          <Box label="Twin the campus" accent>
            <Bullets
              accent
              items={[
                "A day model moves billet, dies, WIP, coils, and finish queues across both sites.",
                "A press stop, a mill stop, or a scrap-mix change is tested on the twin first.",
              ]}
            />
          </Box>
          <Box label="Let an agent set the case" accent>
            <Bullets
              accent
              items={[
                "The agent reads the order, the die history, and the live queue.",
                "It proposes the case. A person approves it, and the simulation runs before the plant moves.",
              ]}
            />
          </Box>
        </div>
        <div className="grid gap-px border border-line bg-line sm:grid-cols-3">
          <Stat value="Seconds" label="Surrogate answer while the designer is still editing the die" />
          <Stat value="One day" label="Campus twin for presses, casters, mill, foil, and finish" />
          <Stat value="Read-only" label="SAP, MES, die records, and solver results, with people still releasing work" />
        </div>
      </div>
    ),
    takeaway:
      "AI simulation sits beside QForm. It speeds the die loop, and it covers the plant questions a die solver never sees.",
  },
  {
    kicker: "05 · Where it pays",
    title: "The same pattern fits the die, the press, the furnace, and the mill",
    content: (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Box label="Extrusion die" accent>
          <Bullets
            accent
            items={[
              "Search bearing and feeder changes against past QForm cases and trial corrections.",
              "Flag sections whose flow or weld risk looks like a die that already failed on the press.",
            ]}
          />
        </Box>
        <Box label="Press schedule" accent>
          <Bullets
            accent
            items={[
              "Sequence dies by alloy, diameter, and run length to cut changeovers.",
              "Hold a press only when its bay has billet and the die shop has released the tool.",
            ]}
          />
        </Box>
        <Box label="Billet and scrap" accent>
          <Bullets
            accent
            items={[
              "Test scrap-share and painted-return recipes against the alloy window before the furnace is charged.",
              "Match billet campaigns to the diameter mix the seven presses will actually run.",
            ]}
          />
        </Box>
        <Box label="Flat rolling and foil" accent>
          <Bullets
            accent
            items={[
              "Replay caster, cold-mill, foil, and paint queues against a rush coil order.",
              "Check a Milltec pass-count change against anneal, slitting, and dispatch.",
            ]}
          />
        </Box>
        <Box label="Surface treatment" accent>
          <Bullets
            accent
            items={[
              "Simulate anodize and powder queues after age, including a line stop.",
              "Show which architectural orders miss the date when one finish line is down.",
            ]}
          />
        </Box>
        <Box label="Lead time" accent>
          <Bullets
            accent
            items={[
              "Promise a date from live die, press, mill, and coating status.",
              "Re-run the quote when a die is late or a caster campaign slips.",
            ]}
          />
        </Box>
      </div>
    ),
    takeaway:
      "Each case starts from a real ASAŞ constraint: a die that must be released, a press that must change, a charge that must hit chemistry, or an order that needs a date.",
  },
  {
    kicker: "06 · How to start",
    title: "Start with the die shop and one live queue",
    content: (
      <div className="grid gap-6">
        <div className="grid gap-px border border-line bg-line sm:grid-cols-3">
          <Stat value="1 · Connect" label="Read-only QForm results, die history, SAP orders, and MES queues" />
          <Stat value="2 · Advise" label="The designer and the planner see the predicted case and the constraint" />
          <Stat value="3 · Simulate" label="Run the die change, the scrap mix, or the line stop on the twin first" />
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Box label="First proof">
            <Bullets
              items={[
                "Akyazı extrusion: one press family, its dies, and the billet bay that feeds it.",
                "Compare surrogate predictions with the QForm cases and the trial notes already on file.",
                "Use the campus twin to show what one die delay does to WIP and the promise date.",
              ]}
            />
          </Box>
          <Box label="Then widen">
            <Bullets
              items={[
                "Add the furnace scrap loop once charge and chemistry records join the same case.",
                "Take the same pattern to Karapürçek: caster campaign, cold mill, foil, and paint.",
                "Keep release with the die shop, the planner, and the line. The model recommends, people act.",
              ]}
            />
          </Box>
        </div>
      </div>
    ),
    takeaway:
      "Prove AI simulation where ASAŞ already trusts a solver, then extend it to the queues that decide capacity, scrap, and the customer date.",
  },
];

const decks = [
  { id: "industry", label: "Aluminium industry", slides: industrySlides },
  { id: "asas", label: "ASAŞ · AI simulation", slides: asasSlides },
] as const;

function deckFromParam(value: string | null): DeckId {
  return value === "asas" ? "asas" : "industry";
}

function DeckMenu({
  deckId,
  open,
  onOpenChange,
  onSelect,
}: {
  deckId: DeckId;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (id: DeckId) => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const current = decks.find((deck) => deck.id === deckId) ?? decks[0];

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) onOpenChange(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onOpenChange(false);
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onOpenChange]);

  return (
    <div ref={rootRef} className="relative ml-auto">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Choose presentation"
        onClick={() => onOpenChange(!open)}
        className="flex h-[31px] min-w-[13.5rem] items-center justify-between gap-3 border border-line bg-surface px-3 font-mono text-[0.75rem] tracking-[-0.015rem] text-muted uppercase hover:border-foreground hover:text-foreground"
      >
        <span className="truncate">{current.label}</span>
        <svg viewBox="0 0 10 6" className="size-2 shrink-0 fill-muted" aria-hidden>
          <path d="M0 0 L5 6 L10 0 Z" />
        </svg>
      </button>
      {open ? (
        <div role="listbox" aria-label="Presentations" className="absolute top-full right-0 z-20 mt-1 min-w-full border border-line bg-surface">
          {decks.map((deck) => {
            const selected = deck.id === deckId;
            return (
              <button
                key={deck.id}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => onSelect(deck.id)}
                className={`block w-full px-3 py-2 text-left font-mono text-[0.75rem] tracking-[-0.015rem] uppercase ${
                  selected ? "bg-foreground text-background" : "text-muted hover:bg-[#f4f3f2] hover:text-foreground"
                }`}
              >
                {deck.label}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

export function ManufacturingSlides() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const deckId = deckFromParam(searchParams.get("deck"));
  const deck = decks.find((item) => item.id === deckId) ?? decks[0];
  const slides = deck.slides;
  const [slideIndex, setSlideIndex] = useState(0);
  const [activeDeck, setActiveDeck] = useState(deckId);
  const [fullscreen, setFullscreen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const deckRef = useRef<HTMLDivElement>(null);
  const total = slides.length;
  const index = activeDeck === deckId ? Math.min(slideIndex, total - 1) : 0;
  const slide = slides[index];

  const go = useCallback(
    (next: number) => {
      setActiveDeck(deckId);
      setSlideIndex(Math.min(Math.max(next, 0), total - 1));
    },
    [deckId, total],
  );

  function selectDeck(next: DeckId) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "industry") params.delete("deck");
    else params.set("deck", next);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    setActiveDeck(next);
    setSlideIndex(0);
    setMenuOpen(false);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))) return;
      if (menuOpen) return;
      if (event.key === "ArrowRight" || event.key === "PageDown" || event.key === " ") {
        event.preventDefault();
        go(index + 1);
      } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault();
        go(index - 1);
      } else if (event.key === "Home") {
        go(0);
      } else if (event.key === "End") {
        go(total - 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index, menuOpen, total]);

  useEffect(() => {
    function onChange() {
      setFullscreen(document.fullscreenElement === deckRef.current);
    }
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  function toggleFullscreen() {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void deckRef.current?.requestFullscreen();
  }

  const buttonClass =
    "h-[31px] border border-line bg-surface px-3 font-mono text-[0.75rem] tracking-[-0.015rem] text-muted uppercase hover:border-foreground hover:text-foreground disabled:pointer-events-none disabled:opacity-40";

  return (
    <div
      ref={deckRef}
      className={`flex flex-col border border-line bg-surface ${fullscreen ? "h-screen overflow-y-auto p-8 lg:p-12" : ""}`}
    >
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 lg:px-10">
        <button type="button" className={buttonClass} onClick={() => go(index - 1)} disabled={index === 0}>
          ← Prev
        </button>
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Slides">
          {slides.map((item, i) => (
            <button
              key={item.kicker}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => go(i)}
              className={`h-1.5 w-6 ${i === index ? "bg-accent" : "bg-line hover:bg-muted"}`}
            />
          ))}
        </div>
        <button type="button" className={buttonClass} onClick={() => go(index + 1)} disabled={index === total - 1}>
          Next →
        </button>
        <span className="font-mono text-[0.75rem] text-muted">
          {index + 1} / {total}
        </span>
        <DeckMenu deckId={deckId} open={menuOpen} onOpenChange={setMenuOpen} onSelect={selectDeck} />
        <button type="button" className={buttonClass} onClick={toggleFullscreen}>
          {fullscreen ? "Exit present" : "Present"}
        </button>
      </div>
      <div className={`flex flex-col px-4 py-8 lg:px-10 lg:py-10 ${fullscreen ? "flex-1 justify-center" : "min-h-[38rem]"}`}>
        <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
          <span className="size-1.5 bg-accent" aria-hidden />
          {slide.kicker}
        </p>
        <h2 className="mt-4 max-w-4xl text-2xl leading-tight tracking-[-0.03em] lg:text-4xl">{slide.title}</h2>
        <div className="mt-8">{slide.content}</div>
        <div className="mt-8 border-l-2 border-accent pl-4">
          <Label>Takeaway</Label>
          <p className="mt-1 max-w-4xl text-base leading-relaxed text-foreground">{slide.takeaway}</p>
        </div>
      </div>
    </div>
  );
}
