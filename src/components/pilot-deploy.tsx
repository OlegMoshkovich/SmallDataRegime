function Eyebrow({ children }: { children: string }) {
  return (
    <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
      <span className="size-1.5 bg-accent" aria-hidden />
      {children}
    </p>
  );
}

function Cell({
  title,
  body,
  note,
  accent = false,
}: {
  title: string;
  body: string;
  note?: string;
  accent?: boolean;
}) {
  return (
    <div className={`border px-3 py-3 ${accent ? "border-accent" : "border-line"}`}>
      <p className="font-mono text-[0.7rem] tracking-[-0.01em] uppercase">{title}</p>
      <p className="mt-1 text-sm leading-snug text-faint">{body}</p>
      {note ? <p className="mt-1 font-mono text-[0.65rem] tracking-[-0.01em] text-muted">{note}</p> : null}
    </div>
  );
}

const simServices = [
  { title: "Warehouse", body: "Bank Postgres. Customers and transactions for the demo.", note: "postgres:16 · :5433" },
  { title: "Identity", body: "SSO stand-in. Access signs users in against this realm.", note: "Keycloak 26 · :8081" },
  { title: "Document store", body: "SharePoint-like API. Policies and circulars.", note: "air/documents · :8082" },
  { title: "Version control", body: "Repos and tickets. Code clones and opens PRs here.", note: "Gitea 1.22 · :3002" },
  { title: "Version-control init", body: "One-shot: create the admin user.", note: "Gitea · exits" },
  { title: "Version-control seed", body: "One-shot: seed the payments repo and bot.", note: "python:3.12-slim · exits" },
];

const platformServices = [
  { title: "Access", body: "SSO proxy and HTTPS front door. Only published port on the App VM.", note: "air/access · :8443", accent: true },
  { title: "Shared UI", body: "Chat shell behind Access.", note: "air/shared-ui" },
  { title: "Gateway", body: "Policy, routing, budgets. Every module request goes through here.", note: "air/gateway", accent: true },
  { title: "Audit", body: "Hash-chained log. Gateway, proxy, and modules write here.", note: "air/audit" },
  { title: "LLM proxy", body: "Sole path to models. LiteLLM aliases for chat, code, reasoning, embeddings.", note: "air/llm-proxy", accent: true },
  { title: "Postgres", body: "AIR’s own store: runs, audit, gateway, LiteLLM. Not the bank warehouse.", note: "postgres:16.6" },
];

const moduleServices = [
  { title: "air-code", body: "OpenCode adapter for coding tickets. Same agent image as Data.", note: "air/air-code-agent" },
  { title: "air-code-tools", body: "MCP tools: Gitea, documents, core-db.", note: "air/air-code-tools" },
  { title: "air-data", body: "SQL / warehouse agent. Same agent image as Code, different manifest.", note: "air/air-code-agent" },
  { title: "air-data-tools", body: "MCP tools for Data. Same tools image as Code.", note: "air/air-code-tools" },
  { title: "air-documents", body: "Document-search agent.", note: "air/air-documents" },
  { title: "air-documents-tools", body: "MCP tools against the SharePoint-like API.", note: "air/air-documents-tools" },
];

