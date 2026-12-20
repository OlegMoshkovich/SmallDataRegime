import { Arrow, Box, Frame, Kicker, Lines, accent, dash, ink, line, paper, soft } from "@/components/diagram-kit";

const stages = [
  {
    name: "Channels",
    sub: "mobile, web, branch, ATM",
    out: "out: a customer request",
    apps: ["Digital banking: Backbase,", "Temenos Infinity, in-house", "Branch and teller apps", "Contact center, CRM"],
    rails: ["API gateway, ESB", "ATM switch, POS", "Identity, MFA, devices"],
    controls: ["SCA / 2FA, session risk", "conduct, complaints"],
  },
  {
    name: "Onboarding",
    sub: "KYC, origination",
    out: "out: customer, account, limit",
    apps: ["KYC: ID check, screening", "Loan origination: nCino,", "Pega, FIS, in-house", "Credit scoring, bureau"],
    rails: ["Credit bureau links", "Document capture, OCR", "e-signature"],
    controls: ["KYC / CDD, sanctions", "credit policy, approvals"],
  },
  {
    name: "Core banking",
    sub: "accounts and ledger",
    out: "out: balances, postings",
    apps: ["Temenos, Oracle FLEXCUBE,", "Finacle, TCS BaNCS, FIS,", "Thought Machine, in-house", "Product and pricing engine"],
    rails: ["Often mainframe (IBM Z)", "Online + end-of-day batch", "Interest, fees, accruals"],
    controls: ["dual control, maker-checker", "product and rate approval"],
  },
  {
    name: "Payments",
    sub: "cards, transfers, instant",
    out: "out: money moved",
    apps: ["Card host: TSYS, Way4,", "Fiserv, Euronet, in-house", "Payments hub: ACI, Volante", "Fraud: FICO, Feedzai"],
    rails: ["Visa, Mastercard, local", "RTGS, ACH, instant, SWIFT", "HSM: Thales, Utimaco"],
    controls: ["PCI DSS, AML monitoring", "sanctions screening"],
  },
  {
    name: "Treasury, risk",
    sub: "ALM, liquidity, capital",
    out: "out: positions, reports",
    apps: ["Treasury: Murex, Calypso,", "Finastra Kondor / Summit", "ALM: QRM, Moody's", "Reporting: Regnology, Axiom"],
    rails: ["Market data feeds", "Central bank accounts", "Collateral, custody"],
    controls: ["Basel III, LCR / NSFR", "stress tests, ICAAP"],
  },
] as const;

export function BankValueChainDiagram() {
  const colX = (i: number) => 20 + i * 220;
  const w = 180;
  return (
    <Frame>
      <svg viewBox="0 0 1100 520" className="block h-auto w-full" role="img" aria-label="Customer-to-ledger value chain of a bank with the systems at each stage. One finance and data layer spans all stages; each stage runs its own applications and rails.">
        <Arrow id="bvc-arrow" />
        <rect x="20" y="20" width="1060" height="56" fill="#ffffff" stroke={accent} />
        <Kicker x={36} y={42} color="fill-accent">Enterprise · one general ledger, one regulatory view</Kicker>
        <text x="36" y="62" className="fill-faint font-mono text-[10px]">
          GL and finance (SAP, Oracle), data warehouse, risk data, regulatory and statutory reporting, group consolidation
        </text>
        {stages.map((stage, i) => {
          const x = colX(i);
          const cx = x + w / 2;
          return (
            <g key={stage.name}>
              <path d={`M${cx},76 V100`} stroke={accent} strokeDasharray="4 3" fill="none" />
              <rect x={x} y={100} width={w} height={86} fill="#ffffff" stroke={ink} />
              <text x={x + 14} y={124} className="fill-foreground font-mono text-[12px] tracking-tight uppercase">
                {stage.name}
              </text>
              <text x={x + 14} y={144} className="fill-faint font-mono text-[10px]">
                {stage.sub}
              </text>
              <text x={x + 14} y={170} className="fill-accent font-mono text-[10px]">
                {stage.out}
              </text>
              {i < stages.length - 1 ? (
                <path d={`M${x + w + 4},143 H${colX(i + 1) - 4}`} stroke={ink} strokeWidth="1.6" fill="none" markerEnd="url(#bvc-arrow)" />
              ) : null}
              <rect x={x} y={204} width={w} height={104} fill="#ffffff" stroke={line} />
              <Kicker x={x + 14} y={222}>Applications</Kicker>
              <Lines x={x + 14} y={242} lines={stage.apps} />
              <rect x={x} y={322} width={w} height={88} fill="#ffffff" stroke={line} />
              <Kicker x={x + 14} y={340}>Rails and infrastructure</Kicker>
              <Lines x={x + 14} y={360} lines={stage.rails} />
              <rect x={x} y={424} width={w} height={72} fill="none" stroke={dash} strokeDasharray="5 4" />
              <Kicker x={x + 14} y={442}>Controls</Kicker>
              <Lines x={x + 14} y={462} lines={stage.controls} />
            </g>
          );
        })}
      </svg>
    </Frame>
  );
}

