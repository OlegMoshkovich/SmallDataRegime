"use client";

import {
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { repoBriefs, type RepoBrief } from "@/lib/pilot-repos-briefs";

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
};

type TipState = RepoBrief & { x: number; y: number };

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

function ItemRow({ item, tip }: { item: Item; tip: TipHandlers }) {
  return (
    <li
      className={`grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2.5 ${
        tip.infoOn && repoBriefs[item.brief] ? "cursor-help" : ""
      }`}
      {...tipProps(item.brief, tip)}
    >
      {item.icon ? <Icon kind={item.icon} /> : <span className="mt-2 size-1.5 shrink-0 bg-line-strong" />}
      <div className="min-w-0">
        <p
          className={`font-mono text-[0.65rem] tracking-[-0.015rem] uppercase ${
            item.accent ? "text-accent" : item.later ? "text-muted" : "text-foreground"
          }`}
        >
          {item.name}
          {item.later ? " · later" : ""}
        </p>
        <p className="mt-0.5 text-[0.75rem] leading-snug text-faint">{item.detail}</p>
      </div>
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
}: {
  title: string;
  meta: string;
  brief: string;
  items: Item[];
  footer?: string;
  tip: TipHandlers;
}) {
  return (
    <article className="flex h-full flex-col border border-line bg-surface">
      <div
        className={`border-b border-line px-4 py-3 ${
          tip.infoOn && repoBriefs[brief] ? "cursor-help" : ""
        }`}
        {...tipProps(brief, tip)}
      >
        <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">{title}</p>
        <p className="mt-1 text-xs text-faint">{meta}</p>
      </div>
      <ul className="flex flex-1 flex-col gap-3 px-4 py-4">
        {items.map((item) => (
          <ItemRow key={item.name} item={item} tip={tip} />
        ))}
      </ul>
      {footer ? (
        <p className="border-t border-line px-4 py-2.5 text-[0.7rem] leading-snug text-muted">{footer}</p>
      ) : null}
    </article>
  );
}

function Tile({ item, tip }: { item: Item; tip: TipHandlers }) {
  return (
    <div
      className={`border bg-surface px-3 py-3 ${item.accent ? "border-accent" : "border-line"} ${
        tip.infoOn && repoBriefs[item.brief] ? "cursor-help" : ""
      }`}
      {...tipProps(item.brief, tip)}
    >
      <div className="flex items-start gap-2.5">
        {item.icon ? <Icon kind={item.icon} /> : null}
        <div className="min-w-0">
          <p
            className={`font-mono text-[0.65rem] tracking-[-0.015rem] uppercase ${
              item.accent ? "text-accent" : "text-foreground"
            }`}
          >
            {item.name}
          </p>
          <p className="mt-1 text-[0.7rem] leading-snug text-faint">{item.detail}</p>
        </div>
      </div>
    </div>
  );
}

function MachineShell({
  title,
  meta,
  brief,
  accent,
  tip,
  children,
}: {
  title: string;
  meta: string;
  brief: string;
  accent?: boolean;
  tip: TipHandlers;
  children: ReactNode;
}) {
  return (
    <article className={`border bg-surface ${accent ? "border-accent" : "border-line"}`}>
      <div
        className={`border-b px-4 py-3 ${
          accent ? "border-accent/40 bg-accent/5" : "border-line"
        } ${tip.infoOn && repoBriefs[brief] ? "cursor-help" : ""}`}
        {...tipProps(brief, tip)}
      >
        <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">{title}</p>
        <p className="mt-1 text-xs text-faint">{meta}</p>
      </div>
      {children}
    </article>
  );
}

