"use client";

import { useState } from "react";

type IconKind =
  | "sheet"
  | "cube"
  | "cube-accent"
  | "adapter"
  | "ui"
  | "lock"
  | "proxy"
  | "terminal"
  | "pin"
  | "tools"
  | "db"
  | "stack"
  | "sandbox"
  | "evals"
  | "yaml"
  | "docker"
  | "person"
  | "server";

type RuntimeCell = {
  id: string;
  name: string;
  detail: string;
  icon: IconKind;
  accent?: boolean;
};

const platformPackages: RuntimeCell[] = [
  {
    id: "rt-contracts",
    name: "Contracts",
    detail: "schemas: manifest, tool, result, audit",
    icon: "sheet",
    accent: true,
  },
  {
    id: "rt-plugin",
    name: "AIR plugin",
    detail: "OpenCode hooks: context, evaluate, tool, model",
    icon: "cube-accent",
    accent: true,
  },
  {
    id: "rt-adapter",
    name: "AIR adapter",
    detail: "contract in, OpenCode server API out",
    icon: "adapter",
    accent: true,
  },
];

const platformServices: RuntimeCell[] = [
  {
    id: "rt-shared-ui",
    name: "Shared UI",
    detail: "OpenCode web UI, one URL for every agent",
    icon: "ui",
  },
  { id: "rt-access", name: "Access", detail: "SSO in front of the UI", icon: "lock" },
  {
    id: "rt-gateway",
    name: "Gateway",
    detail: "speaks OpenCode API, routes by agent",
    icon: "cube-accent",
    accent: true,
  },
  {
    id: "rt-llm-proxy",
    name: "LLM proxy",
    detail: "LiteLLM, the only path to models",
    icon: "proxy",
  },
  { id: "rt-audit", name: "Audit", detail: "one writer, hash-chained", icon: "sheet" },
  {
    id: "rt-system",
    name: "System",
    detail: "versions.yaml, Compose, profiles",
    icon: "terminal",
  },
];

const agentRepos: {
  id: string;
  title: string;
  team: string;
  agentTag: string;
  toolsTag: string;
  items: RuntimeCell[];
}[] = [
  {
    id: "rt-repo-data",
    title: "air-data",
    team: "Team B · own repo",
    agentTag: "0.3",
    toolsTag: "0.3",
    items: [
      { id: "rt-data-opencode", name: "OpenCode, pinned", detail: "upstream release, never patched", icon: "pin" },
      { id: "rt-data-profile", name: "Agent profile", detail: "prompt, steps, SQL rules", icon: "sheet" },
      { id: "rt-data-sql", name: "answer_with_sql", detail: "and related MCP tools", icon: "tools" },
      { id: "rt-data-catalog", name: "Catalog", detail: "tables, descriptions, grants", icon: "db" },
      { id: "rt-data-evals", name: "Evals", detail: "20 questions, correct SQL", icon: "evals" },
      { id: "rt-data-module", name: "module.yaml", detail: "declares OpenCode and plugin versions", icon: "yaml" },
      { id: "rt-data-docker", name: "Dockerfile", detail: "OpenCode + plugin + adapter + profile", icon: "docker" },
    ],
  },
  {
    id: "rt-repo-knowledge",
    title: "air-knowledge",
    team: "Team A · own repo",
    agentTag: "0.2",
    toolsTag: "0.2",
    items: [
      { id: "rt-know-opencode", name: "OpenCode, pinned", detail: "upstream release, never patched", icon: "pin" },
      { id: "rt-know-profile", name: "Agent profile", detail: "prompt, steps, retrieval rules", icon: "sheet" },
      { id: "rt-know-search", name: "search_documents", detail: "and related MCP tools", icon: "tools" },
      { id: "rt-know-connectors", name: "Connectors", detail: "SharePoint, index, graph", icon: "stack" },
      { id: "rt-know-evals", name: "Evals", detail: "30 questions, right sources", icon: "evals" },
      { id: "rt-know-module", name: "module.yaml", detail: "declares OpenCode and plugin versions", icon: "yaml" },
      { id: "rt-know-docker", name: "Dockerfile", detail: "OpenCode + plugin + adapter + profile", icon: "docker" },
    ],
  },
  {
    id: "rt-repo-code",
    title: "air-code",
    team: "Team C · own repo",
    agentTag: "0.4",
    toolsTag: "0.4",
    items: [
      { id: "rt-code-opencode", name: "OpenCode, pinned", detail: "upstream release, never patched", icon: "pin" },
      { id: "rt-code-profile", name: "Agent profile", detail: "prompt, steps, Jira rules", icon: "sheet" },
      { id: "rt-code-tools", name: "Code tools", detail: "git, Jira, sandbox", icon: "tools" },
      { id: "rt-code-sandbox", name: "Sandbox", detail: "one container per task", icon: "sandbox" },
      { id: "rt-code-evals", name: "Evals", detail: "10 tickets, correct PRs", icon: "evals" },
      { id: "rt-code-module", name: "module.yaml", detail: "declares OpenCode and plugin versions", icon: "yaml" },
      { id: "rt-code-docker", name: "Dockerfile", detail: "OpenCode + plugin + adapter + profile", icon: "docker" },
    ],
  },
];

