"use client";

import { useState, type MouseEvent as ReactMouseEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowRight } from "@/components/button";
import { AlertReview } from "@/components/alert-review";
import { DataArchitecture } from "@/components/data-architecture";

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

const databaseFamilies: {
  title: string;
  stores: string;
  query: string;
  example: string;
  use: string;
}[] = [
  {
    title: "Relational OLTP",
    stores: "Rows, keys, constraints",
    query: "SQL transactions",
    example: "UPDATE account SET balance = balance - 40 WHERE id = 12",
    use: "Systems of record: accounts, orders, payments, ERP (PostgreSQL, Oracle, SQL Server, MySQL, Db2)",
  },
  {
    title: "Distributed SQL",
    stores: "Relational rows, sharded",
    query: "SQL across shards",
    example: "BEGIN; UPDATE inventory SET qty = qty - 1 WHERE sku = 'A'; COMMIT",
    use: "Global OLTP that one machine cannot hold (Spanner, CockroachDB, YugabyteDB, TiDB)",
  },
  {
    title: "Columnar warehouse",
    stores: "Columns, compressed",
    query: "Analytical SQL",
    example: "SELECT region, SUM(amount) FROM payments GROUP BY region",
    use: "Reporting, finance, risk, regulatory history (Databricks SQL, Snowflake, BigQuery, Redshift, ClickHouse)",
  },
  {
    title: "Lake and lakehouse",
    stores: "Parquet files plus a table log",
    query: "SQL from several engines",
    example: "SELECT * FROM prod.payments.transactions VERSION AS OF 42",
    use: "Cheap shared history for BI, ML, and replay (Delta Lake, Iceberg, Hudi on S3 / ADLS / GCS)",
  },
  {
    title: "Document",
    stores: "JSON or BSON documents",
    query: "Field filters, aggregation pipelines",
    example: "db.claims.find({ status: 'open', 'policy.type': 'home' })",
    use: "Catalogs, profiles, payloads with varying fields (MongoDB, DocumentDB, Couchbase)",
  },
  {
    title: "Key-value and cache",
    stores: "A key and its value",
    query: "Get, set, increment by key",
    example: "GET acct:12:balance",
    use: "Sessions, rate limits, hot lookups, counters (Redis, Memcached, DynamoDB)",
  },
  {
    title: "Wide-column",
    stores: "A row key and sparse columns",
    query: "CQL or a key scan",
    example: "SELECT * FROM events WHERE account_id = 12 AND ts > '2026-01-01'",
    use: "Very high write rates with known-key reads (Cassandra, ScyllaDB, HBase, Bigtable)",
  },
  {
    title: "Graph",
    stores: "Nodes, edges, properties",
    query: "Traversal: Cypher, Gremlin, GSQL",
    example: "MATCH (a:Account {id:12})-[:TRANSFER*1..3]->(b) RETURN b",
    use: "Fraud rings, AML networks, ownership, dependency maps (Neo4j, Neptune, TigerGraph)",
  },
  {
    title: "Time series",
    stores: "A timestamp and measurements",
    query: "Range plus interval rollup",
    example: "SELECT mean(value) FROM cpu WHERE time > now() - 1h GROUP BY time(1m)",
    use: "Metrics, sensors, market ticks, throughput (TimescaleDB, InfluxDB, Prometheus, kdb+)",
  },
  {
    title: "Search",
    stores: "An inverted index over text",
    query: "Query DSL, ranked matches",
    example: "{ query: { match: { name: 'amina okafor' } } }",
    use: "Lookup by words, logs, policy search (Elasticsearch, OpenSearch, Solr)",
  },
  {
    title: "Vector",
    stores: "Embeddings plus metadata",
    query: "Nearest neighbor, then filters",
    example: "search(embedding, k = 8) WHERE entity = 'retail'",
    use: "Similar cases, policy Q&A, retrieval for assistants (pgvector, Milvus, Qdrant, Vector Search)",
  },
  {
    title: "Embedded",
    stores: "A file or an in-process engine",
    query: "SQL in the same process",
    example: "SELECT * FROM read_parquet('s3://lake/payments/*.parquet')",
    use: "Devices, local apps, analyst engines, inner components (SQLite, DuckDB, RocksDB)",
  },
  {
    title: "Navigational and mainframe",
    stores: "Trees, networks, keyed files",
    query: "Walk a path designed in advance",
    example: "Get next child under this parent (IMS DL/I)",
    use: "Long-lived core ledgers and policies (IMS, VSAM, Adabas); copy changes out via CDC",
  },
  {
    title: "Multi-model",
    stores: "Several shapes in one product",
    query: "The API chosen for that container",
    example: "SELECT * FROM c WHERE c.status = 'open'",
    use: "Platforms exposing document, key-value, or graph APIs (Cosmos DB, ArangoDB)",
  },
];

