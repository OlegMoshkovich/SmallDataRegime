"use client";

import { useState, type MouseEvent as ReactMouseEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowRight } from "@/components/button";
import { DocumentArchitecture } from "@/components/document-architecture";
import { DocumentQuestion } from "@/components/document-question";

const views = [
  { id: "definition", label: "Definition" },
  { id: "demo", label: "Use Cases" },
  { id: "setup", label: "Architecture" },
] as const;

type View = (typeof views)[number]["id"];

function isView(value: string | null): value is View {
  return views.some((item) => item.id === value);
}

function Section({ eyebrow, children }: { eyebrow: string; children: React.ReactNode }) {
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

function CardGrid({ items }: { items: { title: string; body: string }[] }) {
  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <div key={item.title} className="border border-line bg-surface px-4 py-4">
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-foreground uppercase">
            {item.title}
          </p>
          <p className="mt-2 text-sm leading-snug text-faint">{item.body}</p>
        </div>
      ))}
    </div>
  );
}

const sourceFamilies: {
  title: string;
  stores: string;
  query: string;
  use: string;
}[] = [
  {
    title: "Drives and files",
    stores: "Files, folders, versions, ACLs",
    query: "Indexed search, then open the file",
    use: "Policies, contracts, decks, shared drives (Drive, SharePoint)",
  },
  {
    title: "Wikis",
    stores: "Pages, spaces, comments",
    query: "Indexed search inside a space",
    use: "Runbooks, handbooks, team knowledge (Confluence, Notion)",
  },
  {
    title: "Chat",
    stores: "Channels, threads, files dropped in chat",
    query: "Indexed channels, live for the newest",
    use: "Decisions that never became a document (Slack, Teams)",
  },
  {
    title: "Mail and calendar",
    stores: "Messages, threads, meetings",
    query: "Live retrieval for the signed-in person",
    use: "What was promised and what is on today; never a shared corpus",
  },
  {
    title: "Work items",
    stores: "Tickets, cases, status, comments",
    query: "Indexed, filtered by project or queue",
    use: "Incidents, requests, vendor reviews (Jira, ServiceNow)",
  },
  {
    title: "Code",
    stores: "Repositories, files, pull requests",
    query: "A separate code index",
    use: "Where a behavior is implemented",
  },
  {
    title: "CRM and case tools",
    stores: "Accounts, knowledge articles, case notes",
    query: "Indexed articles, tools for a live record",
    use: "What the company told this customer (Salesforce, Zendesk)",
  },
  {
    title: "Air-gapped stores",
    stores: "File shares and internal apps",
    query: "Crawl over a private network",
    use: "Systems that never moved to the cloud",
  },
];

const hoverInfo: Record<string, string> = {
  Connectors:
    "Google Drive, SharePoint, Confluence, Slack, Jira, and the rest each have a connector that crawls content, permissions, people, and activity into the company's isolated tenant.",
  Search:
    "One box across connected apps with facets from each source. If the right people see the right files here, Assistant and Agents use the same index.",
  Assistant:
    "Chat over the index. Answers are generated only from passages the signed-in user can open, with citations linking back to the source file.",
  Agents:
    "Repeatable procedures over documents and tools. Runs as the signed-in person with their own permissions — never the author's.",
  Actions:
    "Live tool calls into tickets, apps, and warehouses at request time. Warehouse tables are queried via tools, never copied into the document index.",
  "Knowledge Graph":
    "Links content, people, teams, customers, and activity (views, edits, shares) so ranking prefers the document your team actually maintains.",
  "Glean Protect":
    "Isolated tenant and mirrored source permissions. A document the person cannot open is never a result, passage, or citation.",
  "Glean Protect+":
    "Scans connected sources for sensitive content and checks prompts, retrieved passages, and tool calls before they proceed.",
};

