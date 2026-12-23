"use client";

import {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

export type GlossaryEntry = readonly [string, string];

type ActiveTooltip = {
  term: string;
  meaning: string;
  rect: DOMRect;
};

type Token =
  | { type: "text"; value: string }
  | { type: "term"; value: string; term: string; meaning: string };

type GlossaryContextValue = {
  tokenize: (text: string) => Token[];
  show: (term: string, meaning: string, target: Element) => void;
  hide: () => void;
};

const GlossaryContext = createContext<GlossaryContextValue | null>(null);

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isAcronym(value: string) {
  return /^[A-Z0-9][A-Z0-9.\-/]*$/.test(value) && /[A-Z]/.test(value);
}

function extractAliases(rawTerm: string): string[] {
  const aliases = new Set<string>();
  const trimmed = rawTerm.trim();
  if (!trimmed) return [];
  aliases.add(trimmed);

  // Extract parenthetical acronyms or qualifiers, e.g. "Hot strip mill (HSM)" -> "Hot strip mill", "HSM"
  const parenMatch = trimmed.match(/^(.+?)\s*\(([^)]+)\)$/);
  if (parenMatch) {
    const base = parenMatch[1].trim();
    const inside = parenMatch[2].trim();
    if (base.length >= 3) aliases.add(base);
    if (inside.length >= 2 && /[A-Za-z]/.test(inside)) aliases.add(inside);
    if (inside.includes("/")) {
      for (const part of inside.split("/")) {
        const clean = part.trim();
        if (clean.length >= 2) aliases.add(clean);
      }
    }
  }

  // Split slash-separated terms, e.g. "DRI / HBI" -> "DRI", "HBI"
  if (trimmed.includes("/")) {
    for (const part of trimmed.split("/")) {
      const clean = part.trim();
      if (clean.length >= 2) aliases.add(clean);
    }
  }

  // Split hyphenated all-caps acronyms, e.g. "BF-BOF" -> "BF", "BOF"
  if (trimmed.includes("-") && isAcronym(trimmed)) {
    for (const part of trimmed.split("-")) {
      const clean = part.trim();
      if (clean.length >= 2 && isAcronym(clean)) aliases.add(clean);
    }
  }

  return Array.from(aliases);
}

function buildTokenizer(items: readonly GlossaryEntry[]) {
  const lookup = new Map<string, { term: string; meaning: string; caseSensitive: boolean }>();
  const patterns: string[] = [];

  for (const [term, meaning] of items) {
    for (const alias of extractAliases(term)) {
      const key = alias.toLowerCase();
      if (!lookup.has(key)) {
        lookup.set(key, {
          term,
          meaning,
          caseSensitive: isAcronym(alias) && alias.length <= 5,
        });
        patterns.push(alias);
        if (!alias.toLowerCase().endsWith("s")) {
          const plural = `${alias}s`;
          const pluralKey = plural.toLowerCase();
          if (!lookup.has(pluralKey)) {
            lookup.set(pluralKey, {
              term,
              meaning,
              caseSensitive: isAcronym(alias) && alias.length <= 5,
            });
            patterns.push(plural);
          }
        }
      }
    }
  }

  if (patterns.length === 0) {
    return (text: string): Token[] => [{ type: "text", value: text }];
  }

  // Longest first so "BF-BOF" matches before "BF" or "BOF"
  patterns.sort((a, b) => b.length - a.length);
  const source = patterns.map(escapeRegex).join("|");
  const regex = new RegExp(`(?<![A-Za-z0-9])(${source})(?![A-Za-z0-9])`, "gi");

  return (text: string): Token[] => {
    const tokens: Token[] = [];
    let lastIndex = 0;
    regex.lastIndex = 0;

    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      const matched = match[0];
      const entry = lookup.get(matched.toLowerCase());
      if (!entry) continue;
      if (entry.caseSensitive) {
        const upper = matched.toUpperCase();
        const plural = upper.endsWith("S") ? `${upper.slice(0, -1)}s` : upper;
        if (matched !== upper && matched !== plural) continue;
      }

      if (match.index > lastIndex) {
        tokens.push({ type: "text", value: text.slice(lastIndex, match.index) });
      }
      tokens.push({
        type: "term",
        value: matched,
        term: entry.term,
        meaning: entry.meaning,
      });
      lastIndex = match.index + matched.length;
    }

    if (lastIndex < text.length) {
      tokens.push({ type: "text", value: text.slice(lastIndex) });
    }

    return tokens.length > 0 ? tokens : [{ type: "text", value: text }];
  };
}

