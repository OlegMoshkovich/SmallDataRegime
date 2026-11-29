"use client";

import { useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowRight } from "@/components/button";
import { CodingAgent } from "@/components/coding-agent";

const views = [
  { id: "summary", label: "Summary" },
  { id: "sources", label: "Sources" },
  { id: "platform", label: "Platform" },
  { id: "agent", label: "Agent" },
  { id: "review", label: "Review" },
  { id: "implementation", label: "Implementation" },
  { id: "demo", label: "Demo" },
  { id: "setup", label: "Architecture" },
] as const;

type View = (typeof views)[number]["id"];

function isView(value: string | null): value is View {
  return views.some((item) => item.id === value);
}

function CodeCube({ x, y, accent = false }: { x: number; y: number; accent?: boolean }) {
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

function CodeNode({
  x, y, accent = false, mark = "idle", label, label2, sublabel, detail, more, info, example, onShow, onHide, onPress, onSelect,
}: {
  x: number; y: number; accent?: boolean; mark?: "idle" | "on" | "off"; label: string; label2?: string; sublabel?: string;
  detail?: string; more?: string; info?: string; example?: string;
  onShow?: (e: ReactMouseEvent<SVGGElement>, title: string, info: string, example: string) => void;
  onHide?: () => void;
  onPress?: (e: ReactMouseEvent<SVGGElement>, title: string, info: string, example: string) => void;
  onSelect?: () => void;
}) {
  const lit = mark === "on" || (mark !== "off" && accent);
  const cls = `font-mono text-[11px] tracking-tight uppercase ${accent && mark !== "off" ? "fill-accent" : "fill-foreground"}`;
  const l1y = label2 ? y + 16 : y + 22;
  const nodeLabel = label2 ? `${label} ${label2}` : label;
  const handlers = (info || example) && onShow && onHide && onPress ? {
    className: "cursor-pointer",
    onMouseEnter: (e: ReactMouseEvent<SVGGElement>) => onShow(e, nodeLabel, info ?? "", example ?? ""),
    onMouseMove: (e: ReactMouseEvent<SVGGElement>) => onShow(e, nodeLabel, info ?? "", example ?? ""),
    onMouseLeave: onHide,
    onClick: (e: ReactMouseEvent<SVGGElement>) => {
      e.stopPropagation();
      onPress(e, nodeLabel, info ?? "", example ?? "");
      onSelect?.();
    },
  } : {};
  return (
    <g opacity={mark === "off" ? 0.28 : 1} {...handlers}>
      <rect x={x - 70} y={y - 26} width={140} height={label2 ? (more ? 100 : detail ? 86 : 68) : (more ? 90 : detail ? 72 : 56)} fill="transparent" />
      <CodeCube x={x} y={y} accent={lit} />
      <text x={x} y={l1y} textAnchor="middle" className={cls}>{label}</text>
      {label2 ? <text x={x} y={l1y + 13} textAnchor="middle" className={cls}>{label2}</text> : null}
      {sublabel ? <text x={x} y={l1y + (label2 ? 26 : 13)} textAnchor="middle" className="fill-muted font-mono text-[10px]">{sublabel}</text> : null}
      {detail ? <text x={x} y={l1y + (label2 ? 39 : 26)} textAnchor="middle" className="fill-faint font-mono text-[10px]">{detail}</text> : null}
      {more ? <text x={x} y={l1y + (label2 ? 51 : 38)} textAnchor="middle" className="fill-faint font-mono text-[10px]">{more}</text> : null}
    </g>
  );
}

const runLinks: Record<string, string[]> = {
  ide: ["chat", "server"],
  chat: ["ide", "server"],
  server: ["ide", "chat", "trace", "cache", "loop", "index", "model"],
  trace: ["server"],
  sync: ["index"],
  tools: ["loop"],
  loop: ["server", "tools", "index"],
  cache: ["server"],
  index: ["server", "loop", "sync"],
  model: ["server"],
};

const runEdgeEnds: Record<string, string[]> = {
  "ide-chat": ["ide", "chat"],
  "chat-server": ["chat", "server"],
  "ide-server": ["ide", "server"],
  "server-trace": ["server", "trace"],
  "server-cache": ["server", "cache"],
  "server-loop": ["server", "loop"],
  "server-index": ["server", "index"],
  "loop-tools": ["loop", "tools"],
  "loop-index": ["loop", "index"],
  "sync-index": ["sync", "index"],
  "server-model": ["server", "model"],
  "ide-trace": ["ide", "trace"],
};

function linksFor(story: "cursor" | "glean" | "databricks") {
  if (story === "cursor") return runLinks;
  return {
    ...runLinks,
    ide: ["server", "trace"],
    chat: ["server"],
    trace: ["ide"],
    server: ["chat", "ide", "cache", "loop", "index", "model"],
  };
}

function flowOf(story: "cursor" | "glean" | "databricks", id: string): [string, string] {
  if ((story === "glean" || story === "databricks") && id === "ide-server") return ["server", "ide"];
  const upstream: Record<string, string> = {
    "ide-chat": "ide",
    "chat-server": "chat",
    "ide-server": "ide",
    "server-trace": "server",
    "ide-trace": "ide",
    "server-cache": "server",
    "server-loop": "server",
    "server-index": "server",
    "loop-tools": "loop",
    "loop-index": "loop",
    "sync-index": "sync",
    "server-model": "server",
  };
  const from = upstream[id];
  const to = (runEdgeEnds[id] ?? []).find((end) => end !== from) ?? "";
  return [from, to];
}

type RunPick = { kind: "node"; id: string } | { kind: "edge"; id: string } | null;

function runActive(id: string, links: Record<string, string[]> = runLinks) {
  return new Set([id, ...(links[id] ?? [])]);
}

function runMark(picked: RunPick, id: string, links: Record<string, string[]> = runLinks): "idle" | "on" | "off" {
  if (!picked) return "idle";
  if (picked.kind === "edge") return (runEdgeEnds[picked.id] ?? []).includes(id) ? "on" : "off";
  return runActive(picked.id, links).has(id) ? "on" : "off";
}

function runEdgeOn(picked: RunPick, edgeId: string, links: Record<string, string[]> = runLinks) {
  if (!picked) return false;
  if (picked.kind === "edge") return picked.id === edgeId;
  const ends = runEdgeEnds[edgeId] ?? [];
  if (!ends.includes(picked.id)) return false;
  const active = runActive(picked.id, links);
  return ends.every((end) => active.has(end));
}

function runStroke(picked: RunPick, on: boolean, idle: string, width: number) {
  if (!picked) return { stroke: idle, strokeWidth: width };
  if (on) return { stroke: "#FF5C00", strokeWidth: Math.max(width, 1.8) };
  return { stroke: "#e4e1df", strokeWidth: width };
}

function RunLink({
  id, d, picked, onPick, idle, width, dashed = false, links = runLinks, marker = "run-arrow",
}: {
  id: string; d: string; picked: RunPick; onPick: (id: string) => void; idle: string; width: number; dashed?: boolean; links?: Record<string, string[]>; marker?: string;
}) {
  const paint = runStroke(picked, runEdgeOn(picked, id, links), idle, width);
  return (
    <g
      className="cursor-pointer"
      onClick={(event) => {
        event.stopPropagation();
        onPick(id);
      }}
    >
      <path d={d} fill="none" stroke="transparent" strokeWidth={14} pointerEvents="stroke" />
      <path d={d} fill="none" pointerEvents="none" markerEnd={`url(#${marker})`} strokeDasharray={dashed ? "5 4" : undefined} {...paint} />
    </g>
  );
}

const gleanNodes: Record<string, { label: string; detail: string; more: string; info: string; example: string }> = {
  ide: {
    label: "SOURCES",
    detail: "the apps",
    more: "files stay there",
    info: "Drive, SharePoint, Slack, and the rest stay the system of record. Search reads them. It does not become the place a policy is published.",
    example: "The travel policy stays in SharePoint. The employee opens the cited page there.",
  },
  chat: {
    label: "ASSISTANT",
    detail: "the question",
    more: "this person",
    info: "A person asks in plain language. The thread holds the question and the cited answer.",
    example: "An employee asks what the travel policy allows. The next turn still knows which page was cited.",
  },
  server: {
    label: "SEARCH",
    detail: "every question",
    more: "permissions first",
    info: "Every question goes through search. It checks the signed-in person, retrieves only passages they can open, and then calls the model.",
    example: "The travel question is checked against that person’s SharePoint grants before a passage is retrieved.",
  },
  trace: {
    label: "CITATIONS",
    detail: "the sources",
    more: "in the answer",
    info: "The answer names the documents it used. Each citation opens the file in the source.",
    example: "The travel answer cites the policy page. That page is the citation, not a second copy.",
  },
  sync: {
    label: "CRAWL",
    detail: "connectors",
    more: "what changed",
    info: "One connector per application crawls documents, the permission map, people, and activity. A webhook or the next crawl picks up what changed.",
    example: "An admin connects SharePoint. A later edit to the policy arrives by webhook. The crawl does not start over.",
  },
  tools: {
    label: "ACTIONS",
    detail: "live tools",
    more: "not the index",
    info: "A tool talks to a system at request time: a ticket, a status, a warehouse question. Those records are not copied into the document index.",
    example: "The agent looks up the open travel ticket. The ticket stays in Jira.",
  },
  loop: {
    label: "AGENT",
    detail: "one procedure",
    more: "as that person",
    info: "An agent runs a repeatable job as the person who started it, with that person’s permissions. It reads, then acts, then waits.",
    example: "A diligence agent collects the security pack, the last review, and the open ticket. You stop it after the pack is gathered. The ticket is not updated.",
  },
  cache: {
    label: "GRAPH",
    detail: "content, people",
    more: "and activity",
    info: "The knowledge graph links documents, people, and activity across every connected source. Search ranks and retrieves with it, so an answer reflects who is asking and what their team works on, not just keyword overlap. Permissions are still checked for the signed-in person.",
    example: "A question about the launch surfaces the doc this person’s own team last edited, ranked by the graph, ahead of an older copy elsewhere.",
  },
  index: {
    label: "INDEX",
    detail: "passages",
    more: "and permissions",
    info: "The index keeps terms, embeddings, metadata, and the permission snapshot. The source file remains the record.",
    example: "Search finds the travel policy from the index. The file itself stays in SharePoint.",
  },
  model: {
    label: "MODEL",
    detail: "the answer",
    more: "from passages",
    info: "The model answers from the passages this person can open. A document the permission check removed is not in the prompt.",
    example: "The model writes the travel answer from the cited policy page.",
  },
};

const databricksNodes: Record<string, { label: string; detail: string; more: string; info: string; example: string }> = {
  ide: {
    label: "GENIE",
    detail: "plain question",
    more: "becomes SQL",
    info: "An analyst asks in plain language. Genie turns the question into SQL against a metric view, then sends it to the warehouse.",
    example: "An analyst asks for this quarter’s NPS. Genie writes the SQL against gold.customer_metrics.",
  },
  chat: {
    label: "SQL",
    detail: "the warehouse",
    more: "reads Delta",
    info: "The SQL warehouse runs the query after Catalog allows it. It reads the Delta tables Spark wrote and returns rows.",
    example: "The dashboard sends SELECT nps FROM gold.customer_metrics. The warehouse returns one number.",
  },
  server: {
    label: "CATALOG",
    detail: "every query",
    more: "the grant",
    info: "Unity Catalog is the governance layer. A notebook, a Genie question, an agent, and an app each ask Catalog before they touch a table or a model. A missing grant stops the query.",
    example: "The NPS question names gold.customer_metrics. Catalog checks the analyst’s grant before the warehouse reads a row.",
  },
  trace: {
    label: "AUDIT",
    detail: "who read it",
    more: "and lineage",
    info: "Catalog records who read a table, which job wrote it, and which model was trained on it.",
    example: "The audit shows the analyst read gold.customer_metrics, and the nightly job that wrote it.",
  },
  sync: {
    label: "SPARK",
    detail: "the clusters",
    more: "writes tables",
    info: "Spark runs the Lakeflow jobs. A transformation is split into tasks, then committed as one Delta transaction.",
    example: "The hourly job writes silver.card_payments. Readers see the previous version until the commit finishes.",
  },
  tools: {
    label: "GATEWAY",
    detail: "the model call",
    more: "caller and cost",
    info: "AI Gateway sits in front of model serving. It records the caller, the model, the token cost, and the response, and it applies the limit.",
    example: "The agent calls the scoring endpoint. The gateway logs the caller and the cost of that request.",
  },
  loop: {
    label: "AGENTS",
    detail: "one task",
    more: "on the tables",
    info: "An agent retrieves rows or documents, calls a model, and returns an answer. Catalog still decides which tables and model versions it may open.",
    example: "The agent reads the customer’s Delta row, searches the documents, and model serving returns the score.",
  },
  cache: {
    label: "VECTOR",
    detail: "the embeddings",
    more: "synced from Delta",
    info: "Mosaic AI Vector Search keeps an embedding index synced from a Delta table. An agent queries it to retrieve passages before it calls the model. The index is a Unity Catalog object, so the same grant that governs the table governs the index.",
    example: "The support agent searches the policy embeddings in Vector Search, then passes the top passages to model serving.",
  },
  index: {
    label: "DELTA",
    detail: "the tables",
    more: "one shared copy",
    info: "Delta tables are the shared copy. Spark writes them. The warehouse, the agents, and the apps read the same files.",
    example: "Spark writes silver.card_payments. The warehouse, the agent, and the app all read that table.",
  },
  model: {
    label: "SERVING",
    detail: "the endpoint",
    more: "from MLflow",
    info: "Model serving hosts a named model on an endpoint. Agent Bricks calls it through the gateway. Catalog decides who may call it.",
    example: "The score comes back from the endpoint. The model version stays registered in MLflow.",
  },
};

function RunMobile({
  story,
  picked,
  onPick,
  onEdge,
  onClear,
  mark,
  told,
  node,
  caption,
}: {
  story: "cursor" | "glean" | "databricks";
  picked: RunPick;
  onPick: (id: string) => void;
  onEdge: (id: string) => void;
  onClear: () => void;
  mark: (id: string) => "idle" | "on" | "off";
  told: (id: string, fallback: { label: string; detail: string; more: string; info: string; example: string }) => { label: string; detail: string; more: string; info: string; example: string };
  node: {
    onShow: (event: { clientX: number; clientY: number }, title: string, info: string, example: string) => void;
    onHide: () => void;
    onPress: (event: ReactMouseEvent<SVGGElement>, title: string, info: string, example: string) => void;
  };
  caption: string;
}) {
  const L = 96;
  const R = 244;
  const ys = [72, 188, 304, 420, 536];
  const swapped = story === "databricks";
  const glean = story === "glean";
  const at: Record<string, { x: number; y: number }> = {
    ide: { x: L, y: glean ? ys[1] : ys[0] },
    chat: glean ? { x: L, y: ys[0] } : swapped ? { x: L, y: ys[1] } : { x: R, y: ys[0] },
    server: glean || swapped ? { x: R, y: ys[0] } : { x: L, y: ys[1] },
    trace: { x: R, y: ys[1] },
    sync: { x: L, y: ys[2] },
    tools: swapped ? { x: L, y: ys[3] } : { x: R, y: ys[2] },
    loop: swapped ? { x: R, y: ys[2] } : { x: L, y: ys[3] },
    cache: { x: R, y: ys[3] },
    index: { x: L, y: ys[4] },
    model: { x: R, y: ys[4] },
  };
  const cubes = [
    ["ide", false, { label: "IDE", detail: "this machine", more: "read, edit, shell", info: "You type the task here. Read, edit, search, and the terminal run in the IDE, on your machine.", example: "A developer types the order status task in the IDE. Search, read, and edit of the schema, the API handler, and the page all run in that window, on this machine, in the folder already open." }],
    ["chat", false, { label: "CHAT", detail: "this thread", more: "previous turns", info: "This thread holds the previous turns. The next request sends that thread with the task.", example: "The thread already holds the schema read and the migration edit. The next turn sends that thread, so the API step starts from the order status work already done." }],
    ["server", true, { label: "SERVER", detail: "every request", more: "builds the prompt", info: "Every request goes to Cursor’s server over HTTPS, including one that uses your own key. The server builds the prompt and calls the model.", example: "Each step of the order status task goes to Cursor’s server. The server builds the prompt from the task, the thread, and the tool results for the schema, the API, and the page, then calls the model." }],
    ["trace", false, { label: "TRACE", detail: "the chat log", more: "on this machine", info: "The chat log on this machine is the trace of the run: the task, each tool call, and each model turn.", example: "The chat log on this machine keeps the trace: the order status task, the search of the schema, the edit of the migration, the edit of the API, the edit of the page, and each model turn." }],
    ["sync", false, { label: "SYNC", detail: "changed files", more: "a hash per file", info: "Cursor hashes the file tree. A changed file is chunked and embedded again. An unchanged chunk keeps the embedding it already has.", example: "After the order status edits, sync hashes the tree again. The migration, the API handler, and the page are chunked and embedded. Every other file keeps the embedding it already has." }],
    ["tools", false, { label: "TOOLS", detail: "run in the IDE", more: "read, edit, search", info: "The agent asks for a tool, and the IDE runs it. Read, edit, and search stay on your machine.", example: "A developer asks for an order status stored in the database, returned by the API, and shown on the page. The loop calls search, then read, on the schema. The IDE returns the table. It then calls edit on the migration, the API handler, and the page. Each edit runs in the open folder, and the result is sent back before the next call." }],
    ["loop", false, { label: "LOOP", detail: "one step", more: "then the result", info: "The loop takes one step, waits for the tool result, then asks the model again. You can stop the run before a file changes.", example: "A developer asks to add an order status that is stored in the database, returned by the API, and shown in the front end. The loop searches for the schema, reads it, and waits. The next step edits the migration. The step after that reads the API handler and edits the response. The last step edits the page that renders the status. You stop it after the API edit, and the front end file stays as it was." }],
    ["cache", false, { label: "CACHE", detail: "this request", more: "encrypted", info: "File text can be cached encrypted for that request. The cache lasts only as long as the request.", example: "While the order status request is open, the text of the schema, the API handler, and the page can be cached encrypted for that request. The cache ends when the request ends." }],
    ["index", false, { label: "INDEX", detail: "embeddings", more: "path and lines", info: "The index stores embeddings with the path and the line range. The source text stays in the repo. A later search returns the path and the lines, and the IDE reads the file when the text is needed.", example: "A developer asks for an order status in the database, the API, and the front end. The index finds the schema, the API handler, and the page from their embeddings. Each hit is a path and a line range. The source text stays in the repo. The IDE then reads those three files at the lines the index named." }],
    ["model", true, { label: "MODEL", detail: "the only call", more: "out of the IDE", info: "The model call leaves the IDE only through Cursor’s server. The reply streams back into the same window.", example: "The model call leaves the IDE only through Cursor’s server. It names the migration edit, then the API edit, then the page edit. Each reply streams back into the same window." }],
  ] as const;

  function connector(id: string, curve = false) {
    const [fromId, toId] = flowOf(story, id);
    const from = at[fromId];
    const to = at[toId];
    if (curve) {
      return `M${from.x + 16},${from.y + 6} C 318,${from.y + 36} 318,${to.y - 48} ${to.x + 14},${to.y - 20}`;
    }
    const sameRow = Math.abs(from.y - to.y) < 8;
    const sameCol = Math.abs(from.x - to.x) < 8;
    if (sameRow) {
      const dir = to.x >= from.x ? 1 : -1;
      return `M${from.x + dir * 16},${from.y - 18} H${to.x - dir * 14}`;
    }
    if (sameCol && Math.abs(from.y - to.y) < 140) {
      const dir = to.y >= from.y ? 1 : -1;
      return `M${from.x},${from.y + dir * 70} V${to.y - dir * 22}`;
    }
    const lane = [150, 266, 382, 498];
    const downward = to.y >= from.y;
    const band = [...lane].reverse().find((y) => y < to.y - 16 && (downward ? y > from.y + 36 : true)) ?? lane[0];
    const gutter = from.x > 170 ? 310 : 28;
    const out = from.x > 170 ? 16 : -18;
    return `M${from.x + out},${from.y + 8} H${gutter} V${band} H${to.x} V${to.y - 20}`;
  }

  return (
    <svg onClick={onClear} viewBox="0 0 340 640" className="block h-auto w-full" role="img" aria-label={caption}>
      <defs>
        <marker id="run-arrow-mobile" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0 L10 5 L0 10 Z" fill="context-stroke" />
        </marker>
      </defs>
      <rect x="12" y="16" width="316" height="600" fill="#f4f3f2" stroke="#d6d3d2" />
      {story === "databricks" || story === "glean" ? null : (
        <RunLink id="ide-chat" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("ide-chat")} links={linksFor(story)} marker="run-arrow-mobile" />
      )}
      <RunLink id="chat-server" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("chat-server")} links={linksFor(story)} marker="run-arrow-mobile" />
      <RunLink id="ide-server" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("ide-server")} links={linksFor(story)} marker="run-arrow-mobile" />
      {story === "glean" ? (
        <RunLink id="ide-trace" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("ide-trace")} links={linksFor(story)} marker="run-arrow-mobile" />
      ) : (
        <RunLink id="server-trace" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("server-trace")} links={linksFor(story)} marker="run-arrow-mobile" />
      )}
      <RunLink id="server-cache" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("server-cache")} links={linksFor(story)} marker="run-arrow-mobile" />
      <RunLink id="server-loop" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("server-loop")} links={linksFor(story)} marker="run-arrow-mobile" />
      <RunLink id="server-index" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("server-index")} links={linksFor(story)} marker="run-arrow-mobile" />
      <RunLink id="loop-tools" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("loop-tools")} links={linksFor(story)} marker="run-arrow-mobile" />
      <RunLink id="loop-index" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("loop-index")} links={linksFor(story)} marker="run-arrow-mobile" />
      <RunLink id="sync-index" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("sync-index")} links={linksFor(story)} marker="run-arrow-mobile" />
      <RunLink id="server-model" picked={picked} onPick={onEdge} idle="#FF5C00" width={1.6} d={connector("server-model", true)} links={linksFor(story)} marker="run-arrow-mobile" />
      {cubes.map(([id, accent, fallback]) => {
        const copy = told(id, fallback);
        const point = at[id];
        return (
          <CodeNode key={id} x={point.x} y={point.y} mark={mark(id)} accent={accent} label={copy.label} detail={copy.detail} more={copy.more}
            info={copy.info} example={copy.example} onSelect={() => onPick(id)} {...node} />
        );
      })}
    </svg>
  );
}

