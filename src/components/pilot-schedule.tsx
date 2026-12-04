"use client";

import { useState } from "react";
import {
  scheduleBoards,
  scheduleDays,
  scheduleMilestones,
  type ScheduleSection,
  type ScheduleTask,
} from "@/lib/pilot-schedule";

const dayCount = scheduleDays.length;

function barStyle(task: ScheduleTask) {
  const left = (task.start / dayCount) * 100;
  const width = Math.max(((task.end - task.start) / dayCount) * 100, 1.8);
  return { left: `${left}%`, width: `${width}%` };
}

function TaskMeta({ task, kind }: { task: ScheduleTask; kind: ScheduleSection["kind"] }) {
  return (
    <div className="min-w-0">
      <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-foreground">
        <span className="text-muted">{task.id}</span> {task.title}
      </p>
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
        <p className="mt-1 text-[0.65rem] leading-snug text-faint">Waits on: {task.waitsOn.join(", ")}</p>
      ) : null}
      {task.othersWait?.length ? (
        <p className="mt-1 border-b border-accent pb-0.5 text-[0.65rem] leading-snug text-accent">
          Others wait on this: {task.othersWait.join(", ")}
        </p>
      ) : null}
      {kind === "wait" ? null : task.critical ? (
        <p className="mt-1 font-mono text-[0.6rem] tracking-[-0.015rem] text-accent uppercase">Critical path</p>
      ) : null}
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

function TimelineHeader() {
  return (
    <div className={`mb-3 grid border-b border-line pb-3 ${rowCols}`}>
      <div aria-hidden />
      <div className="relative min-w-0">
        <div className="relative h-8">
          {scheduleMilestones.map((item) => (
            <div
              key={item.day}
              className="absolute top-0 flex -translate-x-1/2 flex-col items-center"
              style={{ left: `${((item.day + 0.5) / dayCount) * 100}%` }}
            >
              <span className="size-2 rotate-45 bg-accent" aria-hidden />
              <span className="mt-1 whitespace-nowrap font-mono text-[0.55rem] tracking-[-0.015rem] text-accent uppercase">
                day {item.day} {item.label}
              </span>
            </div>
          ))}
        </div>
        <div
          className="relative mt-2 grid font-mono text-[0.55rem] tracking-[-0.015rem] text-muted uppercase"
          style={{ gridTemplateColumns: `repeat(${dayCount}, minmax(0, 1fr))` }}
        >
          {scheduleDays.map((day) => (
            <span key={day} className="text-center">
              day {day}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function TaskRow({ task, kind }: { task: ScheduleTask; kind: ScheduleSection["kind"] }) {
  const waiting = kind === "wait";
  const critical = Boolean(task.critical) && !waiting;

  return (
    <div className={`grid gap-3 border-t border-line py-3 ${rowCols}`}>
      <TaskMeta task={task} kind={kind} />
      <div className="relative min-h-8 min-w-0 overflow-hidden">
        <DayGrid />
        <div
          className={`absolute top-1/2 h-5 -translate-y-1/2 ${
            waiting
              ? "border border-dashed border-foreground/50 bg-transparent"
              : critical
                ? "border border-accent bg-accent"
                : "border border-foreground/30 bg-[#d6d3d2]"
          }`}
          style={barStyle(task)}
          title={`${task.id} · day ${task.start}–${task.end}`}
        />
      </div>
    </div>
  );
}

function SectionBlock({
  section,
  open,
  onToggle,
}: {
  section: ScheduleSection;
  open: boolean;
  onToggle: () => void;
}) {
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
          {open ? "Hide" : "Show"} · {section.tasks.length}
        </span>
      </button>
      {open ? (
        <div className="pb-2">
          {section.tasks.map((task) => (
            <TaskRow key={`${section.id}-${task.id}-${task.title}`} task={task} kind={section.kind} />
          ))}
        </div>
      ) : null}
    </section>
  );
}

export function PilotSchedule() {
  const [boardId, setBoardId] = useState(scheduleBoards[0].id);
  const board = scheduleBoards.find((item) => item.id === boardId) ?? scheduleBoards[0];
  const [openIds, setOpenIds] = useState<Set<string>>(
    () => new Set(scheduleBoards[0].sections.map((section) => section.id)),
  );

  function selectBoard(id: string) {
    setBoardId(id);
    const next = scheduleBoards.find((item) => item.id === id) ?? scheduleBoards[0];
    setOpenIds(new Set(next.sections.map((section) => section.id)));
  }

  function toggleSection(id: string) {
    setOpenIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <section className="min-w-0 border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
      <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
        <span className="size-1.5 bg-accent" aria-hidden />
        Schedule
      </p>
      <h2 className="mt-5 text-2xl tracking-[-0.04em] lg:text-[1.75rem]">10-day pilot schedule</h2>
      <p className="mt-4 max-w-3xl text-base leading-relaxed text-faint">
        One plan across delivery, platform, and the three module teams. Orange marks the critical path.
      </p>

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
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">{board.label}</p>
          <p className="mt-2 max-w-3xl text-sm leading-snug text-faint">{board.subtitle}</p>
          <div className="mt-6">
            <TimelineHeader />
            {board.sections.map((section) => (
              <SectionBlock
                key={section.id}
                section={section}
                open={openIds.has(section.id)}
                onToggle={() => toggleSection(section.id)}
              />
            ))}
          </div>
        </div>
      </div>

      <p className="mt-10 max-w-3xl text-xs leading-relaxed text-faint">
        Solid bars: this team&apos;s work. Dashed bars: other teams&apos; tasks this team waits on. Orange
        bars: on the critical path. Orange underline under a task: who waits on it.
      </p>
    </section>
  );
}
