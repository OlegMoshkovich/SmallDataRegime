"use client";

import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import {
  scheduleBoards,
  scheduleDays,
  scheduleMilestones,
  type ScheduleSection,
  type ScheduleTask,
} from "@/lib/pilot-schedule";
import { scheduleBriefs } from "@/lib/pilot-schedule-briefs";

const dayCount = scheduleDays.length;

const taskCatalog: ScheduleTask[] = (() => {
  const byId = new Map<string, ScheduleTask>();
  for (const board of scheduleBoards) {
    for (const section of board.sections) {
      for (const task of section.tasks) {
        if (!byId.has(task.id)) byId.set(task.id, task);
      }
    }
  }
  return [...byId.values()];
})();

const boardByTaskId = (() => {
  const map = new Map<string, string>();
  for (const board of scheduleBoards) {
    if (board.id === "overview") continue;
    for (const section of board.sections) {
      if (section.kind !== "own") continue;
      for (const task of section.tasks) {
        if (!map.has(task.id)) map.set(task.id, board.id);
      }
    }
  }
  for (const board of scheduleBoards) {
    for (const section of board.sections) {
      for (const task of section.tasks) {
        if (!map.has(task.id)) map.set(task.id, board.id);
      }
    }
  }
  return map;
})();

function idsFromRefs(refs: string[]) {
  const ids = new Set<string>();
  for (const ref of refs) {
    for (const match of ref.matchAll(/\d+(?:\.\d+)+/g)) ids.add(match[0]);
  }
  return [...ids];
}

function resolveTasks(refs: string[]) {
  return idsFromRefs(refs)
    .map((id) => taskCatalog.find((task) => task.id === id))
    .filter((task): task is ScheduleTask => Boolean(task));
}

function barStyle(task: ScheduleTask) {
  const left = (task.start / dayCount) * 100;
  const width = Math.max(((task.end - task.start) / dayCount) * 100, 1.8);
  return { left: `${left}%`, width: `${width}%` };
}

