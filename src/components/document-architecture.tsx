"use client";

import { useRef, useState, type MouseEvent as ReactMouseEvent } from "react";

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

function Window({ x, y }: { x: number; y: number }) {
  return (
    <g stroke="#101010" strokeWidth="1.1" fill="none">
      <rect x={x - 14} y={y - 12} width="28" height="22" fill="#f7f6f5" />
      <path d={`M${x - 14},${y - 6} H${x + 14}`} />
      <circle cx={x - 9} cy={y - 9} r="1.2" fill="#101010" stroke="none" />
    </g>
  );
}

function Graph({ x, y }: { x: number; y: number }) {
  return (
    <g stroke="#101010" strokeWidth="1.1" fill="#ffffff">
      <path d={`M${x},${y - 8} L${x - 11},${y + 6} L${x + 11},${y + 6} Z`} fill="none" />
      <circle cx={x} cy={y - 8} r="3.2" />
      <circle cx={x - 11} cy={y + 6} r="3.2" />
      <circle cx={x + 11} cy={y + 6} r="3.2" />
    </g>
  );
}

function Database({ x, y }: { x: number; y: number }) {
  return (
    <g stroke="#101010" strokeWidth="1.1" fill="none">
      <ellipse cx={x} cy={y - 10} rx="13" ry="4.5" fill="#ffffff" />
      <path d={`M${x - 13},${y - 10} V${y + 8}`} />
      <path d={`M${x + 13},${y - 10} V${y + 8}`} />
      <ellipse cx={x} cy={y + 8} rx="13" ry="4.5" fill="#e7e4e2" />
    </g>
  );
}

function Stack({ x, y }: { x: number; y: number }) {
  return (
    <g stroke="#101010" strokeWidth="1.1" fill="none">
      <ellipse cx={x} cy={y - 10} rx="14" ry="4" fill="#ffffff" />
      <path d={`M${x - 14},${y - 10} V${y - 4}`} />
      <path d={`M${x + 14},${y - 10} V${y - 4}`} />
      <ellipse cx={x} cy={y - 4} rx="14" ry="4" fill="#f7f6f5" />
      <path d={`M${x - 14},${y - 4} V${y + 2}`} />
      <path d={`M${x + 14},${y - 4} V${y + 2}`} />
      <ellipse cx={x} cy={y + 2} rx="14" ry="4" fill="#e7e4e2" />
      <path d={`M${x - 14},${y + 2} V${y + 8}`} />
      <path d={`M${x + 14},${y + 2} V${y + 8}`} />
      <ellipse cx={x} cy={y + 8} rx="14" ry="4" fill="#d9d6d4" />
    </g>
  );
}

function Person({ x, y }: { x: number; y: number }) {
  return (
    <g stroke="#101010" strokeWidth="1.1" fill="none">
      <circle cx={x} cy={y - 8} r="5" />
      <path d={`M${x - 11},${y + 12} C${x - 11},${y - 1} ${x + 11},${y - 1} ${x + 11},${y + 12}`} />
    </g>
  );
}

function Sheet({ x, y }: { x: number; y: number }) {
  return (
    <g stroke="#101010" strokeWidth="1.1" fill="#f7f6f5">
      <path d={`M${x - 11},${y - 14} H${x + 4} L${x + 11},${y - 7} V${y + 12} H${x - 11} Z`} />
      <path d={`M${x + 4},${y - 14} V${y - 7} H${x + 11}`} fill="none" />
      <path d={`M${x - 5},${y + 6} V${y - 1} M${x - 1},${y + 6} V${y - 6} M${x + 3},${y + 6} V${y + 1}`} fill="none" />
    </g>
  );
}

function Cloud({ x, y }: { x: number; y: number }) {
  return (
    <path
      d={`M${x - 16},${y + 2} C${x - 18},${y - 8} ${x - 8},${y - 12} ${x - 2},${y - 8} C${x + 2},${y - 16} ${x + 16},${y - 12} ${x + 16},${y - 2} C${x + 24},${y} ${x + 20},${y + 10} ${x + 8},${y + 8} C${x + 4},${y + 14} ${x - 12},${y + 14} ${x - 16},${y + 2} Z`}
      fill="#FF5C00"
      stroke="#e97858"
      strokeWidth="1.1"
    />
  );
}

function Label({ x, y, id, accent = false }: { x: number; y: number; id: NodeId; accent?: boolean }) {
  const copy = nodes[id];
  return (
    <g>
      <text x={x} y={y + 28} textAnchor="middle" className={`font-mono text-[11px] tracking-tight uppercase ${accent ? "fill-accent" : "fill-foreground"}`}>
        {copy.label}
      </text>
      <text x={x} y={y + 46} textAnchor="middle" className="fill-faint font-mono text-[10px]">
        {copy.detail}
      </text>
      {copy.more ? (
        <text x={x} y={y + 58} textAnchor="middle" className="fill-faint font-mono text-[10px]">
          {copy.more}
        </text>
      ) : null}
    </g>
  );
}

