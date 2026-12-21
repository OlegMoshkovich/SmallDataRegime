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
  ["Batch house", "Sand, soda ash, cullet", "Weighing and mixing"],
  ["Melting furnace", "1,500–1,600 °C", "Continuous for 10–18 years"],
  ["Forming", "Tin bath or IS machine", "Float ribbon or bottles"],
  ["Annealing lehr", "Controlled cooling", "Removes internal stress"],
  ["Cold end", "Inspect, cut, coat, pack", "Defect-free sheets & packs"],
] as const;

const levels = [
  ["L4", "Business", "ERP, maintenance, S&OP, energy/cullet procurement, CBAM", "Days to months"],
  ["L3", "Operations", "Plant MES, batch/cullet tracking, historian, LIMS, cold-end yield", "Minutes to shifts"],
  ["L2", "Supervision", "Furnace DCS/APC, tin-bath thermal control, IS forming timing", "Seconds"],
  ["L1", "Control", "PLCs, burners, gob feeders, cutting bridges, vision cameras", "Milliseconds"],
] as const;

const slides: readonly Slide[] = [
  {
    kicker: "01 · The business",
    title: "A glassmaker melts sand, soda ash, and cullet into a continuous ribbon or millions of bottles",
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
          <Stat value="1,500–1,600 °C" label="Furnace melting temperature, running 24/7" />
          <Stat value="10–18 years" label="Continuous furnace campaign before cold rebuild" />
          <Stat value="24–48 h" label="Residence time from batch charge to cold-end cut" />
          <Stat value="≈25–30%" label="Energy saved for every 10% increase in recycled cullet" />
        </div>
      </div>
    ),
    takeaway:
      "Once a glass furnace is lit, it never turns off for over a decade. Pull rate, energy, and cold-end pack-to-melt yield decide every point of margin.",
  },
  {
    kicker: "02 · The architecture",
    title: "ERP runs orders and finance, while DCS, vision systems, and MES run the line",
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
            A DMZ separates corporate IT (L4) from hot-end and cold-end OT (L1–L3). A furnace cannot stop when ERP updates.
          </p>
        </div>
        <Box label="Why not one system for everything">
          <Bullets
            items={[
              "Hot end vs. cold end: continuous melting and tin-bath thermodynamics meet millisecond vision inspection and robotic cutting.",
              "Long residence lag: a batch or burner tweak takes 24–48 hours to show up as seeds, stones, or bubbles at the cold end.",
              "Non-stop campaigns: furnaces run 10–18 years continuously, so OT must stay isolated and fault-tolerant.",
              "Specialist vendors: furnace APC, IS forming control, and optical inspection scanners each own their layer.",
              "Color and thickness transitions: changing tint or thickness wastes tonnes of transition glass if poorly sequenced.",
            ]}
          />
        </Box>
      </div>
    ),
    takeaway:
      "Most glassmakers run SAP S/4HANA at L4, specialized furnace DCS/APC at L2, high-speed optical inspection at the cold end, and MES/historians in between.",
  },
  {
    kicker: "03 · The data",
    title: "The hardest gap is connecting cold-end defects back to hot-end causes 36 hours earlier",
    content: (
      <div className="grid gap-6 md:grid-cols-2">
        <Box label="How one glass order flows">
          <Bullets
            items={[
              "Plan goes down: ERP order → furnace pull-rate & thickness/job campaign → batch recipe & cutting optimization.",
              "Actuals come up: optical scanners, cutting-yield counters, and palletizer scans close pack-to-melt yield.",
              "Cutting optimization: float lines cut around detected bubbles/stones in real time to maximize prime sheet yield.",
              "Historians bridge the lag: time-shifting hot-end tags by residence time to match cold-end quality.",
            ]}
          />
        </Box>
        <Box label="Where it breaks" accent>
          <Bullets
            accent
            items={[
              "Residence-time lag: defects seen at the cold end were born 24–48 hours earlier in the batch house or furnace.",
              "Cullet variability: recycled glass varies in color, moisture, and contaminants, destabilizing redox and bubbles.",
              "Vision-system silos: cold-end cameras reject thousands of bottles or mark ribbon defects without explaining root cause.",
              "Energy and refractory blind spots: crown/bottom thermocouples and gas/electric boost data sit apart from yield.",
              "Shift logs and mold-change notes remain free text, unlinked from IS-machine or furnace trends.",
            ]}
          />
        </Box>
      </div>
    ),
    takeaway:
      "Closing the 36-hour feedback loop between hot-end melting, cullet chemistry, and cold-end vision inspection is the single biggest lever in glass.",
  },
  {
    kicker: "04 · The furnace",
    title: "The furnace and forming line run on razor-thin thermal and optical margins",
    content: (
      <div className="grid gap-6">
        <div className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          <Stat value="600–1,000 t/d" label="Typical pull rate of a modern float glass furnace" />
          <Stat value="±0.1 mm" label="Thickness tolerance across a 3.2 m float ribbon" />
          <Stat value="85–92%" label="Target pack-to-melt yield on high-performing lines" />
          <Stat value="100s / min" label="Bottles formed per minute on a multi-section IS machine" />
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Box label="The furnace & forming loop">
            <Bullets
              items={[
                "Batch & charge: weigh sand, soda ash, limestone, and cullet; maintain exact redox and moisture.",
                "Melt & refine: balance natural-gas burners, regenerator reversals, and electric boosting at ~1,550 °C.",
                "Form: float ribbon on molten tin (float) or drop gobs into IS molds (container) at exact viscosity.",
                "Anneal & inspect: cool through the lehr without stress, scan every mm optically, cut/pack, and recycle cullet.",
              ]}
            />
          </Box>
          <Box label="Who decides what, and when">
            <Bullets
              items={[
                "Milliseconds: optical defect scanners, cutting bridges, and IS-machine gob/mold timing.",
                "Seconds to minutes: furnace DCS/APC (fuel, air, electric boost, regenerator reversals).",
                "Each shift: cold-end quality, mold swaps, coating runs, and pack-to-melt yield.",
                "Weekly to years: thickness/color campaigns, cullet sourcing, and 15-year furnace rebuilds.",
              ]}
            />
          </Box>
        </div>
      </div>
    ),
    takeaway:
      "Every 1% gain in pack-to-melt yield or 3% cut in furnace fuel saves millions per line per year — without building a single new furnace.",
  },
  {
    kicker: "05 · AI agents",
    title: "Where AI agents deliver value for glassmakers today",
    content: (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Box label="Hot-to-cold defect triage" accent>
          <Bullets
            accent
            items={[
              "Time-shifted root-cause agents linking cold-end seeds, stones, and blisters back to furnace and batch tags 24–48 h earlier.",
              "IS-machine agents correlating bottle defects with specific mold numbers, gob weight, and swabbing logs.",
            ]}
          />
        </Box>
        <Box label="Furnace energy and APC" accent>
          <Bullets
            accent
            items={[
              "Combustion and electric-boost copilots recommending fuel/air and boost setpoints as pull rate and cullet ratio shift.",
              "Refractory-health agents monitoring crown/bottom thermocouples to extend campaign life safely.",
            ]}
          />
        </Box>
        <Box label="Cullet and batch chemistry" accent>
          <Bullets
            accent
            items={[
              "Batch-recipe agents adjusting soda ash, redox, and decolorizers for incoming recycled cullet variability.",
              "Cullet-sourcing agents balancing recycled content targets against defect risk and energy savings.",
            ]}
          />
        </Box>
        <Box label="Cutting and campaign scheduling" accent>
          <Bullets
            accent
            items={[
              "Thickness and color-transition agents sequencing orders to minimize off-spec transition glass.",
              "Float cutting-optimization agents adapting sheet layouts to live ribbon defect maps and urgent orders.",
            ]}
          />
        </Box>
        <Box label="Coating and architectural processing" accent>
          <Bullets
            accent
            items={[
              "Magnetron-coater agents correlating Low-E optical drift with vacuum, cathode power, and gas-flow tags.",
              "Automotive glass agents tracking bending/tempering furnace profiles against optical distortion checks.",
            ]}
          />
        </Box>
        <Box label="Carbon and shift knowledge" accent>
          <Bullets
            accent
            items={[
              "Automated Scope 1–3 and EU ETS/CBAM reporting per tonne packed across float and container plants.",
              "Shift-handover agents turning hot-end and cold-end operator logs into prioritized action lists.",
            ]}
          />
        </Box>
      </div>
    ),
    takeaway:
      "Agents bridge the 36-hour residence gap between batch house, furnace, and cold-end vision — turning defect spikes into immediate hot-end fixes.",
  },
  {
    kicker: "06 · AI simulation",
    title: "Simulation lets glassmakers test cullet ratios, transitions, and hybrid furnaces safely",
    content: (
      <div className="grid gap-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Box label="Furnace & tin-bath twins" accent>
            <Bullets
              accent
              items={[
                "Simulate higher cullet ratios, electric boosting, and pull-rate ramps before risking bubble/stone spikes.",
                "Model refractory wear and hot-repair timing to stretch 15-year campaigns.",
              ]}
            />
          </Box>
          <Box label="Transitions & campaigns" accent>
            <Bullets
              accent
              items={[
                "Simulate color changes (clear → green → amber) and thickness ramps to cut transition scrap tonnes.",
                "Test container job-change schedules across IS lines against customer delivery windows.",
              ]}
            />
          </Box>
          <Box label="Decarbonization & fuel" accent>
            <Bullets
              accent
              items={[
                "Model gas-to-electric hybrid furnaces, oxy-fuel, and green-H2 firing against local power/gas spreads.",
                "Forecast EU ETS and CBAM exposure across architectural, auto, and packaging lines.",
              ]}
            />
          </Box>
          <Box label="Supply chain & yield" accent>
            <Bullets
              accent
              items={[
                "Simulate soda-ash, silica-sand, and cullet supply disruptions against plant silo buffers.",
                "Test cutting-layout rules and warehouse stock against seasonal construction and beverage demand.",
              ]}
            />
          </Box>
        </div>
        <div className="grid gap-px border border-line bg-line sm:grid-cols-3">
          <Stat value="1 · Connect" label="Read-only access to furnace DCS, historian, vision scanners, MES, and ERP" />
          <Stat value="2 · Advise" label="Agents trace defects across the 36 h lag and recommend setpoints; operators approve" />
          <Stat value="3 · Simulate" label="Test cullet ratios, color transitions, and hybrid-furnace economics on a twin" />
        </div>
      </div>
    ),
    takeaway:
      "Start read-only on one float or container line to boost pack-to-melt yield, then add simulation to de-risk every transition, cullet increase, and furnace rebuild.",
  },
];

export function GlassSlides() {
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