const layers = [
  { level: "L5", name: "Engagement", systems: "mobile · internet banking · branch · contact center · open-banking APIs", time: "seconds" },
  { level: "DMZ", name: "Perimeter and integration", systems: "WAF · API gateway · ESB · MQ · Kafka", time: "firewall pair", dmz: true },
  { level: "L4", name: "Product processing", systems: "core banking · card host · payments hub · loans · treasury", time: "ms to end of day" },
  { level: "L3", name: "Risk and control", systems: "fraud · AML · sanctions · credit risk · market and liquidity risk", time: "ms to days" },
  { level: "L2", name: "Finance and data", systems: "general ledger · warehouse / lake · regulatory reporting", time: "days to quarters" },
  { level: "L1", name: "Infrastructure", systems: "mainframe · HSM · data centers · links to card schemes, RTGS, SWIFT", time: "always on" },
] as const;

export function BankLayersDiagram() {
  const top = 30;
  const gap = 6;
  const heights = layers.map((item) => ("dmz" in item ? 34 : 72));
  const total = heights.reduce((sum, h) => sum + h, 0) + gap * (layers.length - 1);
  const bands = layers.map((item, i) => {
    const y0 = top + heights.slice(0, i).reduce((sum, h) => sum + h + gap, 0);
    return { ...item, y0, y1: y0 + heights[i] };
  });
  return (
    <Frame minWidth="48rem">
      <svg viewBox={`0 0 1000 ${top + total + 30}`} className="block h-auto w-full" role="img" aria-label="Bank architecture layers, from customer channels through integration, product processing, risk, finance and data, down to infrastructure.">
        <Arrow id="bl-arrow" />
        <g fill="none" strokeWidth="1.6" markerEnd="url(#bl-arrow)">
          <path d={`M26,${top + 4} V${top + total - 4}`} stroke={ink} />
          <path d={`M974,${top + total - 4} V${top + 4}`} stroke={accent} />
        </g>
        <text transform={`translate(44 ${top + total / 2}) rotate(-90)`} textAnchor="middle" className="fill-foreground font-mono text-[10px] uppercase">
          requests, instructions go down
        </text>
        <text transform={`translate(962 ${top + total / 2}) rotate(90)`} textAnchor="middle" className="fill-accent font-mono text-[10px] uppercase">
          postings, positions, reports come up
        </text>
        {bands.map((band) => {
          const isDmz = "dmz" in band;
          const mid = (band.y0 + band.y1) / 2;
          return (
            <g key={band.level}>
              <rect
                x={110}
                y={band.y0}
                width={780}
                height={band.y1 - band.y0}
                fill={isDmz ? soft : band.level === "L1" ? "#e7e4e2" : "#ffffff"}
                stroke={isDmz ? accent : ink}
                strokeDasharray={isDmz ? "5 4" : undefined}
              />
              <text x={72} y={mid + 4} className={`${isDmz ? "fill-accent" : "fill-foreground"} font-mono text-[12px]`}>
                {band.level}
              </text>
              <text x={930} y={mid + 4} textAnchor="end" className="fill-muted font-mono text-[10px] uppercase">
                {band.time}
              </text>
              {isDmz ? (
                <text x={500} y={mid + 4} textAnchor="middle" className="fill-accent font-mono text-[10px] uppercase">
                  {band.name} · {band.systems}
                </text>
              ) : (
                <>
                  <text x={500} y={mid - 4} textAnchor="middle" className="fill-foreground font-mono text-[11px] tracking-tight uppercase">
                    {band.name}
                  </text>
                  <text x={500} y={mid + 14} textAnchor="middle" className="fill-faint font-mono text-[10px]">
                    {band.systems}
                  </text>
                </>
              )}
            </g>
          );
        })}
      </svg>
    </Frame>
  );
}