const repoChildIds: Record<string, string[]> = Object.fromEntries(
  agentRepos.map((repo) => [
    repo.id,
    [
      ...repo.items.map((item) => item.id),
      `${repo.id}-agent-image`,
      `${repo.id}-tools-image`,
    ],
  ]),
);

const platformChildIds = [
  "rt-platform",
  ...platformPackages.map((item) => item.id),
  ...platformServices.map((item) => item.id),
];

const upgrades = [
  "Each team moves OpenCode in its own repo when ready; its evals must pass first.",
  "Platform CI tests the plugin, adapter, gateway, and UI against every OpenCode version in use.",
  "The gateway refuses a module whose module.yaml is below the minimum plugin version.",
  "Keep the three OpenCode versions close; the shared UI and gateway must support them all.",
];

function Icon({ kind }: { kind: IconKind }) {
  const accent = kind === "cube-accent";
  const stroke = accent ? "#FF5C00" : "#101010";

  if (kind === "cube" || kind === "cube-accent") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" aria-hidden>
        <polygon
          points="14,4 24,10 14,16 4,10"
          fill={accent ? "#e97858" : "#fff"}
          stroke={stroke}
          strokeWidth="1.1"
        />
        <polygon
          points="4,10 14,16 14,24 4,18"
          fill={accent ? "#b84828" : "#e7e4e2"}
          stroke={stroke}
          strokeWidth="1.1"
        />
        <polygon
          points="14,16 24,10 24,18 14,24"
          fill={accent ? "#FF5C00" : "#f7f6f5"}
          stroke={stroke}
          strokeWidth="1.1"
        />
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
  if (kind === "sheet") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <path d="M9 5h8l5 5v13H9V5Z" fill="#f7f6f5" />
        <path d="M17 5v5h5M11 14h8M11 18h6" />
      </svg>
    );
  }
  if (kind === "adapter") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#FF5C00" strokeWidth="1.2" aria-hidden>
        <rect x="5" y="8" width="18" height="12" fill="#fff5f0" />
        <path d="M9 14h10M17 11l3 3-3 3" />
      </svg>
    );
  }
  if (kind === "ui") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <rect x="5" y="7" width="18" height="14" fill="#f7f6f5" />
        <path d="M5 11h18M9 7v4" />
      </svg>
    );
  }
  if (kind === "proxy") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <circle cx="8" cy="14" r="3" fill="#f7f6f5" />
        <circle cx="20" cy="14" r="3" fill="#f7f6f5" />
        <path d="M11 14h6" />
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
  if (kind === "pin") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <path d="M14 5v12" />
        <path d="M10 13l4 5 4-5" />
        <path d="M9 5h10" />
      </svg>
    );
  }
  if (kind === "tools") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <path d="M9 9l3 3M16 9l3 3M9 19l3-3M16 19l3-3" />
        <rect x="11" y="11" width="6" height="6" fill="#f7f6f5" />
      </svg>
    );
  }
  if (kind === "db") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <ellipse cx="14" cy="8" rx="8" ry="3" fill="#f7f6f5" />
        <path d="M6 8v10c0 1.7 3.6 3 8 3s8-1.3 8-3V8" />
        <path d="M6 13c0 1.7 3.6 3 8 3s8-1.3 8-3" />
      </svg>
    );
  }
  if (kind === "stack") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <path d="M5 10h18M5 14h18M5 18h18" />
        <rect x="7" y="7" width="14" height="14" fill="#f7f6f5" />
      </svg>
    );
  }
  if (kind === "sandbox") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <rect x="7" y="7" width="14" height="14" fill="#f7f6f5" />
        <path d="M7 12h14M12 7v14" />
      </svg>
    );
  }
  if (kind === "evals") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <circle cx="12" cy="12" r="5.5" fill="#f7f6f5" />
        <path d="M16.5 16.5 22 22" />
      </svg>
    );
  }
  if (kind === "yaml") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <path d="M9 5h8l5 5v13H9V5Z" fill="#f7f6f5" />
        <path d="M17 5v5h5M11 14h2M11 17h5M11 20h4" />
      </svg>
    );
  }
  if (kind === "docker") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <rect x="6" y="11" width="4" height="4" fill="#f7f6f5" />
        <rect x="12" y="11" width="4" height="4" fill="#f7f6f5" />
        <rect x="18" y="11" width="4" height="4" fill="#f7f6f5" />
        <rect x="12" y="6" width="4" height="4" fill="#f7f6f5" />
        <path d="M5 17h18v3H5z" fill="#e7e4e2" />
      </svg>
    );
  }
  if (kind === "person") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <circle cx="14" cy="10" r="4" fill="#f7f6f5" />
        <path d="M7 22c1.5-4 4-6 7-6s5.5 2 7 6" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
      <rect x="6" y="8" width="16" height="12" fill="#f7f6f5" />
      <path d="M10 12h8M10 16h5" />
    </svg>
  );
}

