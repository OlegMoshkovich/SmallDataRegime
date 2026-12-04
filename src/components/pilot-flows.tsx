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
  selected = false,
  onSelect,
}: {
  step: FlowStep;
  shared?: boolean;
  dimmed?: boolean;
  selected?: boolean;
  onSelect?: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={(event) => {
        event.stopPropagation();
        onSelect?.();
      }}
      className={`flex h-full min-w-0 w-full items-start gap-2.5 border bg-surface px-3 py-3 text-left transition-opacity hover:bg-sunken/50 ${
        selected ? "border-foreground outline outline-1 outline-foreground/40" : "border-line"
      } ${dimmed ? "opacity-30" : "opacity-100"}`}
    >
      <FlowIcon kind={step.icon} />
      <div className="min-w-0">
        <p
          className={`break-words font-mono text-[0.65rem] leading-snug tracking-[-0.015rem] uppercase ${
            selected ? "text-foreground underline" : shared ? "text-accent" : "text-foreground"
          }`}
        >
          {step.title}
        </p>
        <p className="mt-1 break-words text-[0.7rem] leading-snug text-faint">{step.detail}</p>
      </div>
    </button>
  );
}

function keyStage(id: string) {
  return `stage:${id}`;
}
function keyTrack(id: string) {
  return `track:${id}`;
}
function keyStep(trackId: string, title: string) {
  return `step:${trackId}:${title}`;
}
function keyCore(title: string) {
  return `core:${title}`;
}
const KEY_CORE_ROW = "core-row";

