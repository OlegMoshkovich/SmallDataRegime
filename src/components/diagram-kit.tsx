"use client";

import type { ReactNode } from "react";
import { SvgGlossaryText } from "@/components/glossary-tooltip";

export const ink = "#101010";
export const paper = "#f4f3f2";
export const line = "#d6d3d2";
export const dash = "#c8c4c2";
export const accent = "#FF5C00";
export const soft = "#fff1e8";

export function Arrow({ id }: { id: string }) {
  return (
    <defs>
      <marker id={id} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0 0 L10 5 L0 10 Z" fill="context-stroke" />
      </marker>
    </defs>
  );
}

export function Frame({ children, minWidth = "56rem" }: { children: ReactNode; minWidth?: string }) {
  return (
    <div className="mt-8 w-full min-w-0 max-w-full overflow-x-auto border border-line bg-[#f4f3f2]">
      <div style={{ minWidth }}>{children}</div>
    </div>
  );
}

export function Lines({ x, y, lines, step = 16, anchor = "start" }: { x: number; y: number; lines: readonly string[]; step?: number; anchor?: "start" | "middle" | "end" }) {
  return (
    <>
      {lines.map((text, index) => (
        <text key={text} x={x} y={y + index * step} textAnchor={anchor} className="fill-faint font-mono text-[10px]">
          <SvgGlossaryText text={text} />
        </text>
      ))}
    </>
  );
}

export function Kicker({ x, y, children, color = "fill-muted", anchor = "start" }: { x: number; y: number; children: string; color?: string; anchor?: "start" | "middle" | "end" }) {
  return (
    <text x={x} y={y} textAnchor={anchor} className={`${color} font-mono text-[10px] tracking-tight uppercase`}>
      <SvgGlossaryText text={children} />
    </text>
  );
}

export function Box({ x, y, w, h, title, sub, accentBox = false }: { x: number; y: number; w: number; h: number; title: string; sub: string; accentBox?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={accentBox ? soft : "#ffffff"} stroke={accentBox ? accent : ink} />
      <text x={x + 14} y={y + 24} className={`${accentBox ? "fill-accent" : "fill-foreground"} font-mono text-[11px] tracking-tight uppercase`}>
        <SvgGlossaryText text={title} />
      </text>
      <text x={x + 14} y={y + 42} className="fill-faint font-mono text-[10px]">
        <SvgGlossaryText text={sub} />
      </text>
    </g>
  );
}