function Cell({
  name,
  detail,
  icon,
  accent = false,
  selected = false,
  dimmed = false,
  onSelect,
}: RuntimeCell & {
  selected?: boolean;
  dimmed?: boolean;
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
      className={`grid w-full grid-cols-[auto_minmax(0,1fr)] items-start gap-2.5 border bg-surface px-2.5 py-2 text-left transition-opacity ${
        accent ? "border-accent/70" : "border-line"
      } ${selected ? "outline outline-1 outline-foreground/40" : ""} ${
        dimmed ? "opacity-30" : "opacity-100"
      } ${onSelect ? "cursor-pointer hover:bg-sunken/50" : ""}`}
    >
      <Icon kind={icon} />
      <div className="min-w-0">
        <p
          className={`font-mono text-[0.65rem] tracking-[-0.015rem] uppercase ${
            selected ? "text-foreground underline" : accent ? "text-accent" : "text-foreground"
          }`}
        >
          {name}
        </p>
        <p className="mt-0.5 text-[0.7rem] leading-snug text-faint">{detail}</p>
      </div>
    </button>
  );
}

function ArrowRight({ label }: { label?: string }) {
  return (
    <div className="hidden shrink-0 flex-col items-center justify-center gap-1 text-accent xl:flex" aria-hidden>
      {label ? (
        <span className="max-w-[5.5rem] text-center font-mono text-[0.55rem] leading-snug tracking-[-0.015rem] uppercase">
          {label}
        </span>
      ) : null}
      <svg viewBox="0 0 48 12" className="h-3 w-12" fill="none" stroke="currentColor" strokeWidth="1.25">
        <path d="M0 6h38" />
        <path d="M34 2l8 4-8 4" fill="currentColor" stroke="none" />
      </svg>
    </div>
  );
}

function ArrowDown({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-2 text-accent xl:hidden" aria-hidden>
      <div className="flex flex-col items-center">
        <span className="h-4 w-px bg-accent" />
        <svg viewBox="0 0 12 10" className="size-2.5" fill="currentColor">
          <path d="M6 10 0 0h12Z" />
        </svg>
      </div>
      <span className="font-mono text-[0.55rem] tracking-[-0.015rem] uppercase">{label}</span>
    </div>
  );
}

