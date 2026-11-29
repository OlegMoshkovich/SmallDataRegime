"use client";

import type { ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SystemArchitecture } from "@/components/system-architecture";

const views = [
  { id: "summary", label: "Summary" },
  { id: "setup", label: "Architecture" },
] as const;

type View = (typeof views)[number]["id"];

function isView(value: string | null): value is View {
  return views.some((item) => item.id === value);
}

function Section({ eyebrow, children }: { eyebrow: string; children: ReactNode }) {
  return (
    <section className="border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
      <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
        <span className="size-1.5 bg-accent" aria-hidden />
        {eyebrow}
      </p>
      {children}
    </section>
  );
}

export function SystemSwitch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requested = searchParams.get("view");
  const view: View = isView(requested) ? requested : "summary";

  function select(next: View) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "summary") params.delete("view");
    else params.set("view", next);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <div className="min-w-0">
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div
          className="flex w-full max-w-full flex-wrap items-center gap-2 lg:ml-auto lg:w-fit lg:max-w-full lg:justify-end lg:gap-0 lg:border lg:border-line"
          role="group"
          aria-label="View"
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

      {view === "summary" ? (
        <Section eyebrow="System">
          <p className="mt-5 max-w-xl text-base leading-snug text-faint">
            Staff, analysts, developers, and bank apps enter through access and the gateway. Knowledge, data, and code can run alone or together. Every model call goes through the proxy, and the audit log keeps the request.
          </p>
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead className="bg-[#f4f3f2] font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
                <tr>
                  <th className="px-4 py-3 font-normal text-muted">Band</th>
                  <th className="px-4 py-3 font-normal text-muted">What it holds</th>
                </tr>
              </thead>
              <tbody>
                {(
                  [
                    ["Callers", "Staff, analysts, developers, and the bank's own apps"],
                    ["Access", "Corporate SSO, one internal URL"],
                    ["Gateway", "Who asks, policy, routing, and budget. Every request passes through it"],
                    ["Modules", "Knowledge, data, and code. The three agents share one design"],
                    ["Model layer", "The proxy picks the model. Chat, reasoning, and embeddings stay on the bank's GPUs"],
                    ["Audit", "Every request, tool call, and model call"],
                  ] as const
                ).map(([band, holds]) => (
                  <tr key={band} className="border-t border-line">
                    <td className="px-4 py-3">{band}</td>
                    <td className="px-4 py-3 text-faint">{holds}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      ) : null}

      {view === "setup" ? <SystemArchitecture /> : null}
    </div>
  );
}