export function GlossaryProvider({
  items,
  children,
}: {
  items?: readonly GlossaryEntry[];
  children: ReactNode;
}) {
  const [active, setActive] = useState<ActiveTooltip | null>(null);

  const tokenize = useMemo(() => buildTokenizer(items ?? []), [items]);

  const show = useCallback((term: string, meaning: string, target: Element) => {
    const rect = target.getBoundingClientRect();
    setActive({ term, meaning, rect });
  }, []);

  const hide = useCallback(() => {
    setActive(null);
  }, []);

  const value = useMemo(() => ({ tokenize, show, hide }), [tokenize, show, hide]);

  return (
    <GlossaryContext.Provider value={value}>
      {children}
      {active && typeof document !== "undefined"
        ? createPortal(<TooltipCard active={active} />, document.body)
        : null}
    </GlossaryContext.Provider>
  );
}

function TooltipCard({ active }: { active: ActiveTooltip }) {
  const maxWidth = 320;
  const padding = 12;
  const viewportWidth = typeof window !== "undefined" ? window.innerWidth : 1200;
  const viewportHeight = typeof window !== "undefined" ? window.innerHeight : 800;

  const centerX = active.rect.left + active.rect.width / 2;
  const left = Math.max(
    padding,
    Math.min(centerX - maxWidth / 2, viewportWidth - maxWidth - padding),
  );

  // Place underneath the hovered term by default; flip above only if very close to the bottom edge
  const spaceBelow = viewportHeight - active.rect.bottom;
  const placeAbove = spaceBelow < 110 && active.rect.top > 120;
  const top = placeAbove ? active.rect.top - 8 : active.rect.bottom + 8;

  return (
    <div
      role="tooltip"
      style={{
        position: "fixed",
        left,
        top,
        width: maxWidth,
        transform: placeAbove ? "translateY(-100%)" : undefined,
        zIndex: 9999,
      }}
      className="pointer-events-none border border-foreground bg-surface px-3.5 py-2.5 text-left shadow-md"
    >
      <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-accent uppercase">
        {active.term}
      </p>
      <p className="mt-1 text-xs leading-relaxed text-faint">{active.meaning}</p>
    </div>
  );
}

function annotateNode(
  node: ReactNode,
  ctx: GlossaryContextValue,
): ReactNode {
  if (typeof node === "string") {
    const tokens = ctx.tokenize(node);
    if (tokens.length === 1 && tokens[0].type === "text") return node;
    return tokens.map((token, index) => {
      if (token.type === "text") return <Fragment key={index}>{token.value}</Fragment>;
      return (
        <span
          key={index}
          tabIndex={0}
          onMouseEnter={(e) => ctx.show(token.term, token.meaning, e.currentTarget)}
          onMouseLeave={ctx.hide}
          onFocus={(e) => ctx.show(token.term, token.meaning, e.currentTarget)}
          onBlur={ctx.hide}
          className="cursor-help underline decoration-dotted decoration-line underline-offset-3 transition-colors hover:text-accent hover:decoration-[#a8a29e] focus:text-accent focus:decoration-[#a8a29e] focus:outline-none"
        >
          {token.value}
        </span>
      );
    });
  }

  if (Array.isArray(node)) {
    return node.map((child, index) => (
      <Fragment key={index}>{annotateNode(child, ctx)}</Fragment>
    ));
  }

  return node;
}

export function GlossaryText({ children }: { children: ReactNode }) {
  const ctx = useContext(GlossaryContext);
  if (!ctx) return <>{children}</>;
  return <>{annotateNode(children, ctx)}</>;
}

export function SvgGlossaryText({ text }: { text: string }) {
  const ctx = useContext(GlossaryContext);
  if (!ctx) return <>{text}</>;
  const tokens = ctx.tokenize(text);
  if (tokens.length === 1 && tokens[0].type === "text") return <>{text}</>;

  return (
    <>
      {tokens.map((token, index) => {
        if (token.type === "text") return <Fragment key={index}>{token.value}</Fragment>;
        return (
          <tspan
            key={index}
            onMouseEnter={(e) => ctx.show(token.term, token.meaning, e.currentTarget)}
            onMouseLeave={ctx.hide}
            className="cursor-help"
            style={{ textDecoration: "underline", textDecorationStyle: "dotted", textDecorationColor: "#d6d3d2" }}
          >
            {token.value}
          </tspan>
        );
      })}
    </>
  );
}
