function Box({
  title,
  detail,
  className = "",
}: {
  title: string;
  detail?: string;
  className?: string;
}) {
  return (
    <div className={`border border-line bg-surface px-3 py-2.5 ${className}`}>
      <p className="font-mono text-[0.65rem] tracking-[-0.015rem] text-foreground uppercase">{title}</p>
      {detail ? <p className="mt-1 text-xs leading-snug text-faint">{detail}</p> : null}
    </div>
  );
}

function Down() {
  return (
    <div className="flex justify-center py-1 text-[#d6d3d2]" aria-hidden>
      <svg viewBox="0 0 12 16" className="h-4 w-3" fill="none" stroke="currentColor" strokeWidth="1.25">
        <path d="M6 1v11" />
        <path d="M2 8.5 6 13l4-4.5" />
      </svg>
    </div>
  );
}

function Right() {
  return (
    <div className="flex items-center justify-center px-1 text-accent" aria-hidden>
      <svg viewBox="0 0 16 12" className="h-3 w-4" fill="none" stroke="currentColor" strokeWidth="1.25">
        <path d="M1 6h11" />
        <path d="M8.5 2 13 6l-4.5 4" />
      </svg>
    </div>
  );
}

const moduleTracks = "lg:grid-cols-[minmax(0,1fr)_0.75rem_minmax(0,1fr)_0.75rem_minmax(0,1fr)]";

function Fork() {
  return (
    <div className={`relative hidden h-16 lg:grid ${moduleTracks}`} aria-hidden>
      <div className="absolute top-0 left-1/2 h-6 w-px -translate-x-1/2 bg-[#c8c4c2]" />
      <div className="absolute top-6 h-px bg-[#c8c4c2]" style={{ left: "calc((100% - 1.5rem) / 6)", right: "calc((100% - 1.5rem) / 6)" }} />
      {[0, 1, 2].map((index) => (
        <div key={index} className="flex justify-center pt-6" style={{ gridColumn: index * 2 + 1 }}>
          <div className="h-full w-px bg-[#c8c4c2]" />
        </div>
      ))}
    </div>
  );
}

const callers = [
  { title: "Staff", detail: "Chat and search" },
  { title: "Analysts", detail: "Ask the data" },
  { title: "Developers", detail: "IDE and terminal" },
  { title: "Enterprise apps", detail: "Through the API" },
] as const;

const steps = [
  { title: "1. Who asks", detail: "SSO token, team" },
  { title: "2. Policy", detail: "Allowed use case?" },
  { title: "3. Routing", detail: "Module and model" },
  { title: "4. Budget", detail: "Reserve tokens" },
] as const;

const modules = [
  {
    title: "Knowledge",
    detail: "Like Glean",
    items: ["Connectors", "Index, graph"],
    agent: "Search agent",
  },
  {
    title: "Data",
    detail: "Like Databricks",
    items: ["Ingestion", "Tables, catalog"],
    agent: "SQL agent",
  },
  {
    title: "Code",
    detail: "Like Cursor",
    items: ["Repo sync", "Code index"],
    agent: "Coding agent",
  },
] as const;

const design = [
  "Code sets steps",
  "Model reasons",
  "Runs as the user",
  "Allowed tools only",
  "Limits, approvals",
  "Typed, logged result",
] as const;

const models = [
  { title: "Chat, code", detail: "General model" },
  { title: "Reasoning", detail: "Compliance, SQL" },
  { title: "Embeddings", detail: "Plus reranker" },
] as const;