function AgentRepoCard({
  id,
  title,
  team,
  items,
  agentTag,
  toolsTag,
  activeFocus,
  onSelect,
}: {
  id: string;
  title: string;
  team: string;
  items: RuntimeCell[];
  agentTag: string;
  toolsTag: string;
  activeFocus: string | null;
  onSelect: (id: string) => void;
}) {
  const childIds = repoChildIds[id] ?? [];
  const repoSelected = activeFocus === id;
  const childSelected = activeFocus !== null && childIds.includes(activeFocus);
  const cardDimmed =
    activeFocus !== null && activeFocus !== id && !childSelected;
  const agentImageId = `${id}-agent-image`;
  const toolsImageId = `${id}-tools-image`;

  return (
    <article
      className={`flex h-full min-w-0 flex-col border border-dashed bg-[#f7f6f5]/60 transition-opacity ${
        repoSelected ? "border-foreground" : "border-line-strong"
      } ${cardDimmed ? "opacity-30" : "opacity-100"}`}
    >
      <button
        type="button"
        aria-pressed={repoSelected}
        onClick={(event) => {
          event.stopPropagation();
          onSelect(id);
        }}
        className="border-b border-dashed border-line-strong px-3 py-2.5 text-left hover:bg-sunken/50"
      >
        <p
          className={`font-mono text-[0.7rem] tracking-[-0.015rem] uppercase ${
            repoSelected ? "text-foreground underline" : "text-accent"
          }`}
        >
          {title}
        </p>
        <p className="mt-0.5 text-[0.7rem] leading-snug text-faint">{team}</p>
      </button>
      <div className="flex flex-1 flex-col gap-2 p-3">
        {items.map((item) => {
          const selected = activeFocus === item.id;
          const dimmed =
            activeFocus !== null &&
            activeFocus !== item.id &&
            activeFocus !== id &&
            !repoSelected;
          return (
            <Cell
              key={item.id}
              {...item}
              selected={selected}
              dimmed={dimmed}
              onSelect={() => onSelect(item.id)}
            />
          );
        })}
      </div>
      <div className="border-t border-dashed border-line-strong px-3 py-2.5">
        <p className="font-mono text-[0.55rem] tracking-[-0.015rem] text-muted uppercase">
          After evals pass, releases two images
        </p>
        <div className="mt-2 grid gap-2">
          <button
            type="button"
            aria-pressed={activeFocus === agentImageId}
            onClick={(event) => {
              event.stopPropagation();
              onSelect(agentImageId);
            }}
            className={`grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2 border bg-surface px-2.5 py-2 text-left transition-opacity hover:bg-sunken/50 ${
              activeFocus === agentImageId
                ? "border-foreground outline outline-1 outline-foreground/40"
                : "border-line"
            } ${
              activeFocus !== null &&
              activeFocus !== agentImageId &&
              activeFocus !== id &&
              !repoSelected
                ? "opacity-30"
                : ""
            }`}
          >
            <Icon kind="server" />
            <div className="min-w-0">
              <p
                className={`font-mono text-[0.65rem] tracking-[-0.015rem] uppercase ${
                  activeFocus === agentImageId ? "underline" : ""
                }`}
              >
                Agent image <span className="text-muted">· tag {agentTag}</span>
              </p>
              <p className="mt-0.5 text-[0.7rem] leading-snug text-faint">
                OpenCode server + profile + packages
              </p>
            </div>
          </button>
          <button
            type="button"
            aria-pressed={activeFocus === toolsImageId}
            onClick={(event) => {
              event.stopPropagation();
              onSelect(toolsImageId);
            }}
            className={`grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2 border bg-surface px-2.5 py-2 text-left transition-opacity hover:bg-sunken/50 ${
              activeFocus === toolsImageId
                ? "border-foreground outline outline-1 outline-foreground/40"
                : "border-line"
            } ${
              activeFocus !== null &&
              activeFocus !== toolsImageId &&
              activeFocus !== id &&
              !repoSelected
                ? "opacity-30"
                : ""
            }`}
          >
            <Icon kind="docker" />
            <div className="min-w-0">
              <p
                className={`font-mono text-[0.65rem] tracking-[-0.015rem] uppercase ${
                  activeFocus === toolsImageId ? "underline" : ""
                }`}
              >
                Tools image <span className="text-muted">· tag {toolsTag}</span>
              </p>
              <p className="mt-0.5 text-[0.7rem] leading-snug text-faint">MCP tool servers</p>
            </div>
          </button>
        </div>
      </div>
    </article>
  );
}