export function PilotFlows() {
  const [selected, setSelected] = useState<string[]>([]);

  function toggle(id: string) {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  function clear() {
    setSelected([]);
  }

  const hasSelection = selected.length > 0;
  const selectedStages = new Set(
    selected.filter((id) => id.startsWith("stage:")).map((id) => id.slice("stage:".length)),
  );
  const selectedTracks = new Set(
    selected.filter((id) => id.startsWith("track:")).map((id) => id.slice("track:".length)),
  );
  const coreFromStages = new Set(
    [...selectedStages].flatMap((stageId) => {
      const mapped = stageCoreMap[stageId as (typeof stages)[number]["id"]];
      return mapped ?? [];
    }),
  );

  function isOn(id: string) {
    return selected.includes(id);
  }

  function stageBright(stageId: string) {
    if (!hasSelection) return true;
    if (selectedStages.has(stageId)) return true;
    const stageIndex = stages.findIndex((stage) => stage.id === stageId);
    if (
      stageIndex >= 0 &&
      journeyTracks.some((track) => {
        const step = track.steps[stageIndex];
        return step ? isOn(keyStep(track.id, step.title)) : false;
      })
    ) {
      return true;
    }
    for (const id of selected) {
      if (!id.startsWith("core:")) continue;
      const title = id.slice("core:".length);
      if (stageCoreMap[stageId as (typeof stages)[number]["id"]]?.includes(title)) return true;
    }
    return false;
  }

  function trackBright(trackId: string) {
    if (!hasSelection) return true;
    if (selectedTracks.has(trackId)) return true;
    return selected.some((id) => id.startsWith(`step:${trackId}:`));
  }

  function stepBright(trackId: string, title: string, stageId: string) {
    if (!hasSelection) return true;
    if (isOn(keyStep(trackId, title))) return true;
    if (selectedTracks.has(trackId)) return true;
    if (selectedStages.has(stageId)) return true;
    return false;
  }

  function coreBright(title: string) {
    if (!hasSelection) return true;
    if (isOn(keyCore(title))) return true;
    if (isOn(KEY_CORE_ROW)) return true;
    if (coreFromStages.has(title)) return true;
    return false;
  }

  function coreRowBright() {
    if (!hasSelection) return true;
    if (isOn(KEY_CORE_ROW)) return true;
    if (selected.some((id) => id.startsWith("core:"))) return true;
    if (selectedStages.size > 0) return true;
    return false;
  }

  return (
    <section className="min-w-0 border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
          <span className="size-1.5 bg-accent" aria-hidden />
          Flows
        </p>
        {hasSelection ? (
          <button
            type="button"
            onClick={clear}
            className="font-mono text-[0.6rem] tracking-[-0.015rem] text-muted uppercase hover:text-foreground"
          >
            Clear
          </button>
        ) : null}
      </div>

      <div className="mt-10 overflow-x-auto">
        <div className="min-w-[58rem]">
          <div className="grid grid-cols-[10.5rem_repeat(6,minmax(0,1fr))] gap-x-3 gap-y-2 border-b border-line pb-4">
            <div />
            {stages.map((stage) => {
              const on = isOn(keyStage(stage.id));
              const bright = stageBright(stage.id);
              return (
                <button
                  key={stage.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(keyStage(stage.id))}
                  className={`min-w-0 rounded-sm px-1 text-left transition-opacity hover:bg-sunken/50 ${
                    bright ? "opacity-100" : "opacity-30"
                  } ${on ? "outline outline-1 outline-foreground/40" : ""}`}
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
            {journeyTracks.map((track) => {
              const trackOn = isOn(keyTrack(track.id));
              const bright = trackBright(track.id);
              return (
                <div key={track.id}>
                  <div className="grid grid-cols-[10.5rem_repeat(6,minmax(0,1fr))] items-stretch gap-x-3">
                    <button
                      type="button"
                      aria-pressed={trackOn}
                      onClick={() => toggle(keyTrack(track.id))}
                      className={`flex flex-col justify-center rounded-sm pr-2 text-left transition-opacity hover:bg-sunken/50 ${
                        bright ? "opacity-100" : "opacity-30"
                      } ${trackOn ? "outline outline-1 outline-foreground/40" : ""}`}
                    >
                      <p
                        className={`font-mono text-[0.75rem] tracking-[-0.015rem] uppercase ${
                          trackOn ? "text-foreground underline" : "text-accent"
                        }`}
                      >
                        {track.label}
                      </p>
                      <p className="mt-1 text-[0.7rem] leading-snug text-faint">{track.audience}</p>
                    </button>
                    {track.steps.map((step, index) => {
                      const stageId = stages[index]!.id;
                      const id = keyStep(track.id, step.title);
                      const on = isOn(id);
                      return (
                        <StepCell
                          key={id}
                          step={step}
                          selected={on}
                          dimmed={!stepBright(track.id, step.title, stageId)}
                          onSelect={() => toggle(id)}
                        />
                      );
                    })}
                  </div>
                  <div
                    className="mt-3 ml-[10.5rem] border-t border-dashed border-line-strong"
                    aria-hidden
                  />
                </div>
              );
            })}

            <div>
              <div className="grid grid-cols-[10.5rem_minmax(0,1fr)] items-stretch gap-x-3">
                <button
                  type="button"
                  aria-pressed={isOn(KEY_CORE_ROW)}
                  onClick={() => toggle(KEY_CORE_ROW)}
                  className={`flex flex-col justify-center rounded-sm pr-2 text-left transition-opacity hover:bg-sunken/50 ${
                    coreRowBright() ? "opacity-100" : "opacity-30"
                  } ${isOn(KEY_CORE_ROW) ? "outline outline-1 outline-foreground/40" : ""}`}
                >
                  <p
                    className={`font-mono text-[0.75rem] tracking-[-0.015rem] uppercase ${
                      isOn(KEY_CORE_ROW) ? "text-foreground underline" : "text-accent"
                    }`}
                  >
                    Shared core
                  </p>
                  <p className="mt-1 text-[0.7rem] leading-snug text-faint">used by every journey</p>
                </button>
                <div className="grid grid-cols-7 items-stretch gap-x-3">
                  {coreSteps.map((step) => {
                    const id = keyCore(step.title);
                    const on = isOn(id);
                    return (
                      <StepCell
                        key={id}
                        step={step}
                        shared
                        selected={on}
                        dimmed={!coreBright(step.title)}
                        onSelect={() => toggle(id)}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