export function PilotDeploy() {
  return (
    <div className="grid min-w-0 gap-6 *:min-w-0">
      <section className="border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
        <Eyebrow>The-AIR-Deploy</Eyebrow>
        <h2 className="mt-4 text-2xl tracking-[-0.04em]">Opaque pack for a staged walkthrough</h2>
        <div className="mt-6 grid max-w-4xl gap-5 text-base leading-relaxed text-faint">
          <p>
            The-AIR-Deploy is what you take into the room. Two folders, two unpacks, then wire them
            together. Sim is the bank side. App is AIR. They only meet through URLs and secrets in
            App’s <span className="font-mono text-[0.85em] text-foreground">.env</span>. Real
            deployments replace sim with the bank’s own systems by changing those URLs — not by
            opening AIR’s images.
          </p>
          <p>
            Images are opaque tarballs. Compose files have no build contexts. GitHub git cannot hold
            files over 100MB, so the tarballs live on the{" "}
            <a
              href="https://github.com/THE-AIR-LAB/The-AIR-Deploy/releases/tag/v0.1.0"
              className="text-foreground underline decoration-[#b8b3b0] underline-offset-2"
            >
              v0.1.0 release
            </a>
            , not in the tree. Clone{" "}
            <a
              href="https://github.com/THE-AIR-LAB/The-AIR-Deploy"
              className="text-foreground underline decoration-[#b8b3b0] underline-offset-2"
            >
              THE-AIR-LAB/The-AIR-Deploy
            </a>
            , then <span className="font-mono text-[0.85em] text-foreground">./images/download-release.sh</span>.
          </p>
        </div>
      </section>

      <section className="border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
        <Eyebrow>Folder</Eyebrow>
        <pre className="mt-6 overflow-x-auto border border-line bg-[#ffffff] px-4 py-4 font-mono text-[0.75rem] leading-relaxed text-foreground">
{`The-AIR-Deploy/
├── DEMO.md            talk track: sim → app → connect
├── RUNBOOK.md         App VM guide
├── pack.sh            builder fills images/ and sim/data/
├── sim/               Part 1 · bank simulation
│   ├── RUNBOOK.md
│   ├── compose.yaml
│   ├── load.sh / up.sh
│   └── data/          fixtures from pack.sh (gitignored)
├── app/               Part 2 · AIR platform
│   ├── RUNBOOK.md
│   ├── compose.platform.yaml
│   ├── compose.modules.yaml
│   ├── postgres/init.sql
│   └── load.sh / up.sh
└── images/
    ├── MANIFEST.txt
    ├── download-release.sh
    ├── app/*.tar      11 platform + module images
    ├── sim/*.tar      documents API (+ unused bank-access)
    └── upstream/*.tar postgres, keycloak, gitea, python`}
        </pre>
      </section>

      <section className="border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
        <Eyebrow>Walkthrough</Eyebrow>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          <li className="border border-line px-4 py-4">
            <p className="font-mono text-[0.75rem] text-muted uppercase">01 · Sim</p>
            <p className="mt-2 font-mono text-[0.8rem] uppercase">Bank side</p>
            <p className="mt-2 text-sm leading-snug text-faint">
              <span className="font-mono text-[0.8em] text-foreground">cd sim && ./load.sh && ./up.sh</span>
              . Identity, document store, version control, warehouse. AIR is not running yet.
            </p>
          </li>
          <li className="border border-line px-4 py-4">
            <p className="font-mono text-[0.75rem] text-muted uppercase">02 · App</p>
            <p className="mt-2 font-mono text-[0.8rem] uppercase">Opaque platform</p>
            <p className="mt-2 text-sm leading-snug text-faint">
              <span className="font-mono text-[0.8em] text-foreground">cd app && ./load.sh ../images/app</span>
              . Access, gateway, audit, UI, LLM proxy, Code / Data / Documents.
            </p>
          </li>
          <li className="border border-accent px-4 py-4">
            <p className="font-mono text-[0.75rem] text-muted uppercase">03 · Connect</p>
            <p className="mt-2 font-mono text-[0.8rem] uppercase">URLs only</p>
            <p className="mt-2 text-sm leading-snug text-faint">
              Point <span className="font-mono text-[0.8em] text-foreground">app/.env</span> at sim
              (Keycloak, Gitea, docs API, warehouse:5433). Prove login + an agent path.
            </p>
          </li>
        </ol>
      </section>

      <section className="border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
        <Eyebrow>Sim · air-bank-sim</Eyebrow>
        <p className="mt-4 max-w-3xl text-sm leading-snug text-faint">
          Compose file <span className="font-mono text-[0.85em] text-foreground">sim/compose.yaml</span>.
          Ports are published so the demo laptop can open them. One-shots exit after seeding Gitea.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {simServices.map((item) => (
            <Cell key={item.title} {...item} />
          ))}
        </div>
      </section>

      <section className="border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
        <Eyebrow>App platform · air-platform</Eyebrow>
        <p className="mt-4 max-w-3xl text-sm leading-snug text-faint">
          <span className="font-mono text-[0.85em] text-foreground">app/compose.platform.yaml</span>.
          Networks: edge, core, modules. Only Access is on the host (8443). Postgres here is AIR
          state — not the bank warehouse.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {platformServices.map((item) => (
            <Cell key={item.title} {...item} />
          ))}
        </div>
      </section>

      <section className="border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
        <Eyebrow>App modules · air-modules</Eyebrow>
        <p className="mt-4 max-w-3xl text-sm leading-snug text-faint">
          <span className="font-mono text-[0.85em] text-foreground">app/compose.modules.yaml</span>.
          Joins the <span className="font-mono text-[0.85em] text-foreground">air-modules</span>{" "}
          network created by the platform file. Code and Data reuse the same agent and tools images
          with different manifests.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {moduleServices.map((item) => (
            <Cell key={item.title} {...item} />
          ))}
        </div>
        <p className="mt-6 text-sm leading-snug text-faint">
          Packed but not started by default:{" "}
          <span className="font-mono text-[0.85em] text-foreground">air/tools-google-drive</span>,{" "}
          <span className="font-mono text-[0.85em] text-foreground">air/tools-sharepoint</span>,{" "}
          <span className="font-mono text-[0.85em] text-foreground">air/bank-access</span>. Identity
          in sim is Keycloak, not that last image.
        </p>
      </section>

      <section className="border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
        <Eyebrow>How they wire</Eyebrow>
        <pre className="mt-6 overflow-x-auto border border-line bg-[#ffffff] px-4 py-4 font-mono text-[0.75rem] leading-relaxed text-foreground">
{`Browser → access:8443 → shared-ui + gateway
                              │
                    code / data / documents modules
                              │
                    llm-proxy → GPU / OpenRouter
                              │
                    app/.env URLs → sim
                      Keycloak · Gitea · docs API · warehouse:5433`}
        </pre>
        <p className="mt-4 max-w-3xl text-sm leading-snug text-faint">
          After a full demo up: 6 sim services (including two one-shots), 6 platform, 6 modules.
          Image pack: 11 app tars, 2 sim tars, 4 upstream tars.
        </p>
      </section>
    </div>
  );
}
