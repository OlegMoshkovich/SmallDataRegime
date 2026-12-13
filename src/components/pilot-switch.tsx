"use client";

import { use } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SummaryHosting } from "@/components/architecture-switch";
import { PilotFlows } from "@/components/pilot-flows";
import { PilotRepos } from "@/components/pilot-repos";
import { PilotRuntime } from "@/components/pilot-runtime";
import { PilotSchedule } from "@/components/pilot-schedule";
import { PilotDeploy } from "@/components/pilot-deploy";
import { PremisePanel } from "@/components/premise-panel";

const views = [
  { id: "flows", label: "Flows" },
  { id: "setup", label: "Repositories" },
  { id: "schedule", label: "Schedule" },
  { id: "hosting", label: "Setup" },
  { id: "deploy", label: "Deploy" },
] as const;

type View = (typeof views)[number]["id"];

function viewFromParam(value: string | null): View {
  if (value === "user flows" || value === "flow") return "flows";
  const match = views.find((item) => item.label.toLowerCase() === value);
  return match?.id ?? "hosting";
}

function paramView(value: string | string[] | undefined): string | null {
  if (typeof value === "string") return value;
  if (Array.isArray(value) && typeof value[0] === "string") return value[0];
  return null;
}

export function PilotSwitch({
  searchParams,
}: {
  searchParams: Promise<{ view?: string | string[] }>;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const clientParams = useSearchParams();
  const serverParams = use(searchParams);
  const view = viewFromParam(clientParams.get("view") ?? paramView(serverParams.view));

  function select(next: View) {
    const params = new URLSearchParams(clientParams.toString());
    if (next === "hosting") params.delete("view");
    else params.set("view", views.find((item) => item.id === next)!.label.toLowerCase());
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <div className="min-w-0">
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div
          className="ml-auto flex w-fit max-w-full flex-wrap justify-end gap-2 lg:gap-0 lg:border lg:border-line"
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
      {view === "hosting" ? (
        <div className="grid min-w-0 gap-6">
          <SummaryHosting />
          <PremisePanel />
        </div>
      ) : null}
      {view === "setup" ? (
        <div className="grid min-w-0 gap-6">
          <PilotRepos />
          <PilotRuntime />
        </div>
      ) : null}
      {view === "flows" ? <PilotFlows /> : null}
      {view === "schedule" ? <PilotSchedule /> : null}
      {view === "deploy" ? <PilotDeploy /> : null}
    </div>
  );
}
