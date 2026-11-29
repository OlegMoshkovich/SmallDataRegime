"use client";

import { useMemo, useState } from "react";
import { ancestorChain, resolveProfile } from "@/lib/knowledge-profile";
import {
  aiCaptureLabels,
  benchmarkIds,
  benchmarkUrl,
  frontierIds,
  knowledgeKindOrder,
  knowledgeKinds,
  nodeById,
  nodes,
  weightProfiles,
  type KnowledgeKind,
  type NodeType,
  type OntologyNode,
  type WeightProfile,
} from "@/lib/knowledge-ontology";

const CAPTURE_WEIGHT: Record<KnowledgeKind, number> = {
  propositional: 1,
  conceptual: 0.9,
  procedural: 0.7,
  episodic: 0.5,
  metacognitive: 0.3,
  phronetic: 0.15,
  tacit: 0.1,
};

function captureScore(profile: WeightProfile) {
  return knowledgeKindOrder.reduce((sum, kind) => sum + CAPTURE_WEIGHT[kind] * profile[kind], 0);
}

const captureOrder: KnowledgeKind[] = [...knowledgeKindOrder].sort(
  (a, b) => CAPTURE_WEIGHT[b] - CAPTURE_WEIGHT[a],
);

const thinNotes: Record<string, string> = {
  "s.construction.welding":
    "Specialized weld metallurgy and torch feel transfer through the trade, not through prose.",
  "s.dental_med.endodontics":
    "Hand-skill under magnification. Text describes the procedure and does not transmit it.",
  "s.culinary.sommelier___beverage":
    "Perceptual calibration of taste and smell. The expertise lives in the senses.",
  "s.mech_repair.industrial_machinery_repair":
    "Diagnosis by ear and vibration on machines whose manuals stay with the maker.",
  "s.mech_repair.locksmithing":
    "Hand-skill plus a body of knowledge the trade keeps out of print.",
  "s.chem_eng.process_engineering":
    "Control setpoints and failure modes are plant-specific and never published.",
  "s.finance.insurance_and_actuarial_science":
    "Line-specific reinsurance and actuarial methods live inside carriers, not corpora.",
  "s.law.tax_law":
    "Municipal and regional rules are sparse in the corpus and stale the moment they change.",
  "s.military_defense.intelligence":
    "Tradecraft is classified by design. The public literature is the sanitized residue.",
  "s.music.music_production_and_engineering":
    "Mixing and mastering judgment is auditory. Forums describe it. Ears hold it.",
  "s.agriculture.viticulture":
    "Terroir-specific judgment, with much of the literature in regional languages.",
  "s.personal_services.massage_therapy":
    "Palpation skill is embodied. Texts cover anatomy, not the touch.",
};

const thinIds = new Set(Object.keys(thinNotes));

const typeLabel: Record<NodeType, string> = {
  domain: "Domain",
  field: "Field",
  specialty: "Specialty",
  cross_cutting: "Cross-cutting",
};

type TreeNode = OntologyNode & { children: TreeNode[] };

function buildTree(): TreeNode[] {
  const wrapped: Record<string, TreeNode> = {};
  for (const node of nodes) wrapped[node.id] = { ...node, children: [] };
  const roots: TreeNode[] = [];
  for (const node of nodes) {
    if (node.type === "cross_cutting") continue;
    const wrappedNode = wrapped[node.id];
    if (node.parents.length === 0) roots.push(wrappedNode);
    else wrapped[node.parents[0]]?.children.push(wrappedNode);
  }
  return roots;
}

function countDescendants(node: TreeNode): number {
  return node.children.reduce((sum, child) => sum + 1 + countDescendants(child), 0);
}

function countMatching(node: TreeNode, matches: Set<string>): number {
  return node.children.reduce(
    (sum, child) => sum + (matches.has(child.id) ? 1 : 0) + countMatching(child, matches),
    0,
  );
}

function subtreeHasMatch(node: TreeNode, matches: Set<string>) {
  const stack: TreeNode[] = [node];
  while (stack.length) {
    const current = stack.pop();
    if (!current) break;
    if (matches.has(current.id)) return true;
    stack.push(...current.children);
  }
  return false;
}

function ancestorsOf(ids: Set<string>) {
  const found = new Set<string>();
  for (const id of ids) {
    let current: OntologyNode | undefined = nodeById[id];
    while (current && current.parents.length) {
      const parent: string = current.parents[0];
      found.add(parent);
      current = nodeById[parent];
    }
  }
  return found;
}

