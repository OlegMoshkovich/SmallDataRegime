"use client";

import { useEffect, useState } from "react";

const steps = [
  {
    title: "Before you ask",
    body: "Long before the question, connectors crawl the apps. A market-sizing deck in Drive, a finance thread in Slack, and a strategy wiki page are copied with their permissions, joined with who wrote them and who opened them, and written into the index.",
    on: ["apps", "a1", "conn", "a2", "kg", "pc", "pp", "pa", "a3", "sc", "sp", "sa", "a4", "df", "a5", "idx", "ik", "iv", "ip", "ig"],
  },
  {
    title: "1. You ask",
    body: "You type “Tell me about the total addressable market numbers.” The model rewrites it into search terms such as TAM, market size, and market sizing, and works out that you want the figures and where they came from.",
    on: ["emp", "ae", "as", "s1", "m1", "llm"],
  },
  {
    title: "2. Plan",
    body: "The model plans a few searches: an exact search for “TAM”, a meaning search for “how big is our market”, and a search for the latest version of the market-sizing deck.",
    on: ["as", "s2", "l1", "m2", "llm"],
  },
  {
    title: "3. Search",
    body: "Code runs those searches against the index. Keywords catch the slides that say “TAM”. Vectors catch a wiki page titled “Market opportunity” that never uses the acronym.",
    on: ["as", "s3", "l2", "a6", "idx", "ik", "iv"],
  },
  {
    title: "4. Check permissions",
    body: "Code drops anything you cannot open, such as a board-only version of the deck. You only see what you could already open in Drive or Slack.",
    on: ["as", "s4", "l3", "idx", "ip"],
  },
  {
    title: "5. Rank",
    body: "Graph signals push up the current deck that the strategy team edits and colleagues open, and push down last year's copy that nobody uses any more.",
    on: ["as", "s5", "l4", "idx", "ig", "kg", "pp", "pa"],
  },
  {
    title: "6. Check results",
    body: "The model reads the top results. If the deck and a newer finance thread give different figures, it goes back to the plan and searches for the latest one before answering.",
    on: ["as", "s6", "l5", "m6", "llm"],
  },
  {
    title: "7. Answer",
    body: "The model writes the answer only from those results: the TAM figure, how it was worked out, and links to the deck and the thread. If the sources disagree, it says so.",
    on: ["as", "s7", "l6", "m7", "llm", "aa", "ans"],
  },
] as const;

const assistantSteps = [
  { id: "s1", after: "l1", model: "m1", label: "1. Understand the question" },
  { id: "s2", after: "l2", model: "m2", label: "2. Plan the searches" },
  { id: "s3", after: "l3", model: "", label: "3. Search the index" },
  { id: "s4", after: "l4", model: "", label: "4. Check permissions" },
  { id: "s5", after: "l5", model: "", label: "5. Rank with graph signals" },
  { id: "s6", after: "l6", model: "m6", label: "6. Check the results" },
  { id: "s7", after: "", model: "m7", label: "7. Write the cited answer" },
] as const;

function Box({
  lit,
  title,
  detail,
  className = "",
}: {
  lit: boolean;
  title: string;
  detail?: string;
  className?: string;
}) {
  return (
    <div className={`border border-line px-3 py-2.5 ${lit ? "bg-surface" : "bg-[#f4f3f2] opacity-40"} ${className}`}>
      <p className={`font-mono text-[0.65rem] tracking-[-0.015rem] uppercase ${lit ? "text-accent" : "text-muted"}`}>
        {title}
      </p>
      {detail ? <p className="mt-1 text-xs leading-snug text-faint">{detail}</p> : null}
    </div>
  );
}

function Down({ lit }: { lit: boolean }) {
  return (
    <div className={`flex justify-center py-1 ${lit ? "text-accent" : "text-[#d6d3d2]"}`} aria-hidden>
      <svg viewBox="0 0 12 16" className="h-4 w-3" fill="none" stroke="currentColor" strokeWidth="1.25">
        <path d="M6 1v11" />
        <path d="M2 8.5 6 13l4-4.5" />
      </svg>
    </div>
  );
}