const hoverInfo: Record<string, string> = {
  "Unity Catalog":
    "Every table, model, file, and function is registered here. A query asks Catalog before it runs. Lineage shows which job wrote a table and which model was trained on it. A missing grant stops the query.",
  "Delta Lake":
    "Open tables on cloud storage. Transactions, schema checks, and time travel sit on the Parquet files, and the other products read this copy.",
  "Delta Lake, Iceberg":
    "The bytes are Parquet files in the enterprise cloud account. The table format adds a log of which files currently form the table, so readers get transactions, schema changes, and time travel.",
  Lakeflow:
    "Ingest and transform. Brings feeds in from core systems, cards, and payments, cleans and joins them on a schedule, and commits silver/gold tables. Lakeflow Designer builds the same pipeline without code.",
  "Databricks SQL":
    "The warehouse that runs SQL for regulatory reports, dashboards, and Genie. Reads Delta tables, applies Catalog grants, and scales down when idle.",
  Genie:
    "Plain questions over governed tables. Turns a question into SQL against metric views and returns the answer from Databricks SQL.",
  Lakebase:
    "Managed Postgres for apps and agents. The live row an app reads and writes sits here, synced into Delta Lake so pipelines and reports see it.",
  MLflow:
    "The model registry. Each training run, trained version, its files, and its signature are kept here.",
  "Model Serving":
    "A model behind an autoscaling CPU or GPU endpoint. One request in, one score or answer out.",
  "MLflow, Model Serving":
    "A training run logs a model version in MLflow with its files and signature. Model Serving hosts a named version on an endpoint.",
  "AI Gateway":
    "The front door for model calls. Applies permissions, spend limits, and guardrails, and logs every prompt, model, and cost.",
  "Vector Search":
    "Search over embedded documents. Returns the passages closest in meaning so an agent can read them before answering.",
  "Agent Bricks":
    "Build, evaluate, and run agents on enterprise data. Retrieves rows or passages, calls a model through the gateway, and returns an answer.",
  "Data warehouse":
    "The monthly board pack reads gold.customer_spend in the SQL warehouse. Figures are cleaned overnight and summed by region.",
  "Data lake":
    "s3://enterprise-prod-lake/bronze/card_events/ keeps every payment file as it arrived, including late and corrected files.",
  Lakehouse:
    "silver.card_payments is Parquet in the cloud account plus a Delta log. Spark commits the hour as one update; SQL warehouse and agents read that table.",
  "Bronze, silver, gold":
    "bronze.card_events keeps each payment as sent. silver.card_payments drops declined rows and joins the customer. gold.customer_spend is the monthly total reports read.",
  "Metric view":
    "nps is defined once on gold.surveys: promoters minus detractors divided by responses. Dashboards and plain-language questions both read that view.",
  "Time travel":
    "The Tuesday report used gold.customer_spend as of 24 Nov, 18:00. Opening that version again returns the exact rows the report was signed on.",
};