export const paymentSteps = [
  { lane: 0, text: "A customer taps a debit card for 450 TRY at a grocery store. The terminal reads the chip and builds a cryptogram." },
  { lane: 1, text: "The merchant's acquirer wraps it in an ISO 8583 authorization request and sends it to the card scheme." },
  { lane: 2, text: "The scheme routes the request by card number range to the issuing bank." },
  { lane: 3, text: "The issuer's authorization host checks the cryptogram through the HSM, the card status, and the limits." },
  { lane: 4, text: "The fraud engine scores the transaction in tens of milliseconds. The host approves and places a hold on the available balance." },
  { lane: 2, text: "The approval travels back through the scheme and the acquirer. The terminal shows approved, about a second or two after the tap." },
  { lane: 5, text: "Overnight, clearing files arrive. Core banking turns the hold into a final posting on the account." },
  { lane: 6, text: "Settlement moves money between issuer and acquirer. Finance posts it to the general ledger and reconciles it." },
  { lane: 0, text: "The transaction appears on the statement. Disputes and chargebacks can reopen it for months." },
] as const;

const paymentLanes = ["Customer · channel", "Acquirer", "Card scheme", "Issuer auth host", "Fraud · risk", "Core banking", "Finance · GL"] as const;

export function PaymentSwimlaneDiagram() {
  const laneH = 52;
  const y0 = 20;
  const stepX = (i: number) => 230 + i * 92;
  const laneY = (i: number) => y0 + i * laneH + laneH / 2;
  const r = 11;
  return (
    <Frame>
      <svg viewBox={`0 0 1000 ${y0 * 2 + paymentLanes.length * laneH}`} className="block h-auto w-full" role="img" aria-label="Card payment flow across the customer, acquirer, card scheme, issuer authorization host, fraud, core banking, and the general ledger.">
        <Arrow id="ps-arrow" />
        {paymentLanes.map((lane, i) => (
          <g key={lane}>
            <rect x={20} y={y0 + i * laneH} width={960} height={laneH} fill={i % 2 ? paper : "#ffffff"} stroke={line} />
            <text x={34} y={laneY(i) + 4} className={`${i === 0 || i === 6 ? "fill-accent" : "fill-foreground"} font-mono text-[10px] tracking-tight uppercase`}>
              {lane}
            </text>
          </g>
        ))}
        <path d={`M200,${y0} V${y0 + paymentLanes.length * laneH}`} stroke={line} />
        <g fill="none" strokeWidth="1.6" markerEnd="url(#ps-arrow)">
          {paymentSteps.slice(0, -1).map((step, i) => {
            const next = paymentSteps[i + 1];
            const x1 = stepX(i) + r;
            const y1 = laneY(step.lane);
            const x2 = stepX(i + 1);
            const y2 = laneY(next.lane);
            const d = y1 === y2 ? `M${x1},${y1} H${x2 - r}` : `M${x1},${y1} H${x2} V${y2 + (y2 > y1 ? -r : r)}`;
            return <path key={i} d={d} stroke={i < 5 ? ink : accent} />;
          })}
        </g>
        {paymentSteps.map((step, i) => (
          <g key={i}>
            <circle cx={stepX(i)} cy={laneY(step.lane)} r={r} fill={i < 6 ? "#ffffff" : soft} stroke={i < 6 ? ink : accent} strokeWidth="1.2" />
            <text x={stepX(i)} y={laneY(step.lane) + 3.5} textAnchor="middle" className="fill-foreground font-mono text-[10px]">
              {i + 1}
            </text>
          </g>
        ))}
      </svg>
    </Frame>
  );
}

const horizons = [
  { name: "Fraud scoring", from: 0.01, to: 0.2 },
  { name: "Card authorization", from: 0.1, to: 2 },
  { name: "Instant payments", from: 1, to: 10 },
  { name: "Core banking (online + EOD)", from: 1, to: 86400 },
  { name: "Clearing and settlement", from: 3600, to: 172800 },
  { name: "Disputes, chargebacks", from: 86400, to: 1.04e7 },
  { name: "Regulatory reporting", from: 86400, to: 3.15e7 },
  { name: "Records (kept 5–10 years)", from: 0.01, to: 3.15e8, accent: true },
] as const;

