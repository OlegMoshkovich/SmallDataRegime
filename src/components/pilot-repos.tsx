"use client";

import {
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { repoBriefs, type RepoBrief } from "@/lib/pilot-repos-briefs";
import { useInfoShortcut } from "@/lib/use-info-shortcut";

type IconKind =
  | "cube"
  | "cube-accent"
  | "lock"
  | "stack"
  | "db"
  | "sheet"
  | "laptop"
  | "terminal"
  | "cycle"
  | "key"
  | "git"
  | "chip";

type Item = {
  name: string;
  detail: string;
  brief: string;
  icon?: IconKind;
  accent?: boolean;
  later?: boolean;
  missing?: boolean;
  /** Draw a highlight box — only set when implementation status is known. */
  implemented?: boolean;
  note?: string;
};

type TipState = RepoBrief & { x: number; y: number };

function FlowDown({
  label,
  accent = false,
  tall = false,
  long = false,
}: {
  label: string;
  accent?: boolean;
  tall?: boolean;
  long?: boolean;
}) {
  return (
    <div
      className={`flex items-stretch justify-center ${
        tall ? "h-full min-h-24 flex-1 py-1" : long ? "min-h-28 py-2" : "py-1"
      } ${accent ? "text-accent" : "text-muted"}`}
      aria-hidden
    >
      <div
        className={`flex items-end gap-2 ${
          tall ? "h-full w-full justify-center" : long ? "h-full min-h-28" : "h-12"
        }`}
      >
        <div className="flex h-full flex-col items-center">
          <span className={`w-px grow ${accent ? "bg-accent" : "bg-line-strong"}`} />
          <svg viewBox="0 0 12 10" className="size-2.5 shrink-0" fill="currentColor">
            <path d="M6 10 0 0h12Z" />
          </svg>
        </div>
        <span className="mb-0.5 self-end whitespace-nowrap font-mono text-[0.6rem] leading-none tracking-[-0.015rem] uppercase">
          {label}
        </span>
      </div>
    </div>
  );
}

function FlowRight({
  label,
  accent = false,
  className = "",
}: {
  label: string;
  accent?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`hidden w-20 shrink-0 flex-col items-center justify-center gap-1 xl:flex ${
        accent ? "text-accent" : "text-muted"
      } ${className}`}
      aria-hidden
    >
      <span className="whitespace-nowrap font-mono text-[0.55rem] tracking-[-0.015rem] uppercase">
        {label}
      </span>
      <svg viewBox="0 0 72 12" className="h-3 w-[4.5rem]" fill="none" stroke="currentColor" strokeWidth="1.25">
        <path d="M0 6h60" />
        <path d="M56 2l8 4-8 4" fill="currentColor" stroke="none" />
      </svg>
    </div>
  );
}

function FlowAcross({ label }: { label: string }) {
  return (
    <div className="relative mt-2 text-muted xl:-mt-1" aria-hidden>
      <p className="mb-1 max-w-xl font-mono text-[0.6rem] leading-snug tracking-[-0.015rem] uppercase xl:ml-[20%]">
        {label}
      </p>
      {/* Under AI app, across, then up into the Simulation VM column */}
      <svg
        viewBox="0 0 1000 72"
        className="hidden h-[4.5rem] w-full xl:block"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        preserveAspectRatio="none"
      >
        <path d="M300 8v44H930V10" />
        <path d="M924 18l6-14 6 14" fill="currentColor" stroke="none" />
      </svg>
      <svg
        viewBox="0 0 100 28"
        className="h-7 w-full xl:hidden"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        preserveAspectRatio="none"
      >
        <path d="M8 4h80" />
        <path d="M82 0l10 4-10 4" fill="currentColor" stroke="none" />
      </svg>
    </div>
  );
}

function Icon({ kind }: { kind: IconKind }) {
  const accent = kind === "cube-accent";
  const stroke = accent ? "#FF5C00" : "#101010";

  if (kind === "cube" || kind === "cube-accent") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" aria-hidden>
        <polygon points="14,4 24,10 14,16 4,10" fill={accent ? "#e97858" : "#fff"} stroke={stroke} strokeWidth="1.1" />
        <polygon points="4,10 14,16 14,24 4,18" fill={accent ? "#b84828" : "#e7e4e2"} stroke={stroke} strokeWidth="1.1" />
        <polygon points="14,16 24,10 24,18 14,24" fill={accent ? "#FF5C00" : "#f7f6f5"} stroke={stroke} strokeWidth="1.1" />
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
  if (kind === "stack") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <path d="M5 10h18M5 14h18M5 18h18" />
        <rect x="7" y="7" width="14" height="14" fill="#f7f6f5" />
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
  if (kind === "sheet") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <path d="M9 5h8l5 5v13H9V5Z" fill="#f7f6f5" />
        <path d="M17 5v5h5M11 14h8M11 18h6" />
      </svg>
    );
  }
  if (kind === "laptop") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <rect x="6" y="7" width="16" height="11" fill="#f7f6f5" />
        <path d="M4 20h20l-2-2H6l-2 2Z" fill="#e7e4e2" />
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
  if (kind === "cycle") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#FF5C00" strokeWidth="1.2" aria-hidden>
        <path d="M19 13a6 6 0 1 0-1.5 4" />
        <path d="M16 8.5l2.5 2L21 8" />
      </svg>
    );
  }
  if (kind === "key") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <circle cx="11" cy="14" r="4" fill="#f7f6f5" />
        <path d="M14.5 14H22v2.5M19 14v2.5" />
      </svg>
    );
  }
  if (kind === "git") {
    return (
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#101010" strokeWidth="1.2" aria-hidden>
        <circle cx="9" cy="8" r="2.2" fill="#f7f6f5" />
        <circle cx="9" cy="20" r="2.2" fill="#f7f6f5" />
        <circle cx="19" cy="14" r="2.2" fill="#f7f6f5" />
        <path d="M9 10.2v7.6M11 8.8l6.5 4.4M11 19.2l6.5-4.4" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="#FF5C00" strokeWidth="1.2" aria-hidden>
      <rect x="7" y="7" width="14" height="14" fill="#fff5f0" />
      <path d="M10 14h8M14 10v8" />
    </svg>
  );
}

type TipHandlers = {
  infoOn: boolean;
  onShow: (event: ReactMouseEvent, briefId: string) => void;
  onHide: () => void;
};

function tipProps(brief: string, tip: TipHandlers) {
  if (!tip.infoOn || !repoBriefs[brief]) return {};
  return {
    onMouseEnter: (event: ReactMouseEvent) => tip.onShow(event, brief),
    onMouseMove: (event: ReactMouseEvent) => tip.onShow(event, brief),
    onMouseLeave: () => tip.onHide(),
    onClick: (event: ReactMouseEvent) => {
      if (!window.matchMedia("(hover: none)").matches) return;
      event.stopPropagation();
      tip.onShow(event, brief);
    },
  };
}

