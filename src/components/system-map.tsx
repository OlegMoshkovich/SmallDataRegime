"use client";

import { useMemo, useState } from "react";

export type Activity = "plan" | "ops" | "maint";
type Filter = Activity | "all";
type Selection = { kind: "system" | "iface" | "row" | "col"; id: string };

export type System = {
  id: string;
  name: string;
  vendors: string;
  row: number;
  span: [number, number];
  activities: Activity[];
  role: string;
  air?: boolean;
};

export type Iface = {
  n: number;
  from: string;
  to: string;
  x: number;
  both?: boolean;
  reach?: string[];
  activities: Activity[];
  data: string;
  protocol: string;
  cadence: string;
};

export type Row = { label: string; level: string };

const activityLabel: Record<Activity, string> = { plan: "Planning", ops: "Operations", maint: "Maintenance" };
const activityColor: Record<Activity, string> = { plan: "#2f6fb0", ops: "#FF5C00", maint: "#3f8a4f" };

const X0 = 156;
const TOP = 48;
const ROW = 50;
const BOX = 32;
const GAP = ROW - BOX;
const PAD = 6;

const rowY = (r: number) => TOP + r * ROW;
const ends = (f: Iface) => [f.from, ...(f.reach ?? [f.to])];

function layout(stages: readonly string[], systems: System[]) {
  const COL = (1190 - X0) / stages.length;
  const byId: Record<string, System> = Object.fromEntries(systems.map((s) => [s.id, s]));
  const boxX = (s: System) => X0 + s.span[0] * COL + PAD;
  const boxW = (s: System) => (s.span[1] - s.span[0] + 1) * COL - PAD * 2;
  const toLabel = (f: Iface) => (f.reach ? `${f.reach.length} systems` : byId[f.to].name.split(" · ")[0]);
  return { COL, byId, boxX, boxW, toLabel, geometry: (f: Iface) => geometry(f, byId, COL, boxX, boxW) };
}

function geometry(f: Iface, byId: Record<string, System>, COL: number, boxX: (s: System) => number, boxW: (s: System) => number) {
  const a = byId[f.from];
  if (f.reach) {
    const y = rowY(a.row) - GAP / 2;
    return { x1: 0, y1: 0, x2: 0, y2: 0, bx: X0 + f.x * COL, by: y, fan: true };
  }
  const b = byId[f.to];
  if (a.row === b.row) {
    const leftToRight = a.span[1] < b.span[0];
    const x1 = leftToRight ? boxX(a) + boxW(a) : boxX(a);
    const x2 = leftToRight ? boxX(b) : boxX(b) + boxW(b);
    const y = rowY(a.row) + BOX / 2;
    return { x1, y1: y, x2, y2: y, bx: (x1 + x2) / 2, by: y, fan: false };
  }
  const x = X0 + f.x * COL;
  const down = a.row < b.row;
  const y1 = down ? rowY(a.row) + BOX : rowY(a.row);
  const y2 = down ? rowY(b.row) : rowY(b.row) + BOX;
  return { x1: x, y1, x2: x, y2, bx: x, by: down ? y1 + GAP / 2 : y1 - GAP / 2, fan: false };
}

