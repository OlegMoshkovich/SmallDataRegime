function CodeLine({ code, note }: { code: string; note?: string }) {
  return (
    <div className="whitespace-pre">
      {code}
      {note ? <span className="text-muted"> {note}</span> : null}
    </div>
  );
}

export function AgentsPanel() {
  return (
    <div className="grid min-w-0 gap-6 *:min-w-0">
    <section className="border border-line bg-surface px-4 py-8 lg:px-8 lg:py-10">
      <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">
        <span className="size-1.5 bg-accent" aria-hidden />
        Agents
      </p>

      <div className="mt-8 grid min-w-0 items-start gap-10 *:min-w-0 lg:grid-cols-2 lg:gap-16">
        <div className="grid gap-8">
          <p className="max-w-xl text-base leading-relaxed text-faint">
            We use the word agent narrowly. An agent is a versioned, bounded program for one task. It returns a typed result that a person can check.
          </p>
          <p className="max-w-xl text-base leading-relaxed text-faint">
            The compliance agent turns an alert into an evidence pack that an analyst approves. It
            reads the checklist, screens names against the sanctions list without a model, pulls
            recent transactions from a read-only view, searches case notes, and reasons on a local
            model. The pack holds findings, citations, a recommended action, and open questions.
            Escalation, filing, and contacting a customer wait for that person.
          </p>
          <p className="max-w-xl text-base leading-relaxed text-faint">
            A run is a durable job: it survives a restart, can wait for a human, and can be
            replayed step by step. Text-to-SQL comes after the pilot and writes against named
            definitions, so the same question returns the same number.
          </p>
          <p className="max-w-xl text-base leading-relaxed text-faint">
            The compliance agent turns an alert into an evidence pack that an analyst approves. It
            reads the checklist, screens names against the sanctions list without a model, pulls
            recent transactions from a read-only view, searches case notes, and reasons on a local
            model. The pack holds findings, citations, a recommended action, and open questions.
            Escalation, filing, and contacting a customer wait for that person.
          </p>
          <p className="max-w-xl text-base leading-relaxed text-faint">
            A run is a durable job: it survives a restart, can wait for a human, and can be
            replayed step by step. Text-to-SQL comes after the pilot and writes against named
            definitions, so the same question returns the same number.
          </p>
          <div className="border border-line-strong px-4 py-4">
            <p className="font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">Two rules</p>
            <p className="mt-3 text-base leading-relaxed">
              Agents call models through the gateway, so routing, budgets and logs apply to every
              step.
            </p>
            <p className="mt-3 text-base leading-relaxed">
              Tools run as the original user, so an agent never sees a document its user cannot.
            </p>
          </div>
        </div>

        <div className="max-w-full min-w-0 overflow-x-auto bg-[#f4f3f2] px-5 py-6 font-mono text-[0.8125rem] leading-[1.7]">
          <CodeLine code="interface AgentDefinition<In, Out> {" />
          <CodeLine code="  id: string;" note='// "compliance"' />
          <CodeLine code="  version: string;" note="// semver" />
          <CodeLine code="  inputSchema: ZodType<In>;" />
          <CodeLine code="  outputSchema: ZodType<Out>;" />
          <CodeLine code="  tools: ToolRef[];" note="// MCP tools" />
          <CodeLine code="  modelGroups: string[];" />
          <CodeLine code="  steps: Step[];" />
          <CodeLine code="}" />
          <div className="h-6" />
          <CodeLine code="interface StepContext {" />
          <CodeLine code="  caller: Caller;" note="// original user" />
          <CodeLine code="  callTool(ref, args);" />
          <CodeLine code="  callModel(group, req);" note="// via gateway" />
          <CodeLine code="  waitForHuman(task);" />
          <CodeLine code="  emit(event);" note="// stored, streamed" />
          <CodeLine code="}" />
        </div>
      </div>
    </section>
    </div>
  );
}