function matchingIds(query: string) {
  const matches = new Set<string>();
  const expand = new Set<string>();
  const q = query.trim().toLowerCase();
  if (!q) return { matches, expand };
  for (const node of nodes) {
    if (!node.name.toLowerCase().includes(q)) continue;
    matches.add(node.id);
    let current: OntologyNode | undefined = node;
    while (current && current.parents.length) {
      const parent: string = current.parents[0];
      expand.add(parent);
      current = nodeById[parent];
    }
  }
  return { matches, expand };
}

const filters = [
  { id: "all", label: "All" },
  { id: "frontier", label: "Frontier" },
  { id: "benchmarks", label: "Benchmarked" },
] as const;

type Filter = (typeof filters)[number]["id"];

function WeightBar({
  profile,
  order,
  highlight,
}: {
  profile: WeightProfile;
  order: KnowledgeKind[];
  highlight?: KnowledgeKind | null;
}) {
  return (
    <div className="flex h-3 w-full overflow-hidden border border-line" title="Knowledge composition">
      {order.map((kind) => {
        const value = profile[kind];
        if (!value) return null;
        return (
          <div
            key={kind}
            style={{
              width: `${value}%`,
              backgroundColor: knowledgeKinds[kind].color,
              opacity: highlight && kind !== highlight ? 0.2 : 1,
            }}
            title={`${knowledgeKinds[kind].label}: ${value}%`}
          />
        );
      })}
    </div>
  );
}

function OntologyRow({
  node,
  depth,
  expanded,
  toggle,
  matches,
  filtering,
  highlight,
  selected,
  onSelect,
}: {
  node: TreeNode;
  depth: number;
  expanded: Set<string>;
  toggle: (id: string) => void;
  matches: Set<string>;
  filtering: boolean;
  highlight: boolean;
  selected: string | null;
  onSelect: (id: string) => void;
}) {
  if (filtering && !subtreeHasMatch(node, matches)) return null;
  const open = expanded.has(node.id);
  const hasChildren = node.children.length > 0;
  const isMatch = filtering && matches.has(node.id);
  return (
    <div>
      <div
        className="flex items-center gap-2 border-t border-line py-2 pr-2"
        style={{ paddingLeft: depth * 20 + 8 }}
      >
        {hasChildren ? (
          <button
            type="button"
            aria-label={open ? "Collapse" : "Expand"}
            aria-expanded={open}
            onClick={() => toggle(node.id)}
            className="w-4 shrink-0 font-mono text-[0.75rem] text-muted"
          >
            {open ? "−" : "+"}
          </button>
        ) : (
          <span className="w-4 shrink-0" />
        )}
        <button
          type="button"
          onClick={() => onSelect(node.id)}
          className={`min-w-0 text-left text-sm hover:underline ${
            node.type === "domain" ? "font-medium" : ""
          } ${highlight && isMatch ? "bg-accent/10" : ""} ${
            selected === node.id ? "underline underline-offset-4" : ""
          }`}
        >
          {node.name}
        </button>
        {node.frontier ? (
          <span className="font-mono text-[0.65rem] tracking-[-0.015rem] text-accent uppercase">
            Frontier
          </span>
        ) : null}
        {thinIds.has(node.id) ? (
          <span className="font-mono text-[0.65rem] tracking-[-0.015rem] text-muted uppercase" title={thinNotes[node.id]}>
            Thin
          </span>
        ) : null}
        {hasChildren ? (
          <span className="font-mono text-[0.65rem] text-muted">
            {filtering ? countMatching(node, matches) : countDescendants(node)}
          </span>
        ) : null}
      </div>
      {node.frontier && node.frontierNote ? (
        <p className="pr-2 text-xs leading-relaxed text-faint" style={{ paddingLeft: depth * 20 + 32 }}>
          {node.frontierNote}
        </p>
      ) : null}
      {node.benchmarks && node.benchmarks.length > 0 ? (
        <p className="flex flex-wrap gap-x-3 gap-y-1 py-1 pr-2" style={{ paddingLeft: depth * 20 + 32 }}>
          {node.benchmarks.map((name) => (
            <a
              key={name}
              href={benchmarkUrl(name)}
              target="_blank"
              rel="noreferrer"
              className="font-mono text-[0.65rem] text-accent underline"
            >
              {name}
            </a>
          ))}
        </p>
      ) : null}
      {open && hasChildren
        ? node.children.map((child) => (
            <OntologyRow
              key={child.id}
              node={child}
              depth={depth + 1}
              expanded={expanded}
              toggle={toggle}
              matches={matches}
              filtering={filtering}
              highlight={highlight}
              selected={selected}
              onSelect={onSelect}
            />
          ))
        : null}
    </div>
  );
}

