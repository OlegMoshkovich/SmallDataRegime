"use client";

import { useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { useDiagramDraw } from "@/components/diagram-draw";
import { useInfoShortcut } from "@/lib/use-info-shortcut";

const caption =
  "How the document platform runs. Connectors crawl the company apps into the knowledge graph. Each pillar is backed by a store. Dataflow joins content, people, and activity into the served index. An employee asks in the assistant. The assistant searches that index and calls the model. The cited answer points back to the source.";

const nodes = {
  apps: {
    label: "APPS",
    detail: "Slack, Drive",
    more: "Jira, email",
    info: "Slack, Drive, Jira, and email stay the company apps. Connectors read them. The file stays where it lives.",
    example: "The travel policy stays in Drive. A citation opens that file, and Drive checks access again.",
  },
  connectors: {
    label: "CONNECTORS",
    detail: "crawl content",
    more: "and permissions",
    info: "Connectors crawl each app for documents, parsed text, and the permission map. A later crawl or a webhook picks up what changed.",
    example: "An edit to the policy in Drive is crawled. The file is not moved out of Drive.",
  },
  graph: {
    label: "GRAPH",
    detail: "content, people",
    more: "and activity",
    info: "The knowledge graph has three pillars. Content is documents, tickets, and messages. People is who, roles, and teams. Activity is views, edits, and shares.",
    example: "The policy page, the person who edited it, and that edit are three pillars of the same graph.",
  },
  stores: {
    label: "STORES",
    detail: "Cloud SQL",
    more: "and the events",
    info: "Content is kept in Cloud SQL and object storage, as crawled items and parsed text. People, identities, and groups are kept in Cloud SQL. Activity events are kept in a store that is not public.",
    example: "The crawled policy text sits in Cloud SQL and storage. The groups that may read it sit in Cloud SQL.",
  },
  employee: {
    label: "EMPLOYEE",
    detail: "the person",
    more: "who asks",
    info: "The employee asks in plain language. The assistant runs as that person, so the permission check uses their access.",
    example: "You ask for the total addressable market numbers. The search uses your access.",
  },
  assistant: {
    label: "ASSISTANT",
    detail: "seven steps",
    more: "code runs them",
    info: "Code runs the steps. The assistant understands the question, plans the searches, searches the index, checks permissions, ranks with graph signals, checks the results, and writes the cited answer.",
    example: "You ask about the travel policy. The assistant searches the index, drops a passage you cannot open, and writes the answer from the pages that remain.",
  },
  index: {
    label: "INDEX",
    detail: "keywords, vectors",
    more: "permissions, signals",
    info: "The served search index is what the assistant searches. It holds keywords, vectors, the permission snapshot, and graph signals.",
    example: "The travel question is searched here. A passage this person cannot open is not returned.",
  },
  dataflow: {
    label: "DATAFLOW",
    detail: "join the three",
    more: "into signals",
    info: "Dataflow joins content, people, and activity into signals the index can serve.",
    example: "The policy page, the editor, and the last edit become one signal the index can rank.",
  },
  answer: {
    label: "ANSWER",
    detail: "cited sentences",
    more: "back to the source",
    info: "The cited answer names the documents it used. Opening a citation returns to the app, which checks access again.",
    example: "The travel answer cites the policy page. The click opens that page in Drive.",
  },
  model: {
    label: "MODEL",
    detail: "via model hub",
    more: "reasons the steps",
    info: "The language model is called through the model hub. It reasons when the assistant understands the question, plans the searches, checks the results, and writes the cited answer.",
    example: "The model writes the cited answer from the passages the permission check kept.",
  },
} as const;

type NodeId = keyof typeof nodes;

function Cube({ x, y, accent = false }: { x: number; y: number; accent?: boolean }) {
  const top = `${x},${y - 20} ${x + 11},${y - 14} ${x},${y - 8} ${x - 11},${y - 14}`;
  const left = `${x - 11},${y - 14} ${x},${y - 8} ${x},${y + 4} ${x - 11},${y - 2}`;
  const right = `${x},${y - 8} ${x + 11},${y - 14} ${x + 11},${y - 2} ${x},${y + 4}`;
  return (
    <g stroke={accent ? "#FF5C00" : "#101010"} strokeWidth="1.1" strokeLinejoin="miter">
      <polygon points={left} fill={accent ? "#b84828" : "#e7e4e2"} />
      <polygon points={right} fill={accent ? "#FF5C00" : "#f7f6f5"} />
      <polygon points={top} fill={accent ? "#e97858" : "#ffffff"} />
    </g>
  );
}

function Label({ x, y, id, accent = false }: { x: number; y: number; id: NodeId; accent?: boolean }) {
  const copy = nodes[id];
  return (
    <g>
      <text
        x={x}
        y={y + 22}
        textAnchor="middle"
        className={`font-mono text-[13px] tracking-[-0.01em] uppercase ${accent ? "fill-accent" : "fill-foreground"}`}
      >
        {copy.label}
      </text>
      <text x={x} y={y + 38} textAnchor="middle" className="fill-faint font-mono text-[12px] tracking-[-0.01em] uppercase">
        {copy.detail}
      </text>
      {copy.more ? (
        <text x={x} y={y + 54} textAnchor="middle" className="fill-faint font-mono text-[12px] tracking-[-0.01em] uppercase">
          {copy.more}
        </text>
      ) : null}
    </g>
  );
}

function Node({
  x,
  y,
  id,
  accent = false,
  hit,
}: {
  x: number;
  y: number;
  id: NodeId;
  accent?: boolean;
  hit: (id: NodeId) => Record<string, unknown>;
}) {
  return (
    <g {...hit(id)}>
      <rect x={x - 78} y={y - 28} width="156" height="96" fill="transparent" />
      <Cube x={x} y={y} accent={accent} />
      <Label x={x} y={y} id={id} accent={accent} />
    </g>
  );
}

export function DocumentArchitecture() {
  const sectionRef = useRef<HTMLElement>(null);
  const [tip, setTip] = useState<{ title: string; info: string; example: string; x: number; y: number } | null>(null);
  const [tips, setTips] = useState(false);
  const [examples, setExamples] = useState(false);
  const draw = useDiagramDraw("document-architecture");
  useInfoShortcut(setTips, () => setTip(null));

  const apps = { x: 170, y: 118 };
  const connectors = { x: 360, y: 118 };
  const graph = { x: 554, y: 118 };
  const stores = { x: 744, y: 118 };
  const employee = { x: 170, y: 276 };
  const assistant = { x: 360, y: 276 };
  const index = { x: 554, y: 276 };
  const dataflow = { x: 744, y: 276 };
  const answer = { x: 265, y: 430 };
  const model = { x: 554, y: 430 };
  const top = apps.y - 14;
  const mid = employee.y - 14;
  const modelLane = (assistant.x + index.x) / 2;

  function coarsePointer() {
    return window.matchMedia("(hover: none)").matches;
  }

  function placeTip(event: { clientX: number; clientY: number }, title: string, info: string, example: string) {
    const bounds = sectionRef.current?.getBoundingClientRect();
    if (!bounds) return null;
    const width = 288;
    const height = 180;
    let x = event.clientX - bounds.left + 14;
    let y = event.clientY - bounds.top + 18;
    if (x + width > bounds.width - 8) x = event.clientX - bounds.left - width - 10;
    if (y + height > bounds.height - 8) y = event.clientY - bounds.top - height - 10;
    return { title, info: tips ? info : "", example: examples ? example : "", x: Math.max(8, x), y: Math.max(8, y) };
  }

  function showTip(event: ReactMouseEvent<SVGGElement>, id: NodeId) {
    if (coarsePointer() || (!tips && !examples)) return;
    const copy = nodes[id];
    const next = placeTip(event, copy.label, copy.info, copy.example);
    if (next && (next.info || next.example)) setTip(next);
  }

  function pressTip(event: ReactMouseEvent<SVGGElement>, id: NodeId) {
    if (!coarsePointer() || (!tips && !examples)) return;
    const copy = nodes[id];
    const next = placeTip(event, copy.label, copy.info, copy.example);
    if (!next || (!next.info && !next.example)) return;
    setTip((current) => (current?.title === copy.label ? null : next));
  }

  function hit(id: NodeId) {
    return {
      className: "cursor-pointer",
      onMouseEnter: (event: ReactMouseEvent<SVGGElement>) => showTip(event, id),
      onMouseMove: (event: ReactMouseEvent<SVGGElement>) => showTip(event, id),
      onMouseLeave: () => {
        if (!coarsePointer()) setTip(null);
      },
      onClick: (event: ReactMouseEvent<SVGGElement>) => {
        event.stopPropagation();
        pressTip(event, id);
      },
    };
  }

  function toggle(on: boolean, label: string, set: (value: boolean) => void) {
    const isInfo = label === "Info";
    return (
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-keyshortcuts={isInfo ? "i" : undefined}
        aria-label={isInfo ? "Show hover details. Press I to toggle." : "Show hover examples"}
        title={isInfo ? "Press I to toggle" : undefined}
        onClick={() => {
          set(!on);
          setTip(null);
        }}
        className="inline-flex h-4 items-center gap-2"
      >
        <span className={`relative h-4 w-[34px] shrink-0 rounded-full border border-foreground ${on ? "bg-foreground" : "bg-[#f4f3f2]"}`}>
          <span className={`absolute top-1/2 size-2.5 -translate-y-1/2 rounded-full ${on ? "right-[3px] bg-white" : "left-[3px] bg-foreground"}`} />
        </span>
        <span className="font-mono text-[11px] leading-none tracking-[-0.015rem] text-muted uppercase">
          {label}
          {isInfo ? <span className="text-faint"> · I</span> : null}
        </span>
      </button>
    );
  }

  return (
    <section ref={sectionRef} className="relative border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
      <div className="flex min-h-4 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-6">
        <div className="flex min-h-4 min-w-0 flex-wrap items-center gap-x-5 gap-y-2">
          {toggle(tips, "Info", setTips)}
          {toggle(examples, "Example", setExamples)}
          {draw.toggle}
          {draw.saves}
        </div>
        <div className="flex min-h-4 min-w-0 flex-wrap items-center gap-x-5 gap-y-2">
          {draw.tools}
        </div>
      </div>
      <div className="relative mt-3">
      <div className="lg:hidden">
        <svg viewBox="0 0 368 720" className="block h-auto w-full" role="img" aria-label={caption}>
          <rect x="12" y="12" width="344" height="696" fill="#f4f3f2" stroke="#d6d3d2" />
          <g fill="none">
            <path stroke="#c8c4c2" strokeWidth="1.25" strokeDasharray="5 4" d="M110,58 H230" />
            <path stroke="#c8c4c2" strokeWidth="1.25" strokeDasharray="5 4" d="M258,64 H320 V150 H96 V178" />
            <path stroke="#c8c4c2" strokeWidth="1.25" strokeDasharray="5 4" d="M110,206 H230" />
            <path stroke="#c8c4c2" strokeWidth="1.25" strokeDasharray="5 4" d="M258,212 H320 V470 H258" />
            <path stroke="#c8c4c2" strokeWidth="1.25" strokeDasharray="5 4" d="M110,348 H230" />
            <path stroke="#c8c4c2" strokeWidth="1.25" strokeDasharray="5 4" d="M230,476 H110" />
            <path stroke="#c8c4c2" strokeWidth="1.25" strokeDasharray="5 4" d="M96,356 H40 V600 H96" />
            <path stroke="#FF5C00" strokeWidth="1.6" d="M244,376 V598" />
            <path stroke="#FF5C00" strokeWidth="1.6" fill="none" d="M240.5,388 l3.5,-6 l3.5,6" />
            <path stroke="#FF5C00" strokeWidth="1.6" fill="none" d="M240.5,586 l3.5,6 l3.5,-6" />
          </g>
          <Node x={96} y={72} id="apps" hit={hit} />
          <Node x={244} y={72} id="connectors" hit={hit} />
          <Node x={96} y={220} id="graph" hit={hit} />
          <Node x={244} y={220} id="stores" hit={hit} />
          <Node x={96} y={362} id="employee" hit={hit} />
          <Node x={244} y={362} id="assistant" accent hit={hit} />
          <Node x={96} y={490} id="index" hit={hit} />
          <Node x={244} y={490} id="dataflow" hit={hit} />
          <Node x={96} y={620} id="answer" hit={hit} />
          <Node x={244} y={620} id="model" accent hit={hit} />
        </svg>
      </div>
      <div className="hidden max-w-full min-w-0 overflow-x-auto lg:block">
        <svg viewBox="0 36 920 500" className="block h-auto w-full min-w-[48rem]" role="img" aria-label={caption}>
          <rect x="48" y="48" width="824" height="460" fill="#f4f3f2" stroke="#d6d3d2" />
          <g fill="none">
            <path stroke="#c8c4c2" strokeWidth="1.25" strokeDasharray="5 4" d={`M${apps.x + 12},${top} H${connectors.x - 12}`} />
            <path stroke="#c8c4c2" strokeWidth="1.25" strokeDasharray="5 4" d={`M${connectors.x + 12},${top} H${graph.x - 12}`} />
            <path stroke="#c8c4c2" strokeWidth="1.25" strokeDasharray="5 4" d={`M${graph.x + 12},${top} H${stores.x - 12}`} />
            <path stroke="#c8c4c2" strokeWidth="1.25" strokeDasharray="5 4" d={`M${stores.x + 12},${top} H832 V${mid} H${dataflow.x + 12}`} />
            <path stroke="#c8c4c2" strokeWidth="1.25" strokeDasharray="5 4" d={`M${dataflow.x - 12},${mid} H${index.x + 12}`} />
            <path stroke="#c8c4c2" strokeWidth="1.25" strokeDasharray="5 4" d={`M${employee.x + 12},${mid} H${assistant.x - 12}`} />
            <path stroke="#c8c4c2" strokeWidth="1.25" strokeDasharray="5 4" d={`M${assistant.x + 12},${mid} H${index.x - 12}`} />
            <path stroke="#c8c4c2" strokeWidth="1.25" strokeDasharray="5 4" d={`M${assistant.x - 12},${assistant.y + 4} H${answer.x} V${answer.y - 22}`} />
            <path stroke="#FF5C00" strokeWidth="1.6" d={`M${assistant.x + 14},${assistant.y + 4} H${modelLane} V${model.y - 22} H${model.x}`} />
            <path stroke="#FF5C00" strokeWidth="1.6" fill="none" d={`M${assistant.x + 20},${assistant.y + 0.5} l-6,3.5 l6,3.5`} />
            <path stroke="#FF5C00" strokeWidth="1.6" fill="none" d={`M${model.x - 3.5},${model.y - 28} l3.5,6 l3.5,-6`} />
          </g>
          <Node x={apps.x} y={apps.y} id="apps" hit={hit} />
          <Node x={connectors.x} y={connectors.y} id="connectors" hit={hit} />
          <Node x={graph.x} y={graph.y} id="graph" hit={hit} />
          <Node x={stores.x} y={stores.y} id="stores" hit={hit} />
          <Node x={employee.x} y={employee.y} id="employee" hit={hit} />
          <Node x={assistant.x} y={assistant.y} id="assistant" accent hit={hit} />
          <Node x={index.x} y={index.y} id="index" hit={hit} />
          <Node x={dataflow.x} y={dataflow.y} id="dataflow" hit={hit} />
          <Node x={answer.x} y={answer.y} id="answer" hit={hit} />
          <Node x={model.x} y={model.y} id="model" accent hit={hit} />
        </svg>
      </div>
      {draw.canvas}
      </div>
      {tip ? (
        <div role="tooltip" className="pointer-events-none absolute z-20 w-72 border border-line bg-surface px-4 py-3 shadow-sm" style={{ left: tip.x, top: tip.y }}>
          <p className="font-mono text-[0.65rem] tracking-[-0.01em] text-accent uppercase">{tip.title}</p>
          {tip.info ? <p className="mt-1 text-sm leading-snug text-faint">{tip.info}</p> : null}
          {tip.example ? (
            <>
              {tip.info ? <p className="mt-3 font-mono text-[0.65rem] tracking-[-0.01em] text-muted uppercase">Example</p> : null}
              <p className="mt-1 text-sm leading-snug text-faint">{tip.example}</p>
            </>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