function RuntimeNode({
  id,
  name,
  detail,
  icon,
  accent = false,
  className = "",
  selected = false,
  dimmed = false,
  onSelect,
}: {
  id: string;
  name: string;
  detail: string;
  icon: IconKind;
  accent?: boolean;
  className?: string;
  selected?: boolean;
  dimmed?: boolean;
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
      className={`grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2.5 border bg-surface px-3 py-2.5 text-left transition-opacity ${
        accent || selected ? "border-accent" : "border-line"
      } ${selected ? "outline outline-1 outline-foreground/40" : ""} ${
        dimmed ? "opacity-30" : "opacity-100"
      } ${onSelect ? "cursor-pointer hover:bg-sunken/50" : ""} ${className}`}
    >
      <Icon kind={icon} />
      <div className="min-w-0">
        <p
          className={`break-words font-mono text-[0.65rem] tracking-[-0.015rem] uppercase ${
            selected ? "text-foreground underline" : accent ? "text-accent" : "text-foreground"
          }`}
        >
          {name}
        </p>
        <p className="mt-0.5 text-[0.7rem] leading-snug text-faint">{detail}</p>
      </div>
    </button>
  );
}

function FlowArrow({ force = "auto" }: { force?: "auto" | "down" | "right" }) {
  const down = force === "down";
  const right = force === "right";
  return (
    <div
      className={`flex shrink-0 items-center justify-center text-accent ${
        down ? "py-1" : right ? "px-2" : "px-1.5 py-1 md:py-0"
      }`}
      aria-hidden
    >
      <svg
        viewBox="0 0 28 12"
        className={`h-3 w-7 ${
          right ? "block" : down ? "hidden" : "hidden md:block"
        }`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
      >
        <path d="M0 6h18" />
        <path d="M14 2l8 4-8 4" fill="currentColor" stroke="none" />
      </svg>
      <svg
        viewBox="0 0 12 20"
        className={`h-5 w-3 ${
          down ? "block" : right ? "hidden" : "block md:hidden"
        }`}
        fill="currentColor"
      >
        <path d="M6 0v14" stroke="currentColor" strokeWidth="1.25" fill="none" />
        <path d="M2 12l4 6 4-6" />
      </svg>
    </div>
  );
}

const runtimeNodes = [
  { id: "rt-run-staff", name: "Staff", detail: "one sign-in for everything", icon: "person" as const },
  {
    id: "rt-run-ui",
    name: "Shared UI",
    detail: "OpenCode web UI; sees one server",
    icon: "ui" as const,
    accent: true,
  },
  {
    id: "rt-run-access",
    name: "Access",
    detail: "SSO, user ID, and groups",
    icon: "lock" as const,
    accent: true,
  },
  {
    id: "rt-run-gateway",
    name: "Gateway",
    detail: "speaks OpenCode API; merges agent lists by group; routes by agent",
    icon: "cube-accent" as const,
    accent: true,
  },
  {
    id: "rt-run-data",
    name: "air-data server",
    detail: "private; analysts, finance, risk",
    icon: "server" as const,
  },
  {
    id: "rt-run-knowledge",
    name: "air-knowledge server",
    detail: "private; all staff",
    icon: "server" as const,
  },
  {
    id: "rt-run-code",
    name: "air-code server",
    detail: "private; developers",
    icon: "server" as const,
  },
];

export function PilotRuntime() {
  const [activeFocus, setActiveFocus] = useState<string | null>(null);

  function selectFocus(id: string) {
    setActiveFocus((current) => (current === id ? null : id));
  }

  function dimmed(id: string, groupIds?: string[]) {
    if (!activeFocus) return false;
    if (activeFocus === id) return false;
    if (groupIds?.includes(activeFocus)) return false;
    return true;
  }

  const platformSelected =
    activeFocus === "rt-platform" ||
    (activeFocus !== null && platformChildIds.includes(activeFocus));
  const platformDimmed = activeFocus !== null && !platformSelected;
  const chromeDimmed = activeFocus !== null;

  return (
    <section className="min-w-0 border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
            <span className="size-1.5 bg-accent" aria-hidden />
            Runtime layout
          </p>
          <h2 className="mt-4 max-w-4xl text-lg leading-snug tracking-[-0.02em] text-foreground sm:text-xl">
            Separate repos, a runtime in each. OpenCode untouched. Bank rules as shared packages.
            One shared UI.
          </h2>
        </div>
        {activeFocus ? (
          <button
            type="button"
            onClick={() => setActiveFocus(null)}
            className="shrink-0 font-mono text-[0.6rem] tracking-[-0.015rem] text-muted uppercase hover:text-foreground"
          >
            Clear
          </button>
        ) : null}
      </div>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[0.65rem] tracking-[-0.015rem] text-muted uppercase">
        <span>
          <span className="text-accent">Orange</span> = bank rules as packages · request path
        </span>
        <span>
          <span className="text-foreground">Grey</span> = local to that repo
        </span>
      </p>
      <p className="mt-2 max-w-3xl text-sm text-faint">
        Click any component to isolate it.
      </p>

      <div className="mt-10">
        <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
          A. Repos
        </p>
        <p className="mt-2 max-w-3xl text-sm text-faint">
          Platform team: bank rules and shared core. Each module team keeps its own OpenCode pin,
          profile, tools, and images.
        </p>

        <div className="mt-6 grid items-stretch gap-4 xl:grid-cols-[minmax(16rem,0.95fr)_auto_minmax(0,1.8fr)]">
          <article
            className={`flex h-full min-w-0 flex-col border bg-surface transition-opacity ${
              activeFocus === "rt-platform" ? "border-foreground" : "border-line"
            } ${platformDimmed ? "opacity-30" : "opacity-100"}`}
          >
            <button
              type="button"
              aria-pressed={activeFocus === "rt-platform"}
              onClick={() => selectFocus("rt-platform")}
              className="border-b border-line px-4 py-3 text-left hover:bg-sunken/50"
            >
              <p
                className={`font-mono text-[0.75rem] tracking-[-0.015rem] uppercase ${
                  activeFocus === "rt-platform" ? "text-foreground underline" : "text-accent"
                }`}
              >
                air-platform
              </p>
              <p className="mt-1 text-xs text-faint">
                Build 1 · platform team: bank rules and shared core
              </p>
            </button>
            <div className="flex flex-1 flex-col gap-3 p-4">
              <div className="border border-dashed border-accent/80 bg-accent/[0.04] p-3">
                <p className="font-mono text-[0.6rem] tracking-[-0.015rem] text-accent uppercase">
                  Packages · shared
                </p>
                <div className="mt-2 grid gap-2">
                  {platformPackages.map((item) => (
                    <Cell
                      key={item.id}
                      {...item}
                      selected={activeFocus === item.id}
                      dimmed={
                        activeFocus !== null &&
                        activeFocus !== item.id &&
                        activeFocus !== "rt-platform"
                      }
                      onSelect={() => selectFocus(item.id)}
                    />
                  ))}
                </div>
              </div>
              <div className="grid gap-2">
                {platformServices.map((item) => (
                  <Cell
                    key={item.id}
                    {...item}
                    selected={activeFocus === item.id}
                    dimmed={
                      activeFocus !== null &&
                      activeFocus !== item.id &&
                      activeFocus !== "rt-platform"
                    }
                    onSelect={() => selectFocus(item.id)}
                  />
                ))}
              </div>
            </div>
          </article>

          <div
            className={`flex flex-col items-center justify-center gap-2 text-accent transition-opacity ${
              chromeDimmed ? "opacity-30" : ""
            }`}
            aria-hidden
          >
            <ArrowRight label="depends on pinned packages" />
            <ArrowDown label="depends on pinned packages" />
          </div>

          <div className="min-w-0">
            <div
              className={`mb-2 hidden items-center gap-2 text-muted transition-opacity xl:flex ${
                chromeDimmed ? "opacity-30" : ""
              }`}
              aria-hidden
            >
              <span className="h-px grow border-t border-dashed border-line-strong" />
              <p className="shrink-0 text-center text-[0.7rem] leading-snug">
                Each module depends on pinned package versions
              </p>
              <span className="h-px grow border-t border-dashed border-line-strong" />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:[&>*]:min-w-0">
              {agentRepos.map((repo) => (
                <AgentRepoCard
                  key={repo.id}
                  id={repo.id}
                  title={repo.title}
                  team={repo.team}
                  items={repo.items}
                  agentTag={repo.agentTag}
                  toolsTag={repo.toolsTag}
                  activeFocus={activeFocus}
                  onSelect={selectFocus}
                />
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          aria-pressed={activeFocus === "rt-versions"}
          onClick={() => selectFocus("rt-versions")}
          className={`mt-4 w-full border bg-accent/[0.04] px-4 py-3 text-left transition-opacity hover:bg-accent/[0.08] ${
            activeFocus === "rt-versions"
              ? "border-foreground outline outline-1 outline-foreground/40"
              : "border-accent"
          } ${dimmed("rt-versions") ? "opacity-30" : ""}`}
        >
          <p
            className={`font-mono text-[0.65rem] leading-relaxed tracking-[-0.015rem] uppercase ${
              activeFocus === "rt-versions" ? "text-foreground underline" : "text-accent"
            }`}
          >
            air-platform/system/versions.yaml pins one tested set: UI, gateway, packages, every
            agent and tool image → deployments per bank
          </p>
        </button>
      </div>

      <div className="mt-12">
        <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
          B. At run time
        </p>
        <p className="mt-2 max-w-3xl text-sm text-faint">
          One UI, one gateway, three private servers. Each session goes to the server of the agent
          picked, with the user token added.
        </p>

        <div className="mt-6 grid gap-3 xl:grid-cols-[minmax(0,1fr)_auto_minmax(15rem,18rem)] xl:items-center">
          <div className="flex min-w-0 flex-col gap-2 md:flex-row md:items-stretch">
            {runtimeNodes.slice(0, 4).flatMap((node, index) => {
              const item = (
                <RuntimeNode
                  key={node.id}
                  {...node}
                  className="min-w-0 flex-1"
                  selected={activeFocus === node.id}
                  dimmed={dimmed(node.id)}
                  onSelect={() => selectFocus(node.id)}
                />
              );
              if (index === 0) return [item];
              return [<FlowArrow key={`${node.id}-arrow`} />, item];
            })}
          </div>

          <div
            className={`flex justify-center transition-opacity ${chromeDimmed ? "opacity-30" : ""}`}
          >
            <span className="xl:hidden">
              <FlowArrow force="down" />
            </span>
            <span className="hidden xl:block">
              <FlowArrow force="right" />
            </span>
          </div>

          <div className="grid gap-2">
            {runtimeNodes.slice(4).map((node) => (
              <RuntimeNode
                key={node.id}
                {...node}
                selected={activeFocus === node.id}
                dimmed={dimmed(node.id)}
                onSelect={() => selectFocus(node.id)}
              />
            ))}
          </div>
        </div>
      </div>

      <div
        className={`mt-12 grid gap-8 transition-opacity lg:grid-cols-2 ${
          chromeDimmed ? "opacity-30" : ""
        }`}
      >
        <div>
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
            Upgrades without breaking a team
          </p>
          <ol className="mt-4 list-decimal space-y-3 pl-4 text-sm leading-relaxed text-faint">
            {upgrades.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </div>
        <div>
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
            Who owns what
          </p>
          <dl className="mt-4 space-y-4 text-sm leading-relaxed">
            <div>
              <dt className="font-mono text-[0.65rem] tracking-[-0.015rem] text-foreground uppercase">
                Platform team
              </dt>
              <dd className="mt-1 text-faint">
                plugin, adapter, contracts, shared UI, access, gateway, proxy, audit
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[0.65rem] tracking-[-0.015rem] text-foreground uppercase">
                Module teams
              </dt>
              <dd className="mt-1 text-faint">
                OpenCode version, profile, MCP tools, catalog or index, evals
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[0.65rem] tracking-[-0.015rem] text-foreground uppercase">
                Delivery team
              </dt>
              <dd className="mt-1 text-faint">deployments per bank, air-bank-sim</dd>
            </div>
          </dl>
          <p className="mt-4 text-sm leading-relaxed text-faint">
            Nobody patches OpenCode. Bank rules change only in the plugin, released as a new package
            version every module picks up.
          </p>
        </div>
      </div>

      <p className="mt-8 max-w-3xl text-xs leading-relaxed text-faint">
        Orange: shared bank rules and the request path. Each repo builds, tests, and releases its
        own runtime; the plugin keeps the rules identical.
      </p>
    </section>
  );
}
