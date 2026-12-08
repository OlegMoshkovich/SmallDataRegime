"use client";

import { useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowRight } from "@/components/button";
import { AgentsPanel } from "@/components/agents-panel";
import { TtsDemo } from "@/components/tts-demo";
import { useDiagramDraw } from "@/components/diagram-draw";
import { GatewayPanel } from "@/components/gateway-panel";
import { GovernancePanel } from "@/components/governance-panel";
import { ModelsPanel } from "@/components/models-panel";
import { SystemArchitecture } from "@/components/system-architecture";
import { SystemPath } from "@/components/system-path";

const views = [
  { id: "summary", label: "Summary" },
  { id: "agents", label: "Agents" },
  { id: "models", label: "Models" },
  { id: "gateway", label: "Gateway" },
  { id: "governance", label: "Governance" },
  { id: "demo", label: "Demo" },
  { id: "architecture", label: "Architecture" },
] as const;

type View = (typeof views)[number]["id"];

function viewFromParam(value: string | null): View {
  const match = views.find((item) => item.label.toLowerCase() === value);
  return match?.id ?? "summary";
}

const hostingLinks: Record<string, string[]> = {
  humans: ["url"],
  apps: ["url"],
  url: ["humans", "apps", "access"],
  access: ["url", "gateway", "identity"],
  gateway: ["access", "audit", "redis", "postgres", "code", "data", "knowledge", "model"],
  audit: ["gateway"],
  redis: ["gateway"],
  postgres: ["gateway"],
  code: ["gateway", "gitea"],
  data: ["gateway", "coredb"],
  knowledge: ["gateway", "documents"],
  model: ["gateway", "ports", "egress", "chatcode", "reasoning", "embeddings"],
  ports: ["model", "chatcode", "reasoning", "embeddings"],
  chatcode: ["ports", "model"],
  reasoning: ["ports", "model"],
  embeddings: ["ports", "model"],
  identity: ["access", "coredb", "documents", "gitea"],
  coredb: ["data", "identity"],
  documents: ["knowledge", "identity"],
  gitea: ["code", "identity"],
  egress: ["model", "external"],
  external: ["egress"],
};

const hostingGpus = ["chatcode", "reasoning", "embeddings"];

const hostingEdgeEnds: Record<string, { ends: string[]; also?: string[] }> = {
  "url-access": { ends: ["url", "access"] },
  "access-gateway": { ends: ["access", "gateway"] },
  "gateway-audit": { ends: ["gateway", "audit"] },
  "gateway-redis": { ends: ["gateway", "redis"] },
  "gateway-postgres": { ends: ["gateway", "postgres"] },
  "gateway-code": { ends: ["gateway", "code"] },
  "gateway-data": { ends: ["gateway", "data"] },
  "gateway-knowledge": { ends: ["gateway", "knowledge"] },
  "gateway-model": { ends: ["gateway", "model"] },
  "access-identity": { ends: ["access", "identity"] },
  "data-coredb": { ends: ["data", "coredb"] },
  "knowledge-documents": { ends: ["knowledge", "documents"] },
  "code-gitea": { ends: ["code", "gitea"] },
  "model-egress": { ends: ["model", "egress"] },
  "humans-url": { ends: ["humans", "url"] },
  "apps-url": { ends: ["apps", "url"] },
  "model-ports": { ends: ["model", "ports"], also: hostingGpus },
  "egress-external": { ends: ["egress", "external"] },
};

type HostPick = { kind: "node"; id: string } | { kind: "edge"; id: string } | null;

function hostingActive(id: string) {
  return new Set([id, ...(hostingLinks[id] ?? [])]);
}

function hostingMark(picked: HostPick, id: string): "idle" | "on" | "off" {
  if (!picked) return "idle";
  if (picked.kind === "edge") {
    const spec = hostingEdgeEnds[picked.id];
    const ids = spec ? [...spec.ends, ...(spec.also ?? [])] : [];
    return ids.includes(id) ? "on" : "off";
  }
  return hostingActive(picked.id).has(id) ? "on" : "off";
}

function hostingEdge(picked: HostPick, edgeId: string, ends: string[], via: string[] = []) {
  if (!picked) return false;
  if (picked.kind === "edge") return picked.id === edgeId;
  if (via.includes(picked.id)) return true;
  const active = hostingActive(picked.id);
  if (!ends.includes(picked.id)) return false;
  return ends.every((end) => active.has(end));
}

function hostingStroke(picked: HostPick, on: boolean, idle: string, width: number) {
  if (!picked) return { stroke: idle, strokeWidth: width };
  if (on) return { stroke: "#FF5C00", strokeWidth: Math.max(width, 1.8) };
  return { stroke: "#e4e1df", strokeWidth: width };
}

function HostLink({
  id,
  picked,
  onPick,
  idle,
  width,
  dashed = false,
  via = [],
  children,
}: {
  id: string;
  picked: HostPick;
  onPick: (id: string) => void;
  idle: string;
  width: number;
  dashed?: boolean;
  via?: string[];
  children: ReactNode;
}) {
  const ends = hostingEdgeEnds[id]?.ends ?? [];
  const paint = hostingStroke(picked, hostingEdge(picked, id, ends, via), idle, width);
  return (
    <g
      className="cursor-pointer"
      onClick={(event) => {
        event.stopPropagation();
        onPick(id);
      }}
    >
      <g fill="none" stroke="transparent" strokeWidth={14} pointerEvents="stroke">
        {children}
      </g>
      <g fill="none" pointerEvents="none" strokeDasharray={dashed ? "5 4" : undefined} {...paint}>
        {children}
      </g>
    </g>
  );
}