export function CursorRunDiagram({ story = "cursor" }: { story?: "cursor" | "glean" | "databricks" }) {
  const col = [170, 360, 554, 744];
  const databricks = story === "databricks";
  const glean = story === "glean";
  const storyLinks = linksFor(story);
  const ide = { x: glean ? col[2] : col[0], y: 118 };
  const chat = { x: databricks ? col[2] : glean ? col[0] : col[1], y: 118 };
  const server = { x: databricks || glean ? col[1] : col[2], y: 118 };
  const trace = { x: col[3], y: 118 };
  const midY = 246;
  const lowY = 372;
  const sync = { x: col[0], y: midY };
  const tools = { x: story === "databricks" ? col[2] : col[1], y: midY };
  const loop = { x: story === "databricks" ? col[1] : col[2], y: midY };
  const cache = { x: col[3], y: midY };
  const index = { x: (col[0] + col[1]) / 2, y: lowY };
  const model = { x: col[2], y: lowY };
  const sectionRef = useRef<HTMLElement>(null);
  const [tip, setTip] = useState<{ title: string; info: string; example: string; x: number; y: number } | null>(null);
  const [tips, setTips] = useState(false);
  const [examples, setExamples] = useState(false);
  const [picked, setPicked] = useState<RunPick>(null);

  function pick(id: string) {
    setPicked((current) => (current?.kind === "node" && current.id === id ? null : { kind: "node", id }));
  }

  function pickEdge(id: string) {
    setPicked((current) => (current?.kind === "edge" && current.id === id ? null : { kind: "edge", id }));
  }

  function mark(id: string) {
    return runMark(picked, id, storyLinks);
  }

  function coarsePointer() {
    return window.matchMedia("(hover: none)").matches;
  }

  function placeTip(event: { clientX: number; clientY: number }, title: string, info: string, example: string) {
    const bounds = sectionRef.current?.getBoundingClientRect();
    if (!bounds) return null;
    const width = 288;
    const height = 220;
    let x = event.clientX - bounds.left + 14;
    let y = event.clientY - bounds.top + 18;
    if (x + width > bounds.width - 8) x = event.clientX - bounds.left - width - 10;
    if (y + height > bounds.height - 8) y = event.clientY - bounds.top - height - 10;
    return {
      title,
      info: tips ? info : "",
      example: examples ? example : "",
      x: Math.max(8, x),
      y: Math.max(8, y),
    };
  }

  function showTip(event: { clientX: number; clientY: number }, title: string, info: string, example: string) {
    if (coarsePointer() || (!tips && !examples)) return;
    const next = placeTip(event, title, info, example);
    if (next && (next.info || next.example)) setTip(next);
  }

  function pressTip(event: ReactMouseEvent<SVGGElement>, title: string, info: string, example: string) {
    if (!coarsePointer() || (!tips && !examples)) return;
    const next = placeTip(event, title, info, example);
    if (!next || (!next.info && !next.example)) return;
    setTip((current) => (current?.title === title ? null : next));
  }

  function hideTip() {
    if (coarsePointer()) return;
    setTip(null);
  }

  const node = { onShow: showTip, onHide: hideTip, onPress: pressTip };
  const told = (id: string, fallback: { label: string; detail: string; more: string; info: string; example: string }) =>
    story === "glean" ? gleanNodes[id] : story === "databricks" ? databricksNodes[id] : fallback;
  const caption = story === "glean"
    ? "How the document platform runs. A person asks in the assistant. The question goes to search, which checks permissions and reaches the source apps. Connectors crawl those sources. The index keeps passages and the permission snapshot. The knowledge graph ranks what is retrieved, then the model answers from those passages. The file stays in the source."
    : story === "databricks"
      ? "How the data platform runs. Genie turns a question into SQL. Unity Catalog checks the grant, then the warehouse reads Delta. Spark writes the tables. Vector Search retrieves embeddings synced from Delta, and agents call model serving through the gateway."
      : "How the coding platform runs. The IDE and the chat stay on this machine. Every request goes to Cursor’s server, which builds the prompt. The agent loop calls tools locally. The index keeps the path and the lines. The chat log is the trace of the run. The model call leaves through that server.";

  function rail(from: { x: number; y: number }, to: { x: number; y: number }) {
    const lane = from.y - 26;
    const dir = to.x >= from.x ? 1 : -1;
    return `M${from.x},${from.y - 20} V${lane} H${to.x - dir * 12}`;
  }

  function wire(id: string) {
    if (id === "ide-chat") return rail(ide, chat);
    if (id === "chat-server") return rail(chat, server);
    if (id === "ide-server") {
      if (story === "cursor") return `M${ide.x + 12},${ide.y - 4} H300 V204 H480 V${server.y - 8} H${server.x - 12}`;
      return rail(server, ide);
    }
    if (id === "server-trace") return rail(server, trace);
    if (id === "ide-trace") return rail(ide, trace);
    if (id === "server-cache") {
      const via = server.x < 500 ? 440 : 650;
      return `M${server.x + 12},${server.y + 2} H${via} V204 H${cache.x} V${cache.y - 20}`;
    }
    if (id === "server-loop") {
      const via = server.x < 500 ? 440 : 650;
      return `M${server.x + 12},${server.y + 2} H${via} V204 H${loop.x} V${loop.y - 20}`;
    }
    if (id === "server-index") {
      const via = server.x < 500 ? 250 : 440;
      return `M${server.x - 12},${server.y - 4} H${via} V330 H${index.x} V${index.y - 20}`;
    }
    if (id === "loop-tools") return rail(loop, tools);
    if (id === "loop-index") {
      const via = loop.x > 450 ? 500 : 300;
      return `M${loop.x - 12},${loop.y - 4} H${via} V330 H${index.x + 11} V${index.y - 12}`;
    }
    if (id === "sync-index") return `M${sync.x + 12},${sync.y - 4} H232 V330 H${index.x} V${index.y - 20}`;
    return `M${server.x},${server.y - 20} V62 H808 V${model.y - 6} H${model.x + 12}`;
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
          {story === "glean"
            ? "How the document platform runs"
            : story === "databricks"
              ? "How the data platform runs"
              : "How the coding platform runs"}
        </p>
        <div className="flex items-center gap-5">
          {toggle(tips, "Info", setTips)}
          {toggle(examples, "Example", setExamples)}
        </div>
      </div>
      <div className="mt-3 lg:hidden">
        <RunMobile
          story={story}
          picked={picked}
          onPick={pick}
          onEdge={pickEdge}
          onClear={() => {
            if (coarsePointer()) setTip(null);
            setPicked(null);
          }}
          mark={mark}
          told={told}
          node={node}
          caption={caption}
        />
      </div>
      <div className="mt-3 hidden max-w-full min-w-0 overflow-x-auto lg:block">
        <svg
          onClick={() => {
            if (coarsePointer()) setTip(null);
            setPicked(null);
          }}
          viewBox="0 32 860 440"
          className="block h-auto w-full min-w-[40rem]"
          role="img"
          aria-label={caption}
        >
          <defs>
            <marker id="run-arrow-desktop" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 0 L10 5 L0 10 Z" fill="context-stroke" />
            </marker>
          </defs>
          <rect x="76" y="32" width="760" height="424" fill="#f4f3f2" stroke="#d6d3d2" />

          {story === "cursor" ? (
            <RunLink id="ide-chat" picked={picked} onPick={pickEdge} idle="#c8c4c2" width={1.25} dashed d={wire("ide-chat")} links={storyLinks} marker="run-arrow-desktop" />
          ) : null}
          <RunLink id="chat-server" picked={picked} onPick={pickEdge} idle="#c8c4c2" width={1.25} dashed d={wire("chat-server")} links={storyLinks} marker="run-arrow-desktop" />
          <RunLink id="ide-server" picked={picked} onPick={pickEdge} idle="#c8c4c2" width={1.25} dashed d={wire("ide-server")} links={storyLinks} marker="run-arrow-desktop" />
          {story === "cursor" ? (
            <RunLink id="server-trace" picked={picked} onPick={pickEdge} idle="#c8c4c2" width={1.25} dashed d={wire("server-trace")} links={storyLinks} marker="run-arrow-desktop" />
          ) : (
            <RunLink id="ide-trace" picked={picked} onPick={pickEdge} idle="#c8c4c2" width={1.25} dashed d={wire("ide-trace")} links={storyLinks} marker="run-arrow-desktop" />
          )}
          <RunLink id="server-cache" picked={picked} onPick={pickEdge} idle="#c8c4c2" width={1.25} dashed d={wire("server-cache")} links={storyLinks} marker="run-arrow-desktop" />
          <RunLink id="server-loop" picked={picked} onPick={pickEdge} idle="#c8c4c2" width={1.25} dashed d={wire("server-loop")} links={storyLinks} marker="run-arrow-desktop" />
          <RunLink id="server-index" picked={picked} onPick={pickEdge} idle="#c8c4c2" width={1.25} dashed d={wire("server-index")} links={storyLinks} marker="run-arrow-desktop" />
          <RunLink id="loop-tools" picked={picked} onPick={pickEdge} idle="#c8c4c2" width={1.25} dashed d={wire("loop-tools")} links={storyLinks} marker="run-arrow-desktop" />
          <RunLink id="loop-index" picked={picked} onPick={pickEdge} idle="#c8c4c2" width={1.25} dashed d={wire("loop-index")} links={storyLinks} marker="run-arrow-desktop" />
          <RunLink id="sync-index" picked={picked} onPick={pickEdge} idle="#c8c4c2" width={1.25} dashed d={wire("sync-index")} links={storyLinks} marker="run-arrow-desktop" />
          <RunLink id="server-model" picked={picked} onPick={pickEdge} idle="#FF5C00" width={1.6} d={wire("server-model")} links={storyLinks} marker="run-arrow-desktop" />

          {([
            ["ide", ide, false, { label: "IDE", detail: "this machine", more: "read, edit, shell", info: "You type the task here. Read, edit, search, and the terminal run in the IDE, on your machine.", example: "A developer types the order status task in the IDE. Search, read, and edit of the schema, the API handler, and the page all run in that window, on this machine, in the folder already open." }],
            ["chat", chat, false, { label: "CHAT", detail: "this thread", more: "previous turns", info: "This thread holds the previous turns. The next request sends that thread with the task.", example: "The thread already holds the schema read and the migration edit. The next turn sends that thread, so the API step starts from the order status work already done." }],
            ["server", server, true, { label: "SERVER", detail: "every request", more: "builds the prompt", info: "Every request goes to Cursor’s server over HTTPS, including one that uses your own key. The server builds the prompt and calls the model.", example: "Each step of the order status task goes to Cursor’s server. The server builds the prompt from the task, the thread, and the tool results for the schema, the API, and the page, then calls the model." }],
            ["trace", trace, false, { label: "TRACE", detail: "the chat log", more: "on this machine", info: "The chat log on this machine is the trace of the run: the task, each tool call, and each model turn.", example: "The chat log on this machine keeps the trace: the order status task, the search of the schema, the edit of the migration, the edit of the API, the edit of the page, and each model turn." }],
            ["sync", sync, false, { label: "SYNC", detail: "changed files", more: "a hash per file", info: "Cursor hashes the file tree. A changed file is chunked and embedded again. An unchanged chunk keeps the embedding it already has.", example: "After the order status edits, sync hashes the tree again. The migration, the API handler, and the page are chunked and embedded. Every other file keeps the embedding it already has." }],
            ["tools", tools, false, { label: "TOOLS", detail: "run in the IDE", more: "read, edit, search", info: "The agent asks for a tool, and the IDE runs it. Read, edit, and search stay on your machine.", example: "A developer asks for an order status stored in the database, returned by the API, and shown on the page. The loop calls search, then read, on the schema. The IDE returns the table. It then calls edit on the migration, the API handler, and the page. Each edit runs in the open folder, and the result is sent back before the next call." }],
            ["loop", loop, false, { label: "LOOP", detail: "one step", more: "then the result", info: "The loop takes one step, waits for the tool result, then asks the model again. You can stop the run before a file changes.", example: "A developer asks to add an order status that is stored in the database, returned by the API, and shown in the front end. The loop searches for the schema, reads it, and waits. The next step edits the migration. The step after that reads the API handler and edits the response. The last step edits the page that renders the status. You stop it after the API edit, and the front end file stays as it was." }],
            ["cache", cache, false, { label: "CACHE", detail: "this request", more: "encrypted", info: "File text can be cached encrypted for that request. The cache lasts only as long as the request.", example: "While the order status request is open, the text of the schema, the API handler, and the page can be cached encrypted for that request. The cache ends when the request ends." }],
            ["index", index, false, { label: "INDEX", detail: "embeddings", more: "path and lines", info: "The index stores embeddings with the path and the line range. The source text stays in the repo. A later search returns the path and the lines, and the IDE reads the file when the text is needed.", example: "A developer asks for an order status in the database, the API, and the front end. The index finds the schema, the API handler, and the page from their embeddings. Each hit is a path and a line range. The source text stays in the repo. The IDE then reads those three files at the lines the index named." }],
            ["model", model, true, { label: "MODEL", detail: "the only call", more: "out of the IDE", info: "The model call leaves the IDE only through Cursor’s server. The reply streams back into the same window.", example: "The model call leaves the IDE only through Cursor’s server. It names the migration edit, then the API edit, then the page edit. Each reply streams back into the same window." }],
          ] as const).map(([id, at, accent, fallback]) => {
            const copy = told(id, fallback);
            return (
              <CodeNode key={id} x={at.x} y={at.y} mark={mark(id)} accent={accent} label={copy.label} detail={copy.detail} more={copy.more}
                info={copy.info} example={copy.example} onSelect={() => pick(id)} {...node} />
            );
          })}
        </svg>
      </div>
      {tip ? (
        <div
          role="tooltip"
          className="pointer-events-none absolute z-20 w-72 border border-line bg-surface px-4 py-3 shadow-sm"
          style={{ left: tip.x, top: tip.y }}
        >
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

function CodeConnectDiagram() {
  const gateX = 148;
  const c = [300, 448, 596, 744];
  const cY = 202;
  const pY = 374;
  const sY = 540;

  const sectionRef = useRef<HTMLElement>(null);
  const [tip, setTip] = useState<{ title: string; info: string; example: string; x: number; y: number } | null>(null);
  const [route, setRoute] = useState<string | null>(null);
  const [tips, setTips] = useState(false);
  const [examples, setExamples] = useState(false);

  function choose(id: string) {
    setRoute((current) => (current === id ? null : id));
  }

  function pick(owners: string[]) {
    const on = route !== null && owners.includes(route);
    return { stroke: on ? "#FF5C00" : "#b5b2b0", strokeWidth: on ? 1.8 : 1.2 };
  }

  function coarsePointer() {
    return window.matchMedia("(hover: none)").matches;
  }

  function placeTip(event: { clientX: number; clientY: number }, title: string, info: string, example: string) {
    const bounds = sectionRef.current?.getBoundingClientRect();
    if (!bounds) return null;
    const width = 288;
    const height = 320;
    let x = event.clientX - bounds.left + 14;
    let y = event.clientY - bounds.top + 18;
    if (x + width > bounds.width - 8) x = event.clientX - bounds.left - width - 10;
    if (y + height > bounds.height - 8) y = event.clientY - bounds.top - height - 10;
    return {
      title,
      info: tips ? info : "",
      example: examples ? example : "",
      x: Math.max(8, x),
      y: Math.max(8, y),
    };
  }

  function showTip(event: { clientX: number; clientY: number }, title: string, info: string, example: string) {
    if (coarsePointer() || (!tips && !examples)) return;
    const next = placeTip(event, title, info, example);
    if (next && (next.info || next.example)) setTip(next);
  }

  function pressTip(event: ReactMouseEvent<SVGElement>, title: string, info: string, example: string) {
    event.stopPropagation();
    if (!coarsePointer() || (!tips && !examples)) return;
    const next = placeTip(event, title, info, example);
    if (!next || (!next.info && !next.example)) return;
    setTip((current) => (current?.title === title ? null : next));
  }

  function hideTip() {
    if (coarsePointer()) return;
    setTip(null);
  }

  const node = { onShow: showTip, onHide: hideTip, onPress: pressTip };

  return (
    <section ref={sectionRef} className="relative border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
      <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
        <span className="size-1.5 bg-accent" aria-hidden />
        How it connects
      </p>
      <div className="mt-6 max-w-full min-w-0 overflow-x-auto">
        <svg
          viewBox="0 0 1120 640"
          className="block h-auto w-full min-w-[48rem]"
          role="img"
          aria-label="How Cursor is organized. Tools run in the IDE. Each request goes to Cursor’s server, which builds the prompt and calls the model. The repo index keeps embeddings, paths, and line numbers. Previous requests stay in the chat on this machine."
        >
          <rect x="90" y="152" width="722" height="136" fill="#f4f3f2" stroke="#d6d3d2" />
          <rect x="90" y="324" width="722" height="132" fill="#f4f3f2" stroke="#d6d3d2" />
          <rect x="90" y="492" width="722" height="124" fill="#f4f3f2" stroke="#d6d3d2" />

          <text x="5" y="66" className="fill-foreground font-mono text-[11px] uppercase">ACCESS</text>
          <text x="5" y="81" className="fill-muted font-mono text-[10px]">You, the IDE</text>
          <line x1="5" y1="96" x2="82" y2="96" stroke="#d6d3d2" strokeWidth="0.8" />

          <text x="5" y="187" className="fill-foreground font-mono text-[11px] uppercase">CONTROL</text>
          <text x="5" y="202" className="fill-muted font-mono text-[10px]">The request</text>
          <text x="5" y="215" className="fill-muted font-mono text-[10px]">and the tools</text>
          <line x1="5" y1="276" x2="82" y2="276" stroke="#d6d3d2" strokeWidth="0.8" />

          <text x="5" y="359" className="fill-foreground font-mono text-[11px] uppercase">COMPUTE</text>
          <text x="5" y="374" className="fill-muted font-mono text-[10px]">Search and</text>
          <text x="5" y="387" className="fill-muted font-mono text-[10px]">the model</text>
          <line x1="5" y1="444" x2="82" y2="444" stroke="#d6d3d2" strokeWidth="0.8" />

          <text x="5" y="526" className="fill-foreground font-mono text-[11px] uppercase">STORAGE</text>
          <text x="5" y="541" className="fill-muted font-mono text-[10px]">What is</text>
          <text x="5" y="554" className="fill-muted font-mono text-[10px]">kept</text>
          <line x1="5" y1="604" x2="82" y2="604" stroke="#d6d3d2" strokeWidth="0.8" />

          {c.map((cx, i) => (
            <g key={cx}>
              <circle cx={cx} cy="128" r="9" fill="#101010" />
              <text x={cx} y="132" textAnchor="middle" fill="white" fontSize="11" className="font-mono">{i + 1}</text>
            </g>
          ))}

          {[c[0]].map((cx) => (
            <g key={cx} fill="none" stroke="#101010" strokeWidth="1.2" transform={`translate(${cx} 44)`}>
              <circle cx="0" cy="0" r="6" />
              <path d="M-9 18c1.5-6 4.5-9 9-9s7.5 3 9 9" />
            </g>
          ))}
          {[c[1], c[2], c[3]].map((cx) => (
            <g key={cx} fill="none" stroke="#101010" strokeWidth="1.2" transform={`translate(${cx} 44)`}>
              <rect x="-10" y="-8" width="20" height="14" />
              <path d="M0 6v5M-6 11h12" />
            </g>
          ))}

          {([
            [c[0], "USER", "REQUEST"],
            [c[1], "AGENT", "LOOP"],
            [c[2], "INDEX", "REPO"],
            [c[3], "CHAT", "HISTORY"],
          ] as [number, string, string][]).map(([cx, l1, l2]) => (
            <g key={cx}>
              <text x={cx} y="84" textAnchor="middle" fill="#101010" fontSize="11" className="font-mono uppercase">{l1}</text>
              <text x={cx} y="98" textAnchor="middle" fill="#101010" fontSize="11" className="font-mono uppercase">{l2}</text>
            </g>
          ))}
          {([
            {
              id: "ide",
              title: "User request",
              info: "You type the task in Cursor. Read, edit, search, and the terminal run in that IDE, on your machine.",
              example: "You ask it to change a function. The file it opens is the file in the folder you already have open.",
            },
            {
              id: "plan",
              title: "The agent loop",
              info: "The agent takes one step, asks for a tool, waits for the result, then asks the model again. You can stop it before a file changes.",
              example: "It reads the function, then asks to edit it. You stop the run. The file stays as it was.",
            },
            {
              id: "edit",
              title: "The repo index",
              info: "Cursor chunks the repo and embeds the chunks. The index keeps the path and the line range. The source text is not stored in the index.",
              example: "A later question finds the same function from the index, without reading every file again.",
            },
            {
              id: "diff",
              title: "Chat history",
              info: "Previous requests in this project stay on this machine. The next turn sends that thread, so the model can see what already happened.",
              example: "You ask a follow-up. The earlier read and the earlier edit are already in the thread.",
            },
          ] as const).map((item, i) => (
            <rect
              key={item.id}
              x={c[i] - 62}
              y={24}
              width={124}
              height={114}
              fill="transparent"
              className="cursor-pointer"
              onMouseEnter={(e) => showTip(e, item.title, item.info, item.example)}
              onMouseMove={(e) => showTip(e, item.title, item.info, item.example)}
              onMouseLeave={hideTip}
              onClick={(e) => {
                pressTip(e, item.title, item.info, item.example);
                choose(item.id);
              }}
            />
          ))}

          <g fill="none" strokeDasharray="4 3">
            <line x1={c[0]} y1="138" x2={c[0]} y2={cY - 22} {...pick(["ide", "task", "read", "gateway"])} />
            <line x1={c[1]} y1="138" x2={c[1]} y2={cY - 22} {...pick(["plan", "steps", "model", "gateway"])} />
            <line x1={c[2]} y1="138" x2={c[2]} y2={cY - 22} {...pick(["edit", "apply", "check", "gateway"])} />
            <line x1={c[3]} y1="138" x2={c[3]} y2={cY - 22} {...pick(["diff", "accept", "files", "gateway"])} />
            <line x1={c[0]} y1="278" x2={c[0]} y2={pY - 22} {...pick(["ide", "task", "read", "workspace", "gateway"])} />
            <line x1={c[0]} y1="448" x2={c[0]} y2={sY - 22} {...pick(["ide", "task", "read", "workspace", "gateway"])} />
            <line x1={c[1]} y1="278" x2={c[1]} y2={pY - 22} {...pick(["plan", "steps", "model", "workspace", "gateway"])} />
            <line x1={c[1]} y1="448" x2={c[1]} y2="478" {...pick(["plan", "steps", "model", "workspace", "gateway"])} />
            <line x1={c[2]} y1="278" x2={c[2]} y2={pY - 22} {...pick(["edit", "apply", "check", "log", "workspace", "gateway"])} />
            <line x1={c[2]} y1="448" x2={c[2]} y2={sY - 22} {...pick(["edit", "apply", "check", "log", "gateway"])} />
            <line x1={c[3]} y1="278" x2={c[3]} y2={sY - 22} {...pick(["diff", "accept", "files", "workspace", "gateway"])} />
            <line x1={c[3]} y1="478" x2={c[2]} y2="478" {...pick(["diff", "accept", "files", "workspace", "gateway"])} />
            <line x1={c[2]} y1="478" x2={c[1]} y2="478" {...pick(["edit", "apply", "check", "diff", "accept", "files", "workspace", "gateway"])} />
            <line x1={c[1]} y1="478" x2={c[0]} y2="478" {...pick(["plan", "steps", "model", "edit", "apply", "check", "diff", "accept", "files", "workspace", "gateway"])} />
          </g>

          <CodeNode x={gateX} y={cY} accent label="SERVER" label2="BUILD"
            detail="prompt and model"
            more="every request"
            info={"Every request goes to Cursor’s server over HTTPS, including a request that uses your own key. The server builds the prompt and calls the model.\n\nFile text can be cached encrypted for that request. The cache key lasts only as long as the request. With privacy mode on, the request is not used for training."}
            example="You ask for a change. The IDE sends the task and the tool results. The model reply streams back into the same window."
            onSelect={() => choose("gateway")}
            {...node} />
          <CodeNode x={c[0]} y={cY} label="IDE" label2="CLIENT"
            detail="tools run here"
            more="read, edit, shell"
            info={"Cursor is the editor. Read, search, edit, and the terminal run on your machine, in the folder you opened.\n\nThe model does not open those files itself. It asks, and the IDE runs the tool."}
            example="The agent asks to read a file. The IDE reads it locally and sends the passage back."
            onSelect={() => choose("task")}
            {...node} />
          <CodeNode x={c[1]} y={cY} label="AGENT" label2="LOOP"
            detail="one step, then wait"
            more="you can stop it"
            info={"The loop is the organization. One step, one tool, then the result goes back to the model.\n\nRules in the repo, such as AGENTS.md, are read into the prompt with the task."}
            example="It searches, reads one file, then edits. You stop it after the read. The edit does not happen."
            onSelect={() => choose("steps")}
            {...node} />
          <CodeNode x={c[2]} y={cY} label="INDEX" label2="SYNC"
            detail="only what changed"
            more="a hash per file"
            info={"Cursor hashes the file tree. A changed file is chunked and sent to be embedded. An unchanged chunk reuses the embedding already stored.\n\nThe sync does not rewrite the files on your machine."}
            example="You edit one file. Only that file’s chunks are embedded again."
            onSelect={() => choose("apply")}
            {...node} />
          <CodeNode x={c[3]} y={cY} label="CHAT" label2="THREAD"
            detail="this conversation"
            more="sent with the turn"
            info={"The thread is the memory of previous requests in this chat: the task, each tool result, and each reply.\n\nThe next turn sends that thread to the server. It is not a second copy of the repo."}
            example="You say “do the same for the other function.” The thread already holds the first edit."
            onSelect={() => choose("accept")}
            {...node} />

          <CodeNode x={c[0]} y={pY} label="READ" label2="FILES"
            detail="a passage, locally"
            more="then sent back"
            info={"A read runs in the IDE. The model sees the passage the tool returned.\n\nA file outside the workspace is not opened."}
            example="It reads the function you named, and the test next to it."
            onSelect={() => choose("read")}
            {...node} />
          <CodeNode x={c[1]} y={pY} label="MODEL" label2="CALL"
            detail="from the server"
            more="this turn only"
            info={"The model call leaves the IDE only through Cursor’s server. The editor does not open a port on the GPU.\n\nThe reply streams back. The weights are not copied into the project."}
            example="The model names the edit. The IDE applies it in the open file."
            onSelect={() => choose("model")}
            {...node} />
          <CodeNode x={c[2]} y={pY} label="SEARCH" label2="INDEX"
            detail="path and lines"
            more="not the source"
            info={"Semantic search uses the index. A hit is a path and a line range.\n\nThe source text is not kept in the index. The IDE still reads the file when the agent needs the text."}
            example="Search returns the file and the lines. The read tool then opens that file locally."
            onSelect={() => choose("check")}
            {...node} />

          <CodeNode x={c[0]} y={sY} label="REPO" label2="FOLDER"
            sublabel="the working copy"
            detail="stays on disk"
            more="the files you open"
            info={"The folder you opened is the working copy. Reads and edits point here.\n\nThe index and the chat point back at these files. They do not replace them."}
            example="Closing the chat leaves the folder where it was."
            onSelect={() => choose("workspace")}
            {...node} />
          <CodeNode x={c[2]} y={sY} label="CODE" label2="INDEX"
            detail="embeddings"
            more="path and lines"
            info={"The index stores embeddings with the relative path and the start and end lines. The source text is not stored there.\n\nA teammate’s index can be reused when the file trees match. A result is returned only for a file you already have."}
            example="The next session finds the function from the index, then reads it from the repo."
            onSelect={() => choose("log")}
            {...node} />
          <CodeNode x={c[3]} y={sY} label="CHAT" label2="LOG"
            sublabel="previous requests"
            detail="on this machine"
            more="scoped to the project"
            info={"The trace of a run is the chat: the task, each tool call, and each model turn. It is stored on this machine, for this workspace.\n\nA later chat in the same project can be reopened from that log. During a live turn, the thread is sent to the server for the model. With privacy mode on, it is not kept for training."}
            example="You reopen yesterday’s chat and the earlier reads are still in it."
            onSelect={() => choose("files")}
            {...node} />

          <text x="845" y="166" className="fill-muted font-mono text-[11px] uppercase">HOW TO READ IT</text>
          {([
            { y: 192, lines: ["You type in Cursor.", "Read, edit, and search", "run in the IDE."] },
            { y: 260, lines: ["Each step goes to", "Cursor’s server. It builds", "the prompt and calls", "the model."] },
            { y: 328, lines: ["The repo is chunked.", "The index keeps the path", "and the lines, not the", "source text."] },
            { y: 410, lines: ["Past requests stay", "on this machine. The next", "turn sends that thread."] },
          ] as { y: number; lines: string[] }[]).map((item, i) => (
            <g key={item.y}>
              <circle cx="855" cy={item.y} r="9" fill="#101010" />
              <text x="855" y={item.y + 4} textAnchor="middle" fill="white" className="font-mono text-[11px]">{i + 1}</text>
              {item.lines.map((line, j) => (
                <text key={j} x="870" y={item.y + (j * 14) + 4} className="fill-faint font-mono text-[11px]">{line}</text>
              ))}
            </g>
          ))}
          <g
            role="switch"
            aria-checked={tips}
            aria-label="Show hover details"
            className="cursor-pointer"
            onClick={() => {
              setTips((open) => !open);
              setTip(null);
            }}
          >
            <rect x="845" y="500" width="34" height="16" rx="8" fill={tips ? "#101010" : "#f4f3f2"} stroke="#101010" />
            <circle cx={tips ? 870 : 854} cy="508" r="5" fill={tips ? "#ffffff" : "#101010"} />
            <text x="889" y="512" className="fill-muted font-mono text-[11px] uppercase">Info</text>
          </g>
          <g
            role="switch"
            aria-checked={examples}
            aria-label="Show hover examples"
            className="cursor-pointer"
            onClick={() => {
              setExamples((open) => !open);
              setTip(null);
            }}
          >
            <rect x="960" y="500" width="34" height="16" rx="8" fill={examples ? "#101010" : "#f4f3f2"} stroke="#101010" />
            <circle cx={examples ? 985 : 969} cy="508" r="5" fill={examples ? "#ffffff" : "#101010"} />
            <text x="1004" y="512" className="fill-muted font-mono text-[11px] uppercase">Example</text>
          </g>
        </svg>
      </div>
      {tip ? (
        <div
          className="pointer-events-none absolute z-10 w-72 border border-line bg-surface px-4 py-3 shadow-sm"
          style={{ left: tip.x, top: tip.y }}
        >
          <p className="font-mono text-[0.65rem] tracking-[-0.01em] text-accent uppercase">{tip.title}</p>
          {tip.info.split("\n\n").filter(Boolean).map((para) => (
            <p key={para} className="mt-2 text-sm leading-snug text-faint first:mt-1">{para}</p>
          ))}
          {tip.example ? (
            <>
              {tip.info ? (
                <p className="mt-3 font-mono text-[0.65rem] tracking-[-0.01em] text-muted uppercase">Example</p>
              ) : null}
              <p className="mt-1 text-sm leading-snug text-faint">{tip.example}</p>
            </>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function Section({ eyebrow, children }: { eyebrow: string; children: React.ReactNode }) {
  return (
    <section className="border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
      <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
        <span className="size-1.5 bg-accent" aria-hidden />
        {eyebrow}
      </p>
      {children}
    </section>
  );
}

function Table({
  columns,
  rows,
}: {
  columns: string[];
  rows: string[][];
}) {
  return (
    <div className="mt-8 overflow-x-auto">
      <table className="w-full min-w-[40rem] text-left text-sm">
        <thead className="bg-[#f4f3f2] font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
          <tr>
            {columns.map((column) => (
              <th key={column} className="px-4 py-3 font-normal text-muted">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]} className="border-t border-line">
              {row.map((cell, index) => (
                <td
                  key={`${row[0]}-${index}`}
                  className={
                    index === 0
                      ? "px-4 py-3 font-mono text-[0.75rem] tracking-[-0.015rem] whitespace-nowrap uppercase"
                      : "px-4 py-3 text-sm text-faint"
                  }
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function CodingSwitch({
  enabled,
  initialReady,
}: {
  enabled: boolean;
  initialReady: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requested = searchParams.get("view");
  const view: View = isView(requested) ? requested : "summary";

  function select(next: View) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "summary") params.delete("view");
    else params.set("view", next);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <div className="min-w-0">
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="flex w-full max-w-full flex-wrap items-center gap-2 lg:contents">
          <button
            type="button"
            aria-pressed={view === "demo"}
            onClick={() => select("demo")}
            className={`group relative order-last inline-flex h-[31px] items-center justify-center overflow-hidden border px-3.5 font-mono text-[0.8125rem] leading-none tracking-[-0.0175rem] capitalize lg:order-none ${
              view === "demo"
                ? "border-transparent bg-ink text-paper [--stripe:rgba(255,255,255,0.18)]"
                : "border-line-strong bg-background text-foreground [--stripe:rgba(0,0,0,0.14)]"
            }`}
          >
            <span className="relative z-10 flex items-center gap-2">
              Demo <ArrowRight />
            </span>
            <span
              aria-hidden
              className="stripe-hover pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100"
            />
          </button>
          <div
            className="contents lg:ml-auto lg:flex lg:w-fit lg:max-w-full lg:flex-wrap lg:justify-end lg:gap-0 lg:border lg:border-line"
            role="group"
            aria-label="View"
          >
            {views
              .filter((item) => item.id !== "demo")
              .map((item, index) => {
                const selected = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => select(item.id)}
                    className={`h-[31px] px-3.5 font-mono text-[0.75rem] tracking-[-0.015rem] uppercase max-lg:border max-lg:border-line ${
                      index > 0 ? "lg:border-l lg:border-line" : ""
                    } ${selected ? "bg-foreground text-background" : "bg-surface text-muted"}`}
                  >
                    {item.label}
                  </button>
                );
              })}
          </div>
        </div>
      </div>

      {view === "summary" ? (
        <div className="grid min-w-0 gap-6 *:min-w-0">
          <Section eyebrow="Coding">
            <p className="mt-5 max-w-xl text-base leading-snug text-faint">
              A coding agent takes a task, works in a repository, and returns a change a person
              can review. Code fixes the steps. A model reasons inside each step, in a sandbox,
              with that person’s permissions.
            </p>
            <Table
              columns={["Layer", "What runs"]}
              rows={[
                ["Task", "A ticket, a message, or a written job"],
                ["Plan", "An ordered list the person can edit before the run"],
                ["Workspace", "A sandbox with the repo, a shell, an editor, and a browser"],
                ["Tools", "Read, edit, test, and search, as that person"],
                ["Review", "Tests, a diff, and a pull request"],
                ["Record", "The session, kept so it can be replayed"],
              ]}
            />
          </Section>
          <Section eyebrow="Products">
            <p className="mt-5 max-w-xl text-base leading-snug text-faint">
              The pieces of a coding platform, and why an enterprise cares.
            </p>
            <Table
              columns={["Product", "What it does", "Why an enterprise cares"]}
              rows={[
                ["Task intake", "Turns a ticket or a message into one job", "Work starts from the tracker the team already uses"],
                ["Planner", "Writes the steps and waits when the task says so", "A person sees the plan before the files change"],
                ["Workspace", "Clones the repo into a sandbox", "The agent does not get the person’s laptop"],
                ["Tools", "Shell, editor, browser, and search", "Every call is as that person, and is stored"],
                ["Review", "Runs tests and opens a pull request", "Nothing merges without a person"],
                ["Replay", "Keeps the session step by step", "A failed run can be read, not guessed at"],
              ]}
            />
          </Section>
        </div>
      ) : null}

      {view === "sources" ? (
        <Section eyebrow="Sources">
          <p className="mt-5 max-w-xl text-base leading-snug text-faint">
            The agent does not start from a blank editor. It reads the repository, the ticket, the
            docs, and the last test run. The file stays where the team keeps it.
          </p>
          <Table
            columns={["Source", "What it holds", "How the agent uses it"]}
            rows={[
              ["Repository", "The branch, the files, and the history", "Reads the code it is allowed to change"],
              ["Ticket", "The job, the acceptance notes, and the comments", "The task is the ticket, not a fresh prompt"],
              ["Docs", "The spec, the wiki, and the decisions already written", "A change follows the note the team maintains"],
              ["CI", "The last failure and the test command", "A red check is part of the task"],
              ["Knowledge", "Notes kept about this codebase", "The next session does not relearn the layout"],
            ]}
          />
        </Section>
      ) : null}

      {view === "platform" ? (
        <Section eyebrow="Platform">
          <p className="mt-5 max-w-xl text-base leading-snug text-faint">
            One task is one session. The session gets a sandbox, the person’s permissions, and a
            record. Several sessions can run. They do not share a machine.
          </p>
          <Table
            columns={["Piece", "What it is", "The rule"]}
            rows={[
              ["Session", "One run of one task", "It can wait, restart, and be replayed"],
              ["Sandbox", "The machine the tools run on", "Shell, editor, and browser stay inside it"],
              ["Identity", "The person who started the task", "Tools act with that person’s access"],
              ["Secrets", "Tokens for the git host and the tracker", "They exist for this session, then they go"],
              ["Parallel", "Several sessions at once", "Each one has its own sandbox and its own branch"],
              ["Audit", "Every tool call and model call", "The company can read what the agent did"],
            ]}
          />
        </Section>
      ) : null}

      {view === "agent" ? (
        <Section eyebrow="Agent">
          <p className="mt-5 max-w-xl text-base leading-snug text-faint">
            The agent is the program you open in the IDE. It runs in that window, on your machine,
            in the folder already open. Code fixes the steps. A model reasons inside each step,
            through the gateway, on your machines. The diff stays in the editor until you accept it.
          </p>
          <Table
            columns={["Part", "What it is", "What it is not"]}
            rows={[
              ["The agent", "The program in the IDE for one task", "A person, or a second computer"],
              ["Where it runs", "That window, on your machine, in the open folder", "A clone on another host"],
              ["Steps", "Read, plan, edit, check", "A free loop the model invents"],
              ["The model", "Called through the gateway, on your machines", "A GPU inside the editor"],
              ["The result", "A diff you accept in the IDE", "A commit or a push the agent makes"],
            ]}
          />
        </Section>
      ) : null}

      {view === "review" ? (
        <Section eyebrow="Review">
          <p className="mt-5 max-w-xl text-base leading-snug text-faint">
            The agent proposes. A person accepts. Tests run before the pull request, and the
            session can be read after the fact.
          </p>
          <Table
            columns={["Check", "What happens", "Who decides"]}
            rows={[
              ["Plan", "The steps are shown before files change", "The person can edit or stop them"],
              ["Tests", "The sandbox runs the suite the repo already has", "A red check stays on the session"],
              ["Diff", "The change is a branch, not a silent write", "The person reads the diff"],
              ["Pull request", "The agent opens it and names the ticket", "Review uses the team’s existing rules"],
              ["Replay", "Each tool call and model call is kept", "A later reader can follow the run"],
              ["Merge", "The request waits", "A person merges. The agent does not"],
            ]}
          />
        </Section>
      ) : null}

      {view === "implementation" ? (
        <Section eyebrow="Implementation">
          <p className="mt-5 max-w-xl text-base leading-snug text-faint">
            Use OpenCode as the runtime in the IDE, and send the model call to OpenRouter.
          </p>
          <Table
            columns={["Step", "What you do", "What it connects"]}
            rows={[
              ["1. The runtime", "Use the OpenCode runtime. The extension is a branded package around it, under its own publisher.", "VS Code stays the editor. OpenCode owns the session."],
              ["2. The license", "Ship the MIT license and the notices OpenCode requires, including bundled dependencies and assets.", "The package can carry its own name on the Marketplace."],
              ["3. The IDE", "Add OpenCode as a terminal command or a sidebar. The OpenCode CLI is the dependency either way.", "The person types the task in the window already open."],
              ["4. The session", "OpenCode opens one session in that folder, on the build agent. Allow edit. Refuse shell until the program allows it.", "Code answers permissions. The model does not."],
              ["5. OpenRouter", "Set the OpenCode provider to OpenRouter. Pick a model id it publishes, such as openai/gpt-4.1.", "The editor does not open a port on the GPU."],
              ["6. Sign-in", "The person signs in with the enterprise account. Keep OPENROUTER_API_KEY on the machine that runs OpenCode.", "The key goes to OpenRouter only, as a bearer token."],
              ["7. Ship", "Publish the extension to the VS Code Marketplace and Open VSX. Install and update the OpenCode CLI with it.", "Cursor and Windsurf are checked on their own."],
              ["8. The diff", "OpenCode edits the open files and streams text, tool, status, and error events back. Accept writes the file. Reject leaves it.", "OpenCode does not commit or push."],
            ]}
          />
        </Section>
      ) : null}

      {view === "demo" ? (
        enabled ? (
          <CodingAgent enabled initialReady={initialReady} />
        ) : (
          <p className="border border-line bg-surface p-4 text-sm">
            The agent is off. Set <span className="font-mono text-[0.8125rem]">OPENCODE_AGENT=1</span> to turn it on outside development.
          </p>
        )
      ) : null}

      {view === "setup" ? (
        <div className="grid min-w-0 gap-6 *:min-w-0">
          <CursorRunDiagram />
          <CodeConnectDiagram />
          <Section eyebrow="What moves, and what stays">
            <div className="mt-8 grid gap-4 lg:grid-cols-2">
              <article className="border border-line bg-surface p-5">
                <p className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">Stays</p>
                <p className="mt-3 text-base leading-relaxed text-faint">
                  The repo on disk. The chat log of previous requests, on this machine, for this
                  project. Rules in the repo, such as AGENTS.md.
                </p>
              </article>
              <article className="border border-line bg-surface p-5">
                <p className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">Moves</p>
                <p className="mt-3 text-base leading-relaxed text-faint">
                  The request, to Cursor’s server, which builds the prompt and calls the model.
                  Changed chunks, long enough to embed. The index keeps the path and the lines.
                  With privacy mode on, the request is not kept for training.
                </p>
              </article>
            </div>
          </Section>
        </div>
      ) : null}
    </div>
  );
}
