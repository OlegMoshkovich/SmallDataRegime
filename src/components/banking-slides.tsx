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
  ["Channels", "Mobile, web, branch, ATM", "Customer requests"],
  ["Onboarding", "KYC, origination", "Customer, account, limit"],
  ["Core banking", "Accounts and ledger", "Balances and postings"],
  ["Payments", "Cards, transfers, instant", "Money moved 24/7"],
  ["Treasury, risk", "ALM, liquidity, capital", "Positions and reports"],
] as const;

const layers = [
  ["Channel", "Digital", "Mobile, web, CRM, ATM and POS switches", "Milliseconds"],
  ["Integration", "Connect", "API gateways, ESB, Kafka events, open banking", "Real time"],
  ["Product", "Core", "Core banking, card host, payments hub, loans, treasury", "Seconds to EOD"],
  ["Risk & Fin", "Control", "Fraud, AML/sanctions, credit/ALM, GL, regulatory reporting", "Real time to quarterly"],
  ["Data & Infra", "Record", "Data warehouse/lake, HSMs, audit archives", "5–10 years"],
] as const;

const slides: readonly Slide[] = [
  {
    kicker: "01 · The business",
    title: "A universal bank takes deposits, lends, moves money, and manages risk",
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
          <Stat value="< 300 ms" label="Common budget for an issuer card authorization" />
          <Stat value="24/7/365" label="Instant payment rails like FAST never close" />
          <Stat value="≈T+1" label="Typical interbank settlement of card transactions" />
          <Stat value="5–10 years" label="Record retention under AML and banking rules" />
        </div>
      </div>
    ),
    takeaway:
      "One general ledger and regulatory view sits on top, while five distinct stages underneath run on different clocks and under different rules.",
  },
  {
    kicker: "02 · The architecture",
    title: "It never runs on one system, and that is by design",
    content: (
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="border border-line">
          <div className="grid grid-cols-[5.5rem_minmax(0,1fr)_7.5rem] bg-[#f4f3f2] px-4 py-2 font-mono text-[0.7rem] text-muted uppercase">
            <span>Layer</span>
            <span>Systems</span>
            <span className="text-right">Clock</span>
          </div>
          {layers.map(([layer, name, systems, clock]) => (
            <div
              key={layer}
              className="grid grid-cols-[5.5rem_minmax(0,1fr)_7.5rem] items-start gap-2 border-t border-line px-4 py-3"
            >
              <span className="font-mono text-[0.75rem] uppercase">{layer}</span>
              <span className="text-sm text-faint">
                <span className="text-foreground">{name}.</span> {systems}
              </span>
              <span className="text-right font-mono text-[0.7rem] text-muted uppercase">{clock}</span>
            </div>
          ))}
          <p className="border-t border-line px-4 py-3 text-sm text-faint">
            A tight perimeter separates internet channels from core and payment systems, just as a plant separates IT from OT.
          </p>
        </div>
        <Box label="Why not one system for everything">
          <Bullets
            items={[
              "Different speeds: 300 ms card auth, nightly interest batch, and quarterly capital returns.",
              "The core is hard to replace: TSB's 2018 migration caused weeks of outages, so banks wrap the core.",
              "Specialists win each layer: card hosts, fraud, AML, treasury, and regulatory reporting.",
              "Regulation draws lines: PCI DSS scope, data residency, and operational resilience.",
              "Always-on rails and acquisitions stack systems that take years to merge.",
            ]}
          />
        </Box>
      </div>
    ),
    takeaway:
      "The usual shape is a core banking system of record surrounded by specialist systems for cards, payments, and risk, with one GL and data layer on top.",
  },
  {
    kicker: "03 · The data",
    title: "One payment touches every layer, and data breaks in predictable places",
    content: (
      <div className="grid gap-6 md:grid-cols-2">
        <Box label="How one card payment flows">
          <Bullets
            items={[
              "Real time (black path): tap → scheme → auth host → HSM & fraud check → approve and hold funds.",
              "Afterwards (orange path): clearing files turn holds into core postings, settlement hits the GL.",
              "Lineage (BCBS 239): regulators expect every reported number to trace back to source transactions.",
              "Archives bridge the clocks: every message is kept 5–10 years for disputes, AML, and audit.",
            ]}
          />
        </Box>
        <Box label="Where it breaks" accent>
          <Bullets
            accent
            items={[
              "No single customer: different IDs across core, cards, loans, and CRM require matching.",
              "End-of-day lag: many balances and risk figures are only final after the overnight batch.",
              "Text that never reaches a table: KYC docs, credit memos, call notes, and alert comments.",
              "Legacy codes: product codes and GL mappings built over decades need institutional memory.",
              "Finance and risk disagree: GL and risk marts cut the same balances differently and must be reconciled.",
            ]}
          />
        </Box>
      </div>
    ),
    takeaway:
      "Most manual work in a bank lives in the seams between systems: reconciling GL vs. risk, reading unstructured memos, and stitching one customer view.",
  },
  {
    kicker: "04 · Payments",
    title: "Card authorization is the bank's hardest real-time problem",
    content: (
      <div className="grid gap-6">
        <div className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          <Stat value="≈1–2 s" label="From tap to approval on the terminal" />
          <Stat value="10 s" label="Maximum end-to-end time for SEPA Instant" />
          <Stat value="65,000+" label="Messages per second VisaNet can handle" />
          <Stat value="120 days" label="Typical window for cardholder disputes" />
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Box label="The authorization loop">
            <Bullets
              items={[
                "Receive ISO 8583 request from the scheme with card, merchant, and chip cryptogram.",
                "Verify cryptogram and PIN inside the HSM — keys never leave the hardware.",
                "Check card status, daily limits, available balance, and real-time fraud score.",
                "Answer before timeout (or the scheme stands in), place a hold, and settle later.",
              ]}
            />
          </Box>
          <Box label="Who decides what, and when">
            <Bullets
              items={[
                "Every transaction: authorization host and fraud engine approve or decline.",
                "Seconds: fraud case management alerts, blocks cards, or messages the customer.",
                "Intraday to EOD: treasury manages central-bank liquidity; core runs final postings.",
                "Daily to quarterly: clearing, nostro reconciliation, book close, and capital returns.",
              ]}
            />
          </Box>
        </div>
      </div>
    ),
    takeaway:
      "Real-time payments and fraud cannot wait for the nightly batch — cutting false declines and catching scams in milliseconds pays back immediately.",
  },
  {
    kicker: "05 · AI agents",
    title: "Where AI agents deliver value for banks today",
    content: (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Box label="Credit and underwriting" accent>
          <Bullets
            accent
            items={[
              "Extract financials, collateral registries, and trade-finance docs into structured credit memos.",
              "Automate annual SME and corporate facility reviews against internal credit policy.",
            ]}
          />
        </Box>
        <Box label="Fraud, AML, and sanctions" accent>
          <Bullets
            accent
            items={[
              "Correlate card/instant-payment alerts, device telemetry, and history to clear false positives fast.",
              "Summarize suspicious chains and draft regulatory case narratives (MASAK, SAR, AUSTRAC).",
            ]}
          />
        </Box>
        <Box label="Regulatory and GL lineage" accent>
          <Bullets
            accent
            items={[
              "Trace variances between core sub-ledgers, risk marts, and GL/IFRS/BRSA returns automatically.",
              "Map BCBS 239 lineage and dual-reporting rules across local and group submissions.",
            ]}
          />
        </Box>
        <Box label="Disputes and operations" accent>
          <Bullets
            accent
            items={[
              "Assemble card-scheme chargeback evidence and resolve routine disputes end to end.",
              "Audit Consumer Duty, Sharia/murabaha docs, and complaint outcomes at scale.",
            ]}
          />
        </Box>
        <Box label="Core modernization" accent>
          <Bullets
            accent
            items={[
              "Compare legacy mainframe outputs against cloud-native cores to isolate parity defects fast.",
              "Inspect release plans, schema changes, and dependency graphs before core deployments.",
            ]}
          />
        </Box>
        <Box label="Relationship and treasury" accent>
          <Bullets
            accent
            items={[
              "Prepare RM client briefs from account flows, POS turnover, and sector news.",
              "Monitor intraday nostro balances, payment queues, and covenant checks.",
            ]}
          />
        </Box>
      </div>
    ),
    takeaway:
      "Agents bridge the systems that never share one schema — turning scattered ledgers, alerts, and PDFs into audit-ready decisions for bankers.",
  },
  {
    kicker: "06 · AI simulation",
    title: "Simulation lets banks test decisions before they touch live customers",
    content: (
      <div className="grid gap-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Box label="Core migration twins" accent>
            <Bullets
              accent
              items={[
                "Replay millions of production postings on new cores to prove balance and fee parity.",
                "Rehearse cutovers, batch windows, and rollback paths before go-live.",
              ]}
            />
          </Box>
          <Box label="Macro and credit stress" accent>
            <Bullets
              accent
              items={[
                "Stress-test rate shocks, FX moves, and sector downturns on NPLs, RWA, and CET1.",
                "Model mortgage refinancing cliffs and seasonal agribusiness/tourism books.",
              ]}
            />
          </Box>
          <Box label="Fraud and resilience" accent>
            <Bullets
              accent
              items={[
                "Replay historical streams to tune fraud rules on approval rate vs. fraud loss.",
                "Chaos-test payment rails and third-party outages against regulatory tolerances.",
              ]}
            />
          </Box>
          <Box label="Liquidity and pricing" accent>
            <Bullets
              accent
              items={[
                "Model deposit flight, LCR/NSFR buffers, and intraday central-bank liquidity.",
                "Test loan, card, and deposit pricing elasticity against margin and churn.",
              ]}
            />
          </Box>
        </div>
        <div className="grid gap-px border border-line bg-line sm:grid-cols-3">
          <Stat value="1 · Connect" label="Read-only access to core, payments, risk, and GL data with full lineage" />
          <Stat value="2 · Advise" label="Agents triage alerts, draft memos, and reconcile; people approve" />
          <Stat value="3 · Simulate" label="Test rules, pricing, stress shocks, and core migrations before production" />
        </div>
      </div>
    ),
    takeaway:
      "Start read-only and advisory on one high-friction workflow, then add simulation so every rule, rate, and migration is proven before cutover.",
  },
];

export function BankingSlides() {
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
