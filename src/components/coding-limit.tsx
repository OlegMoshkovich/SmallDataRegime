"use client";

import { useEffect, useState, type ReactNode } from "react";

const steps = [
  {
    title: "The whole system",
    body: "A coding agent is a loop running on the developer's machine. It sends the conversation to the model, and the model answers with either text or a tool call. The loop runs the tool in the project and sends back the result. Press Next to follow one enterprise feature. The repository is a made-up example: Postgres with Flyway migrations, a Spring Boot payments service, and a React mobile web app.",
    on: null,
  },
  {
    title: "1. The developer asks",
    body: "\"Let customers set their own daily limit for outgoing transfers, up to the enterprise's maximum. Lowering it applies at once. Raising it needs an SMS code. Block any transfer that would go over the limit.\" The prompt also includes AGENTS.md, which says amounts are stored as whole kuruş (never floats), days follow Istanbul time, and every limit change must be audited.",
    on: ["you", "ay", "loop", "ctx"],
  },
  {
    title: "2. It explores the code",
    body: "There is no index. The model asks for searches, and the loop runs them as plain file searches. It finds the latest Flyway migration, TransferService.java, the OTP service that already sends SMS codes, and TransferScreen.tsx, then reads them. Each result goes back to the model on the next call.",
    on: ["mdl", "am", "loop", "ctx", "at", "tools", "tS", "tR", "ar", "repo", "rD", "rB", "rF"],
  },
  {
    title: "3. It makes a plan",
    body: "The model writes a todo list the developer can see: 1. add a customer limits table and an audit table, 2. add the check to TransferService and an API to change the limit, 3. add a limit screen and a clear error on the transfer screen, 4. write tests for the edge cases and run them.",
    on: ["mdl", "am", "loop", "plan"],
  },
  {
    title: "4. Data layer",
    body: "It writes migration V43__customer_transfer_limits.sql: one table for each customer's daily limit in kuruş, and one for every change (old value, new value, who, when, channel). Running the migration is a shell command, so the permission check asks first. The developer approves, and it runs against the local test database only.",
    on: ["loop", "perm", "you", "ay", "at", "tools", "tE", "tB", "ar", "repo", "rD"],
  },
  {
    title: "5. Backend",
    body: "In TransferService it sums today's sent and pending transfers and blocks any transfer that would go over the limit, inside the same database transaction so two transfers at once cannot both slip through. It adds PUT /limits/daily, which lowers the limit at once but asks the existing OTP service for an SMS code before raising it. Every change writes an audit row.",
    on: ["loop", "at", "tools", "tR", "tE", "ar", "repo", "rB"],
  },
  {
    title: "6. Frontend, by a subagent",
    body: "To keep the main context small, a subagent with its own fresh context builds the UI: a limit screen with the enterprise's maximum shown, the SMS code step when raising, and a clear message on the transfer screen (\"This transfer would exceed your daily limit of 50,000 TL\"). It sends back only a short summary.",
    on: ["loop", "at", "tools", "tA", "tR", "tE", "ar", "repo", "rF"],
  },
  {
    title: "7. Test, fail, fix",
    body: "Bash runs the JUnit and UI tests. One fails: a transfer at 00:30 in Istanbul counts against yesterday's limit, because the code used the server's UTC date. The model reads the failure, switches the check to the Europe/Istanbul day as AGENTS.md says, and reruns the tests until they pass.",
    on: ["mdl", "am", "loop", "at", "tools", "tB", "tE", "ar", "repo", "rT", "rB"],
  },
  {
    title: "8. Keep the context small",
    body: "After many file reads and test logs, the context is close to full. Compaction summarizes the older turns (what changed and why) and drops the raw output, so the agent can keep working without losing the plan or the AGENTS.md rules.",
    on: ["loop", "cmp", "ctx", "plan"],
  },
  {
    title: "9. Review and commit",
    body: "The agent summarizes the change across all three layers, the edge cases it tested, and the audit trail it added. The developer reviews the diff and, with their OK, it creates a branch and commits. The pull request then goes through the enterprise's normal code review and release process. In the enterprise's own setup, the model call would go to the air-gapped LLM proxy, so no code leaves the enterprise.",
    on: ["you", "ay", "loop", "perm", "at", "tools", "tB", "ar", "repo", "rG", "rD", "rB", "rF"],
  },
] as const;

