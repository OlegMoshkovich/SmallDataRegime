"use client";

import { useState } from "react";

type IconKind =
  | "chat"
  | "cube"
  | "cube-accent"
  | "stack"
  | "sheet"
  | "search"
  | "bubble"
  | "chart"
  | "save"
  | "terminal"
  | "git"
  | "lock"
  | "db";

type FlowStep = {
  title: string;
  detail: string;
  icon: IconKind;
};

type FlowTrack = {
  id: string;
  label: string;
  audience: string;
  steps: FlowStep[];
  shared?: boolean;
};

const stages = [
  { id: "open", label: "Open", note: "one place to start" },
  { id: "ask", label: "Ask", note: "in plain language" },
  { id: "wait", label: "Wait", note: "the agent works, shows progress" },
  { id: "result", label: "Result", note: "grounded in real sources" },
  { id: "check", label: "Check", note: "the person verifies it" },
  { id: "next", label: "Next step", note: "the person decides" },
] as const;

const journeyTracks: FlowTrack[] = [
  {
    id: "knowledge",
    label: "Knowledge",
    audience: "for staff",
    steps: [
      { title: "Chat UI", detail: "one URL for every module", icon: "chat" },
      { title: "Search agent", detail: "rewrites, retrieves, cites", icon: "cube" },
      { title: "Index + graph", detail: "passages and access lists", icon: "stack" },
      { title: "Cited answer", detail: "numbered sources", icon: "sheet" },
      { title: "Source link", detail: "opens the passage", icon: "search" },
      { title: "Follow up", detail: "ask again in thread", icon: "bubble" },
    ],
  },
  {
    id: "data",
    label: "Data",
    audience: "for analysts",
    steps: [
      { title: "Data space", detail: "catalog and questions", icon: "chat" },
      { title: "SQL agent", detail: "writes read-only SQL", icon: "cube" },
      { title: "Tables + catalog", detail: "joins and grants", icon: "stack" },
      { title: "Table + chart", detail: "numbers with the query", icon: "chart" },
      { title: "SQL shown", detail: "always visible", icon: "search" },
      { title: "Save", detail: "keep the answer", icon: "save" },
    ],
  },
  {
    id: "code",
    label: "Code",
    audience: "for developers",
    steps: [
      { title: "Ticket", detail: "from Jira or chat", icon: "sheet" },
      { title: "Coding agent", detail: "OpenCode, adapted", icon: "cube" },
      { title: "Sandbox", detail: "one container per task", icon: "terminal" },
      { title: "Code diff", detail: "change to review", icon: "sheet" },
      { title: "CI checks", detail: "tests before the PR", icon: "search" },
      { title: "Pull request", detail: "after approval", icon: "git" },
    ],
  },
];

const coreSteps: FlowStep[] = [
  { title: "Access", detail: "SSO and chat shell", icon: "lock" },
  { title: "Gateway", detail: "policy, route, budget", icon: "cube" },
  { title: "Agent runtime", detail: "steps, limits, approvals", icon: "cube" },
  { title: "LLM proxy", detail: "only path to models", icon: "cube" },
  { title: "Output guard", detail: "mask and classify", icon: "lock" },
  { title: "Audit log", detail: "hash chain of events", icon: "sheet" },
  { title: "Budgets", detail: "token caps per user", icon: "db" },
];

/** Which shared-core steps light up with each journey stage. */
const stageCoreMap: Record<(typeof stages)[number]["id"], string[]> = {
  open: ["Access", "Gateway"],
  ask: ["Gateway", "Agent runtime"],
  wait: ["Agent runtime"],
  result: ["Agent runtime", "LLM proxy"],
  check: ["Output guard"],
  next: ["Audit log", "Budgets"],
};

