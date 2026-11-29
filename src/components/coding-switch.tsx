"use client";

import { useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowRight } from "@/components/button";
import { CodingAgent } from "@/components/coding-agent";
import { CodingArchitecture } from "@/components/coding-architecture";
import { CodingLimit } from "@/components/coding-limit";

const views = [
  { id: "summary", label: "Summary" },
  { id: "sources", label: "Sources" },
  { id: "platform", label: "Platform" },
  { id: "agent", label: "Agent" },
  { id: "review", label: "Review" },
  { id: "implementation", label: "Implementation" },
  { id: "cases", label: "Use Cases" },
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
  "g-stores-flow": ["trace", "cache"],
  "g-flow-index": ["cache", "loop"],
  "g-person-ask": ["sync", "tools"],
  "g-ask-index": ["tools", "loop"],
  "g-ask-answer": ["tools", "index"],
  "g-ask-model": ["tools", "model"],
};

const gleanLinks: Record<string, string[]> = {
  chat: ["server"],
  server: ["chat", "ide"],
  ide: ["server", "trace"],
  trace: ["ide", "cache"],
  cache: ["trace", "loop"],
  loop: ["cache", "tools"],
  sync: ["tools"],
  tools: ["sync", "loop", "index", "model"],
  index: ["tools"],
  model: ["tools"],
};

function linksFor(story: "cursor" | "glean" | "databricks") {
  if (story === "cursor") return runLinks;
  if (story === "glean") return gleanLinks;
  return {
    ...runLinks,
    ide: ["server", "trace"],
    chat: ["server"],
    trace: ["ide"],
    server: ["chat", "ide", "cache", "loop", "index", "model"],
  };
}

