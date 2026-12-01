const files = [
  ["teams.yaml", "Teams, directory groups, owners"],
  ["models.yaml", "Model groups, locality, fallbacks, price"],
  ["use-cases/*.yaml", "One file per use case"],
  ["routes.yaml", "Router examples and thresholds"],
] as const;

const rules = [
  ["Unlisted caller", "403 policy_denied"],
  ["Model groups", "Outside the allow-list are never chosen, even as fallback"],
  ["Sources", "Only narrow what the user already sees"],
  ["Budget breach", "429 with reset time"],
  ["Logging", "Each request logs the policy commit that decided it"],
] as const;

const example = `id: compliance.aml-review
allowed_callers:
  teams: [fincrime-ops]
  services: [case-management-app]
target: { agent: compliance, version: "1.x" }
models:
  allowed_groups: [reasoning-local]
  external: never
data:
  max_sensitivity: customer-pii
budgets:
  tokens_per_day: 20000000
  max_concurrent_runs: 8
human_review:
  required_for: [escalate, close_with_sar]
logging: { store_content: encrypted }`;

export function GovernancePanel() {
  return (
    <section className="min-w-0 border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
      <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
        <span className="size-1.5 bg-accent" aria-hidden />
        Governance
      </p>
      <h2 className="mt-5 text-2xl tracking-[-0.04em] lg:text-[1.75rem]">
        Governance is configuration
      </h2>
      <p className="mt-4 max-w-3xl text-base leading-relaxed text-faint">
        Teams, model groups, use cases, budgets, and logging live in versioned files. A file that
        fails validation is rejected, and the last good policy stays active.
      </p>

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-10">
        <div className="grid gap-10">
          <div>
            <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-muted uppercase">
              Four files in policies/
            </p>
            <ul className="mt-4 grid gap-px border border-line bg-line">
              {files.map(([name, body]) => (
                <li key={name} className="bg-surface px-4 py-3">
                  <p className="font-mono text-[0.8125rem] tracking-[-0.015rem]">{name}</p>
                  <p className="mt-1 text-sm leading-snug text-faint">{body}</p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-muted uppercase">
              Enforced by the gateway
            </p>
            <ul className="mt-4 grid gap-px border border-line bg-line">
              {rules.map(([title, body]) => (
                <li key={title} className="bg-surface px-4 py-3">
                  <p className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">{title}</p>
                  <p className="mt-1 text-sm leading-snug text-faint">{body}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="min-w-0 border border-line bg-[#101010] px-4 py-4 text-paper lg:px-5 lg:py-5">
          <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-[#9a9592] uppercase">
            policies/use-cases/compliance.aml-review.yaml
          </p>
          <pre className="mt-4 overflow-x-auto font-mono text-[0.75rem] leading-relaxed tracking-[-0.01em] text-[#e8e4e1]">
            {example}
          </pre>
        </div>
      </div>
    </section>
  );
}