function TaskMeta({
  task,
  kind,
  openDeps,
  onToggleDeps,
  interactive,
  onOpenTask,
  complete,
  onToggleComplete,
}: {
  task: ScheduleTask;
  kind: ScheduleSection["kind"];
  openDeps: "waits" | "others" | null;
  onToggleDeps: (kind: "waits" | "others") => void;
  interactive: boolean;
  onOpenTask?: (taskId: string) => void;
  complete: boolean;
  onToggleComplete: () => void;
}) {
  const waits = task.waitsOn?.length ? resolveTasks(task.waitsOn) : [];
  const others = task.othersWait?.length ? resolveTasks(task.othersWait) : [];

  return (
    <div className={`min-w-0 ${complete ? "opacity-60" : ""}`}>
      <div className="flex items-start gap-2">
        <button
          type="button"
          role="switch"
          aria-checked={complete}
          aria-label={complete ? `Mark ${task.id} not done` : `Mark ${task.id} done`}
          onClick={onToggleComplete}
          className={`mt-0.5 flex size-3.5 shrink-0 items-center justify-center border ${
            complete ? "border-accent bg-accent text-background" : "border-line-strong bg-surface"
          }`}
        >
          {complete ? (
            <svg viewBox="0 0 12 12" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M2.5 6.5 5 9l4.5-5.5" />
            </svg>
          ) : null}
        </button>
        <div className="min-w-0 flex-1">
          {onOpenTask ? (
            <button
              type="button"
              onClick={() => onOpenTask(task.id)}
              className={`font-mono text-[0.7rem] tracking-[-0.015rem] hover:underline ${
                complete ? "text-muted line-through" : "text-foreground"
              }`}
            >
              <span className="text-muted">{task.id}</span> {task.title}
            </button>
          ) : (
            <p
              className={`font-mono text-[0.7rem] tracking-[-0.015rem] ${
                complete ? "text-muted line-through" : "text-foreground"
              }`}
            >
              <span className="text-muted">{task.id}</span> {task.title}
            </p>
          )}
        </div>
      </div>
      <p className="mt-1 text-[0.7rem] leading-snug text-faint">{task.detail}</p>
      {task.done ? (
        <p className="mt-1 text-[0.65rem] leading-snug text-muted">Done when: {task.done}</p>
      ) : null}
      {task.owner ? (
        <p className="mt-1 font-mono text-[0.6rem] tracking-[-0.015rem] text-muted uppercase">
          From {task.owner}
        </p>
      ) : null}
      {task.waitsOn?.length ? (
        interactive ? (
          <button
            type="button"
            aria-expanded={openDeps === "waits"}
            onClick={() => onToggleDeps("waits")}
            className="mt-1 block border-b border-transparent pb-0.5 text-left text-[0.65rem] leading-snug text-faint hover:border-line hover:text-foreground"
          >
            Waits on{waits.length ? ` · ${waits.length}` : ""}: {task.waitsOn.join(", ")}
          </button>
        ) : (
          <p className="mt-1 text-[0.65rem] leading-snug text-faint">Waits on: {task.waitsOn.join(", ")}</p>
        )
      ) : null}
      {task.othersWait?.length ? (
        interactive ? (
          <button
            type="button"
            aria-expanded={openDeps === "others"}
            onClick={() => onToggleDeps("others")}
            className="mt-1 block border-b border-accent pb-0.5 text-left text-[0.65rem] leading-snug text-accent"
          >
            Others wait on this{others.length ? ` · ${others.length}` : ""}: {task.othersWait.join(", ")}
          </button>
        ) : (
          <p className="mt-1 border-b border-accent pb-0.5 text-[0.65rem] leading-snug text-accent">
            Others wait on this: {task.othersWait.join(", ")}
          </p>
        )
      ) : null}
      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
        {kind === "wait" ? null : task.critical ? (
          <p className="font-mono text-[0.6rem] tracking-[-0.015rem] text-accent uppercase">Critical path</p>
        ) : null}
        <button
          type="button"
          onClick={onToggleComplete}
          className={`font-mono text-[0.6rem] tracking-[-0.015rem] uppercase ${
            complete ? "text-accent" : "text-muted hover:text-foreground"
          }`}
        >
          {complete ? "Done" : "Mark done"}
        </button>
      </div>
    </div>
  );
}

const rowCols = "grid-cols-[minmax(14rem,18rem)_minmax(0,1fr)] gap-5";

function DayGrid() {
  return (
    <div
      className="pointer-events-none absolute inset-0 grid border-l border-line/60"
      style={{ gridTemplateColumns: `repeat(${dayCount}, minmax(0, 1fr))` }}
    >
      {scheduleDays.map((day) => (
        <div key={day} className="border-r border-line/60" />
      ))}
    </div>
  );
}

function onCriticalPathToMilestone(task: ScheduleTask, day: number) {
  return Boolean(task.critical) && task.start <= day;
}