function Box({
  lit,
  quiet,
  title,
  detail,
  className = "",
}: {
  lit: boolean;
  quiet: boolean;
  title: string;
  detail?: string;
  className?: string;
}) {
  const faded = quiet && !lit;
  return (
    <div className={`border border-line px-3 py-2.5 ${faded ? "bg-[#f4f3f2] opacity-40" : "bg-surface"} ${className}`}>
      <p className={`font-mono text-[0.65rem] tracking-[-0.015rem] uppercase ${lit ? "text-accent" : "text-muted"}`}>
        {title}
      </p>
      {detail ? <p className="mt-1 text-xs leading-snug text-faint">{detail}</p> : null}
    </div>
  );
}

function Down({ lit, quiet }: { lit: boolean; quiet: boolean }) {
  return (
    <div className={`flex justify-center py-1 ${lit ? "text-accent" : quiet ? "text-[#d6d3d2] opacity-40" : "text-[#d6d3d2]"}`} aria-hidden>
      <svg viewBox="0 0 12 20" className="h-5 w-3" fill="none" stroke="currentColor" strokeWidth="1.25">
        <path d="M2 6.5 6 2.5l4 4" />
        <path d="M6 2v14" />
        <path d="M2 12.5 6 17l4-4.5" />
      </svg>
    </div>
  );
}

function Frame({
  lit,
  title,
  detail,
  children,
}: {
  lit: boolean;
  title: string;
  detail: string;
  children: ReactNode;
}) {
  return (
    <div className="border border-dashed border-line px-3 py-3">
      <p className={`font-mono text-[0.65rem] tracking-[-0.015rem] uppercase ${lit ? "text-accent" : "text-muted"}`}>
        {title}
      </p>
      <p className="mt-1 text-xs leading-snug text-faint">{detail}</p>
      <div className="mt-3">{children}</div>
    </div>
  );
}

export function CodingLimit() {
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
        One feature
      </p>
      <p className="mt-8 max-w-3xl text-xl tracking-[-0.03em]">
        Let customers set their own daily limit for outgoing transfers, up to the enterprise&apos;s maximum.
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
            <Box quiet={quiet} lit={lit("you")} title="Enterprise developer" detail="Asks, approves, reviews" />
            <Down quiet={quiet} lit={lit("ay")} />
          </div>
          <div>
            <Box quiet={quiet} lit={lit("mdl")} title="Model" detail="Model API or LLM proxy" />
            <Down quiet={quiet} lit={lit("am")} />
          </div>
        </div>

        <Frame lit={lit("loop")} title="Agent loop, on the developer's machine" detail="Think, call a tool, read the result, repeat">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Box quiet={quiet} lit={lit("ctx")} title="Context" detail="AGENTS.md, chat" />
            <Box quiet={quiet} lit={lit("plan")} title="Plan" detail="Todo list" />
            <Box quiet={quiet} lit={lit("perm")} title="Permissions" detail="Ask or allow, hooks" />
            <Box quiet={quiet} lit={lit("cmp")} title="Compaction" detail="Trims old turns" />
          </div>
        </Frame>
        <Down quiet={quiet} lit={lit("at")} />

        <Frame lit={lit("tools")} title="Tools" detail="Run locally, inside the project folder">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            <Box quiet={quiet} lit={lit("tS")} title="Search" />
            <Box quiet={quiet} lit={lit("tR")} title="Read" />
            <Box quiet={quiet} lit={lit("tE")} title="Edit" />
            <Box quiet={quiet} lit={lit("tB")} title="Bash" />
            <Box quiet={quiet} lit={lit("tA")} title="Subagent" />
            <Box quiet={quiet} lit={lit("tM")} title="MCP" />
          </div>
        </Frame>
        <Down quiet={quiet} lit={lit("ar")} />

        <Frame lit={lit("repo")} title="Payments repository" detail="Files on disk, under git">
          <div className="grid gap-2 sm:grid-cols-3">
            <Box quiet={quiet} lit={lit("rD")} title="Data layer" detail="Limits table, migration" />
            <Box quiet={quiet} lit={lit("rB")} title="Backend" detail="Transfer service, API" />
            <Box quiet={quiet} lit={lit("rF")} title="Frontend" detail="Limit screen, errors" />
          </div>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <Box quiet={quiet} lit={lit("rT")} title="Tests" />
            <Box quiet={quiet} lit={lit("rG")} title="Git: branch, diff, commit" />
          </div>
        </Frame>
      </div>
    </section>
  );
}
