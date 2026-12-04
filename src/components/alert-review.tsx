"use client";

import { useEffect, useState } from "react";

const steps = [
  {
    title: "The whole system",
    body: "Every part involved in one AML alert review. Press Next to follow alert 4471 through it. The alert, the customer, and the figures are made up for the example.",
    on: null,
  },
  {
    title: "1. The alert arrives",
    body: "Overnight monitoring flags alert 4471: fourteen cash deposits just under the reporting threshold, then a wire abroad. The case management app sends it to ai.enterprise.internal with use case compliance.aml-review.",
    on: ["ca", "aa2", "acc"],
  },
  {
    title: "2. The gateway applies policy",
    body: "The gateway checks the caller is case-management-app, which the policy allows. The use case is explicit, so the router does not guess. It sends the job to compliance agent v1.x. Reasoning stays on local models, never an external one, and the gateway reserves tokens in Redis.",
    on: ["ag", "gw", "g1", "g2", "g3", "rds"],
  },
  {
    title: "3. The agent reads the alert",
    body: "An agent worker picks the job from the Postgres queue. Through the LLM proxy, DeepSeek-R1 reads the alert and plans what evidence it needs. Code limits which tools it may use, and how many calls.",
    on: ["ga", "agc", "s1", "ap", "px", "pg", "gpu", "md", "pgs"],
  },
  {
    title: "4. Pull the transactions",
    body: "Plain code, no model. An MCP connector reads 90 days of the customer's transactions from the enterprise core database, read-only and with the caller's permissions.",
    on: ["agc", "s2", "lc", "tc"],
  },
  {
    title: "5. Check the customer profile",
    body: "The KYC connector returns the customer's risk rating, occupation, expected monthly turnover, and previous alerts. A declared income far below the deposits is the first red flag.",
    on: ["agc", "s3", "lk", "tk"],
  },
  {
    title: "6. Find the policy and past cases",
    body: "BGE-M3 and the reranker search the enterprise's AML policy in SharePoint and past closed cases stored in Postgres. They surface the structuring clause and two similar cases, one of which ended in a SAR.",
    on: ["agc", "s4", "ls", "ts", "ap", "px", "pg", "gpu", "mb", "mr", "pgs"],
  },
  {
    title: "7. Screen against sanctions",
    body: "The only call that leaves the enterprise. The name, date of birth, and the wire's beneficiary go to the approved sanctions screening service, through the enterprise's egress proxy. No transaction data goes with them.",
    on: ["agc", "s5", "lx", "tx"],
  },
  {
    title: "8. Draft the finding",
    body: "DeepSeek-R1 writes a typed result: recommend escalate, the evidence behind it, the policy clause it relies on, and what it could not verify. The output guard checks that nothing leaks beyond what the analyst may see.",
    on: ["agc", "s6", "ap", "px", "pg", "gpu", "md", "gw", "g4"],
  },
  {
    title: "9. A person decides",
    body: "Policy says escalate and close with a SAR always need a human, so the agent stops here. The analyst reads the finding, opens each cited source, then approves, edits, or rejects it. The case app records the decision.",
    on: ["agc", "s7", "hr", "an", "aa1", "acc", "ca"],
  },
  {
    title: "10. Everything is logged",
    body: "The run, every tool call, both model versions, the policy version, and the analyst's decision go to the encrypted audit log in Postgres. Traces go to the enterprise's monitoring, and the token budget is settled in Redis.",
    on: ["gw", "g4", "pgs", "rds", "otl"],
  },
] as const;

function Box({
  lit,
  quiet,
  title,
  detail,
  dashed = false,
  className = "",
}: {
  lit: boolean;
  quiet: boolean;
  title: string;
  detail?: string;
  dashed?: boolean;
  className?: string;
}) {
  const faded = quiet && !lit;
  return (
    <div className={`border px-3 py-2.5 ${dashed ? "border-dashed border-line" : "border-line"} ${faded ? "bg-[#f4f3f2] opacity-40" : "bg-surface"} ${className}`}>
      <p className={`font-mono text-[0.65rem] tracking-[-0.015rem] uppercase ${lit ? "text-accent" : "text-muted"}`}>
        {title}
      </p>
      {detail ? <p className="mt-1 text-xs leading-snug text-faint">{detail}</p> : null}
    </div>
  );
}

function Down({ lit, quiet, both = false }: { lit: boolean; quiet: boolean; both?: boolean }) {
  return (
    <div className={`flex justify-center py-1 ${lit ? "text-accent" : quiet ? "text-[#d6d3d2] opacity-40" : "text-[#d6d3d2]"}`} aria-hidden>
      <svg viewBox="0 0 12 20" className="h-5 w-3" fill="none" stroke="currentColor" strokeWidth="1.25">
        {both ? <path d="M2 6.5 6 2.5l4 4" /> : null}
        <path d="M6 2v14" />
        <path d="M2 12.5 6 17l4-4.5" />
      </svg>
    </div>
  );
}

