const machines = [
  {
    name: "ai-app VM",
    size: "16 vCPU, 64 GB RAM, 1 TB SSD; RHEL 9 or Ubuntu 24.04; Docker Compose v2",
    runs: "Access, gateway, LLM proxy, audit, Code / Data / Knowledge modules, Postgres, Redis",
  },
  {
    name: "ai-gpu host",
    size: "Existing GPU server, at least 2× 80 GB GPUs; 32 vCPU, 256 GB RAM, 2 TB NVMe",
    runs: "vLLM chat/code, vLLM reasoning, embeddings + reranker",
  },
  {
    name: "simulation VM",
    size: "8 vCPU, 32 GB RAM, no GPU; make sim / sim-small",
    runs: "air-bank-sim: Keycloak, core-db, documents API, Gitea, scenarios, answer keys",
  },
];

const reach = [
  { title: "One URL", body: "ai.enterprise.internal on 443, internal CA certificate", accent: true },
  { title: "Paths", body: "UI at /, API at /api/v1", accent: false },
  { title: "Who", body: "Corporate network and VPN only", accent: false },
  { title: "GPU firewall", body: "Model ports open to ai-app only", accent: false },
  { title: "Bank link", body: "Simulation VM over the network only — same shape as a real bank", accent: false },
];

const stack = [
  ["Language", "TypeScript 5, Node.js 22 LTS", "One language from API to agents"],
  ["HTTP", "Fastify", "Fast, schema-first"],
  ["Validation", "Zod; OpenAPI from it", "One schema for API, policy, output"],
  ["Agent runtime", "Shared SDK + OpenCode modules", "Code, Data, Knowledge as containers"],
  ["Agent tools", "MCP in each module; shared tools later", "Git/Jira shared MCP not built yet"],
  ["Data", "Postgres 16 + pgvector, Redis 7", "Platform runs and indexes — not bank core-db"],
  ["Model access", "LiteLLM proxy", "Only path to GPUs and egress"],
  ["Serving", "vLLM; embedding server", "OpenAI-compatible, shared GPUs"],
  ["Identity", "Keycloak on air-bank-sim", "Access signs in against the bank"],
  ["Audit", "Hash-chained log writer", "Gateway, proxy, modules write here"],
  ["Tests", "Vitest, Testcontainers, evals/", "Quality tested like code"],
  ["CI", "Enterprise CI; Trivy, cosign, SBOM", "Signed images, internal registry"],
] as const;

function Eyebrow({ children }: { children: string }) {
  return (
    <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
      <span className="size-1.5 bg-accent" aria-hidden />
      {children}
    </p>
  );
}

function HostCell({
  title,
  body,
  accent = false,
}: {
  title: string;
  body: string;
  accent?: boolean;
}) {
  return (
    <div className={`border px-3 py-3 ${accent ? "border-accent" : "border-line"}`}>
      <p className="font-mono text-[0.7rem] tracking-[-0.01em] uppercase">{title}</p>
      <p className="mt-1 text-sm leading-snug text-faint">{body}</p>
    </div>
  );
}