function NodeDetail({ id }: { id: string }) {
  const node = nodeById[id];
  if (!node) return null;
  const resolved = resolveProfile(id);
  const chain = ancestorChain(id);
  const top = resolved
    ? captureOrder.reduce((best, kind) =>
        resolved.profile[kind] > resolved.profile[best] ? kind : best,
      )
    : null;
  return (
    <div className="border border-line bg-background p-4">
      <p className="font-mono text-[0.65rem] tracking-[-0.015rem] text-muted uppercase">
        {typeLabel[node.type]}
      </p>
      <p className="mt-2 text-base tracking-[-0.02em]">{node.name}</p>
      <p className="mt-2 text-xs leading-relaxed text-faint">
        {chain.map((item) => item.name).join(" / ")}
      </p>
      {thinNotes[id] ? <p className="mt-3 text-sm leading-relaxed text-faint">{thinNotes[id]}</p> : null}
      {resolved && top ? (
        <div className="mt-4">
          <p className="font-mono text-[0.65rem] tracking-[-0.015rem] text-muted uppercase">
            {knowledgeKinds[top].label} {resolved.profile[top]}%
            {resolved.inherited ? ` · via ${nodeById[resolved.sourceId].name}` : ""}
          </p>
          <div className="mt-2">
            <WeightBar profile={resolved.profile} order={captureOrder} />
          </div>
          <ul className="mt-3">
            {captureOrder.map((kind) => (
              <li key={kind} className="flex items-baseline justify-between gap-3 border-t border-line py-1.5 text-sm">
                <span className="text-faint">{knowledgeKinds[kind].label}</span>
                <span className="font-mono text-[0.75rem]">{resolved.profile[kind]}%</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mt-3 text-sm text-faint">This area has no knowledge profile.</p>
      )}
    </div>
  );
}

export function KnowledgeSwitch() {
  const tree = useMemo(
    () =>
      buildTree().sort(
        (a, b) =>
          (weightProfiles[b.id] ? captureScore(weightProfiles[b.id]) : 0) -
          (weightProfiles[a.id] ? captureScore(weightProfiles[a.id]) : 0),
      ),
    [],
  );
  const counts = useMemo(() => {
    const tally = { domain: 0, field: 0, specialty: 0 };
    for (const node of nodes) {
      if (node.type === "domain" || node.type === "field" || node.type === "specialty") tally[node.type] += 1;
    }
    return tally;
  }, []);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
  const [selected, setSelected] = useState<string | null>(null);
  const [kind, setKind] = useState<KnowledgeKind | null>(null);

  const { matches: searchMatches, expand: searchExpand } = useMemo(() => matchingIds(query), [query]);
  const searching = query.trim() !== "";
  const filtering = searching || filter !== "all";
  const matches = searching ? searchMatches : filter === "frontier" ? frontierIds : filter === "benchmarks" ? benchmarkIds : new Set<string>();
  const frontierExpand = useMemo(() => ancestorsOf(frontierIds), []);
  const benchmarkExpand = useMemo(() => ancestorsOf(benchmarkIds), []);

  const effectiveExpanded = useMemo(() => {
    const next = new Set(expanded);
    if (filtering) {
      const auto = searching ? searchExpand : filter === "frontier" ? frontierExpand : filter === "benchmarks" ? benchmarkExpand : new Set<string>();
      auto.forEach((id) => next.add(id));
    }
    collapsed.forEach((id) => next.delete(id));
    return next;
  }, [expanded, collapsed, filtering, searching, filter, searchExpand, frontierExpand, benchmarkExpand]);

  function toggle(id: string) {
    const open = effectiveExpanded.has(id);
    setExpanded((prev) => {
      const next = new Set(prev);
      if (open) next.delete(id);
      else next.add(id);
      return next;
    });
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (open) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function changeFilter(next: Filter) {
    setFilter(next);
    setCollapsed(new Set());
  }

  const barOrder = kind ? [kind, ...captureOrder.filter((item) => item !== kind)] : captureOrder;
  const domains = nodes
    .filter((node) => node.type === "domain" && weightProfiles[node.id])
    .slice()
    .sort((a, b) =>
      kind
        ? weightProfiles[b.id][kind] - weightProfiles[a.id][kind]
        : captureScore(weightProfiles[b.id]) - captureScore(weightProfiles[a.id]),
    );

  return (
    <div className="grid min-w-0 gap-6">
      <section className="border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
            <span className="size-1.5 bg-accent" aria-hidden />
            Knowledge ontology
          </p>
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-faint">
            {counts.domain} domains, {counts.field} fields, and {counts.specialty} specialties
          </p>
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setCollapsed(new Set());
            }}
            placeholder="Search the ontology"
            aria-label="Search the ontology"
            className="h-[31px] w-full border border-line bg-background px-3 text-sm sm:max-w-xs"
          />
          <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
            <div className="flex w-fit max-w-full flex-wrap gap-2 lg:gap-0 lg:border lg:border-line" role="group" aria-label="Filter">
              {filters.map((item, index) => {
                const pressed = filter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={pressed}
                    onClick={() => changeFilter(item.id)}
                    className={`h-[31px] px-3.5 font-mono text-[0.75rem] tracking-[-0.015rem] uppercase max-lg:border max-lg:border-line ${
                      index > 0 ? "lg:border-l lg:border-line" : ""
                    } ${pressed ? "bg-foreground text-background" : "bg-surface text-muted"}`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                setExpanded(new Set(nodes.map((node) => node.id)));
                setCollapsed(new Set());
              }}
              className="h-[31px] border border-line px-3 font-mono text-[0.75rem] tracking-[-0.015rem] text-muted uppercase"
            >
              Expand
            </button>
            <button
              type="button"
              onClick={() => {
                setExpanded(new Set());
                setCollapsed(new Set(nodes.map((node) => node.id)));
              }}
              className="h-[31px] border border-line px-3 font-mono text-[0.75rem] tracking-[-0.015rem] text-muted uppercase"
            >
              Collapse
            </button>
          </div>
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="min-w-0 border-b border-line">
            {tree.map((root) => (
              <OntologyRow
                key={root.id}
                node={root}
                depth={0}
                expanded={effectiveExpanded}
                toggle={toggle}
                matches={matches}
                filtering={filtering}
                highlight={searching}
                selected={selected}
                onSelect={setSelected}
              />
            ))}
          </div>
          {selected ? <NodeDetail id={selected} /> : (
            <p className="text-sm leading-relaxed text-faint lg:pt-2">
              Open a domain, then choose a field or a specialty. The panel shows which kind of knowing that area asks for.
            </p>
          )}
        </div>
      </section>

      <section className="border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
        <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
          <span className="size-1.5 bg-accent" aria-hidden />
          Knowledge composition
        </p>
        <p className="mt-5 max-w-3xl text-base leading-relaxed text-faint">
          Each domain is a mix of seven kinds of knowing. The bar runs from the kind a model captures easily to the kind it does not. Choose a kind to sort the domains by that share.
        </p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {captureOrder.map((item) => {
            const entry = knowledgeKinds[item];
            const pressed = kind === item;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={pressed}
                onClick={() => setKind((current) => (current === item ? null : item))}
                className={`border px-3 py-3 text-left ${pressed ? "border-foreground" : "border-line"}`}
              >
                <span className="flex items-center gap-2">
                  <span className="size-2.5 shrink-0" style={{ backgroundColor: entry.color }} aria-hidden />
                  <span className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">{entry.label}</span>
                </span>
                <span className="mt-2 block text-sm leading-relaxed text-faint">{entry.description}</span>
                <span className="mt-2 block font-mono text-[0.65rem] tracking-[-0.015rem] text-muted uppercase">
                  {aiCaptureLabels[entry.aiCapture.level]}
                </span>
              </button>
            );
          })}
        </div>
        <ul className="mt-8 border-b border-line">
          {domains.map((domain) => {
            const profile = weightProfiles[domain.id];
            const top = captureOrder.reduce((best, item) => (profile[item] > profile[best] ? item : best));
            return (
              <li key={domain.id} className="grid items-center gap-3 border-t border-line py-3 sm:grid-cols-[14rem_minmax(0,1fr)_9rem]">
                <span className="text-sm">{domain.name}</span>
                <WeightBar profile={profile} order={barOrder} highlight={kind} />
                <span className="font-mono text-[0.65rem] tracking-[-0.015rem] text-muted uppercase sm:text-right">
                  {knowledgeKinds[top].label} {profile[top]}%
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