function FlowIcon({ kind }: { kind: IconKind }) {
  const accent = kind === "cube-accent";
  const stroke = accent ? "#FF5C00" : "#101010";

  if (kind === "cube" || kind === "cube-accent") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" aria-hidden>
        <polygon points="14,4 24,10 14,16 4,10" fill={accent ? "#e97858" : "#fff"} stroke={stroke} strokeWidth="1.1" />
        <polygon points="4,10 14,16 14,24 4,18" fill={accent ? "#b84828" : "#e7e4e2"} stroke={stroke} strokeWidth="1.1" />
        <polygon points="14,16 24,10 24,18 14,24" fill={accent ? "#FF5C00" : "#f7f6f5"} stroke={stroke} strokeWidth="1.1" />
      </svg>
    );
  }
  if (kind === "chat") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <rect x="5" y="6" width="18" height="14" fill="#f7f6f5" />
        <path d="M8 16h8M9 19.5h4" />
        <circle cx="10" cy="12" r="0.8" fill="#101010" stroke="none" />
        <circle cx="14" cy="12" r="0.8" fill="#101010" stroke="none" />
        <circle cx="18" cy="12" r="0.8" fill="#101010" stroke="none" />
      </svg>
    );
  }
  if (kind === "stack") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <path d="M14 5l9 4-9 4-9-4 9-4Z" fill="#f7f6f5" />
        <path d="M5 13l9 4 9-4" />
        <path d="M5 17l9 4 9-4" />
      </svg>
    );
  }
  if (kind === "sheet") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <path d="M9 5h8l5 5v13H9V5Z" fill="#f7f6f5" />
        <path d="M17 5v5h5M11 14h8M11 18h6" />
      </svg>
    );
  }
  if (kind === "chart") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <path d="M9 5h8l5 5v13H9V5Z" fill="#f7f6f5" />
        <path d="M17 5v5h5" />
        <path d="M12 20v-4M15 20v-6M18 20v-3" />
      </svg>
    );
  }
  if (kind === "search") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <circle cx="12.5" cy="12.5" r="5.5" fill="#f7f6f5" />
        <path d="M16.8 16.8 22 22" />
      </svg>
    );
  }
  if (kind === "bubble") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <path d="M7 8h14v10H12l-4 3.5V18H7V8Z" fill="#f7f6f5" />
        <circle cx="11" cy="13" r="0.9" fill="#101010" stroke="none" />
        <circle cx="14" cy="13" r="0.9" fill="#101010" stroke="none" />
        <circle cx="17" cy="13" r="0.9" fill="#101010" stroke="none" />
      </svg>
    );
  }
  if (kind === "save") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <rect x="5" y="6" width="18" height="16" fill="#f7f6f5" />
        <path d="M5 11h18M5 16h18" />
      </svg>
    );
  }
  if (kind === "terminal") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <rect x="5" y="7" width="18" height="14" fill="#f7f6f5" />
        <path d="M9 12l3 2.5L9 17M13 17h5" />
      </svg>
    );
  }
  if (kind === "git") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <circle cx="9" cy="8" r="2.2" fill="#f7f6f5" />
        <circle cx="9" cy="20" r="2.2" fill="#f7f6f5" />
        <circle cx="19" cy="14" r="2.2" fill="#f7f6f5" />
        <path d="M9 10.2v7.6M11 8.8l6.5 4.4M11 19.2l6.5-4.4" />
      </svg>
    );
  }
  if (kind === "lock") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <rect x="7" y="13" width="14" height="10" fill="#f7f6f5" />
        <path d="M10 13V9.5a4 4 0 0 1 8 0V13" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
      <ellipse cx="14" cy="8" rx="8" ry="3" fill="#f7f6f5" />
      <path d="M6 8v10c0 1.7 3.6 3 8 3s8-1.3 8-3V8" />
      <path d="M6 13c0 1.7 3.6 3 8 3s8-1.3 8-3" />
    </svg>
  );
}

function StepCell({
  step,
  shared = false,
  dimmed = false,
}: {
  step: FlowStep;
  shared?: boolean;
  dimmed?: boolean;
}) {
  return (
    <div
      className={`flex h-full min-w-0 w-full items-start gap-2.5 border border-line bg-surface px-3 py-3 transition-opacity ${
        dimmed ? "opacity-30" : "opacity-100"
      }`}
    >
      <FlowIcon kind={step.icon} />
      <div className="min-w-0">
        <p
          className={`break-words font-mono text-[0.65rem] leading-snug tracking-[-0.015rem] uppercase ${
            shared ? "text-accent" : "text-foreground"
          }`}
        >
          {step.title}
        </p>
        <p className="mt-1 break-words text-[0.7rem] leading-snug text-faint">{step.detail}</p>
      </div>
    </div>
  );
}

