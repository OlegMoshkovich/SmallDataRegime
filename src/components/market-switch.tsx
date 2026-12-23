"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { StartupStudy } from "@/components/startup-study";
import { OracleAgentStudy, SapAgentStudy } from "@/components/vendor-agent-study";

const views = [
  { id: "databricks", label: "Databricks" },
  { id: "glean", label: "Glean" },
  { id: "baseten", label: "Baseten" },
  { id: "cognition", label: "Cognition" },
  { id: "ansys", label: "Ansys" },
  { id: "qform", label: "QForm" },
  { id: "sap", label: "SAP" },
  { id: "oracle", label: "Oracle" },
  { id: "startups", label: "Startups" },
] as const;

type View = (typeof views)[number]["id"];
type CaseView = Exclude<View, "sap" | "oracle" | "startups">;

function isView(value: string | null): value is View {
  return views.some((item) => item.id === value);
}

const cases: Record<
  CaseView,
  {
    name: string;
    href: string;
    lede: string;
    rows: [string, string, string][];
    close: string;
    analysis?: string;
    sites?: readonly { label: string; href: string }[];
  }
> = {
  databricks: {
    name: "Databricks",
    href: "https://www.databricks.com",
    lede: "is the market case for the data module. It is the system a company buys when tables, pipelines, and the question asked of them have to live in one governed place.",
    rows: [
      ["Lakehouse", "Delta tables on object storage, read by SQL and by Spark", "The warehouse and the lake are the same store"],
      ["Unity Catalog", "One catalog for tables, files, models, and who may open them", "A query runs only on what that person can already read"],
      ["SQL warehouse", "The engine that answers a question over those tables", "Text-to-SQL has a named place to run"],
      ["Workflows", "Jobs, notebooks, and pipelines on a schedule", "A number is produced the same way every night"],
      ["Genie", "A space that turns a question into SQL against the catalog", "The answer is a query, not a guess"],
    ],
    close: "The data module is this job on the enterprise’s machines. The catalog, the warehouse, and the text-to-SQL path stay inside the company.",
  },
  glean: {
    name: "Glean",
    href: "https://www.glean.com",
    lede: "is the market case for the documents module. It is the system a company buys when people search across the apps they already use, and only see what they can open.",
    rows: [
      ["Connectors", "Crawl content, permissions, people, and activity from each app", "The file stays in the source"],
      ["Index", "A tenant-isolated copy for search: terms, embeddings, and the access list", "A result the person cannot open is not returned"],
      ["Search", "One box across the connected apps", "The click opens the file where it lives"],
      ["Assistant", "An answer from passages, with a citation", "The citation is a document that person can open"],
      ["Agents", "A procedure that reads and updates systems as the signed-in person", "Tools use that person’s permissions"],
    ],
    close: "The documents module is this job on the enterprise’s machines. Search and the assistant read an index the company holds, and the file stays put.",
  },
  baseten: {
    name: "Baseten",
    href: "https://www.baseten.co",
    lede: "is the market case for the inference module. It is the system a company buys when a model has to answer production traffic without the company running the GPU fleet.",
    rows: [
      ["Deployment", "A model packaged once and served as its own endpoint", "Weights, runtime, and scale are one unit"],
      ["API", "An OpenAI-compatible call for chat, embeddings, and custom models", "Applications do not learn a new client"],
      ["GPUs", "The hardware is chosen per model and scaled with the queue", "Interactive traffic is not stuck behind a batch job"],
      ["Truss", "The open package that describes the model, the image, and the resources", "The same bundle can move to machines the company owns"],
      ["Chains", "Several models in one request, still behind one endpoint", "A rerank or a guard stays next to the answer"],
    ],
    close: "The inference module is this job on the enterprise’s GPUs. The model proxy is the only door, and the weights stay on those machines.",
  },
  cognition: {
    name: "Cognition",
    href: "https://cognition.ai",
    lede: "is the market case for the coding module. Devin is the agent a company points at a repository when the task is a change, not a chat.",
    rows: [
      ["Task", "A written job: fix, feature, or investigation", "The agent starts from the task, not from a blank editor"],
      ["Workspace", "A sandbox with the repo, a shell, and a browser", "The work happens off the person’s laptop"],
      ["Plan", "An ordered set of steps the agent follows and can revise", "A person can see what it is about to do"],
      ["Tools", "Read, edit, test, and run, inside that sandbox", "The agent does not get the person’s whole machine"],
      ["Result", "A branch and a pull request a person reviews", "Nothing merges without that review"],
    ],
    close: "The coding module is this job on the enterprise’s machines. The agent edits a workspace the company owns, and a person accepts the change.",
    analysis:
      "https://docs.google.com/document/d/1Pr1sCS4WbGQuUFVEmCyFU9MeiU-VSEDq7_2hdGLVjk0/edit?tab=t.0",
  },
  ansys: {
    name: "Ansys",
    href: "https://ansys.synopsys.com/products/ai/simai",
    lede: "is the market case for AI simulation. SimAI is the product a team buys when a new design has to be judged from the solver archive already on disk.",
    rows: [
      ["SimAI", "An AI model trained on prior 3D simulation results and geometry", "A new design is predicted in minutes"],
      ["Archive", "Typically 30 to 100 past results, from Ansys or another solver", "The model learns from runs the team already completed"],
      ["Field", "A continuous 3D physical field: flow, heat, stress, or electromagnetics", "The engineer inspects the new shape the way a solver result is inspected"],
      ["Confidence", "A score on each result, and a retrain path when the shape sits outside the archive", "The team knows when the prediction can be trusted"],
      ["SimAI Pro", "Desktop training and surface prediction on a workstation", "A first model runs on machines the team already has"],
      ["SimAI Premium", "Cloud-scale 3D field prediction, as SaaS or customer-hosted on the company’s Kubernetes", "The archive and the model stay under the company’s control"],
    ],
    close:
      "Plant simulation in AIR is this job on the enterprise’s machines. A twin tests the blend, the setpoint, and the transition before the line, and the process data stays inside the company.",
    sites: [
      { label: "Ansys", href: "https://www.ansys.com" },
      { label: "Ansys AI", href: "https://ansys.synopsys.com/products/ai" },
      { label: "SimAI", href: "https://ansys.synopsys.com/products/ai/simai" },
      { label: "SimAI platform", href: "https://simai.ansys.com" },
      { label: "SimAI Pro documentation", href: "https://simai-pro.docs.ansys.com/version/stable/" },
      { label: "SimAI Premium user’s guide", href: "https://ansyshelp.ansys.com/public/Views/Secured/SimAI/v000/en/SimAI_ug/index.html" },
      { label: "PySimAI", href: "https://simai.docs.pyansys.com/version/stable/" },
    ],
  },
  qform: {
    name: "QForm",
    href: "https://qform3d.com/software/extrusion-design-and-simulation",
    lede: "is the market case for metal forming simulation. QForm Extrusion is the solver a die shop runs when a new profile has to be checked before the steel is cut.",
    rows: [
      ["QForm Extrusion", "A coupled solve of aluminum flow, heat, and die deflection", "Fill, exit speed, press load, and profile shape are known before the die is made"],
      ["QExDD", "Parametric die design on ANSYS SpaceClaim that feeds the solver", "A die change is redrawn and run again in the same path"],
      ["Welds and shape", "Longitudinal seam welds, the billet-to-billet charge weld, bend, and twist", "The die shop sees the defect the press would otherwise find"],
      ["ExtrusionLink", "A simulation package shared without the die CAD", "The extruder can test speed and temperature while the die maker keeps the geometry"],
      ["Model Maker", "A sequence model trained on finite-element histories and measured properties", "Grain size, recrystallised fraction, or hardness is predicted from the process path"],
      ["Rolling", "QKaliber pass design with longitudinal rolling and grain-size evolution", "A mill checks the pass, the load, and the microstructure before the stand"],
    ],
    close:
      "Plant simulation in AIR is this job on the enterprise’s machines. A twin tests the die, the press window, and the pass before the line, and the process data stays inside the company.",
    sites: [
      { label: "QForm", href: "https://qform3d.com" },
      { label: "QForm Extrusion", href: "https://qform3d.com/software/extrusion-design-and-simulation" },
      { label: "QForm Rolling", href: "https://qform3d.com/software/longitudinal-rolling-design-and-simulation" },
      { label: "Grain Size Evolution", href: "https://qform3d.com/software/grain-size-evolution-simulation" },
      { label: "Model Maker", href: "https://qform3d.com/software/model_maker" },
      { label: "QForm documentation", href: "https://docs.qform3d.com" },
      { label: "QForm manual", href: "https://docs.qform3d.com/qform/en/" },
    ],
  },
};