export function SystemArchitecture() {
  return (
    <section className="border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
      <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
        <span className="size-1.5 bg-accent" aria-hidden />
        How the system runs
      </p>
      <div className="mt-8 max-w-5xl">
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {callers.map((item) => (
            <Box key={item.title} title={item.title} detail={item.detail} />
          ))}
        </div>
        <div className="hidden lg:grid lg:grid-cols-4">
          {callers.map((item) => (
            <Down key={item.title} />
          ))}
        </div>
        <div className="lg:hidden">
          <Down />
        </div>

        <div className="border border-line px-3 py-3 text-center">
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">Access</p>
          <p className="mt-1 text-xs leading-snug text-faint">Corporate SSO, one internal URL</p>
        </div>
        <Down />

        <div className="border border-accent px-3 py-4">
          <p className="text-center font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Gateway</p>
          <p className="mt-1 text-center text-xs leading-snug text-faint">Shared by every module, every request passes through it</p>
          <div className="mt-4 grid gap-2 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] lg:items-center">
            {steps.map((step, index) => (
              <div key={step.title} className="contents">
                <Box title={step.title} detail={step.detail} />
                {index < steps.length - 1 ? (
                  <>
                    <div className="hidden lg:block">
                      <Right />
                    </div>
                    <div className="lg:hidden">
                      <Down />
                    </div>
                  </>
                ) : null}
              </div>
            ))}
          </div>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <Box title="Rules from four files" detail="Teams, models, use cases, routes" />
            <Box title="On the way back" detail="Output guard, then log" />
          </div>
        </div>

        <div className="lg:hidden">
          <Down />
        </div>
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_14.5rem] lg:items-stretch lg:gap-x-8">
          <div className="flex min-w-0 flex-col lg:h-full">
            <Fork />
            <div className="grid gap-3 lg:hidden">
              {modules.map((item) => (
                <div key={item.title} className="border border-dashed border-line px-3 py-3">
                  <p className="text-center font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">{item.title}</p>
                  <p className="mt-1 text-center text-xs leading-snug text-faint">{item.detail}</p>
                  <div className="mt-4 grid gap-4">
                    {item.items.map((name) => (
                      <Box key={name} title={name} />
                    ))}
                    <Box title={item.agent} />
                  </div>
                </div>
              ))}
            </div>
            <div className={`hidden h-full flex-1 lg:grid lg:grid-rows-[auto_auto_1fr] ${moduleTracks}`}>
              {modules.map((item, index) => (
                <div key={item.title} className="border-x border-t border-dashed border-line px-3 pt-4 pb-4" style={{ gridColumn: index * 2 + 1 }}>
                  <p className="text-center font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">{item.title}</p>
                  <p className="mt-1 text-center text-xs leading-snug text-faint">{item.detail}</p>
                  <div className="mt-4 grid gap-4">
                    {item.items.map((name) => (
                      <Box key={name} title={name} />
                    ))}
                  </div>
                </div>
              ))}
              <div className="relative col-span-5 grid grid-cols-subgrid outline outline-1 outline-dashed outline-[#FF5C00]">
                {modules.map((item, index) => (
                  <div key={item.agent} className="border-x border-dashed border-line px-3" style={{ gridColumn: index * 2 + 1 }}>
                    <div className="h-8" aria-hidden />
                    <Box title={item.agent} />
                    <div className="h-8" aria-hidden />
                  </div>
                ))}
                <div className="absolute top-1/2 -right-8 -translate-y-1/2">
                  <Right />
                </div>
              </div>
              {modules.map((item, index) => (
                <div key={`${item.title}-stem`} className="border-x border-b border-dashed border-line" style={{ gridColumn: index * 2 + 1 }} />
              ))}
            </div>
            <div className={`mt-1 hidden lg:grid ${moduleTracks}`}>
              {modules.map((item, index) => (
                <div key={item.title} style={{ gridColumn: index * 2 + 1 }}>
                  <Down />
                </div>
              ))}
            </div>
          </div>
          <div className="mt-3 flex flex-col justify-center gap-5 px-3 py-5 lg:mt-0 lg:h-full lg:py-6">
            <div>
              <p className="text-center font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Agent design</p>
              <p className="mt-1 text-center text-xs leading-snug text-faint">Same in all three</p>
            </div>
            <div className="flex flex-col gap-3">
              {design.map((name) => (
                <Box key={name} title={name} className="shrink-0" />
              ))}
            </div>
          </div>
        </div>
        <div className="lg:hidden">
          <Down />
        </div>

        <div className="border border-accent px-3 py-3 text-center">
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">LLM proxy</p>
          <p className="mt-1 text-xs leading-snug text-faint">Picks the right model for each call, with fallbacks, the only path out</p>
        </div>
        <Down />

        <div className="border border-line px-3 py-4">
          <p className="text-center font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">Models on the enterprise&apos;s GPUs</p>
          <p className="mt-1 text-center text-xs leading-snug text-faint">Called only by the proxy</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {models.map((item) => (
              <Box key={item.title} title={item.title} detail={item.detail} />
            ))}
          </div>
        </div>

        <div className="mt-3 flex flex-col gap-1 border border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">Audit log</p>
          <p className="text-xs leading-snug text-faint">Every request, tool call and model call</p>
        </div>

        <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
          <li className="flex items-center gap-2 text-xs text-faint">
            <span className="size-3 border border-line bg-[#f4f3f2]" aria-hidden />
            Always deployed
          </li>
          <li className="flex items-center gap-2 text-xs text-faint">
            <span className="size-3 border border-dashed border-line" aria-hidden />
            Module, on its own or together
          </li>
          <li className="flex items-center gap-2 text-xs text-faint">
            <span className="size-3 bg-accent" aria-hidden />
            Shared control
          </li>
        </ul>
      </div>
    </section>
  );
}