function TimelineHeader({
  activeDay,
  onSelect,
  allOpen,
  noneOpen,
  onExpandAll,
  onCollapseAll,
}: {
  activeDay: number | null;
  onSelect: (day: number) => void;
  allOpen: boolean;
  noneOpen: boolean;
  onExpandAll: () => void;
  onCollapseAll: () => void;
}) {
  return (
    <div className={`mb-3 grid border-b border-line pb-3 ${rowCols}`}>
      <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
        <button
          type="button"
          onClick={onExpandAll}
          disabled={allOpen}
          className="font-mono text-[0.6rem] tracking-[-0.015rem] text-muted uppercase hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
        >
          Expand all
        </button>
        <button
          type="button"
          onClick={onCollapseAll}
          disabled={noneOpen}
          className="font-mono text-[0.6rem] tracking-[-0.015rem] text-muted uppercase hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
        >
          Collapse all
        </button>
        {activeDay !== null ? (
          <button
            type="button"
            onClick={() => onSelect(activeDay)}
            className="font-mono text-[0.6rem] tracking-[-0.015rem] text-muted uppercase hover:text-foreground"
          >
            Clear filter
          </button>
        ) : null}
      </div>
      <div className="relative min-w-0">
        <div className="relative h-8">
          {scheduleMilestones.map((item) => {
            const on = activeDay === item.day;
            return (
              <button
                key={item.day}
                type="button"
                aria-pressed={on}
                onClick={() => onSelect(item.day)}
                className="absolute top-0 flex -translate-x-1/2 flex-col items-center"
                style={{ left: `${((item.day + 0.5) / dayCount) * 100}%` }}
                title={`Isolate critical path through day ${item.day} ${item.label}`}
              >
                <span
                  className={`size-2 rotate-45 ${on ? "bg-foreground" : "bg-accent"}`}
                  aria-hidden
                />
                <span
                  className={`mt-1 whitespace-nowrap font-mono text-[0.55rem] tracking-[-0.015rem] uppercase ${
                    on ? "text-foreground underline" : "text-accent"
                  }`}
                >
                  day {item.day} {item.label}
                </span>
              </button>
            );
          })}
        </div>
        <div
          className="relative mt-2 grid font-mono text-[0.55rem] tracking-[-0.015rem] text-muted uppercase"
          style={{ gridTemplateColumns: `repeat(${dayCount}, minmax(0, 1fr))` }}
        >
          {scheduleDays.map((day) => (
            <span
              key={day}
              className={`text-center ${activeDay !== null && day > activeDay ? "opacity-30" : ""}`}
            >
              day {day}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function TaskRow({
  task,
  kind,
  nested = false,
  focused = false,
  onOpenTask,
  infoOn = false,
  onShowTip,
  onHideTip,
  doneIds,
  onToggleComplete,
}: {
  task: ScheduleTask;
  kind: ScheduleSection["kind"];
  nested?: boolean;
  focused?: boolean;
  onOpenTask?: (taskId: string) => void;
  infoOn?: boolean;
  onShowTip?: (event: ReactMouseEvent, taskId: string) => void;
  onHideTip?: () => void;
  doneIds: Set<string>;
  onToggleComplete: (taskId: string) => void;
}) {
  const waiting = kind === "wait";
  const critical = Boolean(task.critical) && !waiting;
  const complete = doneIds.has(task.id);
  const [openDeps, setOpenDeps] = useState<"waits" | "others" | null>(null);
  const deps =
    openDeps === "waits" && task.waitsOn
      ? resolveTasks(task.waitsOn)
      : openDeps === "others" && task.othersWait
        ? resolveTasks(task.othersWait)
        : [];
  const tipEnabled = Boolean(infoOn && onShowTip && scheduleBriefs[task.id] && !nested);

  return (
    <div
      data-task-id={nested ? undefined : task.id}
      className={`${nested ? "border-t border-line/70" : "border-t border-line"} ${
        focused ? "bg-accent/5 outline outline-1 outline-accent/40" : ""
      }`}
      onMouseEnter={tipEnabled ? (event) => onShowTip?.(event, task.id) : undefined}
      onMouseMove={tipEnabled ? (event) => onShowTip?.(event, task.id) : undefined}
      onMouseLeave={tipEnabled ? () => onHideTip?.() : undefined}
      onClick={
        tipEnabled
          ? (event) => {
              if (!window.matchMedia("(hover: none)").matches) return;
              event.stopPropagation();
              onShowTip?.(event, task.id);
            }
          : undefined
      }
    >
      <div className={`grid gap-3 py-3 ${rowCols} ${nested ? "pl-4" : ""}`}>
        <TaskMeta
          task={task}
          kind={kind}
          openDeps={openDeps}
          onToggleDeps={(next) => setOpenDeps((current) => (current === next ? null : next))}
          interactive={!nested}
          onOpenTask={nested ? onOpenTask : undefined}
          complete={complete}
          onToggleComplete={() => onToggleComplete(task.id)}
        />
        <div className="relative min-h-8 min-w-0 overflow-hidden">
          <DayGrid />
          <div
            className={`absolute top-1/2 h-5 -translate-y-1/2 ${
              complete
                ? "border border-accent/50 bg-accent/25"
                : waiting
                  ? "border border-dashed border-foreground/50 bg-transparent"
                  : critical
                    ? "border border-accent bg-accent"
                    : "border border-foreground/30 bg-[#d6d3d2]"
            }`}
            style={barStyle(task)}
            title={`${task.id} · day ${task.start}–${task.end}${complete ? " · done" : ""}`}
          />
        </div>
      </div>
      {!nested && deps.length ? (
        <div className="mb-2 border border-accent/30 bg-sunken/30">
          <p className="border-b border-line px-4 py-2 font-mono text-[0.6rem] tracking-[-0.015rem] text-accent uppercase">
            {openDeps === "others" ? "Tasks that wait on this" : "Tasks this waits on"} · {deps.length}
          </p>
          {deps.map((dep) => (
            <TaskRow
              key={`${task.id}-dep-${dep.id}`}
              task={dep}
              kind="own"
              nested
              onOpenTask={onOpenTask}
              infoOn={infoOn}
              doneIds={doneIds}
              onToggleComplete={onToggleComplete}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function SectionBlock({
  section,
  open,
  onToggle,
  focusTaskId,
  onOpenTask,
  milestoneDay,
  infoOn,
  onShowTip,
  onHideTip,
  doneIds,
  onToggleComplete,
}: {
  section: ScheduleSection;
  open: boolean;
  onToggle: () => void;
  focusTaskId: string | null;
  onOpenTask: (taskId: string) => void;
  milestoneDay: number | null;
  infoOn: boolean;
  onShowTip: (event: ReactMouseEvent, taskId: string) => void;
  onHideTip: () => void;
  doneIds: Set<string>;
  onToggleComplete: (taskId: string) => void;
}) {
  const tasks =
    milestoneDay === null
      ? section.tasks
      : section.tasks.filter((task) => onCriticalPathToMilestone(task, milestoneDay));
  if (!tasks.length) return null;

  return (
    <section className="mt-4 border-t border-line first:mt-0 first:border-t-0">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex w-full items-baseline gap-x-3 gap-y-1 py-3 pl-0.5 text-left"
      >
        <span aria-hidden className="mt-0.5 inline-flex size-3 shrink-0 items-center justify-center">
          <span
            className={`inline-block size-1.5 bg-accent transition-transform ${open ? "rotate-45" : ""}`}
          />
        </span>
        <span className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
          {section.label}
        </span>
        {section.note ? <span className="text-xs text-faint">{section.note}</span> : null}
        <span className="ml-auto font-mono text-[0.6rem] tracking-[-0.015rem] text-muted uppercase">
          {open ? "Hide" : "Show"} · {tasks.length}
        </span>
      </button>
      {open ? (
        <div className="pb-2">
          {tasks.map((task) => (
            <TaskRow
              key={`${section.id}-${task.id}-${task.title}`}
              task={task}
              kind={section.kind}
              focused={focusTaskId === task.id}
              onOpenTask={onOpenTask}
              infoOn={infoOn}
              onShowTip={onShowTip}
              onHideTip={onHideTip}
              doneIds={doneIds}
              onToggleComplete={onToggleComplete}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}

const DONE_STORAGE_KEY = "pilot-schedule-done";

function readDoneIds() {
  if (typeof window === "undefined") return new Set<string>();
  try {
    const raw = window.localStorage.getItem(DONE_STORAGE_KEY);
    if (!raw) return new Set<string>();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return new Set<string>();
    return new Set(parsed.filter((id): id is string => typeof id === "string"));
  } catch {
    return new Set<string>();
  }
}

export function PilotSchedule() {
  const sectionRef = useRef<HTMLElement>(null);
  const [boardId, setBoardId] = useState(scheduleBoards[0].id);
  const board = scheduleBoards.find((item) => item.id === boardId) ?? scheduleBoards[0];
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set());
  const [doneIds, setDoneIds] = useState<Set<string>>(() => new Set());
  const [doneReady, setDoneReady] = useState(false);
  const [focusTaskId, setFocusTaskId] = useState<string | null>(null);
  const [milestoneDay, setMilestoneDay] = useState<number | null>(null);
  const [infoOn, setInfoOn] = useState(false);
  const [tip, setTip] = useState<{
    title: string;
    glance: string;
    means: string;
    built: string;
    done: string;
    watch: string;
    x: number;
    y: number;
  } | null>(null);
  const activeMilestone =
    milestoneDay === null
      ? null
      : scheduleMilestones.find((item) => item.day === milestoneDay) ?? null;
  const showInfo = infoOn;

  function placeTip(event: { clientX: number; clientY: number }, taskId: string) {
    const brief = scheduleBriefs[taskId];
    const bounds = sectionRef.current?.getBoundingClientRect();
    if (!brief || !bounds) return null;
    const width = 320;
    const height = 280;
    let x = event.clientX - bounds.left + 14;
    let y = event.clientY - bounds.top + 18;
    if (x + width > bounds.width - 8) x = event.clientX - bounds.left - width - 10;
    if (y + height > bounds.height - 8) y = event.clientY - bounds.top - height - 10;
    return {
      title: `${brief.id} ${brief.title}`,
      glance: brief.glance,
      means: brief.means,
      built: brief.built,
      done: brief.done,
      watch: brief.watch,
      x: Math.max(8, x),
      y: Math.max(8, y),
    };
  }

  function showTip(event: ReactMouseEvent, taskId: string) {
    if (!showInfo) return;
    const coarse = window.matchMedia("(hover: none)").matches;
    if (coarse) {
      const next = placeTip(event, taskId);
      if (!next) return;
      setTip((current) => (current?.title === next.title ? null : next));
      return;
    }
    const next = placeTip(event, taskId);
    if (next) setTip(next);
  }

  function hideTip() {
    if (window.matchMedia("(hover: none)").matches) return;
    setTip(null);
  }

  function selectBoard(id: string) {
    setBoardId(id);
    setOpenIds(new Set());
    setFocusTaskId(null);
    setMilestoneDay(null);
    setTip(null);
  }

  function selectMilestone(day: number) {
    const nextDay = milestoneDay === day ? null : day;
    setMilestoneDay(nextDay);
    setFocusTaskId(null);
    setTip(null);
    if (nextDay === null) return;
    const overview = scheduleBoards.find((item) => item.id === "overview") ?? scheduleBoards[0];
    setBoardId(overview.id);
    setOpenIds(new Set(overview.sections.map((section) => section.id)));
  }

  function openTask(taskId: string) {
    const targetBoardId = boardByTaskId.get(taskId) ?? "overview";
    const next = scheduleBoards.find((item) => item.id === targetBoardId) ?? scheduleBoards[0];
    const section = next.sections.find((item) => item.tasks.some((task) => task.id === taskId));
    setBoardId(targetBoardId);
    setOpenIds(new Set(section ? [section.id] : next.sections.map((item) => item.id)));
    setFocusTaskId(taskId);
    setMilestoneDay(null);
    setTip(null);
  }

  function toggleSection(id: string) {
    setOpenIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function expandAll() {
    setOpenIds(new Set(board.sections.map((section) => section.id)));
  }

  function collapseAll() {
    setOpenIds(new Set());
  }

  function toggleComplete(taskId: string) {
    setDoneIds((current) => {
      const next = new Set(current);
      if (next.has(taskId)) next.delete(taskId);
      else next.add(taskId);
      return next;
    });
  }

  const allOpen = board.sections.every((section) => openIds.has(section.id));
  const noneOpen = board.sections.every((section) => !openIds.has(section.id));

  useEffect(() => {
    setDoneIds(readDoneIds());
    setDoneReady(true);
  }, []);

  useEffect(() => {
    if (!doneReady) return;
    window.localStorage.setItem(DONE_STORAGE_KEY, JSON.stringify([...doneIds]));
  }, [doneIds, doneReady]);

  useEffect(() => {
    if (!focusTaskId) return;
    const frame = window.requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>(`[data-task-id="${CSS.escape(focusTaskId)}"]`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    const timer = window.setTimeout(() => setFocusTaskId(null), 2400);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [focusTaskId, boardId, openIds]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key !== "i" && event.key !== "I") return;
      const target = event.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable) {
          return;
        }
      }
      event.preventDefault();
      setInfoOn((value) => !value);
      setTip(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative min-w-0 border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10"
      onClick={() => {
        if (window.matchMedia("(hover: none)").matches) setTip(null);
      }}
    >
      <div className="flex min-h-4 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-6">
        <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
          <span className="size-1.5 bg-accent" aria-hidden />
          Schedule
        </p>
        <button
          type="button"
          role="switch"
          aria-checked={infoOn}
          aria-keyshortcuts="i"
          aria-label="Show task details and mark done. Press I to toggle."
          title="Press I to toggle"
          onClick={() => {
            setInfoOn((value) => !value);
            setTip(null);
          }}
          className="inline-flex h-4 items-center gap-2"
        >
          <span
            className={`relative h-4 w-[34px] shrink-0 rounded-full border border-foreground ${
              infoOn ? "bg-foreground" : "bg-[#f4f3f2]"
            }`}
          >
            <span
              className={`absolute top-1/2 size-2.5 -translate-y-1/2 rounded-full ${
                infoOn ? "right-[3px] bg-white" : "left-[3px] bg-foreground"
              }`}
            />
          </span>
          <span className="font-mono text-[11px] leading-none tracking-[-0.015rem] text-muted uppercase">
            Info <span className="text-faint">· I</span>
          </span>
        </button>
      </div>
      <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Schedule board">
        {scheduleBoards.map((item) => {
          const on = item.id === board.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => selectBoard(item.id)}
              className={`h-[31px] border px-3.5 font-mono text-[0.75rem] tracking-[-0.015rem] uppercase ${
                on ? "border-foreground bg-foreground text-background" : "border-line bg-surface text-muted"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="mt-8 overflow-x-auto">
        <div className="min-w-[52rem]">
          {board.subtitle ? (
            <p className="max-w-3xl text-sm leading-snug text-faint">{board.subtitle}</p>
          ) : null}
          <p className="min-h-[1rem] font-mono text-[0.7rem] leading-none tracking-[-0.015rem] text-accent uppercase">
            {activeMilestone
              ? `Critical path through day ${activeMilestone.day} ${activeMilestone.label}`
              : "\u00a0"}
          </p>
          <div className="mt-6">
            <TimelineHeader
              activeDay={milestoneDay}
              onSelect={selectMilestone}
              allOpen={allOpen}
              noneOpen={noneOpen}
              onExpandAll={expandAll}
              onCollapseAll={collapseAll}
            />
            {board.sections.map((section) => (
              <SectionBlock
                key={section.id}
                section={section}
                open={openIds.has(section.id)}
                onToggle={() => toggleSection(section.id)}
                focusTaskId={focusTaskId}
                onOpenTask={openTask}
                milestoneDay={milestoneDay}
                infoOn={showInfo}
                onShowTip={showTip}
                onHideTip={hideTip}
                doneIds={doneIds}
                onToggleComplete={toggleComplete}
              />
            ))}
          </div>
        </div>
      </div>

      {tip ? (
        <div
          role="tooltip"
          className="pointer-events-none absolute z-20 w-80 border border-line bg-surface px-3 py-2.5 shadow-sm"
          style={{ left: tip.x, top: tip.y }}
        >
          <p className="font-mono text-[0.7rem] tracking-[-0.01em] uppercase">{tip.title}</p>
          <p className="mt-2 text-[0.7rem] leading-snug text-faint">{tip.glance}</p>
          <p className="mt-2 text-sm leading-snug">{tip.means}</p>
          <p className="mt-2 font-mono text-[0.6rem] tracking-[-0.015rem] text-muted uppercase">Built</p>
          <p className="mt-1 text-[0.7rem] leading-snug text-faint">{tip.built}</p>
          <p className="mt-2 font-mono text-[0.6rem] tracking-[-0.015rem] text-muted uppercase">Done when</p>
          <p className="mt-1 text-[0.7rem] leading-snug text-faint">{tip.done}</p>
          <p className="mt-2 font-mono text-[0.6rem] tracking-[-0.015rem] text-accent uppercase">Watch out</p>
          <p className="mt-1 text-[0.7rem] leading-snug text-faint">{tip.watch}</p>
        </div>
      ) : null}
    </section>
  );
}