export function TtsSwitch() {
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

  function productNames(list: string) {
    return list.split(", ").map((name, index) => (
      <span key={name}>
        {index > 0 ? ", " : null}
        <span
          className={
            hoverInfo[name]
              ? "cursor-help underline decoration-dotted decoration-line underline-offset-[3px]"
              : undefined
          }
          onMouseEnter={(event) => showHover(event, name)}
          onMouseMove={(event) => showHover(event, name)}
          onMouseLeave={() => setHoverTip(null)}
        >
          {name}
        </span>
      </span>
    ));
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
          <Section eyebrow="Data platform">
            <p className="mt-5 max-w-2xl text-base leading-snug text-faint">
              One platform for everything enterprise data does — storage, pipelines, analytics,
              machine learning, and AI agents — kept under a single catalog that enforces
              permissions, lineage, and audit. Storage stays in the enterprise’s own cloud account;
              compute scales per workload without keeping a private copy.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["01 Engineers", "Notebooks and scheduled jobs run on Spark (or serverless compute) and write Delta/Iceberg tables."],
                ["02 Analysts", "Genie, dashboards, and metric views send SQL to the warehouse over those same tables."],
                ["03 Agents", "Agents retrieve rows or passages and call models through AI Gateway with limits and logging."],
                ["04 Apps", "Hosted apps keep live state in Lakebase Postgres, synced into Delta tables."],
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
                    ["Unity Catalog", "Permissions, lineage, row and column masks, discovery", "Proves to auditors who saw what across every workspace"],
                    ["Delta Lake, Iceberg", "Open table formats on cloud object storage", "Transactions, time travel, and open files that limit lock-in"],
                    ["Lakeflow", "Ingest and transform data (code or no-code Designer)", "Continuous feeds from core systems, cards, and payments"],
                    ["Databricks SQL", "Warehouse queries, Photon compute, dashboards", "Regulatory and management reporting; scales down when idle"],
                    ["Genie", "Turns plain-language questions into SQL over metric views", '"What is our NPS?" without writing SQL'],
                    ["Lakebase", "Managed Postgres for apps and agents", "Live operational state next to analytical history"],
                    ["MLflow, Model Serving", "Train, track, register, and serve models on CPU/GPU", "Fraud, credit scoring, churn with versioned lineage"],
                    ["AI Gateway", "Permissions, spend limits, guardrails, usage logs", "Governed front door for every LLM call"],
                    ["Vector Search", "Nearest-neighbor search over embedded documents", "Policy and procedure retrieval for assistants"],
                    ["Agent Bricks", "Build, evaluate, and run agents on enterprise data", "Compliance reviews and case write-ups"],
                  ].map(([product, what, why]) => (
                    <tr key={product} className="border-t border-line">
                      <td className="px-4 py-3 font-mono text-[0.75rem] tracking-[-0.015rem] text-foreground uppercase whitespace-nowrap">
                        {productNames(product)}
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
              Common enterprise workloads and the platform pieces behind each one.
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
                    ["Fraud and AML", "Real-time scoring of card and transfer events; alert triage", "Lakeflow streaming, MLflow, Model Serving"],
                    ["Credit risk", "Scorecards, IFRS 9 expected loss, stress tests", "Delta Lake, MLflow, Unity Catalog lineage"],
                    ["Customer 360", "One profile across products and channels; next-best-offer", "Lakeflow, Unity Catalog, Lakebase"],
                    ["Regulatory reporting", "Repeatable pipelines, lineage from source to report", "Lakeflow, Databricks SQL, Unity Catalog"],
                    ["Questions on data", "NPS, churn, branch sales in plain language", "Metric views, Genie"],
                    ["Documents", "Vendor due diligence, policy Q&A, contract review", "Vector Search, Agent Bricks"],
                    ["Payments data", "Merchant analytics, risk, insight products", "Delta Sharing, Databricks SQL"],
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

          <Section eyebrow="Existing databases & migration">
            <p className="mt-5 max-w-2xl text-base leading-snug text-faint">
              Systems already running the enterprise stay in place. Copy only the tables a real use
              case needs via CDC, or query them in place via federation. Air-gapped databases
              connect over a VPN or private line with no public endpoint, and Unity Catalog
              registers the source so grants match the existing directory.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                {
                  label: "Ingest · CDC",
                  product: "Lakeflow Connect",
                  body: "Reads changes from SQL Server, Oracle, PostgreSQL, or MySQL into Delta tables continuously. Usual path for reporting and ML.",
                },
                {
                  label: "Federate",
                  product: "Lakehouse Federation",
                  body: "Read-only SQL over JDBC governed by Unity Catalog with no copy. Useful for discovery, ad hoc reports, and proofs of concept.",
                },
                {
                  label: "Other routes",
                  product: "Custom or partner",
                  body: "Spark JDBC jobs, scheduled connectors, or partner CDC tools such as Fivetran, Qlik, or Debezium with Kafka.",
                },
              ].map((item) => (
                <div key={item.label} className="border border-line bg-surface px-4 py-5">
                  <p className="font-mono text-[0.65rem] tracking-[-0.01em] text-muted uppercase">{item.label}</p>
                  <p className="mt-1 font-mono text-[0.75rem] tracking-[-0.015rem] text-foreground uppercase">{item.product}</p>
                  <p className="mt-2 text-sm leading-snug text-faint">{item.body}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 overflow-x-auto">
              <table className="w-full min-w-[48rem] text-left text-sm">
                <thead className="bg-[#f4f3f2] font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
                  <tr>
                    <th className="px-4 py-3 font-normal text-muted">Already running</th>
                    <th className="px-4 py-3 font-normal text-muted">What you do</th>
                    <th className="px-4 py-3 font-normal text-muted">What stays</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Enterprise core database", "CDC the accounts, balances, and payments a use case needs into bronze", "The core system keeps taking the transactions"],
                    ["Enterprise warehouse", "Rebuild priority reports on Databricks SQL and reconcile figures", "The old warehouse keeps the board pack until numbers match"],
                    ["Hadoop and Hive", "Federate the metastore, then rebuild tables people still open", "The cluster stays until those tables have a new home"],
                    ["ETL jobs", "Land their output into bronze, or convert the job when it blocks a report", "The scheduler keeps running unconverted jobs"],
                    ["Files and shares", "Register them in Catalog; copy the ones a report needs daily", "The share stays where people drop files"],
                    ["Company directory", "Sync groups so grants on new tables match existing access", "The directory remains the source of staff and groups"],
                  ].map(([system, action, stays]) => (
                    <tr key={system} className="border-t border-line">
                      <td className="px-4 py-3 font-mono text-[0.75rem] tracking-[-0.015rem] text-foreground uppercase whitespace-nowrap">
                        {system}
                      </td>
                      <td className="px-4 py-3 text-sm text-faint">{action}</td>
                      <td className="px-4 py-3 text-sm text-faint">{stays}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section eyebrow="Database families & storage">
            <p className="mt-5 max-w-2xl text-base leading-snug text-faint">
              Enterprises run several database families at once because each reader asks a different
              question of the same fact. A write lands durably in the system of record, publishes
              via CDC or an event log (Kafka, Pulsar), lands in object storage, is modeled into
              analytical tables, and serves operational reads or derived indexes. When copies
              disagree, the system of record wins.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                ["Transactional", "Commit returns only when durable. Next read sees it immediately. Required for posting, inventory, and entitlements."],
                ["Snapshot", "A query sees one consistent table version from start to finish (warehouses, Delta). May lag operational writes by minutes."],
                ["Lagging copy", "Replicas, caches, search, and vector indexes catch up after commit. Read the source when a stale answer is unacceptable."],
              ].map(([label, body]) => (
                <div key={label} className="border border-line bg-surface px-4 py-5">
                  <p className="font-mono text-[0.65rem] tracking-[-0.01em] text-muted uppercase">{label}</p>
                  <p className="mt-2 text-sm leading-snug text-faint">{body}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 overflow-x-auto">
              <table className="w-full min-w-[56rem] text-left text-sm">
                <thead className="bg-[#f4f3f2] font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
                  <tr>
                    <th className="px-4 py-3 font-normal text-muted">Family</th>
                    <th className="px-4 py-3 font-normal text-muted">Stores</th>
                    <th className="px-4 py-3 font-normal text-muted">Query & example</th>
                    <th className="px-4 py-3 font-normal text-muted">Enterprise use</th>
                  </tr>
                </thead>
                <tbody>
                  {databaseFamilies.map((family) => (
                    <tr key={family.title} className="border-t border-line">
                      <td className="px-4 py-3 align-top font-mono text-[0.75rem] tracking-[-0.015rem] text-foreground uppercase whitespace-nowrap">
                        {family.title}
                      </td>
                      <td className="px-4 py-3 align-top text-sm text-faint">{family.stores}</td>
                      <td className="px-4 py-3 align-top text-sm text-faint">
                        <p>{family.query}</p>
                        <p className="mt-1 font-mono text-[0.7rem] leading-snug break-words text-accent">
                          {family.example}
                        </p>
                      </td>
                      <td className="px-4 py-3 align-top text-sm text-faint">{family.use}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section eyebrow="Data representation">
            <p className="mt-5 max-w-2xl text-base leading-snug text-faint">
              How real banking facts — a customer, a mortgage, a ledger line, and a trading position
              — map to products and storage.
            </p>
            <div className="mt-8 overflow-x-auto">
              <table className="w-full min-w-[48rem] text-left text-sm">
                <thead className="bg-[#f4f3f2] font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
                  <tr>
                    <th className="px-4 py-3 font-normal text-muted">Data</th>
                    <th className="px-4 py-3 font-normal text-muted">The fact</th>
                    <th className="px-4 py-3 font-normal text-muted">Product</th>
                    <th className="px-4 py-3 font-normal text-muted">Where it lives</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Identity", "Name, date of birth, address", "Delta Lake, Unity Catalog", "Shared copy read by the platform, with catalog access controls."],
                    ["Balance & payments", "Current balance, card payments, transfers, hourly counters", "Lakeflow, Delta Lake", "Each event lands as it arrives and builds full history."],
                    ["Live screen", "App offer and live customer profile", "Lakebase, Delta Lake", "One live row in Postgres, synced into Delta tables."],
                    ["Profile & NPS", "Joined products, channels, next offer, NPS response", "Lakeflow, Delta Lake, Databricks SQL, Genie", "Modeled into gold tables and read via reports or plain questions."],
                    ["Fraud score", "Score on the latest payment", "Model Serving, MLflow, AI Gateway, Delta Lake", "Scored on an endpoint, version tracked, call logged, row stored."],
                    ["Connections", "Devices, beneficiaries, and accounts paid", "Delta Lake, Databricks SQL", "Edges stored and joined for network analysis."],
                    ["Documents", "Passport scan, signed terms, statement PDFs", "Delta Lake, Vector Search, Agent Bricks", "Files, embedded passages, and agent retrieval."],
                    ["Access audit", "Who opened a record", "Unity Catalog", "Every table registered and every read recorded."],
                    ["Loan", "Outstanding principal, rate, and mortgage collateral", "Lakeflow, Delta Lake, Unity Catalog", "Copied from core; only credit staff may see collateral."],
                    ["Ledger line", "Monthly interest-income journal", "Lakeflow, Delta Lake, Databricks SQL", "Posted lines land in a table and finance reads them as a report."],
                    ["Trading position", "Government bond holding and today's valuation", "Lakeflow, Delta Lake, MLflow", "Holding stored with the valuation model version that priced it."],
                  ].map(([kind, fact, product, where]) => (
                    <tr key={kind} className="border-t border-line">
                      <td className="px-4 py-3 font-mono text-[0.75rem] tracking-[-0.015rem] text-foreground uppercase whitespace-nowrap">
                        {kind}
                      </td>
                      <td className="px-4 py-3 text-sm text-faint">{fact}</td>
                      <td className="px-4 py-3 font-mono text-[0.75rem] tracking-[-0.015rem] text-foreground uppercase">
                        {productNames(product)}
                      </td>
                      <td className="px-4 py-3 text-sm text-faint">{where}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section eyebrow="Text-to-SQL">
            <p className="mt-5 max-w-2xl text-base leading-snug text-faint">
              An analyst asks a question in plain language and gets an answer from certified tables.
              The model does not hold a connection to the warehouse or invent numbers — a harness
              wraps it, scopes it to an authored space, enforces the caller’s grants, runs a single
              read-only SELECT, and returns the rows, SQL, and chart.
            </p>
            <CardGrid
              items={[
                {
                  title: "Tables & comments",
                  body: "The author selects certified catalog tables and views with column descriptions so the model never guesses at abbreviations.",
                },
                {
                  title: "Instructions",
                  body: "Business rules in plain text (fiscal year start, excluded internal transfers, join rules) that the model must follow.",
                },
                {
                  title: "Example SQL",
                  body: "Real questions paired with trusted SQL showing fact tables, date filters, and rounding.",
                },
                {
                  title: "Metric views",
                  body: "One formula per measure (NPS, exposure, past-due balance) shared between chat and dashboards so numbers cannot drift.",
                },
                {
                  title: "Trusted questions",
                  body: "Pre-approved parameterized SQL for board-level metrics so the model does not regenerate them.",
                },
                {
                  title: "Benchmarks",
                  body: "Saved question-and-result suites run offline after any edit; changes that regress accuracy are rejected.",
                },
              ]}
            />
            <div className="mt-8 overflow-x-auto">
              <table className="w-full min-w-[42rem] text-left text-sm">
                <thead className="bg-[#f4f3f2] font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
                  <tr>
                    <th className="px-4 py-3 font-normal text-muted">Harness step</th>
                    <th className="px-4 py-3 font-normal text-muted">What it guarantees</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["1. Assemble", "Packs the question, thread history, prior SQL, and only the space's schemas, instructions, examples, and metric views. The rest of the catalog is hidden."],
                    ["2. Route", "Decides between a new query, an edit to the prior SQL (for follow-ups), or a saved trusted question."],
                    ["3. Generate & validate", "Produces one SELECT statement. The harness parses it and rejects any write, DDL, or multi-statement SQL."],
                    ["4. Check grants", "Evaluates the query as the signed-in user — never borrowing the space author's permissions."],
                    ["5. Execute & repair", "Runs on the warehouse with scan limits and keeps the SQL text. On syntax/column errors, retries a fixed number of times, then stops."],
                    ["6. Respond & remember", "Returns a table, chart, and summary grounded only in the returned rows, and stores thread state for follow-up filters."],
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
          </Section>

          <Section eyebrow="Concepts">
            <p className="mt-5 max-w-2xl text-base leading-snug text-faint">
              Core terms for storage, compute, and governance across the data stack.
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
                    ["OLTP vs OLAP", "OLTP handles many small operational reads/writes one action at a time; OLAP scans and aggregates history across warehouses and lakehouses."],
                    ["Row vs column store", "Row stores keep one record's fields together for fast single-row updates; column stores group one field across rows for cheap analytical sums."],
                    ["Data lake & lakehouse", "A lake holds raw files in object storage (S3, ADLS, GCS). A lakehouse adds a transaction log (Delta, Iceberg) on Parquet files for ACID commits, schema evolution, and time travel."],
                    ["Bronze, silver, gold", "Three stages: bronze keeps raw feeds as arrived, silver cleans and joins them, gold holds business-ready tables for reports and agents."],
                    ["Schema-on-write vs read", "Relational databases validate shape on insert (schema-on-write); raw lakes store files as arrived and apply schema when queried (schema-on-read)."],
                    ["Catalog & grants", "The registry of catalog.schema.table names, lineage, audit logs, and permissions checked before any notebook, job, dashboard, or agent reads data."],
                    ["Workspace & serverless", "One company account and regional catalog with workspaces per environment/team. Serverless compute starts, scales, and shuts down automatically."],
                    ["Write-ahead log & transaction", "Changes append to a log before applying so commits finish atomically and survive crashes; readers see either the previous version or the new one."],
                    ["Time travel", "Querying a table as of an earlier commit in the transaction log to reproduce a signed report."],
                    ["CDC", "Change data capture: streaming inserts, updates, and deletes from a source database to keep analytical or derived stores current."],
                    ["View & materialized view", "A view is a saved query run on read; a materialized view stores and refreshes the result on a schedule or as data changes."],
                    ["Metric view", "A named business measure with one certified formula shared by dashboards and Text-to-SQL."],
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
              <p className="mt-1 text-sm leading-snug whitespace-pre-line text-faint">{hoverTip.body}</p>
            </div>
          ) : null}
        </div>
      ) : null}

      {view === "demo" ? <AlertReview /> : null}
      {view === "setup" ? (
        <div className="grid min-w-0 gap-6 *:min-w-0">
          <DataArchitecture />
        </div>
      ) : null}
    </div>
  );
}