const ticks = [
  { label: "10 ms", v: 0.01 },
  { label: "1 s", v: 1 },
  { label: "1 min", v: 60 },
  { label: "1 h", v: 3600 },
  { label: "1 day", v: 86400 },
  { label: "1 month", v: 2.6e6 },
  { label: "1 year", v: 3.15e7 },
  { label: "10 years", v: 3.15e8 },
];

export function BankTimeHorizonChart() {
  const x0 = 250;
  const x1 = 960;
  const lo = Math.log10(0.01);
  const hi = Math.log10(3.15e8);
  const xOf = (v: number) => x0 + ((Math.log10(v) - lo) / (hi - lo)) * (x1 - x0);
  const rowH = 34;
  const top = 50;
  const height = top + horizons.length * rowH + 20;
  return (
    <Frame minWidth="48rem">
      <svg viewBox={`0 0 1000 ${height}`} className="block h-auto w-full" role="img" aria-label="Time horizon of each banking system on a log scale, from milliseconds for fraud scoring to years for record retention.">
        {ticks.map((tick) => (
          <g key={tick.label}>
            <path d={`M${xOf(tick.v)},${top - 10} V${height - 16}`} stroke={line} strokeDasharray="3 4" />
            <text x={xOf(tick.v)} y={top - 18} textAnchor="middle" className="fill-muted font-mono text-[10px]">
              {tick.label}
            </text>
          </g>
        ))}
        {horizons.map((row, i) => {
          const y = top + i * rowH;
          const isAccent = "accent" in row;
          return (
            <g key={row.name}>
              <text x={30} y={y + 15} className={`${isAccent ? "fill-accent" : "fill-foreground"} font-mono text-[10px] uppercase`}>
                {row.name}
              </text>
              <rect x={xOf(row.from)} y={y + 4} width={xOf(row.to) - xOf(row.from)} height={14} fill={isAccent ? accent : ink} opacity={0.85} />
            </g>
          );
        })}
      </svg>
    </Frame>
  );
}

type LNode = { id: string; col: number; y: number; title: string; sub: string; aggregated?: boolean };

const lNodes: LNode[] = [
  { id: "t1", col: 0, y: 80, title: "Txn 8812", sub: "card, 450 TRY" },
  { id: "t2", col: 0, y: 150, title: "Txn 8813", sub: "FAST, 2,000 TRY" },
  { id: "t3", col: 0, y: 220, title: "Txn 8814", sub: "loan repayment" },
  { id: "a1", col: 1, y: 115, title: "Acct 1047", sub: "current account" },
  { id: "a2", col: 1, y: 220, title: "Acct 2290", sub: "consumer loan" },
  { id: "cs", col: 2, y: 150, title: "Customer", sub: "C-55120, one view" },
  { id: "sl", col: 3, y: 150, title: "Sub-ledger", sub: "retail deposits" },
  { id: "gl", col: 4, y: 150, title: "GL account", sub: "2100 · deposits", aggregated: true },
  { id: "rd", col: 5, y: 150, title: "Risk data", sub: "mart, day-end", aggregated: true },
  { id: "lq", col: 6, y: 110, title: "LCR report", sub: "liquidity", aggregated: true },
  { id: "cp", col: 6, y: 190, title: "Capital", sub: "RWA, CET1", aggregated: true },
  { id: "rg", col: 7, y: 150, title: "Regulator", sub: "BRSA, ECB, PRA", aggregated: true },
];

const lEdges: [string, string][] = [
  ["t1", "a1"],
  ["t2", "a1"],
  ["t3", "a2"],
  ["a1", "cs"],
  ["a2", "cs"],
  ["cs", "sl"],
  ["sl", "gl"],
  ["gl", "rd"],
  ["rd", "lq"],
  ["rd", "cp"],
  ["lq", "rg"],
  ["cp", "rg"],
];

