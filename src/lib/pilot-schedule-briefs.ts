export type ScheduleBrief = {
  id: string;
  title: string;
  glance: string;
  means: string;
  built: string;
  done: string;
  watch: string;
};

export const scheduleBriefs: Record<string, ScheduleBrief> = {
  "1.1": {
    id: "1.1",
    title: "Stack and team leads",
    glance: "PM, day 0. Depends on nothing. Needed by 1.4 Repos and CI.",
    means:
      "Four teams writing in parallel need the same basic choices made in advance: languages, frameworks, databases, and who decides for each team. If these are argued on day 1, nobody writes code on day 1.",
    built:
      "A one-page decision record (Python for platform/data/knowledge; TypeScript for OpenCode; Postgres 16 + pgvector; Compose; LiteLLM; Keycloak). Named leads for Platform, Knowledge, Data, Code, Delivery. Short daily check-in for leads on days 1–3.",
    done: "Decision record written and shared; every lead confirmed it.",
    watch: "Re-opening a decision mid-week. Treat the record as fixed for the 10 days; changes go to the backlog.",
  },
  "1.2": {
    id: "1.2",
    title: "Model access for development",
    glance: "Platform, day 0. Depends on nothing. Needed by 2.2 Devkit and 2.6 LLM proxy.",
    means:
      "Every agent needs a language model from day 1. That is either a GPU machine running the open models, or a temporary API key for development only.",
    built:
      "GPU VM with vLLM, or a capped development API key. A test call through LiteLLM so the real platform route is proven from day 0.",
    done: "A test prompt sent to LiteLLM gets an answer.",
    watch: "GPU machines often take days. Start the request early; use the API key so nobody waits for hardware.",
  },
  "1.3": {
    id: "1.3",
    title: "Sample data",
    glance: "Delivery, days 0–1. Depends on nothing. Needed by 3.6, 4.1, 4.6, 5.1, 5.5.",
    means:
      "Agents need realistic work before they touch the real bank: tables, documents, code, and tickets. First version of air-bank-sim — all fake, no customer data.",
    built:
      "~1,000 fake customers with accounts and 6 months of TRY transactions; ~30 synthetic policies; a demo payments repo with tests and 10 tickets with known solutions.",
    done: "All three sets are in a shared location every team can reach.",
    watch: "Data that is too clean. Plant missing values, duplicates, and contradictory policies so agents are tested properly.",
  },
  "1.4": {
    id: "1.4",
    title: "Repos and CI",
    glance: "Platform, day 1. Depends on 1.1. Needed by 2.1 Contracts v0.1.",
    means:
      "Each team gets its own repo and an automated pipeline from the first hour, so code is versioned, built, and tested the same way everywhere.",
    built:
      "Five repos (air-platform, air-code, air-data, air-knowledge, deployments) with team access. CI that lints, tests, and builds a container on every push. Shared container registry.",
    done: "Every repo builds an empty image in CI.",
    watch: "Skipping CI to save time. Day 8 then finds problems introduced on day 2.",
  },
  "2.1": {
    id: "2.1",
    title: "Contracts v0.1",
    glance: "Platform, day 1. Depends on 1.4. Needed by 2.4, 2.5, 2.7, 3.3, 4.5, 5.4.",
    means:
      "A written agreement on the shape of messages between platform and modules. Teams build to the contract instead of reading each other's code. v0.1 is small, frozen for the 10 days, published as air-contracts.",
    built:
      "Four JSON Schemas with examples: module.yaml, tool format (MCP), agent result, audit event. Versioning rule: optional field → 0.2; remove/rename → 1.0.",
    done: "Package published; Platform and Knowledge/Data/Code leads signed off.",
    watch: "Trying to make it perfect on day 1. Freeze v0.1 by end of day 1; collect changes for v0.2.",
  },
  "2.2": {
    id: "2.2",
    title: "Devkit",
    glance: "Platform, day 1. Depends on 1.2. Needed by 2.3 and 3.1.",
    means:
      "The core in a box: one command starts a small working platform on a laptop so module teams develop against the real gateway and model route from day 1.",
    built:
      "Compose that starts LiteLLM, Postgres + pgvector, Keycloak with test users, and the simulated bank. Later also gateway and audit.",
    done: "A module team starts it with one command and gets a model answer through it.",
    watch: "Devkit drift. Keep it in air-platform and version it.",
  },
  "2.6": {
    id: "2.6",
    title: "LLM proxy",
    glance: "Platform, day 2. Depends on 1.2. Every model call uses it.",
    means:
      "LiteLLM is the only route from the platform to any model. Agents ask for a model group; the proxy picks the model. One of the two control points.",
    built:
      "Model groups for chat and reasoning; fallbacks; token counting per team; no outside models except via egress when policy allows.",
    done: "Two model groups answer, and a forced failure falls back correctly.",
    watch: "Modules calling a model directly. Block every route except the proxy from the start.",
  },
  "2.3": {
    id: "2.3",
    title: "Access",
    glance: "Platform, days 2–3. Depends on 2.2. Needed by 3.8 Developer access.",
    means:
      "The front door: one internal address with SSO. For the pilot, Keycloak stands in for the bank directory.",
    built: "Reverse proxy with TLS; Keycloak SSO passing user and groups; a simple chat page shell.",
    done: "A test user signs in and their request reaches the gateway with identity attached.",
    watch: "A shared service account instead of real users. Then 6.1 cannot be tested.",
  },
  "2.4": {
    id: "2.4",
    title: "Gateway",
    glance: "Platform, days 2–3. Depends on 2.1. Needed by 2.8, 2.9, 3.3, 4.5, 5.4, 6.1.",
    means:
      "Every request passes through the gateway: allowed?, where?, how much spend? Second control point next to the LLM proxy.",
    built:
      "Who asks → policy → routing from manifests → budget. On the way back: output guard and audit. Clear 403/429 refusals.",
    done: "An allowed request is routed; a denied one gets a 403 with its reason.",
    watch: "Hard-coding module routes. The gateway must read them from manifests.",
  },
  "2.5": {
    id: "2.5",
    title: "Agent runtime SDK",
    glance: "Platform, days 2–3. Depends on 2.1. Needed by 4.3, 5.3, 6.2.",
    means:
      "Shared engine for knowledge and data agents: code sets the steps; the model reasons inside each step. Released as an SDK.",
    built:
      "Declare steps; tool allowlist; step/tool/token limits; approval points; typed result from 2.1; run as the calling user.",
    done: "SDK published; a small sample agent passes its tests.",
    watch: "Teams A and B depend on this most. Release a thin first version on day 3.",
  },
  "2.7": {
    id: "2.7",
    title: "Audit",
    glance: "Platform, days 2–3. Depends on 2.1. Needed by 3.2 and 6.3.",
    means:
      "One place records everything in one format so any request can be traced. Needed for bank controls and regulators.",
    built:
      "Audit writer used by gateway, proxy, and modules, writing 2.1 events into an encrypted Postgres table.",
    done: "Every request through the gateway leaves exactly one record.",
    watch: "Logging full prompts and customer data by default. Decide what is stored, masked, and who can read it.",
  },
  "2.8": {
    id: "2.8",
    title: "Shared MCP tools",
    glance: "Platform, days 4–6. Depends on 2.4. Needed by 3.5 and 6.1.",
    means:
      "MCP is how agents call tools. Tools more than one module needs are built once by the platform team.",
    built:
      "Git tool (read, branch, push, open PRs against Gitea) and ticket tool. Every call uses the user's own token.",
    done: "The code module opens a branch through the git tool.",
    watch: "Giving tools more rights than needed. Git can open PRs but never merge.",
  },
  "2.9": {
    id: "2.9",
    title: "Output guard",
    glance: "Platform, days 6–7. Depends on 2.4. No task waits on it.",
    means:
      "Before an answer returns, the guard checks it contains nothing the user should not see. Safety net, not a replacement for permissions.",
    built: "Mask customer identifiers where policy requires; block restricted fields on the way back.",
    done: "A test answer with a restricted field is blocked or masked.",
    watch: "Relying on it alone. Data should already be filtered by user permissions before any model sees it.",
  },
  "2.10": {
    id: "2.10",
    title: "System profiles",
    glance: "Platform, day 8. Depends on 3.3, 4.5, 5.4. Needed by 2.11, 7.1, 7.5.",
    means:
      "Where separate modules become one system. A profile is a named set of modules to deploy together — code-only or all three.",
    built: "versions.yaml pinning releases; Compose overlays; two pilot profiles: full and code-only.",
    done: "Both profiles start from one command.",
    watch: "Modules that only work together. If code-only fails without data, a hidden dependency crept in.",
  },
  "2.11": {
    id: "2.11",
    title: "Integration tests",
    glance: "Platform, day 8. Depends on 2.10. Guards the demo.",
    means: "Each profile is started from scratch and tested end to end, as the bank would run it.",
    built:
      "Suite that starts each profile against the simulated bank, sends one request per module route, checks result and audit.",
    done: "Tests pass for both profiles.",
    watch: "Tests that pass only on one machine. Run them in CI against a fresh simulated bank.",
  },
  "3.1": {
    id: "3.1",
    title: "OpenCode engine",
    glance: "Code, day 2. Depends on 2.2. Needed by 3.4 and 3.7.",
    means:
      "OpenCode pinned to one tested release with locked config, so every developer and container runs the same agent with the same rules.",
    built:
      "Pinned OpenCode from the internal registry; config that uses only the bank LLM proxy and bank MCP tools; internet features off.",
    done: "OpenCode answers only through LiteLLM; a direct outside-model call fails.",
    watch: "Leaving default providers enabled. One forgotten setting sends code outside.",
  },
  "3.7": {
    id: "3.7",
    title: "OpenCode rules and permissions",
    glance: "Code, days 2–3. Depends on 3.1. Shapes every session.",
    means:
      "OpenCode reads AGENTS.md and permission settings at session start. This task writes both for the bank.",
    built:
      "AGENTS.md (kuruş not floats; Istanbul time; audit limit changes; tests; forbidden folders). Permissions: ask before shell/edits; deny outbound network; allow read/search.",
    done: "A shell command in a test session waits for approval.",
    watch: "Rules that are too long. Short and specific is followed; long is skimmed.",
  },
  "3.2": {
    id: "3.2",
    title: "OpenCode audit plugin",
    glance: "Code, day 3. Depends on 2.7. 6.3 relies on it.",
    means:
      "A plugin that sends every tool call and session event to the platform audit log so coding work is traced like everything else.",
    built:
      "TypeScript plugin listening for tool calls, edits, commands, and session start/end; writes 2.1 audit events.",
    done: "OpenCode tool calls appear in the audit table.",
    watch: "Building against a plugin API that changes. Pin the exact OpenCode version.",
  },
  "3.3": {
    id: "3.3",
    title: "OpenCode adapter",
    glance: "Code, days 3–5. Depends on 2.1 and 2.4. Needed by 2.10.",
    means:
      "Makes OpenCode fit the platform: manifests, gateway, typed results. To the rest of the system the code module looks like data and knowledge.",
    built:
      "module.yaml with coding.ticket; service that starts/reuses OpenCode sessions; typed result with branch, summary, checks, approvals.",
    done: "Gateway routes coding.ticket to an OpenCode session and gets a typed result.",
    watch: "Team C's only critical-path task. Build the simplest end-to-end path first.",
  },
  "3.4": {
    id: "3.4",
    title: "Runner",
    glance: "Code, days 3–5. Depends on 3.1. Needed by 3.5 and 3.8.",
    means:
      "Each coding job runs in its own short-lived container. OpenCode runs headless (opencode serve).",
    built:
      "One container per task/session with a fresh clone and short-lived git token; network only to gateway and internal git; delete on finish.",
    done: "A container starts OpenCode, completes a small task, and is deleted.",
    watch: "Reusing containers to save start-up time. Isolation is the point.",
  },
  "3.6": {
    id: "3.6",
    title: "Evals",
    glance: "Code, days 4–5. Depends on 1.3. Needed by 7.2.",
    means:
      "A fixed test set so changes to prompt, plugin, or OpenCode version are judged by a number, not a feeling.",
    built:
      "Script that runs 10 demo tickets through opencode run and scores tests-pass plus closeness to the reference solution.",
    done: "Eval script runs all 10 tickets and reports a score.",
    watch: "Tickets that are too easy. Include at least two that need changes in more than one layer.",
  },
  "3.5": {
    id: "3.5",
    title: "Branch and pull request",
    glance: "Code, days 6–7. Depends on 2.8 and 3.4. Needed by 6.2.",
    means: "The agent's only output is a pull request. It never changes main.",
    built:
      "Full flow: clone, branch, commit, push, open PR through the git MCP tool, linked to the ticket.",
    done: "A ticket produces a pull request.",
    watch: "Agent pushing to main through a fallback. Branch protection must block it.",
  },
  "3.8": {
    id: "3.8",
    title: "Developer access",
    glance: "Code with Platform, days 6–7. Depends on 2.3 and 3.4.",
    means:
      "Developers work with OpenCode directly — watch and steer a session — without installing anything on their laptop.",
    built: "OpenCode web or TUI connected to that developer's runner, reached through SSO.",
    done: "A developer signs in and steers a live session.",
    watch: "One OpenCode server shared by several people. Keep one container per developer.",
  },
  "4.1": {
    id: "4.1",
    title: "Sample tables",
    glance: "Data, days 1–2. Depends on 1.3. Needed by 4.2 and 4.4.",
    means:
      "Fake banking tables loaded into Postgres and opened through a read-only user, as the real core banking system would be exposed.",
    built: "Customers, accounts, transactions, cards, loans; read-only views; DB user that can only read those views.",
    done: "Tables queryable by the read-only user; writes refused.",
    watch: "Giving the agent raw tables. Views hide sensitive columns and add branch-level access.",
  },
  "4.2": {
    id: "4.2",
    title: "Catalog",
    glance: "Data, days 2–3. Depends on 4.1. Needed by 4.3 and 4.6.",
    means:
      "The agent's map of the data: what each table and column means in bank words, and who may read what. Accuracy depends more on the catalog than the model.",
    built:
      "Plain-language descriptions; business terms mapped to tables; grants per group down to branch level.",
    done: "Every table and column has a description; grants set for each test group.",
    watch: "Vague descriptions copied from column names. The agent cannot guess that amt2 means the fee.",
  },
  "4.3": {
    id: "4.3",
    title: "SQL agent",
    glance: "Data, days 3–5. Depends on 2.5 and 4.2.",
    means:
      "Data module agent on the platform runtime SDK. Code fixes the steps; the model reasons inside each one.",
    built:
      "Six steps: understand → map via catalog → write SQL → run read-only with user grants → check/retry → explain with SQL shown.",
    done: "It answers 5 sample questions correctly.",
    watch: "Explaining numbers it did not compute. Every figure must come from the query result.",
  },
  "4.4": {
    id: "4.4",
    title: "Read-only database tool",
    glance: "Data, day 4. Depends on 4.1. Used by 4.3.",
    means:
      "The agent never connects to the database itself. An MCP tool runs the query as the asking user.",
    built:
      "MCP server with run_query: SELECT only, user grants, row and time limits.",
    done: "A query outside the user's grants is refused.",
    watch: "Relying on the agent to write safe SQL. The tool must reject anything but reads.",
  },
  "4.5": {
    id: "4.5",
    title: "Manifest and registration",
    glance: "Data, days 4–5. Depends on 2.1 and 2.4. Needed by 2.10.",
    means:
      "The data module introduces itself through its manifest so the gateway can route data questions without module-specific code.",
    built:
      "module.yaml: route data.question, reasoning model group, read-only DB tool, max sensitivity.",
    done: "Gateway routes a data.question request to the module.",
    watch: "Declaring more than needed. The manifest is also a security statement.",
  },
  "4.6": {
    id: "4.6",
    title: "Evals",
    glance: "Data, days 4–5. Depends on 4.2. Needed by 7.2.",
    means: "Fixed questions with known answers to measure the SQL agent after every change.",
    built: "20 business questions with correct SQL and expected numbers; scoring script.",
    done: "Eval script reports a score.",
    watch: "Only easy questions. Include joins, Istanbul date ranges, and catalog business terms.",
  },
  "5.1": {
    id: "5.1",
    title: "Document loader",
    glance: "Knowledge, day 2. Depends on 1.3. Needed by 5.2.",
    means:
      "Brings documents in with who may read each one. Pilot reads a folder of simulated policies; later a SharePoint connector.",
    built:
      "Loader for title, version date, access list; incremental reload of changed documents.",
    done: "All sample documents loaded with their access lists.",
    watch: "Losing the access list on the way. Without it the index cannot filter by user.",
  },
  "5.2": {
    id: "5.2",
    title: "Index",
    glance: "Knowledge, days 2–3. Depends on 5.1. Needed by 5.3 and 5.5.",
    means:
      "Makes documents searchable by exact words and by meaning, and remembers who may see each piece.",
    built:
      "Passages of a few paragraphs; keyword text + BGE-M3 vectors in Postgres/pgvector; allowed groups per passage.",
    done: "A search returns only passages the test user may read.",
    watch: "Passages too short or too long. Test a few sizes against the evals.",
  },
  "5.3": {
    id: "5.3",
    title: "Search agent",
    glance: "Knowledge, days 3–5. Depends on 2.5 and 5.2.",
    means: "Knowledge module agent on the agent runtime SDK, like the SQL agent.",
    built:
      "Five steps: understand/rewrite → plan searches → keyword+meaning search filtered by user → rerank → answer only from citations.",
    done: "Answers 5 sample questions with the correct citations.",
    watch: "Answers from general model knowledge. Every statement must trace to a cited passage.",
  },
  "5.4": {
    id: "5.4",
    title: "Manifest and registration",
    glance: "Knowledge, days 4–5. Depends on 2.1 and 2.4. Needed by 2.10.",
    means: "Knowledge module introduces itself to the gateway through its manifest.",
    built:
      "module.yaml: route knowledge.search, chat model group, document tool, cite-sources rule.",
    done: "Gateway routes a knowledge.search request to the module.",
    watch: "Registering under a route name another module also uses. Routes must be unique.",
  },
  "5.5": {
    id: "5.5",
    title: "Evals",
    glance: "Knowledge, days 4–5. Depends on 5.2. Needed by 7.2.",
    means:
      "Fixed staff questions with the documents that should be cited, to measure the search agent after every change.",
    built:
      "30 questions with passages that should be cited; script scoring source recall and answer fidelity.",
    done: "Eval script reports a score.",
    watch: "Questions written by the same person who wrote the documents. Ask someone else to phrase them.",
  },
  "6.1": {
    id: "6.1",
    title: "Run as the user",
    glance: "All teams, days 6–7. Depends on 2.4 and 2.8.",
    means:
      "Every tool call, query, and search uses the identity of the person who asked — never a shared service account.",
    built:
      "SSO identity carried from gateway through runtime into every MCP tool, DB tool, index, and git tool — checked at each.",
    done: "Two test users with different access ask the same question and see different results.",
    watch: "A tool that falls back to an admin account when the user token is missing. It must refuse instead.",
  },
  "6.2": {
    id: "6.2",
    title: "Approval points",
    glance: "Platform with Code, days 6–7. Depends on 2.5 and 3.5.",
    means:
      "Some steps always need a person. The agent stops, shows what it wants to do, and waits.",
    built:
      "Approval points in manifests (e.g. merge); runtime/adapter return needs approval; branch protection blocks unapproved merges.",
    done: "A merge waits for human approval and cannot happen without it.",
    watch: "Approvals only in the prompt. Enforce in code and in git.",
  },
  "6.3": {
    id: "6.3",
    title: "Audit completeness",
    glance: "Platform, day 7. Depends on 2.7.",
    means:
      "Prove the audit trail is complete for each of the three user journeys, request to result.",
    built:
      "For one ticket, one data question, and one knowledge question: gateway decision, tools, models, approvals, final result.",
    done: "All three journeys fully traced in the audit log.",
    watch: "Gaps where a component writes nothing — often OpenCode sessions. Plugin 3.2 closes that gap.",
  },
  "7.1": {
    id: "7.1",
    title: "Pilot deployment",
    glance: "Delivery, day 8. Depends on 2.10. Needed by 7.3 and 7.5.",
    means:
      "Installed the way a customer would get it: released images, deployment folder, pilot machines — nothing from a laptop.",
    built:
      "deployments/bank-x with profile, policies, addresses, GPU, SSO; secrets from a vault. Both profiles on the AI app VM.",
    done: "Both profiles run on the pilot machines.",
    watch: "Last-minute fixes directly on the VM. Every fix goes through a release.",
  },
  "7.2": {
    id: "7.2",
    title: "Eval run and fixes",
    glance: "All teams, day 9. Depends on 3.6, 4.6, 5.5. Needed by 7.4.",
    means: "Every module's evals run against the deployed pilot; each team fixes its worst failures.",
    built: "Recorded scores, short failure list, fixes released and re-tested.",
    done: "Scores recorded; top failures closed.",
    watch: "Fixing one failure and breaking three others. Re-run the whole eval after every fix.",
  },
  "7.3": {
    id: "7.3",
    title: "Demo scripts",
    glance: "Delivery, day 9. Depends on 7.1. Needed by 7.4.",
    means: "Step-by-step scripts for the three journeys so the demo shows the same tested path every time.",
    built:
      "Code: PAY-482 → PR. Data: branch transfer volume with SQL. Knowledge: policy Q with citations. What to type, what appears, audit to show.",
    done: "Each script runs end to end on the pilot.",
    watch: "A demo that only works with one exact wording. Rehearse with small variations.",
  },
  "7.4": {
    id: "7.4",
    title: "Freeze and demo",
    glance: "All teams, day 10. Depends on 7.2 and 7.3. End of the plan.",
    means: "Code frozen in the morning; demo on exactly the released versions.",
    built: "Tagged releases; versions.yaml; live demo of three journeys ending with the audit trace.",
    done: "The demo is given.",
    watch: "Changes after the freeze. If something breaks, show the previous working step rather than fixing live.",
  },
  "7.5": {
    id: "7.5",
    title: "Runbook and backlog",
    glance: "Platform, day 10. Depends on 7.1.",
    means: "Everything needed to install, run, and continue the system after the 10 days is written down.",
    built:
      "Runbook (install, start, stop, upgrade, backup, failure). Backlog of later items and open eval issues with owners.",
    done: "Runbook and backlog shared with all teams.",
    watch: "A runbook only its author can follow. Have someone from another team install from it once.",
  },
};
