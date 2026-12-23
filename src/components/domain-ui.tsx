"use client";

import type { ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  GlossaryProvider,
  GlossaryText,
  type GlossaryEntry,
} from "@/components/glossary-tooltip";

export function Section({
  kicker,
  children,
}: {
  kicker: string;
  children: ReactNode;
}) {
  return (
    <section className="w-full min-w-0 border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
      <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
        <span className="size-1.5 bg-accent" aria-hidden />
        {kicker}
      </p>
      {children}
    </section>
  );
}

export function Lede({ children }: { children: ReactNode }) {
  return (
    <p className="mt-5 max-w-3xl text-base leading-relaxed text-faint">
      <GlossaryText>{children}</GlossaryText>
    </p>
  );
}

export function Caption({ children }: { children: ReactNode }) {
  return (
    <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">
      <GlossaryText>{children}</GlossaryText>
    </p>
  );
}

export function Table({
  head,
  rows,
  mono = 0,
}: {
  head: string[];
  rows: readonly (readonly string[])[];
  mono?: number;
}) {
  return (
    <div className="mt-8 min-w-0 max-w-full overflow-x-auto border border-line">
      <table className="w-full min-w-[44rem] border-collapse text-left">
        <thead className="bg-[#f4f3f2] font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
          <tr>
            {head.map((cell) => (
              <th key={cell} className="px-4 py-3 font-normal text-muted">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.join("|")} className="border-t border-line align-top">
              {row.map((cell, index) => (
                <td
                  key={index}
                  className={
                    index < mono
                      ? "px-4 py-3 font-mono text-[0.75rem] tracking-[-0.015rem] whitespace-nowrap uppercase"
                      : "px-4 py-3 text-sm text-faint"
                  }
                >
                  <GlossaryText>{cell}</GlossaryText>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Cards({
  items,
}: {
  items: readonly { title: string; body: string }[];
}) {
  return (
    <div className="mt-8 grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <div key={item.title} className="border border-line px-4 py-4">
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
            <GlossaryText>{item.title}</GlossaryText>
          </p>
          <p className="mt-2 text-sm leading-relaxed text-faint">
            <GlossaryText>{item.body}</GlossaryText>
          </p>
        </div>
      ))}
    </div>
  );
}

export function Facts({
  items,
}: {
  items: readonly (readonly [string, string])[];
}) {
  return (
    <dl className="mt-8 grid min-w-0 gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
      {items.map(([value, label]) => (
        <div key={label} className="bg-surface px-4 py-4">
          <dt className="text-2xl tracking-[-0.03em]">{value}</dt>
          <dd className="mt-1 text-sm leading-snug text-faint">
            <GlossaryText>{label}</GlossaryText>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function GlossaryList({
  items,
}: {
  items: readonly (readonly [string, string])[];
}) {
  return (
    <Section kicker="Glossary">
      <dl className="mt-8 grid border-b border-line">
        {items.map(([term, meaning]) => (
          <div
            key={term}
            className="grid gap-1 border-t border-line py-3 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-6"
          >
            <dt className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
              {term}
            </dt>
            <dd className="text-sm leading-relaxed text-faint">{meaning}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

export function DomainShell<T extends string>({
  title,
  label,
  views,
  panels,
  glossary,
}: {
  title: string;
  label: string;
  views: readonly { id: T; label: string }[];
  panels: Record<T, ReactNode>;
  glossary?: readonly GlossaryEntry[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const first = views[0].id;
  const requested = searchParams.get("view");
  const view = views.find((item) => item.id === requested)?.id ?? first;

  function select(next: T) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === first) params.delete("view");
    else params.set("view", next);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

  return (
    <div className="min-w-0">
      <div className="mb-4 flex min-w-0 flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center lg:gap-4">
        <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-muted uppercase">
          {title}
        </p>
        <div
          className="flex w-full min-w-0 flex-wrap justify-start gap-2 lg:ml-auto lg:w-fit lg:justify-end lg:gap-0 lg:border lg:border-line"
          role="group"
          aria-label={label}
        >
          {views.map((item, index) => {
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
      <div className="min-w-0">
        <GlossaryProvider items={glossary}>{panels[view]}</GlossaryProvider>
      </div>
    </div>
  );
}
