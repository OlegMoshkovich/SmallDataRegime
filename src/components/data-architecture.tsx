"use client";

import { useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { useDiagramDraw } from "@/components/diagram-draw";
import { useInfoShortcut } from "@/lib/use-info-shortcut";

const caption =
  "How the data platform runs. Sources are ingested into Delta tables. An analyst asks the assistant, which writes SQL and can call a model. Catalog checks the grant. The warehouse runs the SQL on the tables this person can see and returns a table, a chart, and a summary.";

const nodes = {
  sources: {
    label: "SOURCES",
    detail: "databases, SaaS",
    more: "apps and files",
    info: "Databases, SaaS apps, and files stay where they are. Ingestion reads them into Delta.",
    example: "An enterprise core table and a nightly file drop both go through ingestion. The files stay in the source.",
  },
  ingestion: {
    label: "INGESTION",
    detail: "Lakeflow Connect,",
    more: "Auto Loader",
    info: "Lakeflow Connect and Auto Loader bring sources into Delta tables.",
    example: "Auto Loader picks up the nightly file drop and writes it as a bronze table.",
  },
  delta: {
    label: "DELTA",
    detail: "bronze, silver,",
    more: "gold tables",
    info: "Bronze, silver, and gold tables are the shared copy. The warehouse reads them after Catalog allows the query.",
    example: "The hourly job writes silver.card_payments. The warehouse reads that table.",
  },
  catalog: {
    label: "CATALOG",
    detail: "grants, groups,",
    more: "lineage",
    info: "Catalog checks grants, groups, and lineage before the warehouse reads a table. A missing grant stops the query.",
    example: "The question names gold.customer_metrics. Catalog checks the analyst's grant before a row is read.",
  },
  analyst: {
    label: "ANALYST",
    detail: "asks a",
    more: "question",
    info: "An analyst asks in plain language. The assistant turns that question into SQL.",
    example: "An analyst asks for this quarter's NPS.",
  },
  assistant: {
    label: "ASSISTANT",
    detail: "plain question",
    more: "in, SQL out",
    info: "The assistant turns a plain question into SQL for the warehouse. It can call Model Serving on the way.",
    example: "What was NPS this quarter becomes a SELECT against the gold metric.",
  },
  sql: {
    label: "SQL",
    detail: "warehouse runs it",
    more: "on data you can see",
    info: "The SQL warehouse runs the query on the Delta tables Catalog allows for this person.",
    example: "The warehouse returns one number from gold.customer_metrics.",
  },
  answer: {
    label: "ANSWER",
    detail: "table, chart",
    more: "and summary",
    info: "The analyst gets a table, a chart, and a short summary of the result.",
    example: "The reply is the NPS number, a chart of the quarter, and a sentence on the change.",
  },
  model: {
    label: "MODEL",
    detail: "Model Serving",
    more: "",
    info: "Model Serving hosts the model the assistant calls. The SQL still runs on the warehouse.",
    example: "A wording step calls the serving endpoint. The warehouse still returns the rows.",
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
  const l = x - 11;
  const t = y - 14;
  return (
    <g stroke="#101010" strokeWidth="1.1" fill="#f7f6f5">
      <path d={`M${l},${t} H${x + 4} L${x + 11},${t + 7} V${y + 12} H${l} Z`} />
      <path d={`M${x + 4},${t} V${t + 7} H${x + 11}`} fill="none" />
      <path d={`M${x - 5},${y + 6} V${y - 1} M${x - 1},${y + 6} V${y - 6} M${x + 3},${y + 6} V${y + 1}`} fill="none" />
    </g>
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

export function DataArchitecture() {
  const sectionRef = useRef<HTMLElement>(null);
  const [tip, setTip] = useState<{ title: string; info: string; example: string; x: number; y: number } | null>(null);
  const [tips, setTips] = useState(false);
  const [examples, setExamples] = useState(false);
  const draw = useDiagramDraw("data-architecture");
  useInfoShortcut(setTips, () => setTip(null));

  const sources = { x: 120, y: 108 };
  const ingestion = { x: 310, y: 108 };
  const delta = { x: 510, y: 108 };
  const catalog = { x: 760, y: 108 };
  const analyst = { x: 120, y: 276 };
  const assistant = { x: 310, y: 276 };
  const sql = { x: 510, y: 276 };
  const answer = { x: 760, y: 276 };
  const model = { x: 310, y: 412 };
  const top = sources.y - 5;
  const mid = analyst.y - 5;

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
        <svg viewBox="0 0 368 680" className="block h-auto w-full" role="img" aria-label={caption}>
          <defs>
            <marker id="data-arch-arrow-m" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 0 L10 5 L0 10 Z" fill="context-stroke" />
            </marker>
          </defs>
          <rect x="12" y="12" width="344" height="656" fill="#f4f3f2" stroke="#d6d3d2" />
          <g fill="none" strokeWidth="1.6" markerEnd="url(#data-arch-arrow-m)">
            <path stroke="#c8c4c2" strokeDasharray="5 4" d="M114,56 H254" />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d="M288,61 H340 V134 H96 V166" />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d="M80,184 H28 V440 H80" />
            <path stroke="#FF5C00" d="M288,189 H348 V416 H112" />
            <path stroke="#FF5C00" d="M112,312 H256" />
            <path stroke="#FF5C00" d="M300,318 H330 V416 H128" />
            <path stroke="#FF5C00" d="M112,440 H254" />
            <path stroke="#FF5C00" d="M288,320 H348 V564 H288" />
            <path stroke="#FF5C00" d="M288,564 H348 V320 H288" />
          </g>
          <g {...hit("sources")}><rect x="36" y="28" width="120" height="96" fill="transparent" /><Database x={96} y={56} /><Label x={96} y={56} id="sources" /></g>
          <g {...hit("ingestion")}><rect x="212" y="28" width="120" height="96" fill="transparent" /><Cube x={272} y={61} /><Label x={272} y={56} id="ingestion" /></g>
          <g {...hit("delta")}><rect x="36" y="156" width="120" height="96" fill="transparent" /><Stack x={96} y={184} /><Label x={96} y={184} id="delta" /></g>
          <g {...hit("catalog")}><rect x="212" y="156" width="120" height="96" fill="transparent" /><Cube x={272} y={189} accent /><Label x={272} y={184} id="catalog" accent /></g>
          <g {...hit("analyst")}><rect x="36" y="284" width="120" height="96" fill="transparent" /><Person x={96} y={312} /><Label x={96} y={312} id="analyst" /></g>
          <g {...hit("assistant")}><rect x="212" y="284" width="120" height="96" fill="transparent" /><Cube x={272} y={317} accent /><Label x={272} y={312} id="assistant" accent /></g>
          <g {...hit("sql")}><rect x="36" y="412" width="120" height="96" fill="transparent" /><Cube x={96} y={445} accent /><Label x={96} y={440} id="sql" accent /></g>
          <g {...hit("answer")}><rect x="212" y="412" width="120" height="96" fill="transparent" /><Sheet x={272} y={440} /><Label x={272} y={440} id="answer" /></g>
          <g {...hit("model")}><rect x="212" y="540" width="120" height="90" fill="transparent" /><Cube x={272} y={573} accent /><Label x={272} y={568} id="model" accent /></g>
        </svg>
      </div>
      <div className="hidden max-w-full min-w-0 overflow-x-auto lg:block">
        <svg viewBox="0 36 880 460" className="block h-auto w-full min-w-[40rem]" role="img" aria-label={caption}>
          <defs>
            <marker id="data-arch-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 0 L10 5 L0 10 Z" fill="context-stroke" />
            </marker>
          </defs>
          <rect x="48" y="48" width="800" height="430" fill="#f4f3f2" stroke="#d6d3d2" />
          <g fill="none" strokeWidth="1.6" markerEnd="url(#data-arch-arrow)">
            <path stroke="#c8c4c2" strokeDasharray="5 4" d={`M${sources.x + 18},${top} H${ingestion.x - 16}`} />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d={`M${ingestion.x + 16},${top} H${delta.x - 18}`} />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d={`M${delta.x + 18},${top} H620 V190 H${sql.x - 10} V${sql.y - 20}`} />
            <path stroke="#FF5C00" d={`M${catalog.x + 16},${top} H832 V210 H${sql.x + 10} V${sql.y - 20}`} />
            <path stroke="#FF5C00" d={`M${analyst.x + 16},${mid} H${assistant.x - 16}`} />
            <path stroke="#FF5C00" d={`M${model.x + 16},${model.y - 4} H372 V${assistant.y + 4} H${assistant.x + 16}`} />
            <path stroke="#FF5C00" d={`M${assistant.x + 16},${assistant.y + 4} H372 V${model.y - 4} H${model.x + 16}`} />
            <path stroke="#FF5C00" d={`M${assistant.x + 16},${mid} H${sql.x - 16}`} />
            <path stroke="#FF5C00" d={`M${sql.x + 16},${mid} H${answer.x - 18}`} />
          </g>
          <g {...hit("sources")}>
            <rect x={sources.x - 70} y={sources.y - 28} width="140" height="96" fill="transparent" />
            <Database x={sources.x} y={top} />
            <Label x={sources.x} y={top} id="sources" />
          </g>
          <g {...hit("ingestion")}>
            <rect x={ingestion.x - 70} y={ingestion.y - 28} width="140" height="96" fill="transparent" />
            <Cube x={ingestion.x} y={ingestion.y} />
            <Label x={ingestion.x} y={top} id="ingestion" />
          </g>
          <g {...hit("delta")}>
            <rect x={delta.x - 70} y={delta.y - 28} width="140" height="96" fill="transparent" />
            <Stack x={delta.x} y={top} />
            <Label x={delta.x} y={top} id="delta" />
          </g>
          <g {...hit("catalog")}>
            <rect x={catalog.x - 70} y={catalog.y - 28} width="140" height="96" fill="transparent" />
            <Cube x={catalog.x} y={catalog.y} accent />
            <Label x={catalog.x} y={top} id="catalog" accent />
          </g>
          <g {...hit("analyst")}>
            <rect x={analyst.x - 70} y={analyst.y - 28} width="140" height="96" fill="transparent" />
            <Person x={analyst.x} y={mid} />
            <Label x={analyst.x} y={mid} id="analyst" />
          </g>
          <g {...hit("assistant")}>
            <rect x={assistant.x - 70} y={assistant.y - 28} width="140" height="96" fill="transparent" />
            <Cube x={assistant.x} y={assistant.y} accent />
            <Label x={assistant.x} y={mid} id="assistant" accent />
          </g>
          <g {...hit("sql")}>
            <rect x={sql.x - 78} y={sql.y - 28} width="156" height="96" fill="transparent" />
            <Cube x={sql.x} y={sql.y} accent />
            <Label x={sql.x} y={mid} id="sql" accent />
          </g>
          <g {...hit("answer")}>
            <rect x={answer.x - 70} y={answer.y - 28} width="140" height="96" fill="transparent" />
            <Sheet x={answer.x} y={mid} />
            <Label x={answer.x} y={mid} id="answer" />
          </g>
          <g {...hit("model")}>
            <rect x={model.x - 70} y={model.y - 28} width="140" height="78" fill="transparent" />
            <Cube x={model.x} y={model.y} accent />
            <Label x={model.x} y={model.y - 5} id="model" accent />
          </g>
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