export function PremisePanel() {
  return (
    <div className="grid min-w-0 gap-6 *:min-w-0">
      <section className="border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
        <div className="grid max-w-4xl gap-5 text-base leading-relaxed text-faint">
          <p>
            The system runs on the enterprise’s machines. Access terminates TLS on
            ai.enterprise.internal and serves the chat shell. The gateway sits behind it: policy,
            routing, budgets. The LLM proxy is the only path to models. Audit writes one
            hash-chained log. Modules — Code, Data, Knowledge — register with the gateway and run
            as their own containers under Compose.
          </p>
          <p>
            Three machines. The AI app VM holds Access, the gateway, the LLM proxy, audit, the
            three modules, Postgres for platform state, and Redis for budgets. The GPU host serves
            chat/code, reasoning, and embeddings plus reranker through vLLM; its firewall accepts
            model traffic only from the AI app VM. The simulation VM runs air-bank-sim: Keycloak,
            core-db, the documents API, Gitea, scenarios and answer keys. The platform talks to it
            only over the network, the same way it will talk to a real bank.
          </p>
          <p>
            Bank data never lives on the AI app VM. Data reads core-db as the caller’s group role.
            Knowledge pulls documents through the SharePoint-like API. Code clones from Gitea and
            opens pull requests there. Access signs users in against Keycloak. Shared MCP tools
            (git, Jira) are still missing; modules ship their own tools for the pilot.
          </p>
          <p>
            The LLM proxy is the only service with a route out. That route leaves through the
            enterprise’s egress proxy, and only for a use case whose policy allows an external
            frontier API. Compose keeps application traffic and data traffic on internal networks.
          </p>
        </div>
      </section>

      <section className="border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
        <Eyebrow>Air-gapped hosting</Eyebrow>
        <div className="mt-10 grid items-start gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(12rem,0.7fr)_minmax(12rem,0.7fr)]">
          <div className="border border-line p-4">
            <p className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
              AI-app VM · Docker Compose
            </p>
            <p className="mt-4 border border-line px-3 py-3 text-center font-mono text-[0.7rem] tracking-[-0.01em] uppercase">
              Access · TLS 443 · ai.enterprise.internal
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <HostCell title="Gateway" body="Policy, route, budget" accent />
              <HostCell title="LLM proxy" body="LiteLLM · only path" accent />
              <HostCell title="Audit" body="Hash-chained log" />
              <HostCell title="Code" body="air-code module" />
              <HostCell title="Data" body="air-data module" />
              <HostCell title="Knowledge" body="air-knowledge module" />
              <HostCell title="Postgres 16" body="Runs, indexes, logs" />
              <HostCell title="Redis 7" body="Budgets, cache" />
            </div>
          </div>
          <div className="border border-line p-4">
            <p className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">GPU server</p>
            <div className="mt-4 grid gap-3">
              <HostCell title="Chat, code" body="vLLM · general" />
              <HostCell title="Reasoning" body="vLLM · SQL, compliance" />
              <HostCell title="Embeddings" body="BGE-M3 + reranker" />
            </div>
          </div>
          <div className="border border-line p-4">
            <p className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
              Simulation VM
            </p>
            <div className="mt-4 grid gap-3">
              <HostCell title="Identity" body="Keycloak bank-sim" />
              <HostCell title="Core-DB" body="Customers, txs" />
              <HostCell title="Documents" body="SharePoint-like API" />
              <HostCell title="Gitea" body="Repos + tickets" />
            </div>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">LLM proxy</span>
          <span aria-hidden className="text-faint">
            →
          </span>
          <span className="border border-line px-3 py-2 font-mono text-[0.7rem] tracking-[-0.01em] uppercase">
            Enterprise egress proxy
          </span>
          <span aria-hidden className="text-faint">
            →
          </span>
          <span className="border border-dashed border-line px-3 py-2 font-mono text-[0.7rem] tracking-[-0.01em] uppercase">
            External frontier API
          </span>
          <span className="text-sm text-faint">only for use cases whose policy allows it</span>
        </div>
      </section>

      <section className="border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
        <Eyebrow>Specs</Eyebrow>
        <div className="mt-10 max-w-full min-w-0 overflow-x-auto border border-line">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="bg-[#f4f3f2] font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
              <tr>
                <th className="px-4 py-3 font-normal">Machine</th>
                <th className="px-4 py-3 font-normal">Size</th>
                <th className="px-4 py-3 font-normal">Runs</th>
              </tr>
            </thead>
            <tbody>
              {machines.map((machine) => (
                <tr key={machine.name} className="border-t border-line">
                  <td className="px-4 py-3 font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
                    {machine.name}
                  </td>
                  <td className="px-4 py-3 text-faint">{machine.size}</td>
                  <td className="px-4 py-3 text-faint">{machine.runs}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {reach.map((item) => (
            <HostCell key={item.title} title={item.title} body={item.body} accent={item.accent} />
          ))}
        </div>
      </section>

      <section className="border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
        <Eyebrow>Stack</Eyebrow>
        <div className="mt-10 max-w-full min-w-0 overflow-x-auto border border-line">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="bg-[#f4f3f2] font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
              <tr>
                <th className="px-4 py-3 font-normal">Layer</th>
                <th className="px-4 py-3 font-normal">Choice</th>
                <th className="px-4 py-3 font-normal">Why</th>
              </tr>
            </thead>
            <tbody>
              {stack.map(([layer, choice, why]) => (
                <tr key={layer} className="border-t border-line">
                  <td className="px-4 py-3 font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
                    {layer}
                  </td>
                  <td className="px-4 py-3">{choice}</td>
                  <td className="px-4 py-3 text-faint">{why}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