export function DocumentsSwitch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requested = searchParams.get("view");
  const view: View = isView(requested) ? requested : "definition";
  const [hoverTip, setHoverTip] = useState<{ title: string; body: string; x: number; y: number } | null>(null);

  function select(next: View) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "definition") params.delete("view");
    else params.set("view", next);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function showHover(event: ReactMouseEvent<HTMLElement>, title: string) {
    const body = hoverInfo[title];
    if (!body) return;
    const width = 320;
    const height = 200;
    let x = event.clientX + 14;
    let y = event.clientY + 16;
    if (x + width > window.innerWidth - 8) x = event.clientX - width - 12;
    if (y + height > window.innerHeight - 8) y = event.clientY - height - 12;
    setHoverTip({ title, body, x: Math.max(8, x), y: Math.max(8, y) });
  }

  function Term({ title, label }: { title: string; label?: string }) {
    return (
      <span
        className="cursor-help underline decoration-dotted decoration-line underline-offset-[3px]"
        onMouseEnter={(event) => showHover(event, title)}
        onMouseMove={(event) => showHover(event, title)}
        onMouseLeave={() => setHoverTip(null)}
      >
        {label ?? title}
      </span>
    );
  }

  return (
    <div className="min-w-0">
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="flex w-full max-w-full flex-wrap items-center gap-2 lg:contents">
          <button
            type="button"
            aria-pressed={view === "demo"}
            onClick={() => select("demo")}
            className={`group relative order-last inline-flex h-[31px] items-center justify-center overflow-hidden border px-3.5 font-mono text-[0.8125rem] leading-none tracking-[-0.0175rem] capitalize lg:order-none ${
              view === "demo"
                ? "border-transparent bg-ink text-paper [--stripe:rgba(255,255,255,0.18)]"
                : "border-line-strong bg-background text-foreground [--stripe:rgba(0,0,0,0.14)]"
            }`}
          >
            <span className="relative z-10 flex items-center gap-2">
              Use Cases <ArrowRight />
            </span>
            <span
              aria-hidden
              className="stripe-hover pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100"
            />
          </button>
          <div
            className="contents lg:ml-auto lg:flex lg:w-fit lg:max-w-full lg:flex-wrap lg:justify-end lg:gap-0 lg:border lg:border-line"
            role="group"
            aria-label="View"
          >
            {views
              .filter((item) => item.id !== "demo")
              .map((item, index) => {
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
      </div>

      {view === "definition" ? (
        <div className="grid min-w-0 gap-6 *:min-w-0">
          <Section eyebrow="Documents platform">
            <p className="mt-5 max-w-2xl text-base leading-snug text-faint">
              One place to search and ask across the documents the company already keeps. Connectors
              index each source into an isolated tenant, permissions mirror the source directory,
              and every answer cites passages the signed-in person is allowed to open. Publishing
              and files stay in their source systems.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["01 Search", "One box across connected apps with source facets; clicking opens the file where it lives."],
                ["02 Assistant", "Plain-language answers with citations from passages the signed-in person can open."],
                ["03 Agents", "Repeatable procedures over documents and tools (including MCP), running as the caller."],
                ["04 Embedded", "Same permission-checked results surfaced inside ServiceNow, Zendesk, or Salesforce."],
              ].map(([title, body]) => (
                <div key={title} className="border border-line bg-surface px-4 py-4">
                  <p className="font-mono text-[0.65rem] tracking-[-0.01em] text-muted uppercase">{title}</p>
                  <p className="mt-2 text-sm leading-snug text-faint">{body}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 overflow-x-auto">
              <table className="w-full min-w-[48rem] text-left text-sm">
                <thead className="bg-[#f4f3f2] font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
                  <tr>
                    <th className="px-4 py-3 font-normal text-muted">Product</th>
                    <th className="px-4 py-3 font-normal text-muted">What it does</th>
                    <th className="px-4 py-3 font-normal text-muted">Why an enterprise cares</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Connectors", "Crawl content, permissions, people, and activity with inclusion rules", "One search box instead of twelve logins"],
                    ["Search", "Ranked lexical + semantic results across connected apps", "Finds the file, then opens it where it lives"],
                    ["Assistant", "Answers from retrieved passages with inline citations", "Every policy answer names the exact page it used"],
                    ["Agents", "Repeatable procedures over documents and tools", "A review runs the same way every time as the caller"],
                    ["Actions", "Live calls into tickets, apps, and warehouses", "Looks up a live case or figure without copying the warehouse"],
                    ["Knowledge Graph", "Links content, people, teams, and edit/view activity", "Prefers the document the team actively maintains"],
                    ["Glean Protect", "Isolated tenant and mirrored source ACLs", "No result or citation the person cannot already open"],
                    ["Glean Protect+", "Sensitive-content scanning and request guardrails", "Checks prompts, retrieved passages, and tool calls"],
                  ].map(([product, what, why]) => (
                    <tr key={product} className="border-t border-line">
                      <td className="px-4 py-3 font-mono text-[0.75rem] tracking-[-0.015rem] text-foreground uppercase whitespace-nowrap">
                        <Term title={product} />
                      </td>
                      <td className="px-4 py-3 text-sm text-faint">{what}</td>
                      <td className="px-4 py-3 text-sm text-faint">{why}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section eyebrow="Workflows">
            <p className="mt-5 max-w-xl text-base leading-snug text-faint">
              Common document workflows and the platform pieces behind each one.
            </p>
            <div className="mt-8 overflow-x-auto">
              <table className="w-full min-w-[48rem] text-left text-sm">
                <thead className="bg-[#f4f3f2] font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
                  <tr>
                    <th className="px-4 py-3 font-normal text-muted">Use case</th>
                    <th className="px-4 py-3 font-normal text-muted">What gets built</th>
                    <th className="px-4 py-3 font-normal text-muted">Platform pieces</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Policy question", "An answer that cites the current policy, not an old draft", "Connectors, index, Assistant, permission mirroring"],
                    ["Contract review", "The clauses a reviewer asked for from the contract library", "Drive/SharePoint connector, passages, citations"],
                    ["Vendor diligence", "Prior reviews, security docs, and the open ticket", "Connectors, graph, Actions"],
                    ["Onboarding", "The handbook, team page, and setup ticket for a new hire", "Identity resolution, Search, personal graph"],
                    ["Support runbook", "The article matching the case inside the case tool", "Indexed knowledge, embedded Assistant, ACLs"],
                    ["Find an expert", "The person who last maintained the document", "Enterprise Graph, activity signals"],
                    ["Meeting prep", "Today's meetings plus the docs those meetings depend on", "Live calendar, indexed docs, hybrid retrieval"],
                  ].map(([useCase, what, pieces]) => (
                    <tr key={useCase} className="border-t border-line">
                      <td className="px-4 py-3 font-mono text-[0.75rem] tracking-[-0.015rem] text-foreground uppercase whitespace-nowrap">
                        {useCase}
                      </td>
                      <td className="px-4 py-3 text-sm text-faint">{what}</td>
                      <td className="px-4 py-3 text-sm text-faint">{pieces}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section eyebrow="Sources & retrieval">
            <p className="mt-5 max-w-2xl text-base leading-snug text-faint">
              Bulk text is crawled into the tenant index (updated in minutes by webhook and daily
              by incremental crawl). Personal or fast-moving stores are fetched live at question
              time. Structured warehouse tables are queried via tools, never indexed as documents.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["Indexed", "Policies, wikis, tickets, and code crawled with ACLs for low-latency search."],
                ["Live", "Mail, calendar, and sensitive slices fetched for the signed-in user at question time."],
                ["Hybrid", "Merges indexed breadth with a targeted live fetch, then filters by permission."],
                ["Tool call", "Queries warehouses (Snowflake, Databricks) or ticketing APIs on demand without copying."],
              ].map(([label, body]) => (
                <div key={label} className="border border-line bg-surface px-4 py-4">
                  <p className="font-mono text-[0.65rem] tracking-[-0.01em] text-muted uppercase">{label}</p>
                  <p className="mt-2 text-sm leading-snug text-faint">{body}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 overflow-x-auto">
              <table className="w-full min-w-[56rem] text-left text-sm">
                <thead className="bg-[#f4f3f2] font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
                  <tr>
                    <th className="px-4 py-3 font-normal text-muted">Source family</th>
                    <th className="px-4 py-3 font-normal text-muted">What it stores</th>
                    <th className="px-4 py-3 font-normal text-muted">How it is read</th>
                    <th className="px-4 py-3 font-normal text-muted">Enterprise use</th>
                  </tr>
                </thead>
                <tbody>
                  {sourceFamilies.map((family) => (
                    <tr key={family.title} className="border-t border-line">
                      <td className="px-4 py-3 font-mono text-[0.75rem] tracking-[-0.015rem] text-foreground uppercase whitespace-nowrap">
                        {family.title}
                      </td>
                      <td className="px-4 py-3 text-sm text-faint">{family.stores}</td>
                      <td className="px-4 py-3 text-sm text-faint">{family.query}</td>
                      <td className="px-4 py-3 text-sm text-faint">{family.use}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ["01 Connect", "Admin enables a connector over HTTPS (or private network for air-gapped stores) with folder/channel inclusion rules."],
                ["02 Crawl", "Initial full read captures documents, ACLs, people, and activity as of start time."],
                ["03 Parse", "Extracts titles, body, comments, attachments, and metadata (owner, modified time, status)."],
                ["04 Index", "Writes terms, embeddings, facets, permission snapshot, and Knowledge Graph links into the tenant."],
                ["05 Refresh", "Webhooks update changed files in 1–5 minutes; daily incremental crawls catch anything missed."],
                ["06 Answer", "Search or Assistant filters by the caller's permissions and links back to the source system."],
              ].map(([step, body]) => (
                <div key={step} className="border border-line bg-surface px-4 py-4">
                  <p className="font-mono text-[0.65rem] tracking-[-0.01em] text-muted uppercase">{step}</p>
                  <p className="mt-2 text-sm leading-snug text-faint">{body}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section eyebrow="Document representation">
            <p className="mt-5 max-w-2xl text-base leading-snug text-faint">
              The platform keeps a derived search copy inside the tenant — never a second original.
              Contracts stay in the contract library, runbooks stay in the wiki, and tickets stay
              in the queue.
            </p>
            <div className="mt-8 overflow-x-auto">
              <table className="w-full min-w-[48rem] text-left text-sm">
                <thead className="bg-[#f4f3f2] font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
                  <tr>
                    <th className="px-4 py-3 font-normal text-muted">Part</th>
                    <th className="px-4 py-3 font-normal text-muted">The fact</th>
                    <th className="px-4 py-3 font-normal text-muted">Mechanism</th>
                    <th className="px-4 py-3 font-normal text-muted">Where it lives</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["File", "The policy PDF, signed contract, or wiki page", "Source of record", "Drive, SharePoint, or Confluence; people edit and publish there."],
                    ["Text", "Title, body, comments, attachments", "Connector", "Extracted during crawl and written to the tenant."],
                    ["Owner", "Creator and team", "Identity resolution, graph", "Matched to the company directory and linked in the graph."],
                    ["Access", "Who may open it", "Permission mirroring", "Source ACL mirrored to the index and rechecked on open."],
                    ["Activity", "Edits, views, shares", "Connector", "Used in ranking so actively maintained docs outrank stale copies."],
                    ["Passage", "Slice retrieved for a question", "Index", "Lexical terms and embedding pointing back to the file."],
                    ["Link", "Related ticket, customer, or page", "Enterprise Graph", "Relationship metadata, not a copy of those systems."],
                    ["Citation", "Proof under each sentence", "Assistant", "Link that opens the source file, where access is checked again."],
                  ].map(([part, fact, product, where]) => (
                    <tr key={part} className="border-t border-line">
                      <td className="px-4 py-3 font-mono text-[0.75rem] tracking-[-0.015rem] text-foreground uppercase whitespace-nowrap">
                        {part}
                      </td>
                      <td className="px-4 py-3 text-sm text-faint">{fact}</td>
                      <td className="px-4 py-3 font-mono text-[0.75rem] tracking-[-0.015rem] text-foreground uppercase">
                        {product}
                      </td>
                      <td className="px-4 py-3 text-sm text-faint">{where}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section eyebrow="Assistant & guardrails">
            <p className="mt-5 max-w-2xl text-base leading-snug text-faint">
              The model never holds a connection to Drive or SharePoint. Retrieval runs first as
              the signed-in person, drops anything they cannot open, and sends only surviving
              passages to the model.
            </p>
            <div className="mt-8 overflow-x-auto">
              <table className="w-full min-w-[42rem] text-left text-sm">
                <thead className="bg-[#f4f3f2] font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
                  <tr>
                    <th className="px-4 py-3 font-normal text-muted">Step</th>
                    <th className="px-4 py-3 font-normal text-muted">What the platform does</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["1. Identify", "Resolves the signed-in person and their directory groups — never a global service account."],
                    ["2. Retrieve", "Searches the tenant index and adds live fetches for mail, calendar, or unindexed slices."],
                    ["3. Check grants", "Drops any document the mirrored ACLs say this person cannot open."],
                    ["4. Rank", "Orders surviving passages using keywords, embeddings, activity signals, and the personal/enterprise graph."],
                    ["5. Read & cite", "Sends only those passages to the model and attaches a citation to every claim."],
                    ["6. Open or act", "Clicking a citation returns to the source (which rechecks access); agent tools run under the same user identity."],
                  ].map(([step, body]) => (
                    <tr key={step} className="border-t border-line">
                      <td className="px-4 py-3 font-mono text-[0.75rem] tracking-[-0.015rem] text-foreground uppercase whitespace-nowrap">
                        {step}
                      </td>
                      <td className="px-4 py-3 text-sm text-faint">{body}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <CardGrid
              items={[
                {
                  title: "No closed file",
                  body: "If the person cannot open it in the source, it is not retrieved, not summarized, and not cited.",
                },
                {
                  title: "No borrowed identity",
                  body: "Assistant and Agents run as the signed-in person; an admin's access never transfers to the caller.",
                },
                {
                  title: "No uncitable claim",
                  body: "Company facts come only from passages that survived the permission check.",
                },
                {
                  title: "No new record",
                  body: "A question does not publish a policy or sign a contract; source systems remain the system of record.",
                },
                {
                  title: "No warehouse copy",
                  body: "Structured tables in Snowflake or Databricks are queried via tool calls, not crawled into the document index.",
                },
                {
                  title: "No stale grant",
                  body: "Permissions refresh via webhooks and incremental crawls, and the source rechecks access when a citation is opened.",
                },
              ]}
            />
          </Section>

          <Section eyebrow="Concepts">
            <p className="mt-5 max-w-2xl text-base leading-snug text-faint">
              Core terms across the document platform.
            </p>
            <div className="mt-8 overflow-x-auto">
              <table className="w-full min-w-[40rem] text-left text-sm">
                <thead className="bg-[#f4f3f2] font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
                  <tr>
                    <th className="px-4 py-3 font-normal text-muted">Concept</th>
                    <th className="px-4 py-3 font-normal text-muted">What it means</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Tenant", "Isolated cloud project for one company; indexed content, permissions, and the graph stay encrypted inside it."],
                    ["Identity resolution", "Matches one person and their directory groups across every connected app so source ACLs hold in search."],
                    ["Enterprise & personal graph", "Enterprise Graph maps teams, customers, and projects; Personal Graph weights a person's own teams and active files."],
                    ["Facet", "A filter mapped from the source system (Jira status, Slack channel, repository, file type)."],
                    ["Webhook & incremental crawl", "Webhooks push file changes in 1–5 minutes; daily incremental crawls catch anything webhooks missed."],
                  ].map(([concept, meaning]) => (
                    <tr key={concept} className="border-t border-line">
                      <td className="px-4 py-3 font-mono text-[0.75rem] tracking-[-0.015rem] text-foreground uppercase whitespace-nowrap">
                        {concept}
                      </td>
                      <td className="px-4 py-3 text-sm text-faint">{meaning}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          {hoverTip ? (
            <div
              className="pointer-events-none fixed z-50 w-80 border border-line bg-surface px-4 py-3 shadow-sm"
              style={{ left: hoverTip.x, top: hoverTip.y }}
            >
              <p className="font-mono text-[0.65rem] tracking-[-0.01em] text-accent uppercase">{hoverTip.title}</p>
              <p className="mt-1 text-sm leading-snug text-faint">{hoverTip.body}</p>
            </div>
          ) : null}
        </div>
      ) : null}

      {view === "demo" ? <DocumentQuestion /> : null}

      {view === "setup" ? (
        <div className="grid min-w-0 gap-6 *:min-w-0">
          <DocumentArchitecture />
        </div>
      ) : null}
    </div>
  );
}