export function LineageDiagram() {
  const colX = (c: number) => 20 + c * 122;
  const w = 104;
  const h = 44;
  const byId = Object.fromEntries(lNodes.map((node) => [node.id, node]));
  const divider = colX(4) - 9;
  return (
    <Frame>
      <svg viewBox="0 0 1000 290" className="block h-auto w-full" role="img" aria-label="Data lineage from single transactions to regulatory reports. Each transaction has an ID up to the sub-ledger; from the general ledger on, data is aggregated and must be traced back.">
        <Arrow id="ln-arrow" />
        <rect x={divider} y={20} width={1000 - divider - 10} height={260} fill={soft} />
        <path d={`M${divider},20 V280`} stroke={accent} strokeDasharray="5 4" />
        <Kicker x={30} y={38}>Discrete · every transaction has an ID</Kicker>
        <Kicker x={divider + 12} y={38} color="fill-accent">Aggregated · lineage must be proven</Kicker>
        <g fill="none" strokeWidth="1.3" markerEnd="url(#ln-arrow)">
          {lEdges.map(([a, b]) => {
            const from = byId[a];
            const to = byId[b];
            const x1 = colX(from.col) + w;
            const x2 = colX(to.col);
            const mx = (x1 + x2) / 2;
            return <path key={`${a}-${b}`} d={`M${x1},${from.y} H${mx} V${to.y} H${x2 - 2}`} stroke={to.aggregated ? accent : ink} />;
          })}
        </g>
        {lNodes.map((node) => (
          <g key={node.id}>
            <rect x={colX(node.col)} y={node.y - h / 2} width={w} height={h} fill="#ffffff" stroke={node.aggregated ? accent : ink} strokeDasharray={node.aggregated ? "4 3" : undefined} />
            <text x={colX(node.col) + 8} y={node.y - 3} className="fill-foreground font-mono text-[10px]">
              {node.title}
            </text>
            <text x={colX(node.col) + 8} y={node.y + 12} className="fill-faint font-mono text-[9.5px]">
              {node.sub}
            </text>
          </g>
        ))}
      </svg>
    </Frame>
  );
}

export function AuthorizationDiagram() {
  return (
    <Frame>
      <svg viewBox="0 0 1000 450" className="block h-auto w-full" role="img" aria-label="Card authorization loop: the request arrives from the card scheme, the issuer authorization host validates it with the HSM, scores it with the fraud engine, checks balance and limits, and answers. Data flows to case management, the event stream, core banking, and the general ledger.">
        <Arrow id="au-arrow" />
        <Kicker x={40} y={60}>Outside the bank</Kicker>
        <Box x={40} y={70} w={230} h={60} title="Card + terminal" sub="chip, contactless, wallet" />
        <Box x={40} y={170} w={230} h={60} title="Acquirer" sub="merchant's bank" />
        <Box x={40} y={270} w={230} h={60} title="Card scheme" sub="Visa, Mastercard, Troy" />

        <Box x={370} y={150} w={230} h={100} title="Authorization host" sub="ISO 8583 in, approve / decline out" accentBox />
        <text x={384} y={210} className="fill-faint font-mono text-[10px]">card status, limits, balance</text>
        <text x={384} y={228} className="fill-faint font-mono text-[10px]">answers within the scheme timeout</text>

        <Box x={370} y={20} w={230} h={60} title="HSM" sub="cryptogram and PIN checks" />
        <Box x={370} y={350} w={230} h={60} title="Fraud engine" sub="score in tens of ms" />

        <Box x={690} y={30} w={250} h={60} title="Fraud case management" sub="alerts, analyst queue, SMS" />
        <Box x={690} y={120} w={250} h={60} title="Event stream · data lake" sub="every message, kept for years" />
        <Box x={690} y={210} w={250} h={60} title="Core banking" sub="hold, then final posting" />
        <Box x={690} y={300} w={250} h={60} title="General ledger" sub="settlement, fees, losses" accentBox />

        <g fill="none" strokeWidth="1.6" markerEnd="url(#au-arrow)">
          <path d="M155,130 V168" stroke={ink} />
          <path d="M155,230 V268" stroke={ink} />
          <path d="M270,300 H320 V200 H368" stroke={ink} />
          <path d="M370,230 H330 V320 H272" stroke={accent} />
          <path d="M485,150 V82" stroke={dash} strokeDasharray="5 4" />
          <path d="M485,250 V348" stroke={dash} strokeDasharray="5 4" />
          <path d="M600,380 H645 V60 H688" stroke={ink} />
          <path d="M600,170 H660 V150 H688" stroke={ink} />
          <path d="M600,230 H660 V240 H688" stroke={ink} />
          <path d="M815,270 V298" stroke={accent} />
        </g>
        <text x={276} y={292} className="fill-faint font-mono text-[9.5px]">request</text>
        <text x={276} y={340} className="fill-accent font-mono text-[9.5px]">approve / decline</text>
        <text x={492} y={120} className="fill-faint font-mono text-[9.5px]">verify</text>
        <text x={492} y={300} className="fill-faint font-mono text-[9.5px]">score</text>
      </svg>
    </Frame>
  );
}