function ItemRow({
  item,
  tip,
  dimmed = false,
  selected = false,
  onSelect,
}: {
  item: Item;
  tip: TipHandlers;
  dimmed?: boolean;
  selected?: boolean;
  onSelect?: () => void;
}) {
  return (
    <li className={`transition-opacity ${dimmed ? "opacity-30" : "opacity-100"}`}>
      <button
        type="button"
        aria-pressed={selected}
        className={`grid w-full grid-cols-[auto_minmax(0,1fr)] items-start gap-2.5 text-left ${
          item.implemented ? "border border-line bg-sunken px-2 py-2" : "rounded-sm px-1 py-0.5"
        } ${onSelect ? "cursor-pointer hover:bg-sunken/50" : ""} ${
          selected ? "outline outline-1 outline-foreground/40" : ""
        } ${tip.infoOn && repoBriefs[item.brief] ? "cursor-help" : ""}`}
        {...tipProps(item.brief, tip)}
        onClick={(event) => {
          event.stopPropagation();
          onSelect?.();
          if (tip.infoOn && window.matchMedia("(hover: none)").matches) {
            tip.onShow(event, item.brief);
          }
        }}
      >
        {item.icon ? <Icon kind={item.icon} /> : <span className="mt-2 size-1.5 shrink-0 bg-line-strong" />}
        <div className="min-w-0">
          <p
            className={`font-mono text-[0.65rem] tracking-[-0.015rem] uppercase ${
              selected
                ? "text-foreground underline"
                : item.accent
                  ? "text-accent"
                  : item.later || item.missing
                    ? "text-muted"
                    : "text-foreground"
            }`}
          >
            {item.name}
            {item.missing ? " · missing" : item.later ? " · later" : ""}
          </p>
          <p className="mt-0.5 text-[0.75rem] leading-snug text-faint">{item.detail}</p>
          {item.note ? (
            <p className="mt-0.5 text-[0.7rem] leading-snug text-muted">{item.note}</p>
          ) : null}
        </div>
      </button>
    </li>
  );
}

function RepoCard({
  title,
  meta,
  brief,
  items,
  footer,
  tip,
  dimmed = false,
  selected = false,
  onSelectHeader,
  activeFocus = null,
  onSelectItem,
  fill = true,
}: {
  title: string;
  meta: string;
  brief: string;
  items: Item[];
  footer?: string;
  tip: TipHandlers;
  dimmed?: boolean;
  selected?: boolean;
  onSelectHeader?: () => void;
  activeFocus?: string | null;
  onSelectItem?: (id: string) => void;
  fill?: boolean;
}) {
  return (
    <article
      className={`flex min-w-0 flex-col border bg-surface transition-opacity ${
        fill ? "h-full" : "shrink-0"
      } ${selected ? "border-foreground" : "border-line"} ${
        dimmed ? "opacity-30" : "opacity-100"
      }`}
    >
      <button
        type="button"
        aria-pressed={selected}
        className={`border-b border-line px-4 py-3 text-left ${
          onSelectHeader ? "cursor-pointer hover:bg-sunken/50" : ""
        } ${tip.infoOn && repoBriefs[brief] ? "cursor-help" : ""}`}
        {...tipProps(brief, tip)}
        onClick={(event) => {
          event.stopPropagation();
          onSelectHeader?.();
          if (tip.infoOn && window.matchMedia("(hover: none)").matches) {
            tip.onShow(event, brief);
          }
        }}
      >
        <p
          className={`break-words font-mono text-[0.75rem] leading-snug tracking-[-0.015rem] uppercase ${
            selected ? "text-foreground underline" : "text-accent"
          }`}
        >
          {title}
        </p>
        <p className="mt-1 whitespace-pre-line break-words text-xs leading-snug text-faint">{meta}</p>
      </button>
      <ul className="flex flex-1 flex-col gap-3 px-4 py-4">
        {items.map((item) => {
          const itemSelected = activeFocus === item.brief;
          const itemDimmed =
            activeFocus !== null &&
            activeFocus !== item.brief &&
            activeFocus !== brief &&
            !selected;
          return (
            <ItemRow
              key={item.name}
              item={item}
              tip={tip}
              dimmed={itemDimmed}
              selected={itemSelected}
              onSelect={onSelectItem ? () => onSelectItem(item.brief) : undefined}
            />
          );
        })}
      </ul>
      {footer ? (
        <p className="border-t border-line px-4 py-2.5 text-[0.7rem] leading-snug text-muted">{footer}</p>
      ) : null}
    </article>
  );
}

function Tile({
  item,
  tip,
  dimmed = false,
  selected = false,
  onSelect,
}: {
  item: Item;
  tip: TipHandlers;
  dimmed?: boolean;
  selected?: boolean;
  onSelect?: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`min-w-0 overflow-hidden border bg-surface px-2.5 py-2.5 text-left transition-opacity ${
        selected ? "border-foreground" : item.accent ? "border-accent" : "border-line"
      } ${dimmed ? "opacity-30" : "opacity-100"} ${
        onSelect ? "cursor-pointer hover:bg-sunken/40" : ""
      } ${tip.infoOn && repoBriefs[item.brief] ? "cursor-help" : ""}`}
      {...tipProps(item.brief, tip)}
      onClick={(event) => {
        event.stopPropagation();
        onSelect?.();
        if (tip.infoOn && window.matchMedia("(hover: none)").matches) {
          tip.onShow(event, item.brief);
        }
      }}
    >
      <div className="flex min-w-0 items-start gap-2">
        {item.icon ? (
          <span className="mt-0.5 shrink-0 [&_svg]:size-5">
            <Icon kind={item.icon} />
          </span>
        ) : null}
        <div className="min-w-0 flex-1">
          <p
            className={`break-words font-mono text-[0.6rem] leading-snug tracking-[-0.015rem] uppercase ${
              selected ? "text-foreground underline" : item.accent ? "text-accent" : "text-foreground"
            }`}
          >
            {item.name}
          </p>
          <p className="mt-1 break-words text-[0.65rem] leading-snug text-faint">{item.detail}</p>
          {item.note ? (
            <p className="mt-1 break-words text-[0.65rem] leading-snug text-faint">{item.note}</p>
          ) : null}
        </div>
      </div>
    </button>
  );
}