export function DocumentArchitecture() {
  const sectionRef = useRef<HTMLElement>(null);
  const [tip, setTip] = useState<{ title: string; info: string; example: string; x: number; y: number } | null>(null);
  const [tips, setTips] = useState(false);
  const [examples, setExamples] = useState(false);

  const apps = { x: 120, y: 108 };
  const connectors = { x: 310, y: 108 };
  const graph = { x: 510, y: 108 };
  const stores = { x: 760, y: 108 };
  const employee = { x: 120, y: 276 };
  const assistant = { x: 310, y: 276 };
  const index = { x: 510, y: 276 };
  const dataflow = { x: 760, y: 276 };
  const answer = { x: 200, y: 412 };
  const model = { x: 430, y: 412 };
  const top = apps.y - 5;
  const mid = employee.y - 5;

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
    return (
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label === "Info" ? "Show hover details" : "Show hover examples"}
        onClick={() => {
          set(!on);
          setTip(null);
        }}
        className="flex items-center gap-2"
      >
        <span className={`relative h-4 w-[34px] rounded-full border border-foreground ${on ? "bg-foreground" : "bg-[#f4f3f2]"}`}>
          <span className={`absolute top-1/2 size-2.5 -translate-y-1/2 rounded-full ${on ? "right-[3px] bg-white" : "left-[3px] bg-foreground"}`} />
        </span>
        <span className="font-mono text-[11px] tracking-[-0.015rem] text-muted uppercase">{label}</span>
      </button>
    );
  }

  return (
    <section ref={sectionRef} className="relative border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
          <span className="size-1.5 bg-accent" aria-hidden />
          How the document platform runs
        </p>
        <div className="flex items-center gap-5">
          {toggle(tips, "Info", setTips)}
          {toggle(examples, "Example", setExamples)}
        </div>
      </div>
      <div className="mt-3 lg:hidden">
        <svg viewBox="0 0 368 680" className="block h-auto w-full" role="img" aria-label={caption}>
          <defs>
            <marker id="doc-arch-arrow-m" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 0 L10 5 L0 10 Z" fill="context-stroke" />
            </marker>
          </defs>
          <rect x="12" y="12" width="344" height="656" fill="#f4f3f2" stroke="#d6d3d2" />
          <g fill="none" strokeWidth="1.6" markerEnd="url(#doc-arch-arrow-m)">
            <path stroke="#c8c4c2" strokeDasharray="5 4" d="M114,56 H254" />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d="M288,61 H340 V134 H96 V166" />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d="M114,184 H254" />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d="M288,189 H340 V424 H288" />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d="M114,312 H254" />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d="M256,440 H114" />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d="M80,328 H24 V552 H80" />
            <path stroke="#FF5C00" d="M288,320 H348 V564 H300" />
            <path stroke="#FF5C00" d="M300,564 H348 V320 H288" />
          </g>
          <g {...hit("apps")}><rect x="36" y="28" width="120" height="96" fill="transparent" /><Window x={96} y={56} /><Label x={96} y={56} id="apps" /></g>
          <g {...hit("connectors")}><rect x="212" y="28" width="120" height="96" fill="transparent" /><Cube x={272} y={61} /><Label x={272} y={56} id="connectors" /></g>
          <g {...hit("graph")}><rect x="36" y="156" width="120" height="96" fill="transparent" /><Graph x={96} y={184} /><Label x={96} y={184} id="graph" /></g>
          <g {...hit("stores")}><rect x="212" y="156" width="120" height="96" fill="transparent" /><Database x={272} y={184} /><Label x={272} y={184} id="stores" /></g>
          <g {...hit("employee")}><rect x="36" y="284" width="120" height="96" fill="transparent" /><Person x={96} y={312} /><Label x={96} y={312} id="employee" /></g>
          <g {...hit("assistant")}><rect x="212" y="284" width="120" height="96" fill="transparent" /><Cube x={272} y={317} accent /><Label x={272} y={312} id="assistant" accent /></g>
          <g {...hit("index")}><rect x="36" y="412" width="120" height="96" fill="transparent" /><Stack x={96} y={440} /><Label x={96} y={440} id="index" /></g>
          <g {...hit("dataflow")}><rect x="212" y="412" width="120" height="96" fill="transparent" /><Cube x={272} y={445} /><Label x={272} y={440} id="dataflow" /></g>
          <g {...hit("answer")}><rect x="36" y="540" width="120" height="96" fill="transparent" /><Sheet x={96} y={568} /><Label x={96} y={568} id="answer" /></g>
          <g {...hit("model")}><rect x="212" y="540" width="120" height="96" fill="transparent" /><Cloud x={272} y={560} /><Label x={272} y={568} id="model" accent /></g>
        </svg>
      </div>
      <div className="mt-3 hidden max-w-full min-w-0 overflow-x-auto lg:block">
        <svg viewBox="0 36 880 460" className="block h-auto w-full min-w-[40rem]" role="img" aria-label={caption}>
          <defs>
            <marker id="doc-arch-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 0 L10 5 L0 10 Z" fill="context-stroke" />
            </marker>
          </defs>
          <rect x="48" y="48" width="800" height="430" fill="#f4f3f2" stroke="#d6d3d2" />
          <g fill="none" strokeWidth="1.6" markerEnd="url(#doc-arch-arrow)">
            <path stroke="#c8c4c2" strokeDasharray="5 4" d={`M${apps.x + 18},${top} H${connectors.x - 16}`} />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d={`M${connectors.x + 16},${top} H${graph.x - 18}`} />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d={`M${graph.x + 18},${top} H${stores.x - 18}`} />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d={`M${stores.x + 18},${top} H832 V${mid} H${dataflow.x + 16}`} />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d={`M${dataflow.x - 16},${mid} H${index.x + 18}`} />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d={`M${employee.x + 16},${mid} H${assistant.x - 16}`} />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d={`M${assistant.x + 16},${mid} H${index.x - 18}`} />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d={`M${answer.x},${mid} V${answer.y - 18}`} />
            <path stroke="#FF5C00" d={`M${model.x - 22},${model.y - 4} H368 V${assistant.y + 4} H${assistant.x + 16}`} />
            <path stroke="#FF5C00" d={`M${assistant.x + 16},${assistant.y + 4} H368 V${model.y - 4} H${model.x - 22}`} />
          </g>
          <g {...hit("apps")}>
            <rect x={apps.x - 70} y={apps.y - 28} width="140" height="96" fill="transparent" />
            <Window x={apps.x} y={top} />
            <Label x={apps.x} y={top} id="apps" />
          </g>
          <g {...hit("connectors")}>
            <rect x={connectors.x - 70} y={connectors.y - 28} width="140" height="96" fill="transparent" />
            <Cube x={connectors.x} y={connectors.y} />
            <Label x={connectors.x} y={top} id="connectors" />
          </g>
          <g {...hit("graph")}>
            <rect x={graph.x - 70} y={graph.y - 28} width="140" height="96" fill="transparent" />
            <Graph x={graph.x} y={top} />
            <Label x={graph.x} y={top} id="graph" />
          </g>
          <g {...hit("stores")}>
            <rect x={stores.x - 70} y={stores.y - 28} width="140" height="96" fill="transparent" />
            <Database x={stores.x} y={top} />
            <Label x={stores.x} y={top} id="stores" />
          </g>
          <g {...hit("employee")}>
            <rect x={employee.x - 70} y={employee.y - 28} width="140" height="96" fill="transparent" />
            <Person x={employee.x} y={mid} />
            <Label x={employee.x} y={mid} id="employee" />
          </g>
          <g {...hit("assistant")}>
            <rect x={assistant.x - 70} y={assistant.y - 28} width="140" height="96" fill="transparent" />
            <Cube x={assistant.x} y={assistant.y} accent />
            <Label x={assistant.x} y={mid} id="assistant" accent />
          </g>
          <g {...hit("index")}>
            <rect x={index.x - 78} y={index.y - 28} width="156" height="96" fill="transparent" />
            <Stack x={index.x} y={mid} />
            <Label x={index.x} y={mid} id="index" />
          </g>
          <g {...hit("dataflow")}>
            <rect x={dataflow.x - 70} y={dataflow.y - 28} width="140" height="96" fill="transparent" />
            <Cube x={dataflow.x} y={dataflow.y} />
            <Label x={dataflow.x} y={mid} id="dataflow" />
          </g>
          <g {...hit("answer")}>
            <rect x={answer.x - 70} y={answer.y - 28} width="140" height="96" fill="transparent" />
            <Sheet x={answer.x} y={answer.y - 5} />
            <Label x={answer.x} y={answer.y - 5} id="answer" />
          </g>
          <g {...hit("model")}>
            <rect x={model.x - 70} y={model.y - 28} width="140" height="96" fill="transparent" />
            <Cloud x={model.x} y={model.y - 8} />
            <Label x={model.x} y={model.y - 5} id="model" accent />
          </g>
        </svg>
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
