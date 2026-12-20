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
      <p className="mt-5 max-w-3xl text-base leading-relaxed text-faint">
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

      <div className="mt-12">
        <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-muted uppercase">
          Principles
        </p>
        <div className="mt-6 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {[
            [
              "Single access point",
              "Every model call, agent run, and document lookup goes through the gateway. Applications call the gateway. The gateway calls the model.",
            ],
            [
              "Local deployment",
              "A request leaves the enterprise only when policy allows it and the sensitivity check passes. Customer files stay on the enterprise’s machines.",
            ],
            [
              "Governance is configuration",
              "Teams, model groups, use cases, budgets, and logging live in versioned files. A file that fails validation is rejected, and the last good policy stays active.",
            ],
            [
              "Everything is replayable",
              "Each request and each agent step is logged with its inputs, model, tools, and output. A run can be replayed against a new model or prompt and compared with the original.",
            ],
            [
              "Modules work alone",
              "The gateway, the compliance agent, document search, and text-to-SQL can each be piloted on their own.",
            ],
            [
              "Build on what exists",
              "We keep the enterprise’s single sign-on, document permissions, and Kubernetes.",
            ],
          ].map(([title, body]) => (
            <article key={title} className="bg-surface p-5">
              <p className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">{title}</p>
              <p className="mt-3 text-sm leading-relaxed text-faint">{body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const authSteps = [
  ["1", "Browser hits Access", "No session cookie. Access is oauth2-proxy on the edge (:8443)."],
  ["2", "Redirect to Keycloak", "Issuer /realms/bank-sim, client air-access, prompt=login. Password is typed on the IdP, never in AIR."],
  ["3", "Code → tokens", "Callback /oauth2/callback. Access swaps the code with the client secret for tokens."],
  ["4", "Session cookie", "_air_session: HTTP-only, SameSite=Lax, 8 hours. Browser JS never holds the JWT."],
  ["5", "Bearer upstream", "Access sends the Keycloak access token as Authorization: Bearer to UI and gateway."],
  ["6", "Gateway verifies", "JWKS from the issuer, signature, issuer, expiry, audience air-access. Groups required or 401."],
  ["7", "Policy from groups", "Which module, which bank systems, approvals, masking. Bank systems still enforce their own ACLs."],
] as const;

const authRoles = [
  ["Keycloak", "Sim VM · identity :8081", "Bank directory stand-in: people, groups, branch. Realm bank-sim. Not part of AIR."],
  ["Access", "App VM · edge :8443", "OIDC login, session cookie, routes / to shared-ui and /v1/ to gateway."],
  ["Gateway", "App VM · core", "Re-verifies the JWT with Keycloak’s public keys. Authorizes from groups. Does not trust the proxy blindly."],
] as const;

export function GovernanceAuth() {
  return (
    <section className="min-w-0 border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
      <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
        <span className="size-1.5 bg-accent" aria-hidden />
        Identity
      </p>
      <p className="mt-5 max-w-3xl text-base leading-relaxed text-faint">
        AIR never stores staff passwords. Keycloak (or the bank’s real OIDC directory later) proves
        who the person is. Access keeps the session. The gateway trusts only a signed token that
        includes groups. Swap the issuer URL, client, and callback — Access and Gateway stay.
      </p>

      <div className="mt-10 grid gap-3 md:grid-cols-3">
        {authRoles.map(([title, where, body]) => (
          <div key={title} className="border border-line px-4 py-4">
            <p className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">{title}</p>
            <p className="mt-1 font-mono text-[0.65rem] tracking-[-0.01em] text-muted">{where}</p>
            <p className="mt-2 text-sm leading-snug text-faint">{body}</p>
          </div>
        ))}
      </div>

      <p className="mt-10 font-mono text-[0.75rem] tracking-[-0.015rem] text-muted uppercase">
        Sign-in path
      </p>
      <ol className="mt-4 grid gap-px border border-line bg-line">
        {authSteps.map(([n, title, body]) => (
          <li key={n} className="flex gap-4 bg-surface px-4 py-3">
            <span className="font-mono text-[0.75rem] text-muted">{n}</span>
            <div>
              <p className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">{title}</p>
              <p className="mt-1 text-sm leading-snug text-faint">{body}</p>
            </div>
          </li>
        ))}
      </ol>

      <pre className="mt-10 overflow-x-auto border border-line bg-[#ffffff] px-4 py-4 font-mono text-[0.75rem] leading-relaxed text-foreground">
{`Browser → Access:8443 → Keycloak login (bank-sim)
                      ← callback + _air_session
                      → Bearer JWT → Gateway
                         JWKS / signature / issuer / aud=air-access / groups`}
      </pre>
      <p className="mt-4 max-w-3xl text-sm leading-snug text-faint">
        Fail closed: missing groups, bad audience, or expired token is 401. Sim Keycloak is
        start-dev for the walkthrough; production is the bank’s IdP. Document-store can also
        consume the same realm (DOCS_AUTH_MODE=keycloak).
      </p>
    </section>
  );
}
