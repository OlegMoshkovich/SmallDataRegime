"use client";

import { useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { useDiagramDraw } from "@/components/diagram-draw";
import { useInfoShortcut } from "@/lib/use-info-shortcut";

const caption =
  "How the coding platform runs. The IDE and the chat stay on this machine. Every request goes to Cursor's server, which builds the prompt. The loop asks the model, runs the tool, and repeats until the task is done. Sync sends only the files that changed. The index keeps embeddings, paths, and lines, not the code. The chat log stays on this machine.";

const nodes = {
  ide: {
    label: "IDE",
    detail: "this machine",
    more: "read, edit, shell",
    info: "You type the task here. Read, edit, search, and the terminal run in the IDE, on your machine.",
    example: "A developer types the order status task in the IDE. Search, read, and edit run in that window, on this machine.",
  },
  chat: {
    label: "CHAT",
    detail: "this thread",
    more: "previous turns",
    info: "This thread holds the previous turns. The next request sends that thread with the task.",
    example: "The thread already holds the schema read and the migration edit. The next turn sends that thread.",
  },
  server: {
    label: "SERVER",
    detail: "every request",
    more: "builds the prompt",
    info: "Every request goes to Cursor's server over HTTPS, including one that uses your own key. The server builds the prompt and calls the model.",
    example: "Each step of the order status task goes to Cursor's server. The server builds the prompt, then calls the model.",
  },
  model: {
    label: "MODEL",
    detail: "model providers",
    more: "",
    info: "The model call leaves the IDE only through Cursor's server. It can use a provider model or Cursor's own model. The reply streams back into the same window.",
    example: "The model names the migration edit, then the API edit, then the page edit. Each reply streams back into the same window.",
  },
  sync: {
    label: "SYNC",
    detail: "Merkle tree",
    more: "changed files only",
    info: "Sync keeps a Merkle tree of the file hashes. Only a changed file is sent. An unchanged file keeps the hash it already has.",
    example: "After the order status edits, sync sends the migration, the API handler, and the page. Every other file stays put.",
  },
  tools: {
    label: "TOOLS",
    detail: "run in the IDE",
    more: "read, edit, search",
    info: "The loop asks for a tool, and the IDE runs it. Read, edit, and search stay on your machine.",
    example: "The loop calls search, then read, on the schema. The IDE returns the table. Each edit runs in the open folder.",
  },
  loop: {
    label: "LOOP",
    detail: "model, tool, result",
    more: "repeat until done",
    info: "The loop asks the model, runs the tool the model names, and sends the result back. It repeats until the task is done. You can stop the run before a file changes.",
    example: "The loop searches for the schema, reads it, and waits. The next step edits the migration. You can stop it after that edit.",
  },
  cache: {
    label: "CACHE",
    detail: "this request",
    more: "encrypted",
    info: "File text can be cached encrypted for that request. The cache lasts only as long as the request.",
    example: "While the order status request is open, the text of the schema and the page can be cached encrypted. The cache ends when the request ends.",
  },
  trace: {
    label: "TRACE",
    detail: "the chat log",
    more: "on this machine",
    info: "The chat log on this machine is the trace of the run: the task, each tool call, and each model turn.",
    example: "The chat log keeps the order status task, the search of the schema, the edits, and each model turn.",
  },
  index: {
    label: "INDEX",
    detail: "embeddings, paths",
    more: "and lines, no code",
    info: "The index stores embeddings with the path and the line range. The source text stays in the repo. A later search returns the path and the lines, and the IDE reads the file.",
    example: "The index finds the schema, the API handler, and the page from their embeddings. Each hit is a path and a line range. The source text stays in the repo.",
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

function Laptop({ x, y }: { x: number; y: number }) {
  return (
    <g stroke="#101010" strokeWidth="1.1" fill="none">
      <rect x={x - 12} y={y - 14} width="24" height="16" fill="#f7f6f5" />
      <path d={`M${x - 16},${y + 6} H${x + 16} L${x + 13},${y + 2} H${x - 13} Z`} fill="#e7e4e2" />
    </g>
  );
}

function Bubble({ x, y }: { x: number; y: number }) {
  return (
    <g stroke="#101010" strokeWidth="1.1" fill="#ffffff">
      <rect x={x - 13} y={y - 14} width="26" height="16" rx="3" />
      <path d={`M${x - 2},${y + 2} L${x - 7},${y + 10} L${x + 4},${y + 2}`} />
      <circle cx={x - 5} cy={y - 6} r="1.15" fill="#101010" stroke="none" />
      <circle cx={x} cy={y - 6} r="1.15" fill="#101010" stroke="none" />
      <circle cx={x + 5} cy={y - 6} r="1.15" fill="#101010" stroke="none" />
    </g>
  );
}

function Cloud({ x, y }: { x: number; y: number }) {
  return (
    <path
      d={`M${x - 16},${y + 2} C${x - 18},${y - 8} ${x - 8},${y - 12} ${x - 2},${y - 8} C${x + 2},${y - 16} ${x + 16},${y - 12} ${x + 16},${y - 2} C${x + 24},${y} ${x + 20},${y + 10} ${x + 8},${y + 8} C${x + 4},${y + 14} ${x - 12},${y + 14} ${x - 16},${y + 2} Z`}
      fill="#e7e4e2"
      stroke="#101010"
      strokeWidth="1.1"
    />
  );
}

function Tree({ x, y }: { x: number; y: number }) {
  return (
    <g stroke="#101010" strokeWidth="1.1" fill="#ffffff">
      <path d={`M${x},${y - 10} L${x - 10},${y} M${x},${y - 10} L${x + 10},${y} M${x - 10},${y} L${x - 14},${y + 9} M${x - 10},${y} L${x - 4},${y + 9} M${x + 10},${y} L${x + 4},${y + 9} M${x + 10},${y} L${x + 14},${y + 9}`} fill="none" />
      <circle cx={x} cy={y - 10} r="2.5" />
      <circle cx={x - 10} cy={y} r="2.3" />
      <circle cx={x + 10} cy={y} r="2.3" />
      <circle cx={x - 14} cy={y + 9} r="2" />
      <circle cx={x - 4} cy={y + 9} r="2" />
      <circle cx={x + 4} cy={y + 9} r="2" />
      <circle cx={x + 14} cy={y + 9} r="2" />
    </g>
  );
}

function Terminal({ x, y }: { x: number; y: number }) {
  return (
    <g stroke="#101010" strokeWidth="1.1" fill="#f7f6f5">
      <rect x={x - 14} y={y - 11} width="28" height="20" />
      <path d={`M${x - 8},${y - 4} L${x - 3},${y} L${x - 8},${y + 4}`} fill="none" />
      <path d={`M${x},${y + 4} H${x + 8}`} fill="none" />
    </g>
  );
}

function Cycle({ x, y, accent = false }: { x: number; y: number; accent?: boolean }) {
  return (
    <g stroke={accent ? "#FF5C00" : "#101010"} strokeWidth="1.1" fill="none">
      <path d={`M${x + 7},${y - 1} A8,8 0 1 0 ${x + 1},${y - 8}`} />
      <path d={`M${x - 2},${y - 11} L${x + 1},${y - 6} L${x + 6},${y - 9}`} />
    </g>
  );
}

function Lock({ x, y }: { x: number; y: number }) {
  return (
    <g stroke="#101010" strokeWidth="1.1" fill="none">
      <rect x={x - 8} y={y - 2} width="16" height="12" fill="#f7f6f5" />
      <path d={`M${x - 5},${y - 2} V${y - 8} A5,5 0 0 1 ${x + 5},${y - 8} V${y - 2}`} />
    </g>
  );
}

function Sheet({ x, y }: { x: number; y: number }) {
  return (
    <g stroke="#101010" strokeWidth="1.1" fill="#f7f6f5">
      <path d={`M${x - 10},${y - 14} H${x + 4} L${x + 11},${y - 7} V${y + 12} H${x - 10} Z`} />
      <path d={`M${x + 4},${y - 14} V${y - 7} H${x + 11}`} fill="none" />
      <path d={`M${x - 5},${y + 2} H${x + 4} M${x - 5},${y + 6} H${x + 4}`} fill="none" />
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

function Label({ x, y, id, accent = false }: { x: number; y: number; id: NodeId; accent?: boolean }) {
  const copy = nodes[id];
  return (
    <g>
      <text x={x} y={y + 28} textAnchor="middle" className={`font-mono text-[11px] tracking-tight uppercase ${accent ? "fill-accent font-bold" : "fill-foreground"}`}>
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

export function CodingArchitecture() {
  const sectionRef = useRef<HTMLElement>(null);
  const [tip, setTip] = useState<{ title: string; info: string; example: string; x: number; y: number } | null>(null);
  const [tips, setTips] = useState(false);
  const [examples, setExamples] = useState(false);
  const draw = useDiagramDraw("coding-architecture");
  useInfoShortcut(setTips, () => setTip(null));

  const ide = { x: 120, y: 108 };
  const chat = { x: 310, y: 108 };
  const server = { x: 530, y: 108 };
  const cache = { x: 760, y: 108 };
  const sync = { x: 120, y: 276 };
  const tools = { x: 310, y: 276 };
  const loop = { x: 530, y: 276 };
  const model = { x: 760, y: 276 };
  const trace = { x: 120, y: 444 };
  const index = { x: 530, y: 444 };
  const top = ide.y - 5;
  const mid = sync.y - 5;
  const low = trace.y - 5;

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
            <marker id="code-arch-arrow-m" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 0 L10 5 L0 10 Z" fill="context-stroke" />
            </marker>
          </defs>
          <rect x="12" y="12" width="344" height="656" fill="#f4f3f2" stroke="#d6d3d2" />
          <g fill="none" strokeWidth="1.6" markerEnd="url(#code-arch-arrow-m)">
            <path stroke="#c8c4c2" strokeDasharray="5 4" d="M114,56 H254" />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d="M272,72 H340 V150 H112" />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d="M112,184 H254" />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d="M80,72 H24 V296 H80" />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d="M80,328 H24 V552 H80" />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d="M112,312 H254" />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d="M256,440 H114" />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d="M112,456 H168 V552 H256" />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d="M80,200 H40 V424 H80" />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d="M112,440 H254" />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d="M254,440 H112" />
          </g>
          <g {...hit("ide")}><rect x="36" y="28" width="120" height="96" fill="transparent" /><Laptop x={96} y={56} /><Label x={96} y={56} id="ide" /></g>
          <g {...hit("chat")}><rect x="212" y="28" width="120" height="96" fill="transparent" /><Bubble x={272} y={56} /><Label x={272} y={56} id="chat" /></g>
          <g {...hit("server")}><rect x="36" y="156" width="120" height="96" fill="transparent" /><Cube x={96} y={189} /><Label x={96} y={184} id="server" /></g>
          <g {...hit("cache")}><rect x="212" y="156" width="120" height="96" fill="transparent" /><Lock x={272} y={184} /><Label x={272} y={184} id="cache" /></g>
          <g {...hit("sync")}><rect x="36" y="284" width="120" height="96" fill="transparent" /><Tree x={96} y={312} /><Label x={96} y={312} id="sync" /></g>
          <g {...hit("tools")}><rect x="212" y="284" width="120" height="96" fill="transparent" /><Terminal x={272} y={312} /><Label x={272} y={312} id="tools" /></g>
          <g {...hit("loop")}><rect x="36" y="412" width="120" height="96" fill="transparent" /><Cycle x={96} y={440} accent /><Label x={96} y={440} id="loop" accent /></g>
          <g {...hit("model")}><rect x="212" y="412" width="120" height="96" fill="transparent" /><Cloud x={272} y={432} /><Label x={272} y={440} id="model" /></g>
          <g {...hit("trace")}><rect x="36" y="540" width="120" height="96" fill="transparent" /><Sheet x={96} y={568} /><Label x={96} y={568} id="trace" /></g>
          <g {...hit("index")}><rect x="212" y="540" width="120" height="96" fill="transparent" /><Stack x={272} y={568} /><Label x={272} y={568} id="index" /></g>
        </svg>
      </div>
      <div className="hidden max-w-full min-w-0 overflow-x-auto lg:block">
        <svg viewBox="0 24 880 530" className="block h-auto w-full min-w-[40rem]" role="img" aria-label={caption}>
          <defs>
            <marker id="code-arch-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 0 L10 5 L0 10 Z" fill="context-stroke" />
            </marker>
          </defs>
          <rect x="40" y="36" width="810" height="490" fill="#f4f3f2" stroke="#d6d3d2" />
          <g fill="none" strokeWidth="1.6" markerEnd="url(#code-arch-arrow)">
            <path stroke="#c8c4c2" strokeDasharray="5 4" d={`M${ide.x + 20},${top} H${chat.x - 18}`} />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d={`M${chat.x + 18},${top} H${server.x - 16}`} />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d={`M${server.x + 16},${top} H${cache.x - 16}`} />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d={`M${server.x + 14},${server.y + 4} H650 V230 H${loop.x} V${loop.y - 18}`} />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d={`M${loop.x + 14},${mid} H${model.x - 22}`} />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d={`M${model.x - 22},${mid} H${loop.x + 14}`} />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d={`M${ide.x - 16},${top} H56 V${mid} H${sync.x - 18}`} />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d={`M${sync.x - 18},${mid} H56 V${low} H${trace.x - 16}`} />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d={`M${sync.x + 20},${mid} H200 V${low} H${index.x - 18}`} />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d={`M${loop.x - 16},${mid} H${tools.x + 18}`} />
            <path stroke="#c8c4c2" strokeDasharray="5 4" d={`M${loop.x + 16},${mid + 16} H600 V390 H${index.x} V${index.y - 20}`} />
          </g>
          <g {...hit("ide")}>
            <rect x={ide.x - 70} y={ide.y - 28} width="140" height="96" fill="transparent" />
            <Laptop x={ide.x} y={top} />
            <Label x={ide.x} y={top} id="ide" />
          </g>
          <g {...hit("chat")}>
            <rect x={chat.x - 70} y={chat.y - 28} width="140" height="96" fill="transparent" />
            <Bubble x={chat.x} y={top} />
            <Label x={chat.x} y={top} id="chat" />
          </g>
          <g {...hit("server")}>
            <rect x={server.x - 78} y={server.y - 28} width="156" height="96" fill="transparent" />
            <Cube x={server.x} y={server.y} />
            <Label x={server.x} y={top} id="server" />
          </g>
          <g {...hit("model")}>
            <rect x={model.x - 78} y={model.y - 28} width="156" height="96" fill="transparent" />
            <Cloud x={model.x} y={mid} />
            <Label x={model.x} y={mid} id="model" />
          </g>
          <g {...hit("sync")}>
            <rect x={sync.x - 70} y={sync.y - 28} width="140" height="96" fill="transparent" />
            <Tree x={sync.x} y={mid} />
            <Label x={sync.x} y={mid} id="sync" />
          </g>
          <g {...hit("tools")}>
            <rect x={tools.x - 70} y={tools.y - 28} width="140" height="96" fill="transparent" />
            <Terminal x={tools.x} y={mid} />
            <Label x={tools.x} y={mid} id="tools" />
          </g>
          <g {...hit("loop")}>
            <rect x={loop.x - 70} y={loop.y - 28} width="140" height="96" fill="transparent" />
            <Cycle x={loop.x} y={mid} accent />
            <Label x={loop.x} y={mid} id="loop" accent />
          </g>
          <g {...hit("cache")}>
            <rect x={cache.x - 70} y={cache.y - 28} width="140" height="96" fill="transparent" />
            <Lock x={cache.x} y={top} />
            <Label x={cache.x} y={top} id="cache" />
          </g>
          <g {...hit("trace")}>
            <rect x={trace.x - 70} y={trace.y - 28} width="140" height="96" fill="transparent" />
            <Sheet x={trace.x} y={low} />
            <Label x={trace.x} y={low} id="trace" />
          </g>
          <g {...hit("index")}>
            <rect x={index.x - 78} y={index.y - 28} width="156" height="96" fill="transparent" />
            <Stack x={index.x} y={low} />
            <Label x={index.x} y={low} id="index" />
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