function flowOf(story: "cursor" | "glean" | "databricks", id: string): [string, string] {
  if (story === "glean") {
    const gleanEdge = runEdgeEnds[id];
    if (id.startsWith("g-") && gleanEdge?.[0] && gleanEdge[1]) return [gleanEdge[0], gleanEdge[1]];
  }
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
  chat: {
    label: "APPS",
    detail: "Slack, Drive",
    more: "Jira, email",
    info: "Slack, Drive, Jira, and email stay the company apps. Connectors read them. The file stays where it lives.",
    example: "The travel policy stays in Drive. A citation opens that file, and Drive checks access again.",
  },
  server: {
    label: "CONNECTORS",
    detail: "crawl content",
    more: "and permissions",
    info: "Connectors crawl each app for documents, parsed text, and the permission map. A later crawl or a webhook picks up what changed.",
    example: "An edit to the policy in Drive is crawled. The file is not moved out of Drive.",
  },
  ide: {
    label: "GRAPH",
    detail: "content, people",
    more: "and activity",
    info: "The knowledge graph has three pillars. Content is documents, tickets, and messages. People is who, roles, and teams. Activity is views, edits, and shares.",
    example: "The policy page, the person who edited it, and that edit are three pillars of the same graph.",
  },
  trace: {
    label: "STORES",
    detail: "Cloud SQL",
    more: "and the events",
    info: "Content is kept in Cloud SQL and object storage, as crawled items and parsed text. People, identities, and groups are kept in Cloud SQL. Activity events are kept in a store that is not public.",
    example: "The crawled policy text sits in Cloud SQL and storage. The groups that may read it sit in Cloud SQL. The view and edit events stay in the activity store.",
  },
  cache: {
    label: "DATAFLOW",
    detail: "join the three",
    more: "into signals",
    info: "Dataflow joins content, people, and activity into signals the index can serve.",
    example: "The policy page, the editor, and the last edit become one signal the index can rank.",
  },
  loop: {
    label: "INDEX",
    detail: "keywords, vectors",
    more: "permissions, signals",
    info: "The served search index is what the assistant searches. It holds keywords, vectors, the permission snapshot, and graph signals.",
    example: "The travel question is searched here. A passage this person cannot open is not returned.",
  },
  sync: {
    label: "EMPLOYEE",
    detail: "the person",
    more: "who asks",
    info: "The employee asks in plain language. The assistant runs as that person, so the permission check uses their access.",
    example: "You ask for the total addressable market numbers. The search uses your access.",
  },
  tools: {
    label: "ASSISTANT",
    detail: "seven steps",
    more: "code runs them",
    info: "Code runs the steps. The assistant understands the question, plans the searches, searches the index, checks permissions, ranks with graph signals, checks the results, and writes the cited answer.",
    example: "You ask about the travel policy. The assistant searches the index, drops a passage you cannot open, and writes the answer from the pages that remain.",
  },
  index: {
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
  const at: Record<string, { x: number; y: number }> = glean
    ? {
        chat: { x: L, y: ys[0] },
        server: { x: R, y: ys[0] },
        ide: { x: L, y: ys[1] },
        trace: { x: R, y: ys[1] },
        cache: { x: R, y: ys[2] },
        loop: { x: L, y: ys[2] },
        sync: { x: L, y: ys[3] },
        tools: { x: R, y: ys[3] },
        index: { x: L, y: ys[4] },
        model: { x: R, y: ys[4] },
      }
    : {
        ide: { x: L, y: ys[0] },
        chat: swapped ? { x: L, y: ys[1] } : { x: R, y: ys[0] },
        server: swapped ? { x: R, y: ys[0] } : { x: L, y: ys[1] },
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
      {story === "glean" ? (
        <>
          <RunLink id="chat-server" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("chat-server")} links={linksFor(story)} marker="run-arrow-mobile" />
          <RunLink id="ide-server" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("ide-server")} links={linksFor(story)} marker="run-arrow-mobile" />
          <RunLink id="ide-trace" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("ide-trace")} links={linksFor(story)} marker="run-arrow-mobile" />
          <RunLink id="g-stores-flow" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("g-stores-flow")} links={linksFor(story)} marker="run-arrow-mobile" />
          <RunLink id="g-flow-index" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("g-flow-index")} links={linksFor(story)} marker="run-arrow-mobile" />
          <RunLink id="g-person-ask" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("g-person-ask")} links={linksFor(story)} marker="run-arrow-mobile" />
          <RunLink id="g-ask-index" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("g-ask-index")} links={linksFor(story)} marker="run-arrow-mobile" />
          <RunLink id="g-ask-answer" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("g-ask-answer")} links={linksFor(story)} marker="run-arrow-mobile" />
          <RunLink id="g-ask-model" picked={picked} onPick={onEdge} idle="#FF5C00" width={1.6} d={connector("g-ask-model")} links={linksFor(story)} marker="run-arrow-mobile" />
        </>
      ) : (
        <>
          {story === "databricks" ? null : (
            <RunLink id="ide-chat" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("ide-chat")} links={linksFor(story)} marker="run-arrow-mobile" />
          )}
          <RunLink id="chat-server" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("chat-server")} links={linksFor(story)} marker="run-arrow-mobile" />
          <RunLink id="ide-server" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("ide-server")} links={linksFor(story)} marker="run-arrow-mobile" />
          <RunLink id="server-trace" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("server-trace")} links={linksFor(story)} marker="run-arrow-mobile" />
          <RunLink id="server-cache" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("server-cache")} links={linksFor(story)} marker="run-arrow-mobile" />
          <RunLink id="server-loop" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("server-loop")} links={linksFor(story)} marker="run-arrow-mobile" />
          <RunLink id="server-index" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("server-index")} links={linksFor(story)} marker="run-arrow-mobile" />
          <RunLink id="loop-tools" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("loop-tools")} links={linksFor(story)} marker="run-arrow-mobile" />
          <RunLink id="loop-index" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("loop-index")} links={linksFor(story)} marker="run-arrow-mobile" />
          <RunLink id="sync-index" picked={picked} onPick={onEdge} idle="#c8c4c2" width={1.25} dashed d={connector("sync-index")} links={linksFor(story)} marker="run-arrow-mobile" />
          <RunLink id="server-model" picked={picked} onPick={onEdge} idle="#FF5C00" width={1.6} d={connector("server-model", true)} links={linksFor(story)} marker="run-arrow-mobile" />
        </>
      )}
      {cubes.map(([id, accent, fallback]) => {
        const copy = told(id, fallback);
        const point = at[id];
        return (
          <CodeNode key={id} x={point.x} y={point.y} mark={mark(id)} accent={glean ? id === "tools" || id === "model" : accent} label={copy.label} detail={copy.detail} more={copy.more}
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
    ? "How the document platform runs. Connectors crawl the company apps into the knowledge graph. Each pillar is backed by a store. Dataflow joins content, people, and activity into the served index. An employee asks in the assistant. The assistant searches that index and calls the model. The cited answer points back to the source."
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
    if (id === "g-stores-flow") return `M${trace.x + 12},${trace.y - 2} H808 V${cache.y} H${cache.x + 12}`;
    if (id === "g-flow-index") return rail(cache, loop);
    if (id === "g-person-ask") return rail(sync, tools);
    if (id === "g-ask-index") return rail(tools, loop);
    if (id === "g-ask-answer") return `M${tools.x - 12},${tools.y} H${index.x} V${index.y - 20}`;
    if (id === "g-ask-model") return `M${tools.x + 12},${tools.y} H470 V${model.y} H${model.x - 12}`;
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
          {story === "glean" ? (
            <>
              <RunLink id="g-stores-flow" picked={picked} onPick={pickEdge} idle="#c8c4c2" width={1.25} dashed d={wire("g-stores-flow")} links={storyLinks} marker="run-arrow-desktop" />
              <RunLink id="g-flow-index" picked={picked} onPick={pickEdge} idle="#c8c4c2" width={1.25} dashed d={wire("g-flow-index")} links={storyLinks} marker="run-arrow-desktop" />
              <RunLink id="g-person-ask" picked={picked} onPick={pickEdge} idle="#c8c4c2" width={1.25} dashed d={wire("g-person-ask")} links={storyLinks} marker="run-arrow-desktop" />
              <RunLink id="g-ask-index" picked={picked} onPick={pickEdge} idle="#c8c4c2" width={1.25} dashed d={wire("g-ask-index")} links={storyLinks} marker="run-arrow-desktop" />
              <RunLink id="g-ask-answer" picked={picked} onPick={pickEdge} idle="#c8c4c2" width={1.25} dashed d={wire("g-ask-answer")} links={storyLinks} marker="run-arrow-desktop" />
              <RunLink id="g-ask-model" picked={picked} onPick={pickEdge} idle="#FF5C00" width={1.6} d={wire("g-ask-model")} links={storyLinks} marker="run-arrow-desktop" />
            </>
          ) : (
            <>
              <RunLink id="server-cache" picked={picked} onPick={pickEdge} idle="#c8c4c2" width={1.25} dashed d={wire("server-cache")} links={storyLinks} marker="run-arrow-desktop" />
              <RunLink id="server-loop" picked={picked} onPick={pickEdge} idle="#c8c4c2" width={1.25} dashed d={wire("server-loop")} links={storyLinks} marker="run-arrow-desktop" />
              <RunLink id="server-index" picked={picked} onPick={pickEdge} idle="#c8c4c2" width={1.25} dashed d={wire("server-index")} links={storyLinks} marker="run-arrow-desktop" />
              <RunLink id="loop-tools" picked={picked} onPick={pickEdge} idle="#c8c4c2" width={1.25} dashed d={wire("loop-tools")} links={storyLinks} marker="run-arrow-desktop" />
              <RunLink id="loop-index" picked={picked} onPick={pickEdge} idle="#c8c4c2" width={1.25} dashed d={wire("loop-index")} links={storyLinks} marker="run-arrow-desktop" />
              <RunLink id="sync-index" picked={picked} onPick={pickEdge} idle="#c8c4c2" width={1.25} dashed d={wire("sync-index")} links={storyLinks} marker="run-arrow-desktop" />
              <RunLink id="server-model" picked={picked} onPick={pickEdge} idle="#FF5C00" width={1.6} d={wire("server-model")} links={storyLinks} marker="run-arrow-desktop" />
            </>
          )}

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
              <CodeNode key={id} x={at.x} y={at.y} mark={mark(id)} accent={glean ? id === "tools" || id === "model" : accent} label={copy.label} detail={copy.detail} more={copy.more}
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
          <div className="order-last flex flex-wrap items-center gap-2 lg:order-none">
            <button
              type="button"
              aria-pressed={view === "cases"}
              onClick={() => select("cases")}
              className={`group relative inline-flex h-[31px] items-center justify-center overflow-hidden border px-3.5 font-mono text-[0.8125rem] leading-none tracking-[-0.0175rem] capitalize ${
                view === "cases"
                  ? "border-transparent bg-ink text-paper [--stripe:rgba(255,255,255,0.18)]"
                  : "border-line-strong bg-background text-foreground [--stripe:rgba(0,0,0,0.14)]"
              }`}
            >
              <span className="relative z-10 flex items-center gap-2">
                Use Cases <ArrowRight />
              </span>
              <span
                aria-hidden
                className="stripe-hover pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100"
              />
            </button>
            <button
              type="button"
              aria-pressed={view === "demo"}
              onClick={() => select("demo")}
              className={`group relative inline-flex h-[31px] items-center justify-center overflow-hidden border px-3.5 font-mono text-[0.8125rem] leading-none tracking-[-0.0175rem] capitalize ${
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
          </div>
          <div
            className="contents lg:ml-auto lg:flex lg:w-fit lg:max-w-full lg:flex-wrap lg:justify-end lg:gap-0 lg:border lg:border-line"
            role="group"
            aria-label="View"
          >
            {views
              .filter((item) => item.id !== "demo" && item.id !== "cases")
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

      {view === "cases" ? <CodingLimit /> : null}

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
          <CodingArchitecture />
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
