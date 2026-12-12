export type RepoBrief = {
  id: string;
  title: string;
  owner?: string;
  means: string;
  how?: string;
  days?: string;
  later?: string;
};

export const repoBriefs: Record<string, RepoBrief> = {
  "air-platform": {
    id: "air-platform",
    title: "air-platform",
    owner: "Platform team · build 1 · runs on AI app VM",
    means:
      "The shared core every module plugs into. It decides who may ask what, which model answers, and what gets logged. Modules depend on it; it never depends on them.",
  },
  contracts: {
    id: "contracts",
    title: "Contracts",
    means:
      "Four JSON Schemas that fix the shape of every message: module manifest, tool definition, agent result, and audit event. Released as air-contracts so a module can pin a version without pulling in the rest of the platform.",
    how: "Teams build in parallel against the same files instead of reading each other's code.",
    days: "v0.1 written on day 1 and frozen. Changes collected for v0.2.",
  },
  access: {
    id: "access",
    title: "Access",
    means:
      "The front door. An SSO proxy signs users in with the bank's directory and passes their ID and groups to the gateway. It also serves the chat UI shell — one URL for every module.",
    how: "OIDC proxy in front of a thin web chat UI; Keycloak in the simulated bank, the bank's own directory later.",
    days: "Sign-in, chat window, streaming answers, approve and reject for pending actions.",
  },
  gateway: {
    id: "gateway",
    title: "Gateway",
    means:
      "The control point for every request. Checks who is asking, applies policy, picks the module and agent, enforces budgets, runs the output guard, and writes the first and last audit events.",
    how: "One request in, one split out to the right module. Reads module.yaml at registration and each tool's bank block at call time. Output guard masks personal data and blocks answers above the user's classification.",
    days: "Routing, group checks, token budgets per user, masking of national ID, IBAN and phone numbers.",
  },
  "agent-runtime": {
    id: "agent-runtime",
    title: "Agent runtime",
    means:
      "The loop every non-code agent runs on, shipped as an SDK: call the model, call a tool, read the result, repeat — with limits, approval pauses, and the agent result contract shape.",
    how: "Data and Documents get limits, approvals, audit and retries for free. Code is different: OpenCode has its own loop, so air-code wraps it with an adapter.",
    days: "The loop, step and time limits, approval pause, audit events per step.",
  },
  "llm-proxy": {
    id: "llm-proxy",
    title: "LLM proxy",
    means:
      "The only path from any agent to any model. LiteLLM with aliases (chat, code, reasoning, embeddings) mapped to models on the GPU server.",
    how: "One place to swap a model, count tokens per user and module, cache prompts, and log every model call.",
    days: "The four aliases, token counting, the model.call audit event, a fallback if one model is down.",
  },
  audit: {
    id: "audit",
    title: "Audit",
    means:
      "One log writer that gateway, proxy, modules and tools all send to. Stores hashes and pointers instead of content, and chains each run's events by hash so a deleted or edited line is detectable.",
    how: "Read by compliance, incident review, and evals (to see how an answer was reached).",
    days: "The writer, a Postgres table for events, encrypted storage for prompts and outputs, the chain check.",
  },
  tools: {
    id: "tools",
    title: "Tools",
    means:
      "Shared MCP servers that more than one module needs. First two: git (clone, branch, diff) and Jira (read ticket, comment). Not built yet — air-documents demo tools only.",
    how: "A tool used by one module only lives in that module's repo; it moves here when a second module needs it.",
    days: "Git and Jira, each with its bank block (side effects, approval, classification).",
  },
  "more-tools": {
    id: "more-tools",
    title: "More tools",
    means:
      "SharePoint search and read-only database access as shared tools, once Documents and Data both need them outside their own modules.",
    later: "Built after the first 10 days.",
  },
  system: {
    id: "system",
    title: "System",
    means:
      "The file that says which version of everything runs together. versions.yaml pins each module image and the contract version. Compose profiles turn that into a running system.",
    days: "versions.yaml, Compose with code and all profiles, a smoke test that sends one request to each module.",
  },
  devkit: {
    id: "devkit",
    title: "Devkit",
    means:
      "The core in a box for developers: gateway, proxy, audit and the small simulated bank, started with one command on a laptop.",
    days: "make dev brings up the core and the small bank; a hello-world module answers through the gateway.",
  },
  helm: {
    id: "helm",
    title: "Helm chart",
    means: "The Kubernetes version of the Compose setup, for when the bank moves the platform off a single VM.",
    later: "Built after the first 10 days.",
  },
  "air-code": {
    id: "air-code",
    title: "air-code",
    owner: "Team C · build 2 · AI app VM · 5 / 7 implemented · 2 later",
    means:
      "The coding agent. Takes a ticket, changes code in an isolated container, runs the tests and opens a pull request. Built on OpenCode, pinned rather than forked.",
  },
  engine: {
    id: "engine",
    title: "Engine",
    means:
      "OpenCode at a pinned version, run headless with opencode serve. Bank settings live outside OpenCode: managed config, AGENTS.md, and plugins.",
    how: "The bank takes OpenCode updates on purpose, after tests, and never maintains a fork.",
    days: "Pinned image, managed config pointing at the LLM proxy, AGENTS.md for the payments repo.",
  },
  adapter: {
    id: "adapter",
    title: "Adapter",
    means:
      "Translator between OpenCode and the contracts. Receives a run from the gateway, starts OpenCode, streams steps as audit events, and maps the final state to an agent result. Pauses for approval before opening a pull request.",
    how: "The gateway and UI never need to know OpenCode is inside; another engine could replace it behind the same adapter.",
    days: "Run start, step streaming, result mapping, approval pause before the pull request.",
  },
  runner: {
    id: "runner",
    title: "Runner",
    means:
      "Starts one fresh container per task: clones the repo, mounts nothing else, destroys the container when the run ends. Network limited to LLM proxy, git server and package mirror.",
    how: "One task cannot see another's code or secrets; a bad command only damages a throwaway container.",
    days: "Container per task, network limits, a time limit, cleanup.",
  },
  "module-yaml-code": {
    id: "module-yaml-code",
    title: "module.yaml",
    means:
      "Code module manifest: agent ticket_to_pr, models code and chat, tools for git, files, tests, PRs and Jira, developers only, data up to internal, up to 80 steps and 30 minutes per run.",
  },
  "evals-code": {
    id: "evals-code",
    title: "Evals",
    means:
      "Ten real tickets from the simulated bank's payments repo, each with a known good change. Passes when tests pass, expected files are touched, and AGENTS.md rules hold.",
    days: "The 10 tickets, a script that runs them all and prints a pass rate.",
  },
  checks: {
    id: "checks",
    title: "Checks",
    means:
      "Extra gates before a PR is offered: Playwright for UI, Keploy for API regressions, Strix for security. Each runs in the task container.",
    later: "Built after the first 10 days.",
  },
  "github-app": {
    id: "github-app",
    title: "GitHub app",
    means:
      "Starts a run when a ticket is labelled or a PR is commented on, so developers can use the agent without opening the chat.",
    later: "Built after the first 10 days.",
  },
  "air-data": {
    id: "air-data",
    title: "air-data",
    owner: "Team B · build 3 · runs on AI app VM",
    means:
      "The data agent. Answers business questions by writing read-only SQL against bank data and explaining the result, always showing the query it ran.",
  },
  catalog: {
    id: "catalog",
    title: "Catalog",
    means:
      "The agent's map of the data: every table and column, plain descriptions (Turkish and English), how tables join, and who may see which columns. The agent searches the catalog before writing SQL.",
    how: "Columns such as national ID or IBAN are marked personal; the SQL tool masks them for users outside the right group.",
    days: "About 15 core tables of the simulated bank described by hand, with join hints and sample questions.",
  },
  "sql-agent": {
    id: "sql-agent",
    title: "SQL agent",
    means:
      "Built on the agent runtime SDK. Searches the catalog, writes a SELECT, runs it read-only, checks the result, and answers with numbers, query and table citations. Refuses when the user may not see the data.",
    how: "SELECT only, row limit, timeout, and a stated purpose for every query in the audit log.",
    days: "The agent on the reasoning model, the two tools, Turkish and English answers.",
  },
  "module-yaml-data": {
    id: "module-yaml-data",
    title: "module.yaml",
    means:
      "Data module manifest: agent sql_analyst, model reasoning, tools catalog_search and run_sql_readonly, groups finance/risk/analytics, data up to confidential, 12 steps and 120 seconds.",
  },
  "evals-data": {
    id: "evals-data",
    title: "Evals",
    means:
      "Twenty business questions on the simulated bank, each with a correct SQL answer from the answer keys. Passes when the result matches, not when the SQL looks the same.",
    days: "The 20 questions, a script that compares results and prints the pass rate.",
  },
  ingestion: {
    id: "ingestion",
    title: "Ingestion",
    means:
      "Change data capture from core banking into the analytics store, so the agent works on fresh data rather than a nightly copy.",
    later: "Built after the first 10 days.",
  },
  workbench: {
    id: "workbench",
    title: "Workbench",
    means:
      "OpenCode for analysts: notebooks, SQL files and charts in a container, using the same catalog and tools as the SQL agent.",
    later: "Built after the first 10 days.",
  },
  "air-knowledge": {
    id: "air-knowledge",
    title: "air-documents",
    owner: "Team A · build 3 · runs on AI app VM",
    means:
      "The documents agent (Compose service air-documents). Answers from policies, procedures and circulars with exact citations, only from documents the user may read.",
  },
  connectors: {
    id: "connectors",
    title: "Connectors",
    means:
      "Pull documents and their access lists from where they live. SharePoint first. Each connector reads the document, metadata and who may open it.",
    how: "Search must never return a passage the user could not open in SharePoint themselves.",
    days: "SharePoint-like API of the simulated bank, full sync plus changes since the last run.",
  },
  index: {
    id: "index",
    title: "Index",
    means:
      "Stores each document as passages — text for exact words and vectors for meaning. Each passage keeps its source link and access list. Embeddings and reranking come from the GPU server through the LLM proxy.",
    days: "About 30 policy documents, hybrid search with reranking, Turkish handled correctly.",
  },
  "search-agent": {
    id: "search-agent",
    title: "Search agent",
    means:
      "Built on the agent runtime SDK. Rewrites the question into searches, reads top passages, searches again if needed, and answers with numbered citations. Says so when documents do not answer.",
    days: "The agent with search_documents, citations in every answer, refusal when nothing relevant is found.",
  },
  "module-yaml-knowledge": {
    id: "module-yaml-knowledge",
    title: "module.yaml",
    means:
      "Documents module manifest: policy questions, models reasoning and embeddings, tool search_documents, open to all staff groups, data up to confidential, access checked per document.",
  },
  "evals-knowledge": {
    id: "evals-knowledge",
    title: "Evals",
    means:
      "Thirty questions with the documents that should be cited. Passes when the answer is right and citations point to the right sources.",
    days: "The 30 questions, a script that checks answers and citations and prints the pass rate.",
  },
  graph: {
    id: "graph",
    title: "Graph",
    means:
      "Who wrote what, who works with whom, and what people read and edit. Improves ranking and enables questions such as who to ask about a topic.",
    later: "Built after the first 10 days.",
  },
  "air-bank-sim": {
    id: "air-bank-sim",
    title: "air-bank-sim",
    owner: "Delivery · simulation VM, laptops, CI · 9 / 9 implemented",
    means:
      "This lab repo only (The-AIR-Bank). Outside the platform: plays the bank and owns who may see what. Talked to only over the network. Also ships the records viewer, db/apply_permissions.sh, and public deploy under the-air-bank.com.",
  },
  generator: {
    id: "generator",
    title: "Generator",
    means:
      "Creates the whole bank from a fixed seed (2026): customers, accounts, transactions, staff, documents, tickets and planted scenarios. Same seed always gives the same bank.",
    days: "One seed for the small profile, one for the full profile.",
  },
  "core-db": {
    id: "core-db",
    title: "Core-DB",
    means:
      "Postgres 16 with schema core: about 1,000 customers (full) / 200 (small), accounts, cards and ~6 months of TRY/USD/EUR transactions, plus branches and products.",
    how: "Used by air-data (read-only replica) and the scenarios.",
  },
  identity: {
    id: "identity",
    title: "Identity",
    means:
      "Keycloak realm bank-sim with 40 staff, 10 groups, and branch claims. Clients: air-access, air-connectors, gitea. The access proxy signs users in against it.",
    days: "Test passwords for the demo; groups drive every permission check.",
  },
  permissions: {
    id: "permissions",
    title: "Permissions",
    means:
      "Source of truth for who may see which data: group roles in core-db (grp_*), RLS by branch, document access lists, Gitea repo access, plus air_app and View-as. The platform only holds AI-use rules.",
    how: "Every call carries the user's token; the bank system decides. apply_permissions.sh wires the grants.",
  },
  documents: {
    id: "documents",
    title: "Documents",
    means:
      "About 30 policies, procedures and circulars, served through a SharePoint-like API: /sites, /items, /content, /permissions, /delta.",
    how: "Used by air-knowledge's connectors. Some documents are readable by only one group, to test that search respects access.",
  },
  gitea: {
    id: "gitea",
    title: "Gitea",
    means:
      "Self-hosted Git with payments/transfer-service and 10 tickets (PAY-131–139, PAY-142). air-code clones from it and opens pull requests on it.",
    how: "Behaves like GitHub or GitLab for the agent, runs offline, and resets with the rest of the bank.",
  },
  scenarios: {
    id: "scenarios",
    title: "Scenarios",
    means:
      "Planted AML/KYC cases agents should find: structuring, pass-through, dormant-then-active, limit breach, missing KYC.",
  },
  "answer-keys": {
    id: "answer-keys",
    title: "Answer keys",
    means:
      "Correct answers for data, knowledge and code evals. Used only by eval scripts — never mounted into agent-facing services.",
  },
  compose: {
    id: "compose",
    title: "Compose",
    means:
      "Small and full profiles: make sim, make sim-small, make reset, make test, make viewer. Small fits on a laptop; full runs on the simulation VM.",
    days: "Both profiles; reset rebuilds the bank from the seed.",
  },
  deployments: {
    id: "deployments",
    title: "Deployments",
    owner: "Delivery team · per bank · installs onto the AI app VM",
    means:
      "One folder per bank, no source code: profile, policies and values. Installing means taking pinned images and applying that bank's folder.",
  },
  "bank-x": {
    id: "bank-x",
    title: "Bank X",
    means: "Profile: code only, with its policies and values. This is the pilot.",
  },
  "bank-y": {
    id: "bank-y",
    title: "Bank Y",
    means: "Profile with all three modules. Shows that one platform serves different banks by configuration alone.",
    later: "Built after the first 10 days.",
  },
  laptops: {
    id: "laptops",
    title: "Laptops",
    means: "Devkit starts the core with the small bank so module teams develop without waiting for the shared VM.",
  },
  ci: {
    id: "ci",
    title: "CI",
    means: "Every eval run gets a fresh small bank, so results never depend on what an earlier run changed.",
  },
  "ai-app-vm": {
    id: "ai-app-vm",
    title: "AI app VM",
    means:
      "Runs the platform with Docker Compose: access, gateway, LLM proxy and audit, plus modules the bank's profile switches on. Receives pinned releases from deployments. Code tasks start short-lived containers here through the runner.",
    how: "No GPU needed — all model work happens on the GPU server.",
    days: "One VM, the all profile, reachable at one internal URL.",
  },
  "gpu-server": {
    id: "gpu-server",
    title: "GPU server",
    means:
      "Runs models offline with vLLM. Chat/code, reasoning, and embeddings plus reranker. Only the LLM proxy may call it.",
    days: "The three model groups behind the four proxy aliases, with a fallback if one model is down.",
  },
  "simulation-vm": {
    id: "simulation-vm",
    title: "Simulation VM",
    means:
      "Full simulated bank: core-db, Keycloak, documents, Gitea, scenarios and answer keys. 8 vCPU, 32 GB, no GPU. Built with make sim and reset from seed anytime.",
    how: "The bank can be reset without touching the platform; the platform reaches it only through the same kinds of connections it will use at a real bank.",
  },
  "vm-access": {
    id: "vm-access",
    title: "Access",
    means: "SSO and chat shell on the AI app VM — the front door for every module.",
  },
  "vm-gateway": {
    id: "vm-gateway",
    title: "Gateway",
    means: "Policy, route and budget on the AI app VM. Every request passes through here.",
  },
  "vm-llm-proxy": {
    id: "vm-llm-proxy",
    title: "LLM proxy",
    means: "Only path from the AI app VM to the GPU server. One door for costs, swaps and logging.",
  },
  "vm-code": {
    id: "vm-code",
    title: "Code",
    means: "air-code module running on the AI app VM under Compose.",
  },
  "vm-data": {
    id: "vm-data",
    title: "Data",
    means: "air-data module running on the AI app VM under Compose.",
  },
  "vm-knowledge": {
    id: "vm-knowledge",
    title: "Documents",
    means: "air-documents module running on the AI app VM under Compose.",
  },
  "chat-code": {
    id: "chat-code",
    title: "Chat, code",
    means: "General model served by vLLM on the GPU server, reached only through the LLM proxy.",
  },
  reasoning: {
    id: "reasoning",
    title: "Reasoning",
    means: "Compliance and SQL reasoning model on the GPU server.",
  },
  embeddings: {
    id: "embeddings",
    title: "Embeddings",
    means: "Embedding model plus reranker for search, on the GPU server.",
  },
  "sim-core-db": {
    id: "sim-core-db",
    title: "Core-DB",
    means: "Customers and transactions on the simulation VM.",
  },
  keycloak: {
    id: "keycloak",
    title: "Keycloak",
    means: "Staff, groups and branches on the simulation VM.",
  },
  "sim-documents": {
    id: "sim-documents",
    title: "Documents",
    means: "Policies served from the simulation VM.",
  },
  "sim-gitea": {
    id: "sim-gitea",
    title: "Gitea",
    means: "Repos and tickets on the simulation VM.",
  },
  "sim-scenarios": {
    id: "sim-scenarios",
    title: "Scenarios",
    means: "Planted cases on the simulation VM.",
  },
  "sim-answer-keys": {
    id: "sim-answer-keys",
    title: "Answer keys",
    means: "Eval scoring keys on the simulation VM — never reachable by agents.",
  },
};
