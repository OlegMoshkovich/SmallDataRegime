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
  ["Raw materials", "Iron ore, coal, scrap, DRI", "Blending and yards"],
  ["Iron / melting", "Blast furnace or EAF", "Hot metal or liquid scrap"],
  ["Refining", "BOF and ladle metallurgy", "Exact chemistry and temp"],
  ["Casting", "Continuous caster", "Slabs, blooms, billets"],
  ["Rolling & coating", "Hot/cold mills, galvanizing", "Coils, plate, rebar"],
] as const;

const levels = [
  ["L4", "Business", "ERP, maintenance, S&OP, scrap/ore procurement, CBAM", "Days to months"],
  ["L3", "Operations", "Metals MES, yard tracking, historian, LIMS, heat scheduling", "Minutes to shifts"],
  ["L2", "Supervision", "Charge models, BOF/EAF dynamic control, mill pass schedules", "Seconds"],
  ["L1", "Control", "PLCs, drives, AGC gauge control, safety systems", "Milliseconds"],
] as const;

const slides: readonly Slide[] = [
  {
    kicker: "01 · The business",
    title: "A steelmaker turns ore or scrap into exact-grade coils, plates, and long products",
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
          <Stat value="≈1,600 °C" label="Liquid steel temperature at tap and ladle refining" />
          <Stat value="≈1.9 vs 0.6 t" label="CO2 per tonne of steel: BF-BOF vs. scrap EAF" />
          <Stat value="40–60 min" label="Tap-to-tap cycle time for a modern EAF heat" />
          <Stat value="10–15 years" label="Blast furnace campaign life before reline" />
        </div>
      </div>
    ),
    takeaway:
      "Two routes dominate: integrated BF-BOF from iron ore and coking coal, and EAF mini-mills melting scrap and DRI. Both run extreme heat under tight chemistry and energy constraints.",
  },
  {
    kicker: "02 · The architecture",
    title: "ERP runs the business, while Level 2 physics models and MES run the plant",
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
            A DMZ separates business IT (L4) from plant OT (L1–L3). Hot metal cannot wait for an ERP outage.
          </p>
        </div>
        <Box label="Why not one system for everything">
          <Bullets
            items={[
              "Continuous meets discrete: blast furnaces run non-stop, while casters and mills cut individual heats, slabs, and coils.",
              "Level 2 physics: BOF blow models, EAF power profiles, and rolling pass schedules need millisecond-to-second control.",
              "Scrap and ore variability: every scrap bucket and ore blend changes chemistry, slag, and power draw.",
              "Strict genealogy: automotive and construction buyers demand heat-to-coil mill test certificates.",
              "Energy and carbon pressure: EAFs respond to real-time power tariffs; exporters face EU CBAM reporting.",
            ]}
          />
        </Box>
      </div>
    ),
    takeaway:
      "Most steelmakers pair SAP S/4HANA at L4 with metals MES (PSI Metals, SMS, Primetals) at L3 and OEM Level 2 automation on every furnace, caster, and mill.",
  },
  {
    kicker: "03 · The data",
    title: "Every coil traces back to a heat, but data breaks between yards, meltshop, and mills",
    content: (
      <div className="grid gap-6 md:grid-cols-2">
        <Box label="How one steel order flows">
          <Bullets
            items={[
              "Plan goes down: ERP order → meltshop heat & cast sequence → Level 2 alloy & pass schedule → machines.",
              "Actuals come up: spectrometer assays, caster speeds, surface cameras, and coil weights close yield and cost.",
              "Heat-to-coil genealogy: every slab and coil carries a heat ID linking chemistry, rolling, and lab tests.",
              "Historians bridge the clocks: storing furnace, caster, and mill tags at control speed for years.",
            ]}
          />
        </Box>
        <Box label="Where it breaks" accent>
          <Bullets
            accent
            items={[
              "Scrap-yard blindness: incoming scrap grades and copper/tin residuals are estimated visually until melted.",
              "Meltshop-to-caster handoffs: ladle temperature drift or crane delays force downgraded heats or aborted casts.",
              "Surface-inspection overload: cameras flag thousands of defects that rarely link back to upstream caster tags.",
              "Energy and alloy cost lag: ERP closes cost per tonne monthly, while meltshop decisions happen every 45 minutes.",
              "Shift logs and maintenance notes stay in text, disconnected from historian trends.",
            ]}
          />
        </Box>
      </div>
    ),
    takeaway:
      "Joining scrap-yard receipts, spectrometer assays, Level 2 tags, and ERP cost records is where steelmakers unlock fast yield and energy gains.",
  },
  {
    kicker: "04 · Furnace & mill",
    title: "The meltshop and hot strip mill set the plant's margin",
    content: (
      <div className="grid gap-6">
        <div className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          <Stat value="350–450 kWh" label="Electricity per tonne of liquid steel in a scrap EAF" />
          <Stat value="100–300 t" label="Typical heat size in a BOF converter or large EAF" />
          <Stat value="≈15 m/s" label="Exit speed of strip leaving a finishing hot mill" />
          <Stat value="±20 μm" label="Typical gauge tolerance held by automatic gauge control" />
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Box label="The meltshop control loop">
            <Bullets
              items={[
                "Charge: weigh scrap buckets or hot metal, lime, and carbon into the furnace.",
                "Melt & blow: control electric arc power or oxygen lance to hit target temperature and carbon.",
                "Sample: take spectrometer and temperature readings; trim ferroalloys in the ladle furnace.",
                "Cast: synchronize ladle arrival with continuous caster speed so the strand never breaks.",
              ]}
            />
          </Box>
          <Box label="Who decides what, and when">
            <Bullets
              items={[
                "Milliseconds: AGC gauge, flatness, and coiler tension loops on rolling mills.",
                "Seconds to minutes: EAF/BOF Level 2 power, oxygen, and alloy-trim models.",
                "Each heat (45 min): meltshop MES schedules ladles, casters, and slab cuts.",
                "Daily to monthly: S&OP, scrap procurement, energy hedging, and ERP cost close.",
              ]}
            />
          </Box>
        </div>
      </div>
    ),
    takeaway:
      "Saving 15 kWh/t in the EAF, cutting 2% off ferroalloy over-additions, or avoiding one caster breakout pays back an AI deployment in months.",
  },
  {
    kicker: "05 · AI agents",
    title: "Where AI agents deliver value for steelmakers today",
    content: (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Box label="Scrap and alloy optimization" accent>
          <Bullets
            accent
            items={[
              "Charge-mix agents optimizing scrap grades and DRI against target chemistry, residuals, and live scrap prices.",
              "Ladle-trim agents recommending minimum-cost ferroalloy additions from spectrometer results.",
            ]}
          />
        </Box>
        <Box label="Meltshop and caster flow" accent>
          <Bullets
            accent
            items={[
              "Pacing agents synchronizing EAF/BOF tap times, ladle cranes, and caster speed to prevent heat delays.",
              "Breakout and thermal-anomaly agents flagging mold thermocouple drift early.",
            ]}
          />
        </Box>
        <Box label="Surface quality and claims" accent>
          <Bullets
            accent
            items={[
              "Coil-quality agents fusing surface-camera defects with caster and rolling tags to isolate root causes.",
              "Automated mill-certificate agents validating LIMS tests and customer specs before shipment.",
            ]}
          />
        </Box>
        <Box label="Energy and power dispatch" accent>
          <Bullets
            accent
            items={[
              "EAF power-tariff agents scheduling high-power melts around peak electricity pricing.",
              "Blast-furnace stove and off-gas agents balancing coke, PCI coal, and captive power generation.",
            ]}
          />
        </Box>
        <Box label="Maintenance and reliability" accent>
          <Bullets
            accent
            items={[
              "Predictive maintenance agents for caster segments, rolling-mill stands, and hot-metal cranes.",
              "Refractory-wear agents tracking ladle and furnace lining life from thermal imaging and heat counts.",
            ]}
          />
        </Box>
        <Box label="CBAM and cost accounting" accent>
          <Bullets
            accent
            items={[
              "EU CBAM agents assembling verified Scope 1–3 emissions per heat and coil from historian and ERP data.",
              "Live cost-per-tonne agents linking scrap, alloys, power, and yield every shift.",
            ]}
          />
        </Box>
      </div>
    ),
    takeaway:
      "Agents connect scrap yards, meltshop Level 2, rolling quality, and ERP — giving operators and planners actionable recommendations every heat.",
  },
  {
    kicker: "06 · AI simulation",
    title: "Simulation lets steelmakers test blends, schedules, and decarbonization before the plant",
    content: (
      <div className="grid gap-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Box label="Meltshop & caster twins" accent>
            <Bullets
              accent
              items={[
                "Simulate ladle-crane bottlenecks, sequence changes, and grade transitions before committing casts.",
                "Test scrap/DRI charge recipes against energy draw and residual limits.",
              ]}
            />
          </Box>
          <Box label="Energy & tariff response" accent>
            <Bullets
              accent
              items={[
                "Stress-test EAF demand-response schedules against volatile grid prices and delivery commitments.",
                "Model BF-BOF to DRI-EAF transition economics and power-contract needs.",
              ]}
            />
          </Box>
          <Box label="Rolling & yield" accent>
            <Bullets
              accent
              items={[
                "Simulate hot/cold mill pass schedules and roll-wear campaigns to cut cobbles and trim scrap.",
                "Test high-strength automotive grade trials virtually before risking coil downgrades.",
              ]}
            />
          </Box>
          <Box label="CBAM & supply chain" accent>
            <Bullets
              accent
              items={[
                "Model EU CBAM carbon costs across BF-BOF, scrap EAF, and green-H2 DRI routes.",
                "Stress-test iron ore, coking coal, and scrap vessel delays against yard buffers.",
              ]}
            />
          </Box>
        </div>
        <div className="grid gap-px border border-line bg-line sm:grid-cols-3">
          <Stat value="1 · Connect" label="Read-only access to historian, LIMS, metals MES, and ERP through the DMZ" />
          <Stat value="2 · Advise" label="Agents optimize charge mixes, pacing, and quality triage; operators approve" />
          <Stat value="3 · Simulate" label="Test scrap blends, mill schedules, and CBAM scenarios on a twin before rollout" />
        </div>
      </div>
    ),
    takeaway:
      "Start read-only on one EAF or hot mill, prove kWh/t and yield savings, then add simulation to test every recipe, schedule, and decarbonization move safely.",
  },
];

export function SteelSlides() {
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