function IsoCube({ x, y, accent = false }: { x: number; y: number; accent?: boolean }) {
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

function PlaneNode({
  x,
  y,
  label,
  detail,
  subdetail,
  info,
  accent = false,
  compact = false,
  mark = "idle",
  onShow,
  onPress,
  onHide,
  onChoose,
}: {
  x: number;
  y: number;
  label: string;
  detail?: string;
  subdetail?: string;
  info: string;
  accent?: boolean;
  compact?: boolean;
  mark?: "idle" | "on" | "off";
  onShow: (event: ReactMouseEvent<SVGGElement>, title: string, body: string) => void;
  onPress: (event: ReactMouseEvent<SVGGElement>, title: string, body: string) => void;
  onHide: () => void;
  onChoose?: () => void;
}) {
  const hit = compact ? 132 : 156;
  const extraLines = (detail ? 1 : 0) + (subdetail ? 1 : 0);
  const lit = mark === "on" || (mark !== "off" && accent);
  return (
    <g
      opacity={mark === "off" ? 0.28 : 1}
      className="cursor-pointer"
      onMouseEnter={(event) => onShow(event, label, info)}
      onMouseMove={(event) => onShow(event, label, info)}
      onMouseLeave={onHide}
      onClick={(event) => {
        event.stopPropagation();
        onChoose?.();
        onPress(event, label, info);
      }}
    >
      <rect
        x={x - hit / 2}
        y={compact ? y - 26 : y - 28}
        width={hit}
        height={extraLines === 2 ? (compact ? 84 : 96) : extraLines === 1 ? (compact ? 70 : 80) : compact ? 58 : 62}
        fill="transparent"
      />
      <IsoCube x={x} y={y} accent={lit} />
      <text
        x={x}
        y={y + 22}
        textAnchor="middle"
        className={`fill-foreground font-mono tracking-[-0.01em] uppercase ${compact ? "text-[12px]" : "text-[13px]"}`}
      >
        {label}
      </text>
      {detail ? (
        <text
          x={x}
          y={compact ? y + 36 : y + 38}
          textAnchor="middle"
          className={`fill-faint font-mono tracking-[-0.01em] uppercase ${compact ? "text-[11px]" : "text-[12px]"}`}
        >
          {detail}
        </text>
      ) : null}
      {subdetail ? (
        <text
          x={x}
          y={compact ? y + 50 : y + 54}
          textAnchor="middle"
          className={`fill-faint font-mono tracking-[-0.01em] uppercase ${compact ? "text-[11px]" : "text-[12px]"}`}
        >
          {subdetail}
        </text>
      ) : null}
    </g>
  );
}

function HostingMobile({
  onShow,
  onPress,
  onHide,
  onClear,
  picked,
  onPick,
  onEdge,
}: {
  onShow: (event: ReactMouseEvent<SVGGElement>, title: string, body: string) => void;
  onPress: (event: ReactMouseEvent<SVGGElement>, title: string, body: string) => void;
  onHide: () => void;
  onClear: () => void;
  picked: HostPick;
  onPick: (id: string) => void;
  onEdge: (id: string) => void;
}) {
  const L = 86;
  const R = 250;
  const mid = 168;
  const frameX = 10;
  const frameW = 332;
  const dash = "5 4";
  const r0 = 248;
  const r1 = 348;
  const r2 = 448;
  const r3 = 548;
  const r4 = 648;
  const node = {
    compact: true,
    onShow,
    onPress,
    onHide,
  };

  function mark(id: string) {
    return hostingMark(picked, id);
  }

  function choose(id: string) {
    return () => onPick(id);
  }

  function fade(id: string) {
    return mark(id) === "off" ? 0.28 : 1;
  }

  function boxStroke(id: string, idle: string) {
    const state = mark(id);
    if (state === "on") return "#FF5C00";
    if (state === "off") return "#d6d3d2";
    return idle;
  }

  function link(id: string, idle: string, width: number, dashed = false, via: string[] = []) {
    return { id, picked, onPick: onEdge, idle, width, dashed, via };
  }

  return (
    <svg
      onClick={onClear}
      viewBox="0 0 368 1380"
      className="block h-auto w-full"
      role="img"
      aria-label="Air-gapped hosting. Access and the gateway sit on the AI app VM with Code, Data, Knowledge, audit, and the LLM proxy. The LLM proxy is the only path to the GPU server. The simulation VM holds identity, core-db, documents, and Gitea."
    >
      <g
        opacity={fade("humans")}
        className="cursor-pointer"
        onClick={(event) => {
          event.stopPropagation();
          onPick("humans");
        }}
      >
        <g fill="none" stroke={boxStroke("humans", "#101010")} strokeWidth="1.25">
          {[mid - 36, mid, mid + 36].map((x) => (
            <g key={`human-${x}`} transform={`translate(${x} 16)`}>
              <circle cx="0" cy="0" r="5" />
              <path d="M-8 16c1.4-5 4-7.5 8-7.5s6.6 2.5 8 7.5" />
            </g>
          ))}
        </g>
        <text x={mid} y="46" textAnchor="middle" className="fill-foreground font-mono text-[12px] uppercase">
          A human · Chat UI
        </text>
      </g>
      <g
        opacity={fade("apps")}
        className="cursor-pointer"
        onClick={(event) => {
          event.stopPropagation();
          onPick("apps");
        }}
      >
        <g fill="none" stroke={boxStroke("apps", "#101010")} strokeWidth="1.25">
          {[mid - 36, mid, mid + 36].map((x) => (
            <g key={`screen-${x}`} transform={`translate(${x} 64)`}>
              <rect x="-9" y="-7" width="18" height="12" />
              <path d="M0 5v4M-5 9h10" />
            </g>
          ))}
        </g>
        <text x={mid} y="94" textAnchor="middle" className="fill-foreground font-mono text-[12px] uppercase">
          Enterprise apps · API
        </text>
      </g>

      <g
        opacity={fade("url")}
        className="cursor-pointer"
        onMouseEnter={(event) =>
          onShow(
            event,
            "One URL",
            "ai.enterprise.internal on TLS 443. A human and enterprise apps both arrive here, and sign in against Keycloak on the simulation VM.",
          )
        }
        onMouseMove={(event) =>
          onShow(
            event,
            "One URL",
            "ai.enterprise.internal on TLS 443. A human and enterprise apps both arrive here, and sign in against Keycloak on the simulation VM.",
          )
        }
        onMouseLeave={onHide}
        onClick={(event) => {
          event.stopPropagation();
          onPick("url");
          onPress(
            event,
            "One URL",
            "ai.enterprise.internal on TLS 443. A human and enterprise apps both arrive here, and sign in against Keycloak on the simulation VM.",
          );
        }}
      >
        <rect x={frameX} y="108" width={frameW} height="46" fill="#ffffff" stroke={boxStroke("url", "#101010")} />
        <text x={mid} y="127" textAnchor="middle" className="fill-foreground font-mono text-[12px] uppercase">
          HTTPS · ai.enterprise.internal
        </text>
        <text x={mid} y="143" textAnchor="middle" className="fill-faint font-mono text-[11px] uppercase">
          Access · SSO
        </text>
      </g>

      <HostLink {...link("url-access", "#101010", 1.25, false, ["humans", "apps"])}>
        {[L, R].map((x) => (
          <g key={x}>
            <path d={`M${x},160 v16`} />
            <path d={`M${x - 3.5},165 l3.5,-6 l3.5,6`} />
            <path d={`M${x - 3.5},171 l3.5,6 l3.5,-6`} />
          </g>
        ))}
      </HostLink>

      <rect x={frameX} y="184" width={frameW} height="430" fill="#f4f3f2" stroke="#d6d3d2" />
      <text x={frameX + 12} y="202" className="fill-faint font-mono text-[10px] uppercase">
        AI-app VM
      </text>
      <rect x={frameX} y="780" width={frameW} height="210" fill="#f4f3f2" stroke="#d6d3d2" />
      <text x={frameX + 12} y="798" className="fill-faint font-mono text-[10px] uppercase">
        GPU server
      </text>
      <rect x={frameX} y="1120" width={frameW} height="150" fill="#f4f3f2" stroke="#d6d3d2" />
      <text x={frameX + 12} y="1138" className="fill-faint font-mono text-[10px] uppercase">
        Simulation VM · air-bank-sim
      </text>

      <HostLink {...link("access-gateway", "#c8c4c2", 1.25, true)}>
        <path d={`M${L + 14},${r0 - 14} H${R - 14}`} />
      </HostLink>
      <HostLink {...link("gateway-audit", "#c8c4c2", 1.25, true)}>
        <path d={`M${L + 14},${r1 - 14} H${R - 14}`} />
      </HostLink>
      <HostLink {...link("gateway-code", "#c8c4c2", 1.25, true, ["data", "knowledge"])}>
        <path d={`M${mid},${r0 + 8} V${r2 - 22}`} />
      </HostLink>
      <HostLink {...link("gateway-data", "#c8c4c2", 1.25, true)}>
        <path d={`M${L + 14},${r2 - 14} H${R - 14}`} />
      </HostLink>
      <HostLink {...link("gateway-postgres", "#c8c4c2", 1.25, true, ["redis"])}>
        <path d={`M${mid},${r1 + 8} V${r3 - 22}`} />
      </HostLink>
      <HostLink {...link("gateway-redis", "#c8c4c2", 1.25, true)}>
        <path d={`M${L + 14},${r3 - 14} H${R - 14}`} />
      </HostLink>
      <HostLink {...link("gateway-model", "#FF5C00", 1.6)}>
        <path d={`M${R},${r0 + 8} V${r4 - 22}`} />
      </HostLink>
      <HostLink {...link("model-ports", "#FF5C00", 1.35, false, hostingGpus)}>
        <path d={`M${R},${r4 + 34} V720`} />
        <path d={`M${R - 3.5},${r4 + 40} l3.5,-6 l3.5,6`} />
        <path d={`M${R - 3.5},714 l3.5,6 l3.5,-6`} />
        <path d={`M${mid},756 V798`} />
        <path d={`M${mid - 3.5},762 l3.5,-6 l3.5,6`} />
        <path d={`M${mid - 3.5},792 l3.5,6 l3.5,-6`} />
      </HostLink>
      <HostLink {...link("model-egress", "#FF5C00", 1.5, true)}>
        <path d={`M${R + 14},${r4 - 2} H${frameX + frameW + 16} V1048 H${mid}`} />
      </HostLink>
      <HostLink {...link("access-identity", "#c8c4c2", 1.25, true)}>
        <path d={`M${L},${r0 + 34} V1100 H${L}`} />
      </HostLink>
      <HostLink {...link("data-coredb", "#c8c4c2", 1.25, true)}>
        <path d={`M${L},${r2 + 34} V1160 H${R}`} />
      </HostLink>
      <HostLink {...link("knowledge-documents", "#c8c4c2", 1.25, true)}>
        <path d={`M${R},${r2 + 34} V1220`} />
      </HostLink>
      <HostLink {...link("code-gitea", "#c8c4c2", 1.25, true)}>
        <path d={`M${R + 20},${r2 + 8} H${frameX + frameW - 8} V1220 H${R}`} />
      </HostLink>

      <g
        opacity={fade("ports")}
        className="cursor-pointer"
        onMouseEnter={(event) =>
          onShow(
            event,
            "GPU ports",
            "The LLM proxy is the only caller. Chat/code, reasoning, and embeddings plus reranker listen here.",
          )
        }
        onMouseMove={(event) =>
          onShow(
            event,
            "GPU ports",
            "The LLM proxy is the only caller. Chat/code, reasoning, and embeddings plus reranker listen here.",
          )
        }
        onMouseLeave={onHide}
        onClick={(event) => {
          event.stopPropagation();
          onPick("ports");
          onPress(
            event,
            "GPU ports",
            "The LLM proxy is the only caller. Chat/code, reasoning, and embeddings plus reranker listen here.",
          );
        }}
      >
        <rect x={frameX} y="720" width={frameW} height="36" fill="#ffffff" stroke={boxStroke("ports", "#FF5C00")} />
        <text x={mid} y="742" textAnchor="middle" className="fill-foreground font-mono text-[12px] uppercase">
          LLM proxy → GPU ports only
        </text>
      </g>

      <PlaneNode
        x={L}
        y={r0}
        label="Access"
        detail="SSO + chat shell"
        info="Front door on the AI app VM. Signs users in against Keycloak and serves the chat UI shell for every module."
        mark={mark("access")}
        onChoose={choose("access")}
        {...node}
      />
      <PlaneNode
        x={R}
        y={r0}
        label="Gateway"
        detail="policy and routing"
        info="Who asks, which agent, policy, routing, budgets. Every request passes through here before a module or the LLM proxy."
        accent
        mark={mark("gateway")}
        onChoose={choose("gateway")}
        {...node}
      />
      <PlaneNode
        x={L}
        y={r1}
        label="Audit"
        detail="hash-chained log"
        info="One log writer for gateway, proxy, modules and tools. Stores hashes and pointers so a run can be replayed."
        mark={mark("audit")}
        onChoose={choose("audit")}
        {...node}
      />
      <PlaneNode
        x={R}
        y={r1}
        label="Redis 7"
        detail="budgets and cache"
        info="Tracks token budgets as they are spent, and caches frequent responses. The gateway is what talks to it."
        mark={mark("redis")}
        onChoose={choose("redis")}
        {...node}
      />
      <PlaneNode
        x={L}
        y={r2}
        label="Code"
        detail="air-code module"
        info="OpenCode module on the AI app VM. Clones from Gitea on the simulation VM and opens pull requests there."
        mark={mark("code")}
        onChoose={choose("code")}
        {...node}
      />
      <PlaneNode
        x={R}
        y={r2}
        label="Data"
        detail="air-data module"
        info="SQL agent module. Reads the simulated core-db over the network as the caller’s group role."
        mark={mark("data")}
        onChoose={choose("data")}
        {...node}
      />
      <PlaneNode
        x={L}
        y={r3}
        label="Knowledge"
        detail="air-knowledge module"
        info="Search agent module. Pulls policies from the simulation documents API and answers with citations."
        mark={mark("knowledge")}
        onChoose={choose("knowledge")}
        {...node}
      />
      <PlaneNode
        x={R}
        y={r3}
        label="Postgres 16"
        detail="runs, vectors, logs"
        info="Platform database on the AI app VM: runs, budgets settlement, and module indexes — not the bank’s core-db."
        mark={mark("postgres")}
        onChoose={choose("postgres")}
        {...node}
      />
      <PlaneNode
        x={mid}
        y={r4}
        label="LLM proxy"
        detail="sole path to models"
        info="LiteLLM on the AI app VM. The only path to the GPU server, and the only service with a route out through egress."
        accent
        mark={mark("model")}
        onChoose={choose("model")}
        {...node}
      />

      <PlaneNode
        x={L}
        y={848}
        label="Chat, code"
        detail="vLLM · general"
        subdetail="chat and routing"
        info="General model for chat and code, served by vLLM on the GPU server. Reached only through the LLM proxy."
        mark={mark("chatcode")}
        onChoose={choose("chatcode")}
        {...node}
      />
      <PlaneNode
        x={R}
        y={848}
        label="Reasoning"
        detail="vLLM · deep"
        subdetail="SQL and compliance"
        info="Reasoning model for SQL and compliance work on the GPU server."
        mark={mark("reasoning")}
        onChoose={choose("reasoning")}
        {...node}
      />
      <PlaneNode
        x={mid}
        y={952}
        label="Embeddings"
        detail="BGE-M3 + reranker"
        subdetail="search vectors"
        info="Embedding model plus reranker for knowledge search. Only the LLM proxy may call it."
        mark={mark("embeddings")}
        onChoose={choose("embeddings")}
        {...node}
      />

      <g
        opacity={fade("egress")}
        className="cursor-pointer"
        onMouseEnter={(event) =>
          onShow(
            event,
            "Egress proxy",
            "The enterprise egress proxy. Only the LLM proxy is allowed to leave through it, and only when the use case policy allows an external model.",
          )
        }
        onMouseMove={(event) =>
          onShow(
            event,
            "Egress proxy",
            "The enterprise egress proxy. Only the LLM proxy is allowed to leave through it, and only when the use case policy allows an external model.",
          )
        }
        onMouseLeave={onHide}
        onClick={(event) => {
          event.stopPropagation();
          onPick("egress");
          onPress(
            event,
            "Egress proxy",
            "The enterprise egress proxy. Only the LLM proxy is allowed to leave through it, and only when the use case policy allows an external model.",
          );
        }}
      >
        <rect x={frameX} y="1048" width={frameW} height="52" fill="#ffffff" stroke={boxStroke("egress", "#101010")} />
        <text x={mid} y="1078" textAnchor="middle" className="fill-foreground font-mono text-[12px] uppercase">
          Egress proxy
        </text>
      </g>
      <HostLink {...link("egress-external", "#101010", 1.25)}>
        <path d={`M${mid},1100 v12`} />
        <path d={`M${mid - 3.5},1106 l3.5,6 l3.5,-6`} />
      </HostLink>
      <g
        opacity={fade("external")}
        className="cursor-pointer"
        onMouseEnter={(event) =>
          onShow(
            event,
            "External API",
            "An external frontier API. A request reaches it only when that use case’s policy allows it, and the sensitivity check passes.",
          )
        }
        onMouseMove={(event) =>
          onShow(
            event,
            "External API",
            "An external frontier API. A request reaches it only when that use case’s policy allows it, and the sensitivity check passes.",
          )
        }
        onMouseLeave={onHide}
        onClick={(event) => {
          event.stopPropagation();
          onPick("external");
          onPress(
            event,
            "External API",
            "An external frontier API. A request reaches it only when that use case’s policy allows it, and the sensitivity check passes.",
          );
        }}
      >
        <text x={mid} y="1114" textAnchor="middle" className="fill-faint font-mono text-[11px]">
          External API · if allowed
        </text>
      </g>

      <PlaneNode
        x={L}
        y={1188}
        label="Identity"
        detail="Keycloak"
        info="Staff, groups and branches on the simulation VM. Access signs users in against it."
        mark={mark("identity")}
        onChoose={choose("identity")}
        {...node}
      />
      <PlaneNode
        x={R}
        y={1188}
        label="Core-DB"
        detail="bank Postgres"
        info="Simulated customers and transactions. air-data reads it over the network; the platform never hosts bank data."
        mark={mark("coredb")}
        onChoose={choose("coredb")}
        {...node}
      />
      <PlaneNode
        x={L}
        y={1288}
        label="Documents"
        detail="SharePoint-like API"
        info="Policies and circulars on the simulation VM. air-knowledge connectors talk to this API only."
        mark={mark("documents")}
        onChoose={choose("documents")}
        {...node}
      />
      <PlaneNode
        x={R}
        y={1288}
        label="Gitea"
        detail="repos and tickets"
        info="Payments repo and tickets on the simulation VM. air-code clones and opens PRs here."
        mark={mark("gitea")}
        onChoose={choose("gitea")}
        {...node}
      />
    </svg>
  );
}

export function SummaryHosting() {
  const frameX = 40;
  const frameW = 680;
  const frameCenter = frameX + frameW / 2;
  const col = [120, 280, 440, 600];
  const access = { x: col[0], y: 230 };
  const gateway = { x: col[1], y: 230 };
  const audit = { x: col[2], y: 230 };
  const redis = { x: col[3], y: 230 };
  const code = { x: col[0], y: 324 };
  const data = { x: col[1], y: 324 };
  const knowledge = { x: col[2], y: 324 };
  const postgres = { x: col[3], y: 324 };
  const model = { x: (col[1] + col[2]) / 2, y: 418 };
  const simX = 780;
  const simW = 300;
  const simCol = [850, 990];
  const identity = { x: simCol[0], y: 250 };
  const coredb = { x: simCol[1], y: 250 };
  const documents = { x: simCol[0], y: 360 };
  const gitea = { x: simCol[1], y: 360 };
  const chatcode = { x: col[0] + 40, y: 650 };
  const reasoning = { x: (col[1] + col[2]) / 2, y: 650 };
  const embeddings = { x: col[3] - 40, y: 650 };
  const humanX = (col[0] + col[1]) / 2;
  const appsX = (col[2] + col[3]) / 2;
  const egressX = simX;
  const egressCenter = egressX + simW / 2;
  const dash = "5 4";
  const sectionRef = useRef<HTMLElement>(null);
  const [tip, setTip] = useState<{ title: string; body: string; x: number; y: number } | null>(null);
  const [picked, setPicked] = useState<HostPick>(null);
  const draw = useDiagramDraw("pilot-setup");

  function pick(id: string) {
    setPicked((current) => (current?.kind === "node" && current.id === id ? null : { kind: "node", id }));
  }

  function pickEdge(id: string) {
    setPicked((current) => (current?.kind === "edge" && current.id === id ? null : { kind: "edge", id }));
  }

  function mark(id: string) {
    return hostingMark(picked, id);
  }

  function link(id: string, idle: string, width: number, dashed = false, via: string[] = []) {
    return { id, picked, onPick: pickEdge, idle, width, dashed, via };
  }

  function fade(id: string) {
    return mark(id) === "off" ? 0.28 : 1;
  }

  function boxStroke(id: string, idle: string) {
    const state = mark(id);
    if (state === "on") return "#FF5C00";
    if (state === "off") return "#d6d3d2";
    return idle;
  }

  function coarsePointer() {
    return window.matchMedia("(hover: none)").matches;
  }

  function placeTip(event: ReactMouseEvent<SVGGElement>, title: string, body: string) {
    const bounds = sectionRef.current?.getBoundingClientRect();
    if (!bounds) return null;
    const width = 288;
    const height = 148;
    let x = event.clientX - bounds.left + 14;
    let y = event.clientY - bounds.top + 18;
    if (x + width > bounds.width - 8) x = event.clientX - bounds.left - width - 10;
    if (y + height > bounds.height - 8) y = event.clientY - bounds.top - height - 10;
    return { title, body, x: Math.max(8, x), y: Math.max(8, y) };
  }

  function showTip(event: ReactMouseEvent<SVGGElement>, title: string, body: string) {
    if (coarsePointer()) return;
    const next = placeTip(event, title, body);
    if (next) setTip(next);
  }

  function pressTip(event: ReactMouseEvent<SVGGElement>, title: string, body: string) {
    event.stopPropagation();
    if (!coarsePointer()) return;
    const next = placeTip(event, title, body);
    if (!next) return;
    setTip((current) => (current?.title === title ? null : next));
  }

  function hideTip() {
    if (coarsePointer()) return;
    setTip(null);
  }

  return (
    <section ref={sectionRef} className="relative border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
      <div className="flex min-h-4 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-6">
        <div className="flex min-h-4 min-w-0 flex-wrap items-center gap-x-5 gap-y-2">
          {draw.toggle}
          {draw.saves}
        </div>
        <div className="flex min-h-4 min-w-0 flex-wrap items-center gap-x-5 gap-y-2">
          {draw.tools}
        </div>
      </div>
      <div className="relative mt-5">
      <div className="lg:hidden">
        <HostingMobile
          onShow={showTip}
          onPress={pressTip}
          onHide={hideTip}
          picked={picked}
          onPick={pick}
          onEdge={pickEdge}
          onClear={() => {
            if (coarsePointer()) setTip(null);
            setPicked(null);
          }}
        />
      </div>
      <div className="hidden max-w-full min-w-0 overflow-x-auto lg:block">
        <svg
          onClick={() => {
            if (coarsePointer()) setTip(null);
            setPicked(null);
          }}
          viewBox="0 0 1120 780"
          className="block h-auto w-full min-w-[64rem]"
          role="img"
          aria-label="Air-gapped hosting. Access and the gateway sit on the AI app VM with Code, Data, Knowledge, audit, and the LLM proxy. The LLM proxy is the only path to the GPU server. The simulation VM holds identity, core-db, documents, and Gitea."
        >
          <rect x={frameX} y="156" width={frameW} height="312" fill="#f4f3f2" stroke="#d6d3d2" />
          <text x={frameX + 14} y="174" className="fill-faint font-mono text-[11px] uppercase">
            AI-app VM · Compose
          </text>
          <rect x={simX} y="156" width={simW} height="312" fill="#f4f3f2" stroke="#d6d3d2" />
          <text x={simX + 14} y="174" className="fill-faint font-mono text-[11px] uppercase">
            Simulation VM · air-bank-sim
          </text>
          <rect x={frameX} y="584" width={frameW} height="150" fill="#f4f3f2" stroke="#d6d3d2" />
          <text x={frameX + 14} y="602" className="fill-faint font-mono text-[11px] uppercase">
            GPU server
          </text>

          <HostLink {...link("access-gateway", "#c8c4c2", 1.25, true)}>
            <path d={`M${access.x + 12},${access.y - 14} L${gateway.x - 12},${gateway.y - 14}`} />
          </HostLink>
          <HostLink {...link("gateway-audit", "#c8c4c2", 1.25, true)}>
            <path d={`M${gateway.x + 12},${gateway.y - 14} L${audit.x - 12},${audit.y - 14}`} />
          </HostLink>
          <HostLink {...link("gateway-redis", "#c8c4c2", 1.25, true)}>
            <path d={`M${gateway.x},${gateway.y - 22} V${gateway.y - 48} H${redis.x} V${redis.y - 22}`} />
          </HostLink>
          <HostLink {...link("gateway-code", "#c8c4c2", 1.25, true)}>
            <path d={`M${gateway.x - 10},${gateway.y + 4} L${code.x + 8},${code.y - 20}`} />
          </HostLink>
          <HostLink {...link("gateway-data", "#c8c4c2", 1.25, true)}>
            <path d={`M${gateway.x},${gateway.y + 4} L${data.x},${data.y - 20}`} />
          </HostLink>
          <HostLink {...link("gateway-knowledge", "#c8c4c2", 1.25, true)}>
            <path d={`M${gateway.x + 10},${gateway.y + 4} L${knowledge.x - 8},${knowledge.y - 20}`} />
          </HostLink>
          <HostLink {...link("gateway-postgres", "#c8c4c2", 1.25, true)}>
            <path d={`M${gateway.x + 16},${gateway.y + 2} L${postgres.x - 8},${postgres.y - 18}`} />
          </HostLink>
          <HostLink {...link("gateway-model", "#FF5C00", 1.6)}>
            <path d={`M${gateway.x + 8},${gateway.y + 4} V${model.y - 48} H${model.x} V${model.y - 22}`} />
          </HostLink>
          <HostLink {...link("access-identity", "#c8c4c2", 1.25, true)}>
            <path d={`M${access.x + 18},${access.y - 8} H${identity.x} V${identity.y - 22}`} />
          </HostLink>
          <HostLink {...link("data-coredb", "#c8c4c2", 1.25, true)}>
            <path d={`M${data.x + 18},${data.y - 8} H${coredb.x} V${coredb.y - 22}`} />
          </HostLink>
          <HostLink {...link("knowledge-documents", "#c8c4c2", 1.25, true)}>
            <path d={`M${knowledge.x + 18},${knowledge.y - 2} H${documents.x - 18}`} />
          </HostLink>
          <HostLink {...link("code-gitea", "#c8c4c2", 1.25, true)}>
            <path d={`M${code.x + 18},${code.y + 2} H${gitea.x} V${gitea.y - 22}`} />
          </HostLink>
          <HostLink {...link("model-egress", "#FF5C00", 1.5, true)}>
            <path d={`M${model.x + 18},${model.y - 2} H${egressCenter} V548`} />
          </HostLink>
          <HostLink {...link("humans-url", "#101010", 1.25)}>
            <path d={`M${humanX},128 v18`} />
            <path d={`M${humanX - 3.5},133 l3.5,-6 l3.5,6`} />
            <path d={`M${humanX - 3.5},141 l3.5,6 l3.5,-6`} />
          </HostLink>
          <HostLink {...link("apps-url", "#101010", 1.25)}>
            <path d={`M${appsX},128 v18`} />
            <path d={`M${appsX - 3.5},133 l3.5,-6 l3.5,6`} />
            <path d={`M${appsX - 3.5},141 l3.5,6 l3.5,-6`} />
          </HostLink>
          <HostLink {...link("url-access", "#101010", 1.25, false, ["humans", "apps"])}>
            <path d={`M${access.x},124 V${access.y - 52}`} />
            <path d={`M${access.x - 3.5},130 l3.5,-6 l3.5,6`} />
            <path d={`M${access.x - 3.5},168 l3.5,6 l3.5,-6`} />
          </HostLink>
          <HostLink {...link("model-ports", "#FF5C00", 1.35, false, hostingGpus)}>
            <path d={`M${model.x},456 v36`} />
            <path d={`M${model.x - 3.5},462 l3.5,-6 l3.5,6`} />
            <path d={`M${model.x - 3.5},486 l3.5,6 l3.5,-6`} />
            <path d={`M${model.x},552 v24`} />
            <path d={`M${model.x - 3.5},558 l3.5,-6 l3.5,6`} />
            <path d={`M${model.x - 3.5},570 l3.5,6 l3.5,-6`} />
          </HostLink>

          <g
            opacity={fade("url")}
            className="cursor-pointer"
            onMouseEnter={(event) =>
              showTip(
                event,
                "One URL",
                "ai.enterprise.internal on TLS 443. A human and enterprise apps both arrive here. Access signs them in against Keycloak on the simulation VM.",
              )
            }
            onMouseMove={(event) =>
              showTip(
                event,
                "One URL",
                "ai.enterprise.internal on TLS 443. A human and enterprise apps both arrive here. Access signs them in against Keycloak on the simulation VM.",
              )
            }
            onMouseLeave={hideTip}
            onClick={(event) => {
              event.stopPropagation();
              pick("url");
              pressTip(
                event,
                "One URL",
                "ai.enterprise.internal on TLS 443. A human and enterprise apps both arrive here. Access signs them in against Keycloak on the simulation VM.",
              );
            }}
          >
            <rect x={frameX} y="78" width={frameW} height="36" fill="#ffffff" stroke={boxStroke("url", "#101010")} />
            <text
              x={frameCenter}
              y="101"
              textAnchor="middle"
              className="fill-foreground font-mono text-[14px] tracking-[-0.01em] uppercase"
            >
              HTTPS · ai.enterprise.internal · Access · SSO
            </text>
          </g>
          <g
            opacity={fade("ports")}
            className="cursor-pointer"
            onMouseEnter={(event) =>
              showTip(
                event,
                "GPU ports",
                "The LLM proxy is the only caller. Chat/code, reasoning, and embeddings plus reranker listen on the GPU server.",
              )
            }
            onMouseMove={(event) =>
              showTip(
                event,
                "GPU ports",
                "The LLM proxy is the only caller. Chat/code, reasoning, and embeddings plus reranker listen on the GPU server.",
              )
            }
            onMouseLeave={hideTip}
            onClick={(event) => {
              event.stopPropagation();
              pick("ports");
              pressTip(
                event,
                "GPU ports",
                "The LLM proxy is the only caller. Chat/code, reasoning, and embeddings plus reranker listen on the GPU server.",
              );
            }}
          >
            <rect x={model.x - 228} y="508" width="456" height="34" fill="#ffffff" stroke={boxStroke("ports", "#FF5C00")} />
            <text
              x={model.x}
              y="530"
              textAnchor="middle"
              className="fill-foreground font-mono text-[13px] tracking-[-0.01em] uppercase"
            >
              LLM proxy → GPU ports only
            </text>
          </g>

          <g
            opacity={fade("humans")}
            className="cursor-pointer"
            onClick={(event) => {
              event.stopPropagation();
              pick("humans");
            }}
          >
            <g fill="none" stroke={boxStroke("humans", "#101010")} strokeWidth="1.25">
              {[humanX - 44, humanX, humanX + 44].map((x) => (
                <g key={`human-${x}`} transform={`translate(${x} 28)`}>
                  <circle cx="0" cy="0" r="5" />
                  <path d="M-8 16c1.4-5 4-7.5 8-7.5s6.6 2.5 8 7.5" />
                </g>
              ))}
            </g>
            <text
              x={humanX}
              y="62"
              textAnchor="middle"
              className="fill-foreground font-mono text-[13px] tracking-[-0.01em] uppercase"
            >
              A human · Chat UI
            </text>
          </g>
          <g
            opacity={fade("apps")}
            className="cursor-pointer"
            onClick={(event) => {
              event.stopPropagation();
              pick("apps");
            }}
          >
            <g fill="none" stroke={boxStroke("apps", "#101010")} strokeWidth="1.25">
              {[appsX - 44, appsX, appsX + 44].map((x) => (
                <g key={`screen-${x}`} transform={`translate(${x} 30)`}>
                  <rect x="-9" y="-7" width="18" height="12" />
                  <path d="M0 5v4M-5 9h10" />
                </g>
              ))}
            </g>
            <text
              x={appsX}
              y="62"
              textAnchor="middle"
              className="fill-foreground font-mono text-[13px] tracking-[-0.01em] uppercase"
            >
              Enterprise apps · API
            </text>
          </g>

          <PlaneNode
            {...access}
            label="Access"
            detail="SSO + chat shell"
            info="Front door on the AI app VM. Signs users in against Keycloak and serves the chat UI shell for every module."
            onShow={showTip}
            onHide={hideTip}
            onPress={pressTip}
            mark={mark("access")}
            onChoose={() => pick("access")}
          />
          <PlaneNode
            {...gateway}
            label="Gateway"
            detail="policy and routing"
            info="Who asks, which agent, policy, routing, budgets. Every request passes through here before a module or the LLM proxy."
            accent
            onShow={showTip}
            onHide={hideTip}
            onPress={pressTip}
            mark={mark("gateway")}
            onChoose={() => pick("gateway")}
          />
          <PlaneNode
            {...audit}
            label="Audit"
            detail="hash-chained log"
            info="One log writer for gateway, proxy, modules and tools. Stores hashes and pointers so a run can be replayed."
            onShow={showTip}
            onHide={hideTip}
            onPress={pressTip}
            mark={mark("audit")}
            onChoose={() => pick("audit")}
          />
          <PlaneNode
            {...redis}
            label="Redis 7"
            detail="budgets and cache"
            info="Tracks token budgets as they are spent, and caches frequent responses. The gateway is what talks to it."
            onShow={showTip}
            onHide={hideTip}
            onPress={pressTip}
            mark={mark("redis")}
            onChoose={() => pick("redis")}
          />
          <PlaneNode
            {...code}
            label="Code"
            detail="air-code module"
            info="OpenCode module on the AI app VM. Clones from Gitea on the simulation VM and opens pull requests there."
            onShow={showTip}
            onHide={hideTip}
            onPress={pressTip}
            mark={mark("code")}
            onChoose={() => pick("code")}
          />
          <PlaneNode
            {...data}
            label="Data"
            detail="air-data module"
            info="SQL agent module. Reads the simulated core-db over the network as the caller’s group role."
            onShow={showTip}
            onHide={hideTip}
            onPress={pressTip}
            mark={mark("data")}
            onChoose={() => pick("data")}
          />
          <PlaneNode
            {...knowledge}
            label="Knowledge"
            detail="air-knowledge module"
            info="Search agent module. Pulls policies from the simulation documents API and answers with citations."
            onShow={showTip}
            onHide={hideTip}
            onPress={pressTip}
            mark={mark("knowledge")}
            onChoose={() => pick("knowledge")}
          />
          <PlaneNode
            {...postgres}
            label="Postgres 16"
            detail="runs, vectors, logs"
            info="Platform database on the AI app VM: runs, budgets settlement, and module indexes — not the bank’s core-db."
            onShow={showTip}
            onHide={hideTip}
            onPress={pressTip}
            mark={mark("postgres")}
            onChoose={() => pick("postgres")}
          />
          <PlaneNode
            {...model}
            label="LLM proxy"
            detail="sole path to models"
            info="LiteLLM on the AI app VM. The only path to the GPU server, and the only service with a route out through egress."
            accent
            onShow={showTip}
            onHide={hideTip}
            onPress={pressTip}
            mark={mark("model")}
            onChoose={() => pick("model")}
          />

          <PlaneNode
            {...identity}
            label="Identity"
            detail="Keycloak"
            info="Staff, groups and branches on the simulation VM. Access signs users in against it."
            onShow={showTip}
            onHide={hideTip}
            onPress={pressTip}
            mark={mark("identity")}
            onChoose={() => pick("identity")}
          />
          <PlaneNode
            {...coredb}
            label="Core-DB"
            detail="bank Postgres"
            info="Simulated customers and transactions. air-data reads it over the network; the platform never hosts bank data."
            onShow={showTip}
            onHide={hideTip}
            onPress={pressTip}
            mark={mark("coredb")}
            onChoose={() => pick("coredb")}
          />
          <PlaneNode
            {...documents}
            label="Documents"
            detail="SharePoint-like API"
            info="Policies and circulars on the simulation VM. air-knowledge connectors talk to this API only."
            onShow={showTip}
            onHide={hideTip}
            onPress={pressTip}
            mark={mark("documents")}
            onChoose={() => pick("documents")}
          />
          <PlaneNode
            {...gitea}
            label="Gitea"
            detail="repos and tickets"
            info="Payments repo and tickets on the simulation VM. air-code clones and opens PRs here."
            onShow={showTip}
            onHide={hideTip}
            onPress={pressTip}
            mark={mark("gitea")}
            onChoose={() => pick("gitea")}
          />

          <PlaneNode
            {...chatcode}
            label="Chat, code"
            detail="vLLM · general"
            subdetail="chat and routing"
            info="General model for chat and code, served by vLLM on the GPU server. Reached only through the LLM proxy."
            onShow={showTip}
            onHide={hideTip}
            onPress={pressTip}
            mark={mark("chatcode")}
            onChoose={() => pick("chatcode")}
          />
          <PlaneNode
            {...reasoning}
            label="Reasoning"
            detail="vLLM · deep"
            subdetail="SQL and compliance"
            info="Reasoning model for SQL and compliance work on the GPU server."
            onShow={showTip}
            onHide={hideTip}
            onPress={pressTip}
            mark={mark("reasoning")}
            onChoose={() => pick("reasoning")}
          />
          <PlaneNode
            {...embeddings}
            label="Embeddings"
            detail="BGE-M3 + reranker"
            subdetail="search vectors"
            info="Embedding model plus reranker for knowledge search. Only the LLM proxy may call it."
            onShow={showTip}
            onHide={hideTip}
            onPress={pressTip}
            mark={mark("embeddings")}
            onChoose={() => pick("embeddings")}
          />

          <g
            opacity={fade("egress")}
            className="cursor-pointer"
            onMouseEnter={(event) =>
              showTip(
                event,
                "Egress proxy",
                "The enterprise egress proxy. Only the LLM proxy is allowed to leave through it, and only when the use case policy allows an external model.",
              )
            }
            onMouseMove={(event) =>
              showTip(
                event,
                "Egress proxy",
                "The enterprise egress proxy. Only the LLM proxy is allowed to leave through it, and only when the use case policy allows an external model.",
              )
            }
            onMouseLeave={hideTip}
            onClick={(event) => {
              event.stopPropagation();
              pick("egress");
              pressTip(
                event,
                "Egress proxy",
                "The enterprise egress proxy. Only the LLM proxy is allowed to leave through it, and only when the use case policy allows an external model.",
              );
            }}
          >
            <rect x={egressX} y="548" width="160" height="72" fill="#ffffff" stroke={boxStroke("egress", "#101010")} />
            <text
              x={egressCenter}
              y="580"
              textAnchor="middle"
              className="fill-foreground font-mono text-[13px] tracking-[-0.01em] uppercase"
            >
              Egress
            </text>
            <text
              x={egressCenter}
              y="598"
              textAnchor="middle"
              className="fill-foreground font-mono text-[13px] tracking-[-0.01em] uppercase"
            >
              proxy
            </text>
          </g>
          <HostLink {...link("egress-external", "#101010", 1.25)}>
            <path d={`M${egressCenter},620 v22`} />
            <path d={`M${egressCenter - 3.5},636 l3.5,6 l3.5,-6`} />
          </HostLink>
          <g
            opacity={fade("external")}
            className="cursor-pointer"
            onMouseEnter={(event) =>
              showTip(
                event,
                "External API",
                "An external frontier API. A request reaches it only when that use case’s policy allows it, and the sensitivity check passes.",
              )
            }
            onMouseMove={(event) =>
              showTip(
                event,
                "External API",
                "An external frontier API. A request reaches it only when that use case’s policy allows it, and the sensitivity check passes.",
              )
            }
            onMouseLeave={hideTip}
            onClick={(event) => {
              event.stopPropagation();
              pick("external");
              pressTip(
                event,
                "External API",
                "An external frontier API. A request reaches it only when that use case’s policy allows it, and the sensitivity check passes.",
              );
            }}
          >
            <rect
              x={egressX}
              y="648"
              width="160"
              height="64"
              fill="#ffffff"
              stroke={boxStroke("external", "#101010")}
              strokeDasharray={dash}
            />
            <text
              x={egressCenter}
              y="674"
              textAnchor="middle"
              className="fill-foreground font-mono text-[13px] tracking-[-0.01em] uppercase"
            >
              External API
            </text>
            <text
              x={egressCenter}
              y="692"
              textAnchor="middle"
              className="fill-faint font-mono text-[12px] tracking-[-0.01em]"
            >
              if allowed
            </text>
          </g>
        </svg>
      </div>
      {draw.canvas}
      </div>
      {tip ? (
        <div
          role="tooltip"
          className="pointer-events-none absolute z-20 w-72 border border-line bg-surface px-3 py-2.5"
          style={{ left: tip.x, top: tip.y }}
        >
          <p className="font-mono text-[0.7rem] tracking-[-0.01em] uppercase">{tip.title}</p>
          <p className="mt-1.5 text-sm leading-snug text-faint">{tip.body}</p>
        </div>
      ) : null}
    </section>
  );
}

export function ArchitectureSwitch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const view = viewFromParam(searchParams.get("view"));

  function select(next: View) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "summary") params.delete("view");
    else params.set("view", views.find((item) => item.id === next)!.label.toLowerCase());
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
        <div className="grid min-w-0 gap-16 *:min-w-0">
          <section className="w-full border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
            <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
              <span className="size-1.5 bg-accent" aria-hidden />
              Modules
            </p>
            <div className="mt-8 grid gap-10 lg:grid-cols-2">
              <div>
                <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-muted uppercase">
                  Gateway
                </p>
                <p className="mt-3 text-base leading-relaxed text-faint">
                  The gateway is an agentic system. It is the door for every model call, agent
                  run, and document lookup. Applications call the gateway. The gateway calls the
                  model. It checks the sign-in,
                  the person and their team, the policy for that use case, and how sensitive the
                  request is. It then picks a model, an agent, or a search, reserves the budget, and
                  runs the call. It blocks an answer that leaks an identifier or breaks its schema,
                  and it logs the route, the model, the cost, and the latency.
                </p>
              </div>
              <div>
                <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-muted uppercase">
                  Agent
                </p>
                <p className="mt-3 text-base leading-relaxed text-faint">
                  An agent is a versioned, bounded program for one task. Code fixes the steps. A
                  model reasons inside each step, within limits, with the caller’s permissions. It
                  returns a typed result that a person can check. The compliance agent turns an
                  alert into an evidence pack that an analyst approves. It reads the checklist,
                  screens names against the sanctions list without a model, pulls recent
                  transactions from a read-only view, searches case notes, and reasons on a local
                  model. The pack holds findings, citations, a recommended action, and open
                  questions. Escalation, filing, and contacting a customer wait for that person.
                </p>
                <p className="mt-3 text-base leading-relaxed text-faint">
                  An agent calls models only through the gateway, and its tools act with the
                  original human’s permissions. A run is a durable job. It survives a restart,
                  can wait for a human, and can be replayed step by step. Text-to-SQL comes after
                  the pilot and writes against named definitions, so the same question returns the
                  same number.
                </p>
              </div>
            </div>
            <div className="mt-12">
              <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-muted uppercase">
                Models
              </p>
              <p className="mt-3 max-w-3xl text-base leading-relaxed text-faint">
                Qwen serves chat, retrieval answers, and the router. DeepSeek serves the
                compliance agent’s reasoning. A small embedding model and a reranker share a GPU
                or run on CPU. Each model is its own container on the GPU machine, and only the
                gateway calls those containers. Weights are mirrored into the enterprise’s
                artifact store and mounted read-only, so nothing downloads at runtime.
                Interactive requests go first. Batch work, nightly evaluations, and re-indexing
                wait for off-hours.
              </p>
            </div>
            <div className="mt-12">
              <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-muted uppercase">
                Principles
              </p>
              <div className="mt-6 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
              {[
                [
                  "Single access point",
                  "Every model call, agent run, and document lookup goes through the gateway. Applications call the gateway. The gateway calls the model.",
                ],
                [
                  "Local deployment",
                  "A request leaves the enterprise only when policy allows it and the sensitivity check passes. Customer files stay on the enterprise’s machines.",
                ],
                [
                  "Governance is configuration",
                  "Teams, model groups, use cases, budgets, and logging live in versioned files. A file that fails validation is rejected, and the last good policy stays active.",
                ],
                [
                  "Everything is replayable",
                  "Each request and each agent step is logged with its inputs, model, tools, and output. A run can be replayed against a new model or prompt and compared with the original.",
                ],
                [
                  "Modules work alone",
                  "The gateway, the compliance agent, document search, and text-to-SQL can each be piloted on their own.",
                ],
                [
                  "Build on what exists",
                  "We keep the enterprise’s single sign-on, document permissions, and Kubernetes.",
                ],
              ].map(([title, body]) => (
                <article key={title} className="bg-surface p-5">
                  <p className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">{title}</p>
                  <p className="mt-3 text-sm leading-relaxed text-faint">{body}</p>
                </article>
              ))}
              </div>
            </div>

            <div className="mt-12">
              <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-muted uppercase">
                A request
              </p>
              <ol className="mt-6 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
                {[
                  ["01 Authenticate", "The human’s sign-in token, or the application’s credentials."],
                  ["02 Identity", "The human, their team, their groups, and the use case."],
                  ["03 Policy", "The compiled rules for that team and use case."],
                  ["04 Sensitivity", "Identifiers, account numbers, card numbers, names, and document labels set how sensitive the request is."],
                  ["05 Route", "A model group, an agent, or a search. The match cannot override where the data is allowed to run."],
                  ["06 Budget", "The estimated tokens are reserved against the team and the use case. At the limit, the request waits until the reset."],
                  ["07 Execute", "Call the model, start an agent, or search. If a model fails, the next in the chain answers. A local route stays local."],
                  ["08 Guard", "Leaked identifiers and claims the policy does not allow are blocked. Structured output is checked against its schema."],
                  ["09 Record", "Request, route, model, tokens, cost, latency, policy version, and a content hash. The budget is settled."],
                ].map(([title, body]) => (
                  <li key={title} className="bg-surface p-5">
                    <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
                      {title}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-faint">{body}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div className="mt-12">
              <SystemPath />
            </div>
          </section>
          <section className="border-t border-line pt-8">
            <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-muted uppercase">
              The privacy rule
            </p>
            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              <article className="border border-line bg-surface p-5">
                <p className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
                  Stays on the enterprise’s machines
                </p>
                <p className="mt-3 text-base leading-relaxed text-faint">
                  Client files, positions, credit memos, and anything else the enterprise is not free to
                  send out. The orchestrator opens them in place and the agent answers with an
                  air-gapped model. Qwen 30B and DeepSeek are the models for this class.
                </p>
              </article>
              <article className="border border-line bg-surface p-5">
                <p className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
                  May leave
                </p>
                <p className="mt-3 text-base leading-relaxed text-faint">
                  A question that opens no such material: wording, a public product, a general
                  method. The orchestrator may call Claude. The frontier model never receives the
                  file the air-gapped path was built to keep.
                </p>
              </article>
            </div>
          </section>
        </div>
      ) : null}
      {view === "agents" ? <AgentsPanel /> : null}
      {view === "models" ? <ModelsPanel /> : null}
      {view === "gateway" ? <GatewayPanel /> : null}
      {view === "governance" ? <GovernancePanel /> : null}
      {view === "demo" ? (
        <div className="flex min-w-0 flex-col">
          <TtsDemo label="Demo" />
        </div>
      ) : null}
      {view === "architecture" ? <SystemArchitecture /> : null}
    </div>
  );
}