const platform: Item[] = [
  { name: "Contracts", detail: "Schemas, released as their own package.", icon: "sheet", brief: "contracts" },
  { name: "Access", detail: "SSO proxy, chat UI shell.", icon: "lock", brief: "access" },
  { name: "Gateway", detail: "Who asks, policy, routing, budgets.", icon: "cube-accent", accent: true, brief: "gateway" },
  { name: "Agent runtime", detail: "Steps, limits, approvals; an SDK.", icon: "cycle", brief: "agent-runtime" },
  { name: "LLM proxy", detail: "LiteLLM, the only path to models.", icon: "cube-accent", accent: true, brief: "llm-proxy" },
  { name: "Audit", detail: "One log writer for everything.", icon: "sheet", brief: "audit" },
  { name: "Tools", detail: "Shared MCP servers: git, Jira.", icon: "git", brief: "tools" },
  { name: "More tools", detail: "SharePoint, read-only databases.", icon: "stack", later: true, brief: "more-tools" },
  { name: "System", detail: "versions.yaml, Compose, profiles, tests.", icon: "terminal", brief: "system" },
  { name: "Devkit", detail: "Core in a box, with the small bank.", icon: "cube", brief: "devkit" },
  { name: "Helm chart", detail: "When moving to Kubernetes.", icon: "stack", later: true, brief: "helm" },
];

const code: Item[] = [
  { name: "Engine", detail: "OpenCode pinned, plugins.", icon: "terminal", brief: "engine" },
  { name: "Adapter", detail: "OpenCode to the contract.", icon: "cube-accent", accent: true, brief: "adapter" },
  { name: "Runner", detail: "One container per task.", icon: "cube", brief: "runner" },
  { name: "module.yaml", detail: "Registers with the gateway.", icon: "sheet", brief: "module-yaml-code" },
  { name: "Evals", detail: "10 real tickets.", icon: "cycle", brief: "evals-code" },
  { name: "Checks", detail: "Playwright, Keploy, Strix.", icon: "stack", later: true, brief: "checks" },
  { name: "GitHub app", detail: "Ticket to pull request.", icon: "git", later: true, brief: "github-app" },
];

const data: Item[] = [
  { name: "Catalog", detail: "Tables, descriptions, grants.", icon: "db", brief: "catalog" },
  { name: "SQL agent", detail: "Built on agent runtime.", icon: "cube-accent", accent: true, brief: "sql-agent" },
  { name: "module.yaml", detail: "Registers with the gateway.", icon: "sheet", brief: "module-yaml-data" },
  { name: "Evals", detail: "20 questions, correct SQL.", icon: "cycle", brief: "evals-data" },
  { name: "Ingestion", detail: "CDC from core banking.", icon: "stack", later: true, brief: "ingestion" },
  { name: "Workbench", detail: "OpenCode for analysts.", icon: "terminal", later: true, brief: "workbench" },
];

const knowledge: Item[] = [
  { name: "Connectors", detail: "SharePoint first.", icon: "stack", brief: "connectors" },
  { name: "Index", detail: "Text and vectors.", icon: "db", brief: "index" },
  { name: "Search agent", detail: "Built on agent runtime.", icon: "cube-accent", accent: true, brief: "search-agent" },
  { name: "module.yaml", detail: "Registers with the gateway.", icon: "sheet", brief: "module-yaml-knowledge" },
  { name: "Evals", detail: "30 questions, right sources.", icon: "cycle", brief: "evals-knowledge" },
  { name: "Graph", detail: "People and activity.", icon: "git", later: true, brief: "graph" },
];

const bankSim: Item[] = [
  { name: "Generator", detail: "Seeded customers, accounts, scenarios.", icon: "cycle", brief: "generator" },
  { name: "Core-DB", detail: "1,000 customers, 6 months, TRY.", icon: "db", brief: "core-db" },
  { name: "Identity", detail: "Keycloak staff, groups, branches.", icon: "key", brief: "identity" },
  { name: "Documents", detail: "About 30 policies, SharePoint-like API.", icon: "sheet", brief: "documents" },
  { name: "Gitea", detail: "Payments repo, 10 tickets.", icon: "git", brief: "gitea" },
  { name: "Scenarios", detail: "Planted AML and KYC cases.", icon: "stack", brief: "scenarios" },
  { name: "Answer keys", detail: "What the evals score against.", icon: "sheet", brief: "answer-keys" },
  { name: "Compose", detail: "Small and full profiles.", icon: "terminal", brief: "compose" },
];