export function MarketSwitch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requested = searchParams.get("view");
  const view: View = isView(requested) ? requested : "databricks";
  function select(next: View) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "databricks") params.delete("view");
    else params.set("view", next);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <div className="min-w-0">
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div
          className="ml-auto flex w-fit max-w-full flex-wrap justify-end gap-2 lg:gap-0 lg:border lg:border-line"
          role="group"
          aria-label="Market case"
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
      {view === "sap" ? (
        <SapAgentStudy />
      ) : view === "oracle" ? (
        <OracleAgentStudy />
      ) : view === "startups" ? (
        <StartupStudy />
      ) : (
        <MarketCase current={cases[view]} />
      )}
    </div>
  );
}

function MarketCase({ current }: { current: (typeof cases)[CaseView] }) {
  return (
    <section className="w-full border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
      <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
        <span className="size-1.5 bg-accent" aria-hidden />
        Market case
      </p>
      <p className="mt-5 max-w-3xl text-base leading-relaxed text-faint">
        <a href={current.href} target="_blank" rel="noreferrer" className="text-foreground underline">
          {current.name}
        </a>{" "}
        {current.lede}
        {current.analysis ? (
          <>
            {" "}
            <a href={current.analysis} target="_blank" rel="noreferrer" className="text-foreground underline">
              analysis
            </a>
            .
          </>
        ) : null}
      </p>
      <div className="mt-8 overflow-x-auto border border-line">
        <table className="w-full min-w-[40rem] border-collapse text-left">
          <thead className="bg-[#f4f3f2] font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
            <tr>
              <th className="px-4 py-3 font-normal text-muted">Piece</th>
              <th className="px-4 py-3 font-normal text-muted">What it is</th>
              <th className="px-4 py-3 font-normal text-muted">The job</th>
            </tr>
          </thead>
          <tbody>
            {current.rows.map(([piece, what, job]) => (
              <tr key={piece} className="border-t border-line">
                <td className="px-4 py-3 font-mono text-[0.75rem] tracking-[-0.015rem] whitespace-nowrap uppercase">
                  {piece}
                </td>
                <td className="px-4 py-3 text-sm text-faint">{what}</td>
                <td className="px-4 py-3 text-sm text-faint">{job}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-8 max-w-3xl text-base leading-relaxed text-faint">{current.close}</p>
      {current.sites ? (
        <div className="mt-8">
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-muted uppercase">Live sites</p>
          <ul className="mt-3 grid gap-2">
            {current.sites.map((site) => (
              <li key={site.href}>
                <a href={site.href} target="_blank" rel="noreferrer" className="text-sm text-faint underline hover:text-foreground">
                  {site.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