function MachineShell({
  title,
  meta,
  brief,
  accent,
  tag,
  tip,
  children,
  dimmed = false,
  selected = false,
  onSelectHeader,
}: {
  title: string;
  meta: string;
  brief: string;
  accent?: boolean;
  tag?: string;
  tip: TipHandlers;
  children: ReactNode;
  dimmed?: boolean;
  selected?: boolean;
  onSelectHeader?: () => void;
}) {
  return (
    <article
      className={`min-w-0 overflow-hidden border bg-surface transition-opacity ${
        selected ? "border-foreground" : accent ? "border-accent" : "border-line"
      } ${dimmed ? "opacity-30" : "opacity-100"}`}
    >
      <button
        type="button"
        aria-pressed={selected}
        className={`w-full border-b px-3 py-3 text-left sm:px-4 ${
          accent ? "border-accent/40 bg-accent/5" : "border-line"
        } ${onSelectHeader ? "cursor-pointer hover:bg-sunken/40" : ""} ${
          tip.infoOn && repoBriefs[brief] ? "cursor-help" : ""
        }`}
        {...tipProps(brief, tip)}
        onClick={(event) => {
          event.stopPropagation();
          onSelectHeader?.();
          if (tip.infoOn && window.matchMedia("(hover: none)").matches) {
            tip.onShow(event, brief);
          }
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <p
            className={`font-mono text-[0.75rem] tracking-[-0.015rem] uppercase ${
              selected ? "text-foreground underline" : "text-accent"
            }`}
          >
            {title}
          </p>
          {tag ? (
            <span className="shrink-0 font-mono text-[0.6rem] tracking-[-0.015rem] text-accent uppercase">
              {tag}
            </span>
          ) : null}
        </div>
        <p className="mt-1 break-words text-xs leading-snug text-faint">{meta}</p>
      </button>
      {children}
    </article>
  );
}

const platform: Item[] = [
  { name: "Contracts", detail: "Schemas, released as their own package.", icon: "sheet", brief: "contracts", implemented: true },
  { name: "Access", detail: "SSO proxy, chat UI shell.", icon: "lock", brief: "access", implemented: true },
  { name: "Gateway", detail: "Who asks, which agent, policy, routing, budgets.", icon: "cube", brief: "gateway", implemented: true },
  { name: "Agent runtime", detail: "Steps, limits, approvals; an SDK.", icon: "cube-accent", accent: true, brief: "agent-runtime", implemented: true },
  { name: "LLM proxy", detail: "LiteLLM, the only path to models.", icon: "cube", brief: "llm-proxy", implemented: true },
  { name: "Audit", detail: "One log writer for everything.", icon: "sheet", brief: "audit", implemented: true },
  {
    name: "Tools",
    detail: "Shared MCP servers: git, Jira.",
    note: "Hello-module demo tools only; shared git/Jira MCP not built",
    icon: "git",
    missing: true,
    brief: "tools",
  },
  { name: "More tools", detail: "SharePoint, read-only databases.", icon: "stack", later: true, brief: "more-tools" },
  { name: "System", detail: "versions.yaml, Compose, profiles, tests.", icon: "terminal", brief: "system", implemented: true },
  { name: "Devkit", detail: "Core in a box, with the small bank.", icon: "cube", brief: "devkit", implemented: true },
  { name: "Helm chart", detail: "When moving to Kubernetes.", icon: "stack", later: true, brief: "helm" },
];

export const platformImplemented = platform.filter((item) => item.implemented);

const code: Item[] = [
  {
    name: "Engine",
    detail: "OpenCode pinned, plugins.",
    icon: "terminal",
    brief: "engine",
    implemented: true,
  },
  {
    name: "Adapter",
    detail: "OpenCode to the contract.",
    icon: "cube-accent",
    accent: true,
    brief: "adapter",
    implemented: true,
  },
  {
    name: "Runner",
    detail: "One container per task.",
    icon: "cube",
    brief: "runner",
    implemented: true,
  },
  {
    name: "module.yaml",
    detail: "Registers with the gateway.",
    icon: "sheet",
    brief: "module-yaml-code",
    implemented: true,
  },
  {
    name: "Evals",
    detail: "10 real tickets.",
    icon: "cycle",
    brief: "evals-code",
    implemented: true,
  },
  { name: "Checks", detail: "Playwright, Keploy, Strix.", icon: "stack", later: true, brief: "checks" },
  { name: "GitHub app", detail: "Ticket to pull request.", icon: "git", later: true, brief: "github-app" },
];

export const codeImplemented = code.filter((item) => item.implemented);

const data: Item[] = [
  { name: "Catalog", detail: "Tables, descriptions, grants.", icon: "db", brief: "catalog" },
  { name: "SQL agent", detail: "Built on agent runtime; runs each query as the user's group role.", icon: "cube-accent", accent: true, brief: "sql-agent" },
  { name: "module.yaml", detail: "Registers with the gateway.", icon: "sheet", brief: "module-yaml-data" },
  { name: "Evals", detail: "20 questions, correct SQL.", icon: "cycle", brief: "evals-data" },
  { name: "Ingestion", detail: "CDC from core banking.", icon: "stack", later: true, brief: "ingestion" },
  { name: "Workbench", detail: "OpenCode for analysts.", icon: "terminal", later: true, brief: "workbench" },
];

const knowledge: Item[] = [
  { name: "Connectors", detail: "SharePoint first.", icon: "stack", brief: "connectors" },
  { name: "Index", detail: "Text and vectors, with each document's access list cached from the documents API.", icon: "db", brief: "index" },
  { name: "Search agent", detail: "Built on agent runtime.", icon: "cube-accent", accent: true, brief: "search-agent" },
  { name: "module.yaml", detail: "Registers with the gateway.", icon: "sheet", brief: "module-yaml-knowledge" },
  { name: "Evals", detail: "30 questions, right sources.", icon: "cycle", brief: "evals-knowledge" },
  { name: "Graph", detail: "People and activity.", icon: "git", later: true, brief: "graph" },
];

const bankSim: Item[] = [
  {
    name: "Generator",
    detail: "Seeded customers, accounts, scenarios (seed 2026; same seed → same bank).",
    icon: "cycle",
    brief: "generator",
    implemented: true,
  },
  {
    name: "Core-DB",
    detail: "Postgres 16; ~1,000 customers (full) / 200 (small); ~6 months TRY/USD/EUR; schema core.",
    icon: "db",
    brief: "core-db",
    implemented: true,
  },
  {
    name: "Identity",
    detail: "Keycloak realm bank-sim; 40 staff; 10 groups; branch claims; clients air-access, air-connectors, gitea.",
    icon: "key",
    brief: "identity",
    implemented: true,
  },
  {
    name: "Permissions",
    detail: "Group roles in core-db (grp_*); RLS by branch; document access lists; Gitea repo access; air_app + View-as.",
    icon: "lock",
    brief: "permissions",
    implemented: true,
  },
  {
    name: "Documents",
    detail: "~30 policies/procedures/circulars; SharePoint-like API (/sites, /items, /content, /permissions, /delta).",
    icon: "sheet",
    brief: "documents",
    implemented: true,
  },
  {
    name: "Gitea",
    detail: "payments/transfer-service; 10 tickets (PAY-131–139, PAY-142).",
    icon: "git",
    brief: "gitea",
    implemented: true,
  },
  {
    name: "Scenarios",
    detail: "Planted AML/KYC cases: structuring, pass-through, dormant-then-active, limit breach, missing KYC.",
    icon: "stack",
    brief: "scenarios",
    implemented: true,
  },
  {
    name: "Answer keys",
    detail: "What the evals score against (data / knowledge / code); never mounted into agent-facing services.",
    icon: "sheet",
    brief: "answer-keys",
    implemented: true,
  },
  {
    name: "Compose",
    detail: "Small + full profiles (make sim / sim-small / reset / test / viewer).",
    icon: "terminal",
    brief: "compose",
    implemented: true,
  },
];

export const bankSimImplemented = bankSim.filter((item) => item.implemented);

export function PilotRepos() {
  const sectionRef = useRef<HTMLElement>(null);
  const [infoOn, setInfoOn] = useState(false);
  const [tip, setTip] = useState<TipState | null>(null);
  const [activeRepo, setActiveRepo] = useState<string | null>(null);
  const [activeFocus, setActiveFocus] = useState<string | null>(null);
  useInfoShortcut(setInfoOn, () => setTip(null));

  const machineTiles: Record<string, string[]> = {
    "machine-laptops": ["laptops", "ci"],
    "machine-ai-app": [
      "vm-access",
      "vm-gateway",
      "vm-llm-proxy",
      "vm-code",
      "vm-data",
      "vm-knowledge",
    ],
    "machine-gpu": ["chat-code", "reasoning", "embeddings"],
    "machine-sim": [
      "sim-core-db",
      "keycloak",
      "sim-documents",
      "sim-gitea",
      "sim-scenarios",
      "sim-answer-keys",
    ],
  };

  const repoItems: Record<string, string[]> = {
    "air-platform": platform.map((item) => item.brief),
    "air-code": code.map((item) => item.brief),
    "air-data": data.map((item) => item.brief),
    "air-knowledge": knowledge.map((item) => item.brief),
    "air-bank-sim": bankSim.map((item) => item.brief),
  };

  const allMachineFocusIds = [
    ...Object.keys(machineTiles),
    ...Object.values(machineTiles).flat(),
  ];

  function selectRepo(id: string) {
    setActiveRepo((current) => (current === id ? null : id));
    setActiveFocus(null);
    setTip(null);
  }

  function selectFocus(id: string) {
    setActiveFocus((current) => (current === id ? null : id));
    setActiveRepo(null);
    setTip(null);
  }

  function clearIsolation() {
    setActiveRepo(null);
    setActiveFocus(null);
  }

  function repoDimmed(id: string) {
    if (activeRepo !== null) return activeRepo !== id;
    if (!activeFocus) return false;
    if (activeFocus === id) return false;
    if (repoItems[id]?.includes(activeFocus)) return false;
    return true;
  }

  function shellDimmed(machineId: string) {
    if (activeRepo !== null) return true;
    if (!activeFocus) return false;
    if (allMachineFocusIds.includes(activeFocus)) {
      if (activeFocus === machineId) return false;
      if (machineTiles[machineId]?.includes(activeFocus)) return false;
      return true;
    }
    return true;
  }

  function tileDimmed(tileId: string, machineId: string) {
    if (activeRepo !== null) return true;
    if (!activeFocus) return false;
    if (allMachineFocusIds.includes(activeFocus)) {
      if (activeFocus === tileId) return false;
      if (activeFocus === machineId) return false;
      return true;
    }
    return true;
  }

  const restDimmed = activeRepo !== null;
  const chromeDimmed = activeRepo !== null || activeFocus !== null;

  function placeTip(event: { clientX: number; clientY: number }, briefId: string) {
    const brief = repoBriefs[briefId];
    const bounds = sectionRef.current?.getBoundingClientRect();
    if (!brief || !bounds) return null;
    const width = 320;
    const height = 260;
    let x = event.clientX - bounds.left + 14;
    let y = event.clientY - bounds.top + 18;
    if (x + width > bounds.width - 8) x = event.clientX - bounds.left - width - 10;
    if (y + height > bounds.height - 8) y = event.clientY - bounds.top - height - 10;
    return { ...brief, x: Math.max(8, x), y: Math.max(8, y) };
  }

  function showTip(event: ReactMouseEvent, briefId: string) {
    if (!infoOn) return;
    const coarse = window.matchMedia("(hover: none)").matches;
    if (coarse) {
      const next = placeTip(event, briefId);
      if (!next) return;
      setTip((current) => (current?.id === next.id ? null : next));
      return;
    }
    const next = placeTip(event, briefId);
    if (next) setTip(next);
  }

  function hideTip() {
    if (window.matchMedia("(hover: none)").matches) return;
    setTip(null);
  }

  const tipHandlers: TipHandlers = { infoOn, onShow: showTip, onHide: hideTip };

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
          Repositories
        </p>
        <button
          type="button"
          role="switch"
          aria-checked={infoOn}
          aria-keyshortcuts="i"
          aria-label="Show hover details. Press I to toggle."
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

      <div className="mt-10">
        <div className="flex items-baseline gap-3">
          {chromeDimmed ? (
            <button
              type="button"
              onClick={clearIsolation}
              className="shrink-0 font-mono text-[0.6rem] tracking-[-0.015rem] text-muted uppercase hover:text-foreground"
            >
              Clear
            </button>
          ) : null}
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">A. Repos</p>
        </div>

        <div className="mt-4 grid items-stretch gap-4 xl:grid-cols-[minmax(0,3.2fr)_minmax(14rem,1fr)]">
          <div className="order-1 min-w-0">
            <div className="grid gap-4 xl:grid-cols-[minmax(16rem,1fr)_minmax(0,2fr)]">
              <RepoCard
                title="air-platform"
                meta={"Platform team · build 1 · AI app VM\n8 / 11 implemented · 1 missing · 2 later"}
                brief="air-platform"
                items={platform}
                footer="Holds AI-use rules only: who may use which agent, tool approvals, limits, output masking. No copy of data permissions."
                tip={tipHandlers}
                dimmed={repoDimmed("air-platform")}
                selected={activeRepo === "air-platform"}
                onSelectHeader={() => selectRepo("air-platform")}
                activeFocus={activeFocus}
                onSelectItem={selectFocus}
              />

              <div className="relative min-w-0">
                <div
                  className={`mb-2 flex items-center gap-2 text-muted transition-opacity ${
                    restDimmed &&
                    activeRepo !== "air-code" &&
                    activeRepo !== "air-data" &&
                    activeRepo !== "air-knowledge"
                      ? "opacity-30"
                      : ""
                  }`}
                  aria-hidden
                >
                  <span className="hidden h-px grow border-t border-dashed border-line-strong xl:block" />
                  <p className="shrink-0 text-center text-[0.7rem] leading-snug">
                    Contracts package and agent-runtime SDK, pinned in each module
                  </p>
                  <span className="hidden h-px grow border-t border-dashed border-line-strong xl:block" />
                </div>
                <div className="grid grid-cols-1 gap-3 border border-dashed border-line-strong bg-[#f7f6f5]/60 p-3 sm:grid-cols-3 sm:[&>*]:min-w-0">
                  <RepoCard
                    title="air-code"
                    meta={"Team C · build 2 · AI app VM\n5 / 7 implemented · 2 later"}
                    brief="air-code"
                    items={code}
                    tip={tipHandlers}
                    dimmed={repoDimmed("air-code")}
                    selected={activeRepo === "air-code"}
                    onSelectHeader={() => selectRepo("air-code")}
                    activeFocus={activeFocus}
                    onSelectItem={selectFocus}
                  />
                  <RepoCard
                    title="air-data"
                    meta={"Team B · build 3\nAI app VM"}
                    brief="air-data"
                    items={data}
                    tip={tipHandlers}
                    dimmed={repoDimmed("air-data")}
                    selected={activeRepo === "air-data"}
                    onSelectHeader={() => selectRepo("air-data")}
                    activeFocus={activeFocus}
                    onSelectItem={selectFocus}
                  />
                  <RepoCard
                    title="air-knowledge"
                    meta={"Team A · build 3\nAI app VM"}
                    brief="air-knowledge"
                    items={knowledge}
                    tip={tipHandlers}
                    dimmed={repoDimmed("air-knowledge")}
                    selected={activeRepo === "air-knowledge"}
                    onSelectHeader={() => selectRepo("air-knowledge")}
                    activeFocus={activeFocus}
                    onSelectItem={selectFocus}
                  />
                </div>
                <div
                  className={`mt-2 flex flex-col items-center gap-1.5 text-muted transition-opacity ${
                    restDimmed ? "opacity-30" : ""
                  }`}
                  aria-hidden
                >
                  <p className="text-center text-[0.7rem] leading-snug">
                    Each module releases versioned images, pinned in system/versions.yaml
                  </p>
                  <div className="flex h-9 flex-col items-center">
                    <span className="w-px grow bg-line-strong" />
                    <svg viewBox="0 0 12 10" className="size-2.5 shrink-0" fill="currentColor">
                      <path d="M6 10 0 0h12Z" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 xl:hidden">
              <RepoCard
                title="air-bank-sim"
                meta={"Delivery · simulation VM, laptops, CI\n9 / 9 implemented"}
                brief="air-bank-sim"
                items={bankSim}
                footer="Outside the platform: plays the bank and owns who may see what. Also: records viewer; db/apply_permissions.sh; public deploy under the-air-bank.com (viewer / auth / git / docs)."
                tip={tipHandlers}
                dimmed={repoDimmed("air-bank-sim")}
                selected={activeRepo === "air-bank-sim"}
                onSelectHeader={() => selectRepo("air-bank-sim")}
                activeFocus={activeFocus}
                onSelectItem={selectFocus}
              />
            </div>

            <div
              className={`mt-4 border border-line bg-sunken px-4 py-4 transition-opacity ${
                chromeDimmed &&
                activeFocus !== "deployments" &&
                activeFocus !== "bank-x" &&
                activeFocus !== "bank-y"
                  ? "opacity-30"
                  : ""
              }`}
            >
              <button
                type="button"
                aria-pressed={activeFocus === "deployments"}
                className={`flex w-full flex-wrap items-start justify-between gap-3 text-left ${
                  tipHandlers.infoOn ? "cursor-help" : "cursor-pointer"
                } ${activeFocus === "deployments" ? "outline outline-1 outline-foreground/40" : ""}`}
                {...tipProps("deployments", tipHandlers)}
                onClick={(event) => {
                  event.stopPropagation();
                  selectFocus("deployments");
                  if (tipHandlers.infoOn && window.matchMedia("(hover: none)").matches) {
                    tipHandlers.onShow(event, "deployments");
                  }
                }}
              >
                <div>
                  <p
                    className={`font-mono text-[0.75rem] tracking-[-0.015rem] uppercase ${
                      activeFocus === "deployments" ? "text-foreground underline" : "text-accent"
                    }`}
                  >
                    Deployments
                  </p>
                  <p className="mt-1 text-xs text-faint">Per bank · delivery team, no source code</p>
                </div>
                <p className="font-mono text-[0.65rem] tracking-[-0.015rem] text-muted uppercase">
                  From air-platform system /
                  <span className="text-accent"> versions.yaml</span>
                </p>
              </button>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  aria-pressed={activeFocus === "bank-x"}
                  className={`flex items-start gap-3 border bg-surface px-4 py-3 text-left transition-opacity ${
                    activeFocus === "bank-x"
                      ? "border-foreground outline outline-1 outline-foreground/40"
                      : "border-accent"
                  } ${
                    activeFocus !== null &&
                    activeFocus !== "bank-x" &&
                    activeFocus !== "deployments"
                      ? "opacity-30"
                      : ""
                  } ${tipHandlers.infoOn ? "cursor-help" : "cursor-pointer"}`}
                  {...tipProps("bank-x", tipHandlers)}
                  onClick={(event) => {
                    event.stopPropagation();
                    selectFocus("bank-x");
                    if (tipHandlers.infoOn && window.matchMedia("(hover: none)").matches) {
                      tipHandlers.onShow(event, "bank-x");
                    }
                  }}
                >
                  <Icon kind="cube-accent" />
                  <div>
                    <p
                      className={`font-mono text-[0.7rem] tracking-[-0.015rem] uppercase ${
                        activeFocus === "bank-x" ? "text-foreground underline" : "text-accent"
                      }`}
                    >
                      Bank X
                    </p>
                    <p className="mt-1 text-sm text-faint">Profile: code only · policies · values</p>
                  </div>
                </button>
                <button
                  type="button"
                  aria-pressed={activeFocus === "bank-y"}
                  className={`flex items-start gap-3 border bg-surface px-4 py-3 text-left transition-opacity ${
                    activeFocus === "bank-y"
                      ? "border-foreground outline outline-1 outline-foreground/40"
                      : "border-line"
                  } ${
                    activeFocus !== null &&
                    activeFocus !== "bank-y" &&
                    activeFocus !== "deployments"
                      ? "opacity-30"
                      : ""
                  } ${tipHandlers.infoOn ? "cursor-help" : "cursor-pointer"}`}
                  {...tipProps("bank-y", tipHandlers)}
                  onClick={(event) => {
                    event.stopPropagation();
                    selectFocus("bank-y");
                    if (tipHandlers.infoOn && window.matchMedia("(hover: none)").matches) {
                      tipHandlers.onShow(event, "bank-y");
                    }
                  }}
                >
                  <Icon kind="cube" />
                  <div>
                    <p
                      className={`font-mono text-[0.7rem] tracking-[-0.015rem] uppercase ${
                        activeFocus === "bank-y" ? "text-foreground underline" : "text-muted"
                      }`}
                    >
                      Bank Y · later
                    </p>
                    <p className="mt-1 text-sm text-faint">Profile: all three</p>
                  </div>
                </button>
              </div>
            </div>

            <div className={`transition-opacity ${chromeDimmed ? "opacity-30" : ""}`}>
              <div className="grid gap-0 xl:grid-cols-[minmax(10rem,0.8fr)_minmax(0,2.4fr)]">
                <div className="hidden xl:block" />
                <div className="flex justify-center xl:justify-start xl:pl-[18%]">
                  <FlowDown label="installs pinned releases" accent long />
                </div>
              </div>
            </div>

            <div className="mt-0">
              <p
                className={`font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase transition-opacity ${
                  restDimmed ? "opacity-30" : ""
                }`}
              >
                B. Machines
              </p>

              <div className="mt-4 grid items-stretch gap-4 xl:grid-cols-[minmax(10rem,0.8fr)_minmax(0,2.4fr)]">
                <MachineShell
                  title="Laptops & CI"
                  meta="Local and pipeline"
                  brief="laptops"
                  tip={tipHandlers}
                  dimmed={shellDimmed("machine-laptops")}
                  selected={activeFocus === "machine-laptops"}
                  onSelectHeader={() => selectFocus("machine-laptops")}
                >
                  <div className="grid gap-2 p-3">
                    <Tile
                      item={{ name: "Laptops", detail: "Devkit with the small bank.", icon: "laptop", brief: "laptops" }}
                      tip={tipHandlers}
                      dimmed={tileDimmed("laptops", "machine-laptops")}
                      selected={activeFocus === "laptops"}
                      onSelect={() => selectFocus("laptops")}
                    />
                    <Tile
                      item={{ name: "CI", detail: "Fresh bank for each eval run.", icon: "cycle", brief: "ci" }}
                      tip={tipHandlers}
                      dimmed={tileDimmed("ci", "machine-laptops")}
                      selected={activeFocus === "ci"}
                      onSelect={() => selectFocus("ci")}
                    />
                  </div>
                </MachineShell>

                <div className="grid min-w-0 items-stretch gap-3 xl:grid-cols-[minmax(0,1.45fr)_auto_minmax(10rem,0.9fr)]">
                  <MachineShell
                    title="AI app VM"
                    meta="Compose · core and modules · installs pinned releases"
                    brief="ai-app-vm"
                    accent
                    tip={tipHandlers}
                    dimmed={shellDimmed("machine-ai-app")}
                    selected={activeFocus === "machine-ai-app"}
                    onSelectHeader={() => selectFocus("machine-ai-app")}
                  >
                    <div className="grid gap-2 p-3">
                      <div className="grid grid-cols-1 gap-2 min-[880px]:grid-cols-3">
                        <Tile item={{ name: "Access", detail: "SSO and chat shell.", icon: "lock", accent: true, brief: "vm-access" }} tip={tipHandlers} dimmed={tileDimmed("vm-access", "machine-ai-app")} selected={activeFocus === "vm-access"} onSelect={() => selectFocus("vm-access")} />
                        <Tile item={{ name: "Gateway", detail: "Policy, route, budget.", icon: "cube-accent", accent: true, brief: "vm-gateway" }} tip={tipHandlers} dimmed={tileDimmed("vm-gateway", "machine-ai-app")} selected={activeFocus === "vm-gateway"} onSelect={() => selectFocus("vm-gateway")} />
                        <Tile item={{ name: "LLM proxy", detail: "Only path to models.", icon: "cube-accent", accent: true, brief: "vm-llm-proxy" }} tip={tipHandlers} dimmed={tileDimmed("vm-llm-proxy", "machine-ai-app")} selected={activeFocus === "vm-llm-proxy"} onSelect={() => selectFocus("vm-llm-proxy")} />
                      </div>
                      <div className="grid grid-cols-1 gap-2 min-[880px]:grid-cols-3">
                        <Tile item={{ name: "Code", detail: "air-code module.", icon: "cube", brief: "vm-code" }} tip={tipHandlers} dimmed={tileDimmed("vm-code", "machine-ai-app")} selected={activeFocus === "vm-code"} onSelect={() => selectFocus("vm-code")} />
                        <Tile item={{ name: "Data", detail: "air-data module.", icon: "cube", brief: "vm-data" }} tip={tipHandlers} dimmed={tileDimmed("vm-data", "machine-ai-app")} selected={activeFocus === "vm-data"} onSelect={() => selectFocus("vm-data")} />
                        <Tile item={{ name: "Knowledge", detail: "air-knowledge module.", icon: "cube", brief: "vm-knowledge" }} tip={tipHandlers} dimmed={tileDimmed("vm-knowledge", "machine-ai-app")} selected={activeFocus === "vm-knowledge"} onSelect={() => selectFocus("vm-knowledge")} />
                      </div>
                    </div>
                  </MachineShell>

                  <div className={`transition-opacity ${chromeDimmed ? "opacity-30" : ""}`}>
                    <FlowRight label="proxy only" accent className="self-center px-1" />
                  </div>
                  <div className={`xl:hidden transition-opacity ${chromeDimmed ? "opacity-30" : ""}`}>
                    <FlowDown label="proxy only" accent />
                  </div>

                  <MachineShell
                    title="GPU server"
                    meta="vLLM · offline · models · proxy only"
                    brief="gpu-server"
                    tip={tipHandlers}
                    dimmed={shellDimmed("machine-gpu")}
                    selected={activeFocus === "machine-gpu"}
                    onSelectHeader={() => selectFocus("machine-gpu")}
                  >
                    <div className="grid gap-2 p-3">
                      <Tile item={{ name: "Chat, code", detail: "General model.", icon: "chip", accent: true, brief: "chat-code" }} tip={tipHandlers} dimmed={tileDimmed("chat-code", "machine-gpu")} selected={activeFocus === "chat-code"} onSelect={() => selectFocus("chat-code")} />
                      <Tile item={{ name: "Reasoning", detail: "Compliance, SQL.", icon: "chip", accent: true, brief: "reasoning" }} tip={tipHandlers} dimmed={tileDimmed("reasoning", "machine-gpu")} selected={activeFocus === "reasoning"} onSelect={() => selectFocus("reasoning")} />
                      <Tile item={{ name: "Embeddings", detail: "Plus reranker.", icon: "chip", accent: true, brief: "embeddings" }} tip={tipHandlers} dimmed={tileDimmed("embeddings", "machine-gpu")} selected={activeFocus === "embeddings"} onSelect={() => selectFocus("embeddings")} />
                    </div>
                  </MachineShell>
                </div>
              </div>
            </div>
          </div>

          <div className="order-2 hidden h-full min-w-0 flex-col xl:flex">
            <RepoCard
              title="air-bank-sim"
              meta={"Delivery · simulation VM, laptops, CI\n9 / 9 implemented"}
              brief="air-bank-sim"
              items={bankSim}
              footer="Outside the platform: plays the bank and owns who may see what. Also: records viewer; db/apply_permissions.sh; public deploy under the-air-bank.com (viewer / auth / git / docs)."
              tip={tipHandlers}
              dimmed={repoDimmed("air-bank-sim")}
              selected={activeRepo === "air-bank-sim"}
              onSelectHeader={() => selectRepo("air-bank-sim")}
              activeFocus={activeFocus}
              onSelectItem={selectFocus}
              fill={false}
            />
            <div
              className={`flex min-h-24 flex-1 flex-col transition-opacity ${
                chromeDimmed ? "opacity-30" : ""
              }`}
            >
              <FlowDown label="make sim" tall />
            </div>
            <MachineShell
              title="Simulation VM"
              meta="8 vCPU · 32 GB · no GPU · outside the platform: plays the bank"
              brief="simulation-vm"
              tag="Source of access"
              tip={tipHandlers}
              dimmed={shellDimmed("machine-sim")}
              selected={activeFocus === "machine-sim"}
              onSelectHeader={() => selectFocus("machine-sim")}
            >
              <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-2">
                <Tile item={{ name: "Core-DB", detail: "Customers, transactions.", note: "Group roles; branch staff see own branch; national IDs for KYC only.", icon: "db", brief: "sim-core-db" }} tip={tipHandlers} dimmed={tileDimmed("sim-core-db", "machine-sim")} selected={activeFocus === "sim-core-db"} onSelect={() => selectFocus("sim-core-db")} />
                <Tile item={{ name: "Keycloak", detail: "Staff, groups, branches.", note: "Source of users, groups and branch.", icon: "key", brief: "keycloak" }} tip={tipHandlers} dimmed={tileDimmed("keycloak", "machine-sim")} selected={activeFocus === "keycloak"} onSelect={() => selectFocus("keycloak")} />
                <Tile item={{ name: "Documents", detail: "Policies.", note: "Access list per document; hidden documents answer not found.", icon: "sheet", brief: "sim-documents" }} tip={tipHandlers} dimmed={tileDimmed("sim-documents", "machine-sim")} selected={activeFocus === "sim-documents"} onSelect={() => selectFocus("sim-documents")} />
                <Tile item={{ name: "Gitea", detail: "Repos and tickets.", note: "Read and write per repo; air-code bot writes, people approve.", icon: "git", brief: "sim-gitea" }} tip={tipHandlers} dimmed={tileDimmed("sim-gitea", "machine-sim")} selected={activeFocus === "sim-gitea"} onSelect={() => selectFocus("sim-gitea")} />
                <Tile item={{ name: "Scenarios", detail: "Planted cases.", icon: "stack", brief: "sim-scenarios" }} tip={tipHandlers} dimmed={tileDimmed("sim-scenarios", "machine-sim")} selected={activeFocus === "sim-scenarios"} onSelect={() => selectFocus("sim-scenarios")} />
                <Tile item={{ name: "Answer keys", detail: "Eval scoring.", note: "Never reachable by agents.", icon: "sheet", brief: "sim-answer-keys" }} tip={tipHandlers} dimmed={tileDimmed("sim-answer-keys", "machine-sim")} selected={activeFocus === "sim-answer-keys"} onSelect={() => selectFocus("sim-answer-keys")} />
              </div>
            </MachineShell>
          </div>

          <div className="order-3 xl:hidden">
            <div className={`transition-opacity ${chromeDimmed ? "opacity-30" : ""}`}>
              <FlowDown label="make sim" long />
            </div>
            <MachineShell
              title="Simulation VM"
              meta="8 vCPU · 32 GB · no GPU · outside the platform: plays the bank"
              brief="simulation-vm"
              tag="Source of access"
              tip={tipHandlers}
              dimmed={shellDimmed("machine-sim")}
              selected={activeFocus === "machine-sim"}
              onSelectHeader={() => selectFocus("machine-sim")}
            >
              <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-2">
                <Tile item={{ name: "Core-DB", detail: "Customers, transactions.", note: "Group roles; branch staff see own branch; national IDs for KYC only.", icon: "db", brief: "sim-core-db" }} tip={tipHandlers} dimmed={tileDimmed("sim-core-db", "machine-sim")} selected={activeFocus === "sim-core-db"} onSelect={() => selectFocus("sim-core-db")} />
                <Tile item={{ name: "Keycloak", detail: "Staff, groups, branches.", note: "Source of users, groups and branch.", icon: "key", brief: "keycloak" }} tip={tipHandlers} dimmed={tileDimmed("keycloak", "machine-sim")} selected={activeFocus === "keycloak"} onSelect={() => selectFocus("keycloak")} />
                <Tile item={{ name: "Documents", detail: "Policies.", note: "Access list per document; hidden documents answer not found.", icon: "sheet", brief: "sim-documents" }} tip={tipHandlers} dimmed={tileDimmed("sim-documents", "machine-sim")} selected={activeFocus === "sim-documents"} onSelect={() => selectFocus("sim-documents")} />
                <Tile item={{ name: "Gitea", detail: "Repos and tickets.", note: "Read and write per repo; air-code bot writes, people approve.", icon: "git", brief: "sim-gitea" }} tip={tipHandlers} dimmed={tileDimmed("sim-gitea", "machine-sim")} selected={activeFocus === "sim-gitea"} onSelect={() => selectFocus("sim-gitea")} />
                <Tile item={{ name: "Scenarios", detail: "Planted cases.", icon: "stack", brief: "sim-scenarios" }} tip={tipHandlers} dimmed={tileDimmed("sim-scenarios", "machine-sim")} selected={activeFocus === "sim-scenarios"} onSelect={() => selectFocus("sim-scenarios")} />
                <Tile item={{ name: "Answer keys", detail: "Eval scoring.", note: "Never reachable by agents.", icon: "sheet", brief: "sim-answer-keys" }} tip={tipHandlers} dimmed={tileDimmed("sim-answer-keys", "machine-sim")} selected={activeFocus === "sim-answer-keys"} onSelect={() => selectFocus("sim-answer-keys")} />
              </div>
            </MachineShell>
          </div>

          <div
            className={`order-4 xl:col-span-2 transition-opacity ${chromeDimmed ? "opacity-30" : ""}`}
          >
            <FlowAcross label="SSO, MCP tools and connectors · every call carries the user's token · the bank system decides" />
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
          {tip.owner ? <p className="mt-1.5 text-[0.7rem] leading-snug text-muted">{tip.owner}</p> : null}
          <p className="mt-2 text-sm leading-snug">{tip.means}</p>
          {tip.how ? (
            <>
              <p className="mt-2 font-mono text-[0.6rem] tracking-[-0.015rem] text-muted uppercase">How</p>
              <p className="mt-1 text-[0.7rem] leading-snug text-faint">{tip.how}</p>
            </>
          ) : null}
          {tip.days ? (
            <>
              <p className="mt-2 font-mono text-[0.6rem] tracking-[-0.015rem] text-muted uppercase">
                10 days
              </p>
              <p className="mt-1 text-[0.7rem] leading-snug text-faint">{tip.days}</p>
            </>
          ) : null}
          {tip.later ? (
            <>
              <p className="mt-2 font-mono text-[0.6rem] tracking-[-0.015rem] text-accent uppercase">
                Later
              </p>
              <p className="mt-1 text-[0.7rem] leading-snug text-faint">{tip.later}</p>
            </>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function StaticItemRow({ item }: { item: Item }) {
  return (
    <li
      className={`grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2.5 ${
        item.implemented ? "border border-line bg-sunken px-2 py-2" : "px-1 py-0.5"
      }`}
    >
      {item.icon ? <Icon kind={item.icon} /> : <span className="mt-2 size-1.5 shrink-0 bg-line-strong" />}
      <div className="min-w-0">
        <p
          className={`font-mono text-[0.65rem] tracking-[-0.015rem] uppercase ${
            item.accent ? "text-accent" : item.later || item.missing ? "text-muted" : "text-foreground"
          }`}
        >
          {item.name}
          {item.missing ? " · missing" : item.later ? " · later" : ""}
        </p>
        <p className="mt-0.5 text-[0.75rem] leading-snug text-faint">{item.detail}</p>
        {item.note ? <p className="mt-0.5 text-[0.7rem] leading-snug text-muted">{item.note}</p> : null}
      </div>
    </li>
  );
}

function StaticRepoCard({
  title,
  meta,
  items,
  footer,
  fill = true,
}: {
  title: string;
  meta: string;
  items: Item[];
  footer?: string;
  fill?: boolean;
}) {
  return (
    <article
      className={`flex min-w-0 flex-col border border-line bg-surface ${fill ? "h-full" : "shrink-0"}`}
    >
      <div className="border-b border-line px-4 py-3">
        <p className="break-words font-mono text-[0.75rem] leading-snug tracking-[-0.015rem] text-accent uppercase">
          {title}
        </p>
        <p className="mt-1 whitespace-pre-line break-words text-xs leading-snug text-faint">{meta}</p>
      </div>
      <ul className="flex flex-1 flex-col gap-3 px-4 py-4">
        {items.map((item) => (
          <StaticItemRow key={item.brief} item={item} />
        ))}
      </ul>
      {footer ? (
        <p className="border-t border-line px-4 py-2.5 text-[0.7rem] leading-snug text-muted">{footer}</p>
      ) : null}
    </article>
  );
}

export function PilotImplemented() {
  return (
    <section className="min-w-0 border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
      <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
        <span className="size-1.5 bg-accent" aria-hidden />
        Implemented
      </p>
      <p className="mt-2 max-w-3xl text-sm leading-snug text-faint">
        Same repos layout. Grey boxes mark components that are implemented.
      </p>

      <div className="mt-8">
        <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">A. Repos</p>

        <div className="mt-4 grid items-stretch gap-4 xl:grid-cols-[minmax(0,3.2fr)_minmax(14rem,1fr)]">
          <div className="order-1 min-w-0">
            <div className="grid gap-4 xl:grid-cols-[minmax(16rem,1fr)_minmax(0,2fr)]">
              <StaticRepoCard
                title="air-platform"
                meta={"Platform team · build 1 · AI app VM\n8 / 11 implemented · 1 missing · 2 later"}
                items={platform}
                footer="Holds AI-use rules only: who may use which agent, tool approvals, limits, output masking. No copy of data permissions."
              />

              <div className="relative min-w-0">
                <div className="mb-2 flex items-center gap-2 text-muted" aria-hidden>
                  <span className="hidden h-px grow border-t border-dashed border-line-strong xl:block" />
                  <p className="shrink-0 text-center text-[0.7rem] leading-snug">
                    Contracts package and agent-runtime SDK, pinned in each module
                  </p>
                  <span className="hidden h-px grow border-t border-dashed border-line-strong xl:block" />
                </div>
                <div className="grid grid-cols-1 gap-3 border border-dashed border-line-strong bg-[#f7f6f5]/60 p-3 sm:grid-cols-3 sm:[&>*]:min-w-0">
                  <StaticRepoCard
                    title="air-code"
                    meta={"Team C · build 2 · AI app VM\n5 / 7 implemented · 2 later"}
                    items={code}
                  />
                  <StaticRepoCard title="air-data" meta={"Team B · build 3\nAI app VM"} items={data} />
                  <StaticRepoCard
                    title="air-knowledge"
                    meta={"Team A · build 3\nAI app VM"}
                    items={knowledge}
                  />
                </div>
                <div className="mt-2 flex flex-col items-center gap-1.5 text-muted" aria-hidden>
                  <p className="text-center text-[0.7rem] leading-snug">
                    Each module releases versioned images, pinned in system/versions.yaml
                  </p>
                  <div className="flex h-9 flex-col items-center">
                    <span className="w-px grow bg-line-strong" />
                    <svg viewBox="0 0 12 10" className="size-2.5 shrink-0" fill="currentColor">
                      <path d="M6 10 0 0h12Z" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 xl:hidden">
              <StaticRepoCard
                title="air-bank-sim"
                meta={"Delivery · simulation VM, laptops, CI\n9 / 9 implemented"}
                items={bankSim}
                footer="Outside the platform: plays the bank and owns who may see what. Also: records viewer; db/apply_permissions.sh; public deploy under the-air-bank.com (viewer / auth / git / docs)."
              />
            </div>
          </div>

          <div className="order-2 hidden h-full min-w-0 xl:block">
            <StaticRepoCard
              title="air-bank-sim"
              meta={"Delivery · simulation VM, laptops, CI\n9 / 9 implemented"}
              items={bankSim}
              footer="Outside the platform: plays the bank and owns who may see what. Also: records viewer; db/apply_permissions.sh; public deploy under the-air-bank.com (viewer / auth / git / docs)."
              fill={false}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
