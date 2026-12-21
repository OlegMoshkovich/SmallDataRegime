"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

type Slide = {
  kicker: string;
  title: string;
  content: ReactNode;
  takeaway: string;
};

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

const slides: readonly Slide[] = [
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

export function ManufacturingSlides() {
  const [index, setIndex] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const deckRef = useRef<HTMLDivElement>(null);
  const total = slides.length;
  const slide = slides[index];

  const go = useCallback((next: number) => setIndex(Math.min(Math.max(next, 0), total - 1)), [total]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))) return;
      if (event.key === "ArrowRight" || event.key === "PageDown" || event.key === " ") {
        event.preventDefault();
        setIndex((current) => Math.min(current + 1, total - 1));
      } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault();
        setIndex((current) => Math.max(current - 1, 0));
      } else if (event.key === "Home") {
        setIndex(0);
      } else if (event.key === "End") {
        setIndex(total - 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [total]);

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
        <button type="button" className={`${buttonClass} ml-auto`} onClick={toggleFullscreen}>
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