export function PilotRepos() {
  const sectionRef = useRef<HTMLElement>(null);
  const [infoOn, setInfoOn] = useState(false);
  const [tip, setTip] = useState<TipState | null>(null);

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
          aria-label="Show hover details"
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
            Info
          </span>
        </button>
      </div>

      <p className="mt-5 max-w-3xl text-base leading-relaxed text-faint">
        Six repos and three machines: the platform, its modules and the simulated bank. How the
        repos map to the machines that run the pilot. Orange marks shared control and the release
        path. Turn on Info and hover a component for the full brief.
      </p>

      <div className="mt-10">
        <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">A. Repos</p>

        <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(16rem,1.05fr)_minmax(0,2.1fr)_minmax(14rem,1fr)]">
          <RepoCard
            title="air-platform"
            meta="Platform team · build 1 · AI app VM"
            brief="air-platform"
            items={platform}
            tip={tipHandlers}
          />

          <div className="min-w-0">
            <p className="mb-2 text-center text-[0.7rem] leading-snug text-muted">
              Contracts package and agent-runtime SDK, pinned in each module
            </p>
            <div className="grid gap-3 border border-dashed border-line-strong bg-[#f7f6f5]/60 p-3 sm:grid-cols-3">
              <RepoCard title="air-code" meta="Team C · build 2 · AI app VM" brief="air-code" items={code} tip={tipHandlers} />
              <RepoCard title="air-data" meta="Team B · build 3 · AI app VM" brief="air-data" items={data} tip={tipHandlers} />
              <RepoCard
                title="air-knowledge"
                meta="Team A · build 3 · AI app VM"
                brief="air-knowledge"
                items={knowledge}
                tip={tipHandlers}
              />
            </div>
            <p className="mt-2 text-center text-[0.7rem] leading-snug text-muted">
              Each module releases versioned images, pinned in system/versions.yaml →
            </p>
          </div>

          <RepoCard
            title="air-bank-sim"
            meta="Delivery · day 0 to 1 · simulation VM, laptops, CI"
            brief="air-bank-sim"
            items={bankSim}
            footer="Outside the platform: plays the bank."
            tip={tipHandlers}
          />
        </div>

        <div className="mt-4 border border-line bg-sunken px-4 py-4">
          <div
            className={`flex flex-wrap items-start justify-between gap-3 ${
              tipHandlers.infoOn ? "cursor-help" : ""
            }`}
            {...tipProps("deployments", tipHandlers)}
          >
            <div>
              <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
                Deployments
              </p>
              <p className="mt-1 text-xs text-faint">Per bank · delivery team, no source code</p>
            </div>
            <p className="font-mono text-[0.65rem] tracking-[-0.015rem] text-muted uppercase">
              From air-platform system /
              <span className="text-accent"> versions.yaml</span>
            </p>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div
              className={`flex items-start gap-3 border border-accent bg-surface px-4 py-3 ${
                tipHandlers.infoOn ? "cursor-help" : ""
              }`}
              {...tipProps("bank-x", tipHandlers)}
            >
              <Icon kind="cube-accent" />
              <div>
                <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-accent uppercase">Bank X</p>
                <p className="mt-1 text-sm text-faint">Profile: code only · policies · values</p>
              </div>
            </div>
            <div
              className={`flex items-start gap-3 border border-line bg-surface px-4 py-3 ${
                tipHandlers.infoOn ? "cursor-help" : ""
              }`}
              {...tipProps("bank-y", tipHandlers)}
            >
              <Icon kind="cube" />
              <div>
                <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">
                  Bank Y · later
                </p>
                <p className="mt-1 text-sm text-faint">Profile: all three</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12">
        <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
          B. Where it runs
        </p>
        <p className="mt-2 text-sm text-faint">Three machines for the pilot</p>

        <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(11rem,0.85fr)_minmax(0,1.4fr)_minmax(12rem,1fr)_minmax(13rem,1.05fr)]">
          <MachineShell title="Laptops & CI" meta="Local and pipeline" brief="laptops" tip={tipHandlers}>
            <div className="grid gap-3 p-3">
              <Tile item={{ name: "Laptops", detail: "Devkit with the small bank.", icon: "laptop", brief: "laptops" }} tip={tipHandlers} />
              <Tile item={{ name: "CI", detail: "Fresh bank for each eval run.", icon: "cycle", brief: "ci" }} tip={tipHandlers} />
            </div>
          </MachineShell>

          <MachineShell
            title="AI app VM"
            meta="Compose · core and modules · installs pinned releases"
            brief="ai-app-vm"
            accent
            tip={tipHandlers}
          >
            <div className="grid gap-3 p-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <Tile item={{ name: "Access", detail: "SSO and chat shell.", icon: "lock", accent: true, brief: "vm-access" }} tip={tipHandlers} />
                <Tile item={{ name: "Gateway", detail: "Policy, route, budget.", icon: "cube-accent", accent: true, brief: "vm-gateway" }} tip={tipHandlers} />
                <Tile item={{ name: "LLM proxy", detail: "Only path to models.", icon: "cube-accent", accent: true, brief: "vm-llm-proxy" }} tip={tipHandlers} />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <Tile item={{ name: "Code", detail: "air-code module.", icon: "cube", brief: "vm-code" }} tip={tipHandlers} />
                <Tile item={{ name: "Data", detail: "air-data module.", icon: "cube", brief: "vm-data" }} tip={tipHandlers} />
                <Tile item={{ name: "Knowledge", detail: "air-knowledge module.", icon: "cube", brief: "vm-knowledge" }} tip={tipHandlers} />
              </div>
            </div>
          </MachineShell>

          <MachineShell
            title="GPU server"
            meta="vLLM · offline · models · proxy only"
            brief="gpu-server"
            tip={tipHandlers}
          >
            <div className="grid gap-3 p-3">
              <Tile item={{ name: "Chat, code", detail: "General model.", icon: "chip", accent: true, brief: "chat-code" }} tip={tipHandlers} />
              <Tile item={{ name: "Reasoning", detail: "Compliance, SQL.", icon: "chip", accent: true, brief: "reasoning" }} tip={tipHandlers} />
              <Tile item={{ name: "Embeddings", detail: "Plus reranker.", icon: "chip", accent: true, brief: "embeddings" }} tip={tipHandlers} />
            </div>
          </MachineShell>

          <MachineShell
            title="Simulation VM"
            meta="8 vCPU · 32 GB · no GPU · outside the platform: plays the bank"
            brief="simulation-vm"
            tip={tipHandlers}
          >
            <div className="grid gap-3 p-3 sm:grid-cols-2">
              <Tile item={{ name: "Core-DB", detail: "Customers, transactions.", icon: "db", brief: "sim-core-db" }} tip={tipHandlers} />
              <Tile item={{ name: "Keycloak", detail: "Staff, groups, branches.", icon: "key", brief: "keycloak" }} tip={tipHandlers} />
              <Tile item={{ name: "Documents", detail: "Policies.", icon: "sheet", brief: "sim-documents" }} tip={tipHandlers} />
              <Tile item={{ name: "Gitea", detail: "Repos and tickets.", icon: "git", brief: "sim-gitea" }} tip={tipHandlers} />
              <Tile item={{ name: "Scenarios", detail: "Planted cases.", icon: "stack", brief: "sim-scenarios" }} tip={tipHandlers} />
              <Tile item={{ name: "Answer keys", detail: "Eval scoring.", icon: "sheet", brief: "sim-answer-keys" }} tip={tipHandlers} />
            </div>
          </MachineShell>
        </div>
      </div>

      <p className="mt-8 max-w-3xl text-xs leading-relaxed text-faint">
        Orange: shared control and the release path. At a real bank, the simulation VM is replaced
        by core banking, SharePoint, the directory and Git, as a configuration change.
      </p>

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