function Across({ lit, quiet, dashed = false }: { lit: boolean; quiet: boolean; dashed?: boolean }) {
  return (
    <div className={`flex items-center justify-center ${lit ? "text-accent" : quiet ? "text-[#d6d3d2] opacity-40" : "text-[#d6d3d2]"}`} aria-hidden>
      <svg viewBox="0 0 28 12" className="h-3 w-7" fill="none" stroke="currentColor" strokeWidth="1.25">
        <path d="M8 6h12" strokeDasharray={dashed ? "2.5 2" : undefined} />
        <path d="M8 2.5 4 6l4 3.5" />
        <path d="M20 2.5 24 6l-4 3.5" />
      </svg>
    </div>
  );
}

export function AlertReview() {
  const [index, setIndex] = useState(0);
  const step = steps[index];
  const on = step.on as readonly string[] | null;
  const quiet = on !== null;
  const lit = (id: string) => !!on?.includes(id);
  const last = index === steps.length - 1;

  function go(next: number) {
    if (next >= steps.length) {
      setIndex(0);
      return;
    }
    setIndex(Math.max(0, Math.min(steps.length - 1, next)));
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest("input, textarea, select"))) return;
      event.preventDefault();
      go(index + (event.key === "ArrowRight" ? 1 : -1));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index]);

  return (
    <section className="border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
      <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
        <span className="size-1.5 bg-accent" aria-hidden />
        One alert
      </p>
      <p className="mt-8 max-w-3xl text-xl tracking-[-0.03em]">
        Alert 4471. Fourteen cash deposits just under the reporting threshold, then a wire abroad.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-muted uppercase">
          {index === 0 ? "Overview" : `Step ${index} of ${steps.length - 1}`}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => go(index - 1)}
            disabled={index === 0}
            aria-keyshortcuts="ArrowLeft"
            className="border border-line px-3 py-1.5 font-mono text-[0.75rem] tracking-[-0.015rem] uppercase disabled:opacity-30"
          >
            Back
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            aria-keyshortcuts="ArrowRight"
            className="border border-foreground bg-foreground px-3 py-1.5 font-mono text-[0.75rem] tracking-[-0.015rem] text-white uppercase"
          >
            {last ? "Restart" : "Next"}
          </button>
        </div>
      </div>
      <div className="mt-6 grid">
        {steps.map((item, itemIndex) => {
          const current = itemIndex === index;
          return (
            <div key={item.title} className={current ? "col-start-1 row-start-1" : "invisible col-start-1 row-start-1"} aria-hidden={current ? undefined : true}>
              <h2 className="text-lg tracking-[-0.03em]">{item.title}</h2>
              <p className="mt-3 max-w-3xl text-base leading-relaxed text-faint" aria-live={current ? "polite" : undefined}>
                {item.body}
              </p>
            </div>
          );
        })}
      </div>
      <ol className="mt-6 flex flex-wrap gap-2">
        {steps.map((item, itemIndex) => (
          <li key={item.title}>
            <button
              type="button"
              aria-current={itemIndex === index ? "step" : undefined}
              onClick={() => setIndex(itemIndex)}
              className={`border px-2.5 py-1 font-mono text-[0.65rem] tracking-[-0.015rem] uppercase ${
                itemIndex === index ? "border-accent text-accent" : "border-line text-muted"
              }`}
            >
              {item.title}
            </button>
          </li>
        ))}
      </ol>

      <div className="mt-10 max-w-4xl">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Box quiet={quiet} lit={lit("an")} title="Analyst" detail="Team fincrime-ops" />
            <Down quiet={quiet} lit={lit("aa1")} />
          </div>
          <div>
            <Box quiet={quiet} lit={lit("ca")} title="Case management app" detail="Raises alert 4471" />
            <Down quiet={quiet} lit={lit("aa2")} />
          </div>
        </div>
        <Box quiet={quiet} lit={lit("acc")} title="Access" detail="ai.enterprise.internal. Corporate SSO, HTTPS, one internal address" />
        <Down quiet={quiet} lit={lit("ag")} />

        <div className="border border-line px-3 py-3">
          <p className={`font-mono text-[0.65rem] tracking-[-0.015rem] uppercase ${lit("gw") ? "text-accent" : "text-muted"}`}>
            Gateway
          </p>
          <p className="mt-1 text-xs leading-snug text-faint">Applies policy compliance.aml-review</p>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Box quiet={quiet} lit={lit("g1")} title="Auth + policy" />
            <Box quiet={quiet} lit={lit("g2")} title="Router" />
            <Box quiet={quiet} lit={lit("g3")} title="Budget" />
            <Box quiet={quiet} lit={lit("g4")} title="Guard + log" />
          </div>
        </div>
        <Down quiet={quiet} lit={lit("ga")} />

        <div className="grid grid-cols-1 items-end gap-2 lg:grid-cols-[minmax(0,1fr)_2.25rem_minmax(0,0.72fr)]">
          <div>
            <p className={`font-mono text-[0.65rem] tracking-[-0.015rem] uppercase ${lit("agc") ? "text-accent" : "text-muted"}`}>
              Compliance agent v1.x
            </p>
            <p className="mt-1 text-xs leading-snug text-faint">Code fixes the steps, the model reasons</p>
          </div>
          <span className="hidden lg:block" />
          <p className={`font-mono text-[0.65rem] tracking-[-0.015rem] text-muted uppercase ${quiet ? "opacity-40" : ""}`}>
            Tools, as the caller
          </p>
        </div>
        <div className="mt-3 grid gap-2">
          <AgentStep quiet={quiet} lit={lit("s1")} label="1. Read the alert, plan" />
          <AgentStep quiet={quiet} lit={lit("s2")} label="2. Pull 90 days of transactions" linkLit={lit("lc")} tool="Enterprise core DB" toolLit={lit("tc")} />
          <AgentStep quiet={quiet} lit={lit("s3")} label="3. Check customer profile" linkLit={lit("lk")} tool="KYC profile" toolLit={lit("tk")} />
          <AgentStep quiet={quiet} lit={lit("s4")} label="4. Find policy and past cases" linkLit={lit("ls")} tool="SharePoint + past cases" toolLit={lit("ts")} />
          <AgentStep quiet={quiet} lit={lit("s5")} label="5. Screen against sanctions" linkLit={lit("lx")} tool="Sanctions API, via egress" toolLit={lit("tx")} dashed />
          <AgentStep quiet={quiet} lit={lit("s6")} label="6. Draft the finding" />
          <AgentStep quiet={quiet} lit={lit("s7")} label="7. Stop for human review" />
        </div>

        <Down quiet={quiet} lit={lit("ap")} both />
        <Box quiet={quiet} lit={lit("px")} title="LLM proxy" detail="LiteLLM. The only path to any model" />
        <Down quiet={quiet} lit={lit("pg")} both />

        <div className="border border-line px-3 py-3">
          <p className={`font-mono text-[0.65rem] tracking-[-0.015rem] uppercase ${lit("gpu") ? "text-accent" : "text-muted"}`}>
            GPU host
          </p>
          <p className="mt-1 text-xs leading-snug text-faint">vLLM, offline. Local models only, no internet</p>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Box quiet={quiet} lit={lit("mq")} title="Qwen3-30B" detail="8001, chat" />
            <Box quiet={quiet} lit={lit("md")} title="DeepSeek-R1" detail="8002, reasoning" />
            <Box quiet={quiet} lit={lit("mb")} title="BGE-M3" detail="8003, embeddings" />
            <Box quiet={quiet} lit={lit("mr")} title="Reranker" detail="8004, reranking" />
          </div>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          <Box quiet={quiet} lit={lit("pgs")} title="Postgres" detail="Queue, vectors, audit" />
          <Box quiet={quiet} lit={lit("rds")} title="Redis" detail="Token budgets" />
          <Box quiet={quiet} lit={lit("otl")} title="OpenTelemetry" detail="Traces to monitoring" />
        </div>
        <div className="mt-4">
          <Box quiet={quiet} lit={lit("hr")} title="Human review" detail="The analyst approves, edits, or rejects the finding" />
        </div>
      </div>
    </section>
  );
}

function AgentStep({
  quiet,
  lit,
  label,
  linkLit = false,
  tool,
  toolLit = false,
  dashed = false,
}: {
  quiet: boolean;
  lit: boolean;
  label: string;
  linkLit?: boolean;
  tool?: string;
  toolLit?: boolean;
  dashed?: boolean;
}) {
  return (
    <div className="grid grid-cols-1 items-center gap-2 lg:grid-cols-[minmax(0,1fr)_2.25rem_minmax(0,0.72fr)]">
      <Box quiet={quiet} lit={lit} title={label} />
      {tool ? (
        <>
          <div className="hidden lg:block">
            <Across quiet={quiet} lit={linkLit} dashed={dashed} />
          </div>
          <Box quiet={quiet} lit={toolLit} title={tool} dashed={dashed} />
        </>
      ) : (
        <>
          <span className="hidden lg:block" />
          <span className="hidden lg:block" />
        </>
      )}
    </div>
  );
}