export function DocumentQuestion() {
  const [index, setIndex] = useState(0);
  const step = steps[index];
  const lit = (id: string) => (step.on as readonly string[]).includes(id);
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
        One question
      </p>
      <p className="mt-8 max-w-3xl text-xl tracking-[-0.03em]">
        Tell me about the total addressable market numbers.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-muted uppercase">
          Step {index + 1} of {steps.length}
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

      <div className="mt-10 grid gap-8 lg:grid-cols-2 lg:items-start">
        <div>
          <p className="font-mono text-[0.65rem] tracking-[-0.015rem] text-muted uppercase">Before the question</p>
          <div className="mt-4">
            <Box lit={lit("apps")} title="Company apps" detail="Drive deck, Slack thread, wiki" />
            <Down lit={lit("a1")} />
            <Box lit={lit("conn")} title="Connectors" detail="Crawl content and permissions" />
            <Down lit={lit("a2")} />
            <div className={`border border-line px-3 py-3 ${lit("kg") ? "bg-surface" : "bg-[#f4f3f2]"}`}>
              <p className={`font-mono text-[0.65rem] tracking-[-0.015rem] uppercase ${lit("kg") ? "text-accent" : "text-muted"}`}>
                Knowledge graph
              </p>
              <p className="mt-1 text-xs leading-snug text-faint">Three pillars, each backed by a store</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                <Box lit={lit("pc")} title="Content" detail="Docs, tickets, messages" />
                <Box lit={lit("pp")} title="People" detail="Who, roles, teams" />
                <Box lit={lit("pa")} title="Activity" detail="Views, edits, shares" />
              </div>
            </div>
            <Down lit={lit("a3")} />
            <div className="grid gap-2 sm:grid-cols-3">
              <Box lit={lit("sc")} title="Cloud SQL + Storage" detail="Crawled items, parsed text" />
              <Box lit={lit("sp")} title="Cloud SQL" detail="Identities and groups" />
              <Box lit={lit("sa")} title="Activity events" detail="Store not public" />
            </div>
            <Down lit={lit("a4")} />
            <Box lit={lit("df")} title="Dataflow pipelines" detail="Join content, people, and activity into signals" />
            <Down lit={lit("a5")} />
            <div className={`border border-line px-3 py-3 ${lit("idx") ? "bg-surface" : "bg-[#f4f3f2]"}`}>
              <p className={`font-mono text-[0.65rem] tracking-[-0.015rem] uppercase ${lit("idx") ? "text-accent" : "text-muted"}`}>
                Served search index
              </p>
              <p className="mt-1 text-xs leading-snug text-faint">What the assistant actually searches</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Box lit={lit("ik")} title="Keywords" />
                <Box lit={lit("iv")} title="Vectors" />
                <Box lit={lit("ip")} title="Permissions" />
                <Box lit={lit("ig")} title="Graph signals" />
              </div>
            </div>
          </div>
        </div>

        <div>
          <p className="font-mono text-[0.65rem] tracking-[-0.015rem] text-muted uppercase">When you ask</p>
          <div className="mt-4 grid grid-cols-[5.5rem_minmax(0,1fr)_6.5rem] items-stretch gap-2 sm:grid-cols-[7.5rem_minmax(0,1fr)_8.5rem]">
            <div className="flex flex-col justify-between gap-2">
              <Box lit={lit("emp")} title="You" />
              <Box lit={lit("ans")} title="Cited answer" />
            </div>
            <div className={`border px-3 py-3 ${lit("as") ? "border-line" : "border-dashed border-line"}`}>
              <p className={`font-mono text-[0.65rem] tracking-[-0.015rem] uppercase ${lit("as") ? "text-accent" : "text-muted"}`}>
                Assistant
              </p>
              <p className="mt-1 text-xs leading-snug text-faint">Code runs the steps, the model reasons</p>
              <ol className="mt-3">
                {assistantSteps.map((item) => (
                  <li key={item.id}>
                    <div className="flex items-center gap-2">
                      <div className={`min-w-0 flex-1 border border-line px-3 py-2 ${lit(item.id) ? "bg-surface" : "bg-[#f4f3f2] opacity-40"}`}>
                        <p className={`font-mono text-[0.65rem] tracking-[-0.015rem] uppercase ${lit(item.id) ? "text-accent" : "text-muted"}`}>
                          {item.label}
                        </p>
                      </div>
                      <span
                        aria-hidden
                        className={`h-px w-3 shrink-0 ${item.model && lit(item.model) ? "bg-accent" : "bg-transparent"}`}
                      />
                    </div>
                    {item.after ? <Down lit={lit(item.after)} /> : null}
                  </li>
                ))}
              </ol>
            </div>
            <Box lit={lit("llm")} title="Language model" detail="Via model hub" className="flex h-full flex-col justify-center" />
          </div>
          <p className={`mt-3 text-xs leading-snug ${lit("a6") ? "text-accent" : "text-muted"}`}>
            Step 3 searches the index. The other steps stay in the assistant.
          </p>
        </div>
      </div>
    </section>
  );
}