export function PilotFlows() {
  const [activeStage, setActiveStage] = useState<(typeof stages)[number]["id"] | null>(null);

  function selectStage(id: (typeof stages)[number]["id"]) {
    setActiveStage((current) => (current === id ? null : id));
  }

  return (
    <section className="min-w-0 border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
      <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
        <span className="size-1.5 bg-accent" aria-hidden />
        User flows
      </p>
      <p className="mt-5 max-w-3xl text-base leading-relaxed text-faint">
        How the system is composed, step by step. Three journeys share one core: open, ask, wait,
        result, check, next. Click a stage to isolate that column.
      </p>

      <div className="mt-10 overflow-x-auto">
        <div className="min-w-[58rem]">
          <div className="grid grid-cols-[10.5rem_repeat(6,minmax(0,1fr))] gap-x-3 gap-y-2 border-b border-line pb-4">
            <div className="flex items-end">
              {activeStage !== null ? (
                <button
                  type="button"
                  onClick={() => setActiveStage(null)}
                  className="font-mono text-[0.6rem] tracking-[-0.015rem] text-muted uppercase hover:text-foreground"
                >
                  Clear
                </button>
              ) : null}
            </div>
            {stages.map((stage) => {
              const on = activeStage === stage.id;
              const dimmed = activeStage !== null && !on;
              return (
                <button
                  key={stage.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => selectStage(stage.id)}
                  className={`min-w-0 px-1 text-left transition-opacity ${
                    dimmed ? "opacity-30" : "opacity-100"
                  }`}
                >
                  <p
                    className={`font-mono text-[0.7rem] tracking-[-0.015rem] uppercase ${
                      on ? "text-foreground underline" : "text-accent"
                    }`}
                  >
                    {stage.label}
                  </p>
                  <p className="mt-1 text-[0.65rem] leading-snug text-muted">{stage.note}</p>
                </button>
              );
            })}
          </div>

          <div className="mt-2 flex flex-col gap-5">
            {journeyTracks.map((track) => (
              <div key={track.id}>
                <div className="grid grid-cols-[10.5rem_repeat(6,minmax(0,1fr))] items-stretch gap-x-3">
                  <div className="flex flex-col justify-center pr-2">
                    <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
                      {track.label}
                    </p>
                    <p className="mt-1 text-[0.7rem] leading-snug text-faint">{track.audience}</p>
                  </div>
                  {track.steps.map((step, index) => {
                    const stageId = stages[index]?.id;
                    const dimmed = activeStage !== null && stageId !== activeStage;
                    return (
                      <StepCell
                        key={`${track.id}-${step.title}`}
                        step={step}
                        dimmed={dimmed}
                      />
                    );
                  })}
                </div>
                <div
                  className="mt-3 ml-[10.5rem] border-t border-dashed border-line-strong"
                  aria-hidden
                />
              </div>
            ))}

            <div>
              <div className="grid grid-cols-[10.5rem_minmax(0,1fr)] items-stretch gap-x-3">
                <div className="flex flex-col justify-center pr-2">
                  <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
                    Shared core
                  </p>
                  <p className="mt-1 text-[0.7rem] leading-snug text-faint">used by every journey</p>
                </div>
                <div className="grid grid-cols-7 items-stretch gap-x-3">
                  {coreSteps.map((step) => {
                    const dimmed =
                      activeStage !== null &&
                      !stageCoreMap[activeStage].includes(step.title);
                    return (
                      <StepCell
                        key={`core-${step.title}`}
                        step={step}
                        shared
                        dimmed={dimmed}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-8 max-w-3xl text-xs leading-relaxed text-faint">
        Orange on the shared core marks control: access, gateway, runtime, proxy, guard, audit and
        budgets. Every journey above runs through that path.
      </p>
    </section>
  );
}