export function SystemMap({
  stages,
  rows,
  systems,
  ifaces,
  label,
  material,
}: {
  stages: readonly string[];
  rows: readonly Row[];
  systems: System[];
  ifaces: Iface[];
  label: string;
  material: string;
}) {
  const { COL, byId, boxX, boxW, toLabel, geometry } = layout(stages, systems);
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<Selection | null>(null);
  const [history, setHistory] = useState<(Selection | null)[]>([]);

  function select(next: Selection | null) {
    if (selected?.kind === next?.kind && selected?.id === next?.id) return;
    setHistory((prev) => [...prev, selected]);
    setSelected(next);
  }

  function goBack() {
    if (!history.length) {
      setSelected(null);
      return;
    }
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setSelected(previous);
  }

  function clearSelection() {
    setSelected(null);
    setHistory([]);
  }

  const previous = history.length ? history[history.length - 1] : undefined;
  const backLabel =
    previous === undefined
      ? null
      : previous === null
        ? filter === "all"
          ? "Whole map"
          : activityLabel[filter]
        : previous.kind === "system"
          ? byId[previous.id].name.split(" · ")[0]
          : previous.kind === "iface"
            ? `Interface ${previous.id}`
            : previous.kind === "row"
              ? rows[Number(previous.id)].label
              : stages[Number(previous.id)];

  const inFilter = (acts: Activity[]) => filter === "all" || acts.includes(filter);
  const focusSystem = selected?.kind === "system" ? selected.id : null;
  const focusIface = selected?.kind === "iface" ? Number(selected.id) : null;
  const focusRow = selected?.kind === "row" ? Number(selected.id) : null;
  const focusCol = selected?.kind === "col" ? Number(selected.id) : null;

  const related = useMemo(() => {
    if (focusSystem) {
      const list = ifaces.filter((f) => ends(f).includes(focusSystem));
      return { ifaces: new Set(list.map((f) => f.n)), systems: new Set([focusSystem, ...list.flatMap(ends)]) };
    }
    if (focusIface) {
      const f = ifaces.find((i) => i.n === focusIface)!;
      return { ifaces: new Set([f.n]), systems: new Set(ends(f)) };
    }
    if (focusRow !== null) {
      const ids = systems.filter((s) => s.row === focusRow).map((s) => s.id);
      const inRow = new Set(ids);
      const list = ifaces.filter((f) => ends(f).every((id) => inRow.has(id)));
      return { ifaces: new Set(list.map((f) => f.n)), systems: inRow };
    }
    if (focusCol !== null) {
      const ids = systems.filter((s) => s.span[0] <= focusCol && s.span[1] >= focusCol).map((s) => s.id);
      const inCol = new Set(ids);
      const list = ifaces.filter((f) => Math.floor(f.x) === focusCol && ends(f).every((id) => inCol.has(id)));
      return { ifaces: new Set(list.map((f) => f.n)), systems: inCol };
    }
    return null;
  }, [focusSystem, focusIface, focusRow, focusCol, ifaces, systems]);

  const systemOn = (s: System) => (related ? related.systems.has(s.id) : inFilter(s.activities));
  const ifaceOn = (f: Iface) => (related ? related.ifaces.has(f.n) : inFilter(f.activities));
  const height = TOP + rows.length * ROW + 8;

  const detail = focusSystem ? byId[focusSystem] : null;
  const detailIface = focusIface ? ifaces.find((f) => f.n === focusIface)! : null;
  const tableRows = ifaces.filter((f) => (related ? related.ifaces.has(f.n) : inFilter(f.activities)));

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex max-w-full flex-wrap gap-2 lg:flex-nowrap lg:gap-0 lg:border lg:border-line" role="group" aria-label="Activity lens">
          {(["all", "plan", "ops", "maint"] as Filter[]).map((f, i) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => {
                setFilter(f);
                clearSelection();
              }}
              className={`flex h-[31px] items-center gap-1.5 px-3.5 font-mono text-[0.75rem] tracking-[-0.015rem] uppercase max-lg:border max-lg:border-line ${i ? "lg:border-l lg:border-line" : ""} ${filter === f ? "bg-foreground text-background" : "bg-surface text-muted"}`}
            >
              {f !== "all" ? <span className="size-2 rounded-full" style={{ background: activityColor[f] }} /> : null}
              {f === "all" ? "Whole map" : activityLabel[f]}
            </button>
          ))}
        </div>
        {selected ? (
          <>
            <button type="button" onClick={goBack} className="h-[31px] border border-line bg-surface px-3 font-mono text-[0.75rem] tracking-[-0.015rem] text-foreground uppercase hover:border-foreground">
              ← Back{backLabel ? ` · ${backLabel}` : ""}
            </button>
            <button type="button" onClick={clearSelection} className="h-[31px] border border-line bg-surface px-3 font-mono text-[0.75rem] tracking-[-0.015rem] text-muted uppercase hover:border-foreground hover:text-foreground">
              Clear selection
            </button>
          </>
        ) : null}
        <span className="ml-auto font-mono text-[0.7rem] text-muted">Click a row, a column, a system, or a numbered interface</span>
      </div>

      <div className="min-w-0 max-w-full overflow-x-auto border border-line bg-surface">
        <svg viewBox={`0 0 1200 ${height}`} className="block h-auto w-full min-w-[72rem]" role="img" aria-label={label}>
          <defs>
            <marker id="ssm-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill="#101010" />
            </marker>
            <marker id="ssm-arrow-on" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill="#FF5C00" />
            </marker>
          </defs>

          {stages.map((st, i) => {
            const on = focusCol === i;
            return (
              <g
                key={st}
                className="cursor-pointer"
                onClick={() => (on ? goBack() : select({ kind: "col", id: String(i) }))}
              >
                <rect x={X0 + i * COL} y={8} width={COL} height={height - 12} fill={on ? "#fff1e8" : i % 2 ? "#faf9f8" : "#ffffff"} />
                <rect x={X0 + i * COL} y={8} width={COL} height={TOP - 16} fill="transparent" />
                <text x={X0 + i * COL + COL / 2} y={30} textAnchor="middle" className={`font-mono text-[10px] uppercase ${on ? "fill-accent" : "fill-foreground"}`}>
                  {st}
                </text>
              </g>
            );
          })}
          <path d={`M${X0},${TOP - 8} H1190`} stroke="#d6d3d2" />

          {rows.map((r, i) => {
            const on = focusRow === i;
            return (
              <g key={r.label}>
                <path d={`M10,${rowY(i) + BOX + GAP / 2} H1190`} stroke="#eeecea" />
                <g className="cursor-pointer" onClick={() => (on ? goBack() : select({ kind: "row", id: String(i) }))}>
                  <rect x={4} y={rowY(i) - 4} width={X0 - 12} height={BOX + 8} fill={on ? "#fff1e8" : "transparent"} />
                  <text x={14} y={rowY(i) + 14} className={`font-mono text-[10px] uppercase ${on || r.level === "overlay" ? "fill-accent" : "fill-foreground"}`}>
                    {r.label}
                  </text>
                  <text x={14} y={rowY(i) + 27} className="fill-muted font-mono text-[9px]">
                    {r.level === "overlay" ? "agent layer" : `ISA-95 ${r.level}`}
                  </text>
                </g>
              </g>
            );
          })}

          {ifaces.map((f) => {
            const g = geometry(f);
            if (g.fan) return null;
            const hot = related?.ifaces.has(f.n) ?? false;
            return (
              <line
                key={f.n}
                x1={g.x1}
                y1={g.y1}
                x2={g.x2}
                y2={g.y2}
                opacity={ifaceOn(f) ? 1 : 0.12}
                stroke={hot ? "#FF5C00" : "#101010"}
                strokeWidth={hot ? 1.8 : 1.1}
                markerEnd={`url(#${hot ? "ssm-arrow-on" : "ssm-arrow"})`}
                markerStart={f.both ? `url(#${hot ? "ssm-arrow-on" : "ssm-arrow"})` : undefined}
              />
            );
          })}

          {systems.map((s) => {
            const on = systemOn(s);
            const inSlice =
              (focusRow !== null && s.row === focusRow) ||
              (focusCol !== null && s.span[0] <= focusCol && s.span[1] >= focusCol);
            const picked = focusSystem === s.id || inSlice;
            const linked = !picked && (related?.systems.has(s.id) ?? false);
            const w = boxW(s);
            return (
              <g key={s.id} opacity={on ? 1 : 0.22} className="cursor-pointer" onClick={() => (focusSystem === s.id ? goBack() : select({ kind: "system", id: s.id }))}>
                <rect
                  x={boxX(s)}
                  y={rowY(s.row)}
                  width={w}
                  height={BOX}
                  fill={s.air ? "#fff1e8" : picked ? "#101010" : "#ffffff"}
                  fillOpacity={picked ? 1 : 0.9}
                  stroke={s.air || picked || linked ? "#FF5C00" : "#bdb8b5"}
                  strokeDasharray={s.air ? "4 3" : undefined}
                  strokeWidth={picked || linked ? 1.6 : 1}
                />
                <text x={boxX(s) + 8} y={rowY(s.row) + 13} className={`text-[10.5px] ${picked ? "fill-white" : "fill-foreground"}`}>
                  {s.name}
                </text>
                {w > 200 ? (
                  <text x={boxX(s) + 8} y={rowY(s.row) + 26} className={`font-mono text-[8.5px] ${picked ? "fill-white/70" : "fill-muted"}`}>
                    {s.vendors}
                  </text>
                ) : (
                  <text x={boxX(s) + 8} y={rowY(s.row) + 26} className={`font-mono text-[8.5px] ${picked ? "fill-white/70" : "fill-muted"}`}>
                    {s.vendors.split(" · ")[0]}
                  </text>
                )}
                <g>
                  {s.activities.map((a, k) => (
                    <circle key={a} cx={boxX(s) + w - 8 - k * 8} cy={rowY(s.row) + 7} r={2.6} fill={activityColor[a]} />
                  ))}
                </g>
              </g>
            );
          })}

          {ifaces.map((f) => {
            const g = geometry(f);
            const hot = related?.ifaces.has(f.n) ?? false;
            return (
              <g key={f.n} opacity={ifaceOn(f) ? 1 : 0.12} className="cursor-pointer" onClick={() => (focusIface === f.n ? goBack() : select({ kind: "iface", id: String(f.n) }))}>
                <circle cx={g.bx} cy={g.by} r={8} fill={hot ? "#FF5C00" : "#101010"} stroke="#ffffff" strokeWidth={1.5} />
                <text x={g.bx} y={g.by + 3} textAnchor="middle" className="fill-white font-mono text-[8.5px]">
                  {f.n}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-faint uppercase">
        {(Object.keys(activityLabel) as Activity[]).map((a) => (
          <span key={a} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full" style={{ background: activityColor[a] }} /> used in {activityLabel[a].toLowerCase()}
          </span>
        ))}
        <span className="flex items-center gap-1.5">
          <span className="inline-flex size-4 items-center justify-center rounded-full bg-foreground text-[0.55rem] text-white">n</span> interface · arrow shows data direction
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-4 border border-dashed border-accent bg-[#fff1e8]" /> AIR agent layer
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="border border-line bg-surface p-4">
          {selected ? (
            <button
              type="button"
              onClick={goBack}
              className="mb-3 inline-flex items-center gap-1.5 font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase hover:text-foreground"
            >
              ← Back to {backLabel ?? "previous view"}
            </button>
          ) : null}
          {detail ? (
            <>
              <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">
                {rows[detail.row].label} · {rows[detail.row].level === "overlay" ? "agent layer" : `ISA-95 ${rows[detail.row].level}`} · {stages[detail.span[0]]}
                {detail.span[1] !== detail.span[0] ? ` → ${stages[detail.span[1]]}` : ""}
              </p>
              <h3 className="mt-1 text-xl tracking-[-0.03em] text-foreground">{detail.name}</h3>
              <p className="mt-1 font-mono text-[0.7rem] text-muted">{detail.vendors}</p>
              <p className="mt-3 text-sm leading-relaxed text-foreground">{detail.role}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {detail.activities.map((a) => (
                  <span key={a} className="flex items-center gap-1.5 border border-line px-2 py-0.5 font-mono text-[0.65rem] uppercase">
                    <span className="size-2 rounded-full" style={{ background: activityColor[a] }} />
                    {activityLabel[a]}
                  </span>
                ))}
              </div>
            </>
          ) : focusRow !== null ? (
            <>
              <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">
                Row · {rows[focusRow].level === "overlay" ? "agent layer" : `ISA-95 ${rows[focusRow].level}`}
              </p>
              <h3 className="mt-1 text-xl tracking-[-0.03em] text-foreground">{rows[focusRow].label}</h3>
              <p className="mt-3 text-sm leading-relaxed text-foreground">
                {systems.filter((s) => s.row === focusRow).length} systems on this layer. Every box in the row is selected.
              </p>
              <ul className="mt-3 grid gap-1.5">
                {systems
                  .filter((s) => s.row === focusRow)
                  .map((s) => (
                    <li key={s.id}>
                      <button type="button" onClick={() => select({ kind: "system", id: s.id })} className="text-left text-sm text-foreground underline decoration-line underline-offset-2 hover:text-accent">
                        {s.name}
                      </button>
                    </li>
                  ))}
              </ul>
            </>
          ) : focusCol !== null ? (
            <>
              <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">Column · process stage</p>
              <h3 className="mt-1 text-xl tracking-[-0.03em] text-foreground">{stages[focusCol]}</h3>
              <p className="mt-3 text-sm leading-relaxed text-foreground">
                {systems.filter((s) => s.span[0] <= focusCol && s.span[1] >= focusCol).length} systems in this stage. Every box in the column is selected.
              </p>
              <ul className="mt-3 grid gap-1.5">
                {systems
                  .filter((s) => s.span[0] <= focusCol && s.span[1] >= focusCol)
                  .map((s) => (
                    <li key={s.id}>
                      <button type="button" onClick={() => select({ kind: "system", id: s.id })} className="text-left text-sm text-foreground underline decoration-line underline-offset-2 hover:text-accent">
                        {s.name}
                      </button>
                    </li>
                  ))}
              </ul>
            </>
          ) : detailIface ? (
            <>
              <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">Interface {detailIface.n}</p>
              <h3 className="mt-1 text-xl tracking-[-0.03em] text-foreground">
                {byId[detailIface.from].name.split(" · ")[0]} {detailIface.both ? "↔" : "→"} {toLabel(detailIface)}
              </h3>
              {detailIface.reach ? (
                <p className="mt-1 text-sm text-muted">{detailIface.reach.map((id) => byId[id].name.split(" · ")[0]).join(" · ")}</p>
              ) : null}
              <dl className="mt-3 grid gap-2 text-sm">
                {(
                  [
                    ["Data", detailIface.data],
                    ["Protocol", detailIface.protocol],
                    ["Cadence", detailIface.cadence],
                    ["Used in", detailIface.activities.map((a) => activityLabel[a]).join(", ")],
                  ] as const
                ).map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-2 border-t border-line pt-2">
                    <dt className="font-mono text-[0.68rem] text-muted uppercase">{k}</dt>
                    <dd className="text-foreground">{v}</dd>
                  </div>
                ))}
              </dl>
            </>
          ) : (
            <>
              <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-accent uppercase">How to read it</p>
              <ul className="mt-3 grid gap-2 text-sm leading-relaxed text-foreground">
                <li>
                  <b className="font-medium">Columns</b> are process stages, left to right as the {material} moves.
                </li>
                <li>
                  <b className="font-medium">Rows</b> are software layers, from ERP (days) at the top to sensors (milliseconds) at the bottom. Click a row or a column to select every system in it.
                </li>
                <li>
                  <b className="font-medium">Each box</b> spans the stages that system touches. Dots show whether it serves planning, operations, or maintenance.
                </li>
                <li>
                  <b className="font-medium">Numbered arrows</b> are interfaces: what data moves, over which protocol, how often.
                </li>
                <li>Pick a lens above to see only the systems and flows for planning, operations, or maintenance.</li>
              </ul>
            </>
          )}
        </div>

        <div className="min-w-0 max-w-full overflow-x-auto border border-line bg-surface">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead>
              <tr className="border-b border-line font-mono text-[0.68rem] tracking-[-0.015rem] text-muted uppercase">
                <th className="px-3 py-2 font-normal">#</th>
                <th className="px-3 py-2 font-normal">From → to</th>
                <th className="px-3 py-2 font-normal">Data</th>
                <th className="px-3 py-2 font-normal">Protocol</th>
                <th className="px-3 py-2 font-normal">Cadence</th>
              </tr>
            </thead>
            <tbody>
              {tableRows.map((f) => (
                <tr
                  key={f.n}
                  onClick={() => (focusIface === f.n ? goBack() : select({ kind: "iface", id: String(f.n) }))}
                  className={`cursor-pointer border-b border-line last:border-0 hover:bg-[#faf9f8] ${focusIface === f.n ? "bg-[#fff1e8]" : ""}`}
                >
                  <td className="px-3 py-2 align-top">
                    <span className="inline-flex size-5 items-center justify-center rounded-full bg-foreground font-mono text-[0.6rem] text-white">{f.n}</span>
                  </td>
                  <td className="px-3 py-2 align-top text-foreground">
                    {byId[f.from].name.split(" · ")[0]} {f.both ? "↔" : "→"} {toLabel(f)}
                    <span className="mt-1 flex gap-1">
                      {f.activities.map((a) => (
                        <span key={a} className="size-2 rounded-full" style={{ background: activityColor[a] }} title={activityLabel[a]} />
                      ))}
                    </span>
                  </td>
                  <td className="px-3 py-2 align-top text-foreground">{f.data}</td>
                  <td className="px-3 py-2 align-top font-mono text-[0.75rem] text-muted">{f.protocol}</td>
                  <td className="px-3 py-2 align-top font-mono text-[0.75rem] text-muted">{f.cadence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
