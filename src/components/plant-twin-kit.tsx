"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Swatch, buttonBase } from "@/components/twin-kit";

export const DAY_MIN = 1440;
export const ACCENT = "#FF5C00";
export const INK = "#101010";
export const LINE = "#bdb8b5";
export const SEA = "#5aa3c7";
export const RED = "#d11a1a";
export const AMBER = "#d99a00";

export type Box = { x: number; y: number; w: number; h: number };

export type UnitDetail = {
  name: string;
  sub: string;
  does: string[];
  inputs: string;
  outputs: string;
  watch: string;
  coordinates: string;
  systems: string;
};

export type Cadence = [when: string, who: string, what: string][];

export const daySpeeds = [
  { label: "0.5×", minPerSecond: 15 },
  { label: "1×", minPerSecond: 30 },
  { label: "3×", minPerSecond: 90 },
  { label: "10×", minPerSecond: 300 },
] as const;

export const clock = (m: number) => {
  const h = Math.floor(m / 60) % 24;
  const mm = Math.floor(m % 60);
  return `${String(h).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
};

export const ton = (v: number) => `${Math.round(v).toLocaleString()} t`;

const nowMinutes = () => {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60 + d.getMilliseconds() / 60_000;
};

export function useDayClock(start = 6 * 60, scale = 1, { live: startLive = false, canLive = startLive }: { live?: boolean; canLive?: boolean } = {}) {
  const [t, setRawT] = useState(start);
  const [playing, setRawPlaying] = useState(true);
  const [speed, setRawSpeed] = useState(1);
  const [liveMode, setLiveMode] = useState(startLive);
  const live = useRef({ playing, speed, scale, liveMode });

  useEffect(() => {
    live.current = { playing, speed, scale, liveMode };
  }, [playing, speed, scale, liveMode]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.1));
      last = now;
      if (live.current.liveMode) setRawT(nowMinutes());
      else if (live.current.playing) setRawT((prev) => (prev + dt * daySpeeds[live.current.speed].minPerSecond * live.current.scale) % DAY_MIN);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const setT = (v: number) => {
    setLiveMode(false);
    setRawT(v);
  };
  const setSpeed = (i: number) => {
    setLiveMode(false);
    setRawSpeed(i);
  };
  const setPlaying = (f: (p: boolean) => boolean) => {
    setLiveMode(false);
    setRawPlaying(f);
  };
  const goLive = () => {
    setRawPlaying(true);
    setLiveMode(true);
  };

  const m = Number.isFinite(t) ? Math.max(0, Math.min(Math.floor(t), DAY_MIN - 1)) : 0;
  return { t, setT, m, playing, setPlaying, speed, setSpeed, liveMode, goLive, canLive };
}

export function ClockBar({ clockState, note, lead, trail }: { clockState: ReturnType<typeof useDayClock>; note: string; lead?: ReactNode; trail?: ReactNode }) {
  const { t, setT, m, playing, setPlaying, speed, setSpeed, liveMode, goLive, canLive } = clockState;
  const secs = Math.floor((t * 60) % 60);
  return (
    <div className="flex flex-wrap items-center gap-2">
      {lead}
      {canLive ? (
        <button
          type="button"
          onClick={goLive}
          aria-pressed={liveMode}
          className={`${buttonBase} flex items-center gap-2 ${liveMode ? "border-accent bg-accent text-white" : "bg-surface text-muted hover:border-foreground hover:text-foreground"}`}
        >
          <span className={`size-1.5 rounded-full ${liveMode ? "animate-pulse bg-white" : "bg-accent"}`} aria-hidden />
          Live
        </button>
      ) : null}
      <button type="button" onClick={() => setPlaying((p) => (liveMode ? false : !p))} className={`${buttonBase} bg-surface text-foreground hover:border-foreground`}>
        {playing ? "❚❚ Pause" : "▶ Play"}
      </button>
      <div className="flex" role="group" aria-label="Speed">
        {daySpeeds.map((s, i) => (
          <button key={s.label} type="button" onClick={() => setSpeed(i)} className={`${buttonBase} ${i ? "-ml-px" : ""} ${!liveMode && speed === i ? "bg-foreground text-background" : "bg-surface text-muted"}`}>
            {s.label}
          </button>
        ))}
      </div>
      <span className="font-mono text-[0.85rem] tracking-[-0.015rem] text-foreground">
        {clock(m)}
        {liveMode ? `:${String(secs).padStart(2, "0")}` : ""}
      </span>
      <input type="range" min={0} max={DAY_MIN - 1} step={1} value={t} onChange={(e) => setT(Number(e.target.value))} aria-label="Time of day" className="min-w-[10rem] flex-1 accent-[#FF5C00]" />
      <span className="font-mono text-[0.7rem] text-muted uppercase">{note}</span>
      {trail ? <div className="ml-auto">{trail}</div> : null}
    </div>
  );
}

export function DetailPanel({ detail, backLabel, onBack, title, intro, cadence }: { detail: UnitDetail | null; backLabel: string; onBack: () => void; title: string; intro: ReactNode; cadence: Cadence }) {
  return (
    <div className="border border-line bg-surface p-4">
      {detail ? (
        <>
          <button type="button" onClick={onBack} className="mb-3 font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase hover:text-foreground">
            ← {backLabel}
          </button>
          <h3 className="text-xl tracking-[-0.03em] text-foreground">{detail.name}</h3>
          <p className="mt-1 font-mono text-[0.7rem] text-muted">{detail.sub}</p>
          <p className="mt-4 font-mono text-[0.68rem] text-accent uppercase">What it does</p>
          <ul className="mt-2 grid gap-1.5 text-sm text-foreground">
            {detail.does.map((u) => (
              <li key={u} className="flex gap-2">
                <span className="mt-2 size-1 shrink-0 bg-accent" aria-hidden />
                {u}
              </li>
            ))}
          </ul>
          <dl className="mt-4 grid gap-2 text-sm">
            {(
              [
                ["In", detail.inputs],
                ["Out", detail.outputs],
                ["Watch", detail.watch],
                ["Systems", detail.systems],
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-2 border-t border-line pt-2">
                <dt className="font-mono text-[0.68rem] text-muted uppercase">{k}</dt>
                <dd className="text-foreground">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 font-mono text-[0.68rem] text-accent uppercase">How it coordinates</p>
          <p className="mt-2 text-sm leading-relaxed text-foreground">{detail.coordinates}</p>
        </>
      ) : (
        <>
          <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-accent uppercase">{title}</p>
          <p className="mt-3 text-sm leading-relaxed text-foreground">{intro}</p>
          <dl className="mt-4 grid gap-2 text-sm">
            {cadence.map(([when, who, what]) => (
              <div key={when} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-2 border-t border-line pt-2">
                <dt className="font-mono text-[0.68rem] text-muted uppercase">{when}</dt>
                <dd className="text-foreground">
                  <span className="font-medium">{who}</span>
                  <span className="block text-faint">{what}</span>
                </dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </div>
  );
}

export function AlertsCard({ heading, alerts, calm }: { heading: string; alerts: string[]; calm: string }) {
  return (
    <div className="border border-line bg-surface p-4">
      <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">{heading}</p>
      {alerts.length ? (
        <ul className="mt-2 grid gap-1.5 text-sm text-foreground">
          {alerts.map((a) => (
            <li key={a} className="flex gap-2">
              <span className="mt-2 size-1 shrink-0 bg-accent" aria-hidden />
              {a}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-faint">{calm}</p>
      )}
    </div>
  );
}

export type Seg = { a: number; b: number; color: string };
export type TimelineRow = { label: string; segs: Seg[] };

export function runs<T>(arr: ArrayLike<T>, color: (v: T) => string | null): Seg[] {
  const segs: Seg[] = [];
  let start = 0;
  for (let i = 1; i <= arr.length; i += 1) {
    if (i === arr.length || arr[i] !== arr[start]) {
      const c = color(arr[start]);
      if (c) segs.push({ a: start, b: i, color: c });
      start = i;
    }
  }
  return segs;
}

export function DayTimeline({ title, legend, rows, markers = [], t, onSeek }: { title: string; legend: [string, string][]; rows: TimelineRow[]; markers?: number[]; t: number; onSeek: (t: number) => void }) {
  const W = 760;
  const x0 = 92;
  const rowH = 18;
  const top = 18;
  const H = top + rows.length * (rowH + 4) + 18;
  const x = (mm: number) => x0 + (mm / DAY_MIN) * (W - x0 - 10);

  return (
    <div className="border border-line bg-surface p-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[0.65rem] tracking-[-0.015rem] text-muted uppercase">
        <span>{title} · click to jump</span>
        {legend.map(([color, text]) => (
          <Swatch key={text} color={color}>
            {text}
          </Swatch>
        ))}
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-2 block h-auto w-full cursor-pointer"
        role="img"
        aria-label={`${title} over 24 hours`}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const px = ((e.clientX - r.left) / r.width) * W;
          onSeek(Math.max(0, Math.min(DAY_MIN - 1, ((px - x0) / (W - x0 - 10)) * DAY_MIN)));
        }}
      >
        {rows.map((row, r) => {
          const y = top + r * (rowH + 4);
          return (
            <g key={row.label}>
              <text x={x0 - 6} y={y + 12} textAnchor="end" className="fill-muted font-mono text-[8px] uppercase">
                {row.label}
              </text>
              <rect x={x0} y={y} width={W - x0 - 10} height={rowH} fill="#f4f2f0" />
              {row.segs.map((s, i) => (
                <rect key={`${s.a}-${i}`} x={x(s.a)} y={y} width={Math.max(0.8, x(s.b) - x(s.a))} height={rowH} fill={s.color} />
              ))}
            </g>
          );
        })}
        {markers.map((mk, i) => (
          <path key={`${mk}-${i}`} d={`M${x(mk)},${top - 8} l3,6 l-6,0 z`} fill={RED} />
        ))}
        {[0, 4, 8, 12, 16, 20, 24].map((h) => (
          <text key={h} x={x(h * 60)} y={H - 4} textAnchor="middle" className="fill-muted font-mono text-[8px]">
            {String(h).padStart(2, "0")}:00
          </text>
        ))}
        <path d={`M${x(t)},${top - 2} V${H - 14}`} stroke={ACCENT} strokeWidth={1.5} />
      </svg>
    </div>
  );
}

export function polyAlong(points: [number, number][], f: number): [number, number] {
  const segs = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  let left = Math.max(0, Math.min(1, f)) * segs.reduce((a, b) => a + b, 0);
  for (let i = 0; i < segs.length; i += 1) {
    if (left <= segs[i]) {
      const k = segs[i] ? left / segs[i] : 0;
      return [points[i][0] + (points[i + 1][0] - points[i][0]) * k, points[i][1] + (points[i + 1][1] - points[i][1]) * k];
    }
    left -= segs[i];
  }
  return points[points.length - 1];
}

export function UnitBox({ b, on, alarm, dashed, onClick, name, sub, children }: { b: Box; on: boolean; alarm?: boolean; dashed?: boolean; onClick: () => void; name: string; sub: string; children?: ReactNode }) {
  return (
    <g className="cursor-pointer" onClick={onClick}>
      <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={on ? "#fff1e8" : "#ffffff"} stroke={alarm ? RED : on ? ACCENT : LINE} strokeWidth={alarm || on ? 1.8 : 1} strokeDasharray={dashed ? "4 3" : undefined} />
      <text x={b.x + 10} y={b.y + 18} className="fill-foreground text-[11px]">
        {name}
      </text>
      <text x={b.x + 10} y={b.y + 31} className="fill-muted font-mono text-[8.5px]">
        {sub}
      </text>
      {children}
    </g>
  );
}

export function BoxGauge({ b, value, cap, label, warn = false, color = "#8a8582" }: { b: Box; value: number; cap: number; label: string; warn?: boolean; color?: string }) {
  return (
    <g>
      <text x={b.x + 10} y={b.y + b.h - 22} className={`font-mono text-[8.5px] ${warn ? "fill-[#d11a1a]" : "fill-muted"}`}>
        {label}
      </text>
      <rect x={b.x + 10} y={b.y + b.h - 15} width={b.w - 20} height={6} fill="#eeecea" />
      <rect x={b.x + 10} y={b.y + b.h - 15} width={Math.max(0, Math.min(1, value / cap)) * (b.w - 20)} height={6} fill={warn ? RED : color} />
    </g>
  );
}

export function BoxText({ b, y, children, tone = "muted", size = 8.5 }: { b: Box; y: number; children: ReactNode; tone?: "muted" | "accent" | "red" | "faint" | "ink"; size?: number }) {
  const cls = { muted: "fill-muted", accent: "fill-accent", red: "fill-[#d11a1a]", faint: "fill-faint", ink: "fill-foreground" }[tone];
  return (
    <text x={b.x + 10} y={b.y + y} className={`font-mono ${cls}`} style={{ fontSize: size }}>
      {children}
    </text>
  );
}

export function ArrowDefs({ id }: { id: string }) {
  return (
    <defs>
      <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M0,0 L10,5 L0,10 z" fill="#8a8582" />
      </marker>
    </defs>
  );
}
