"use client";

import { Caption, Cards, DomainShell, Facts, GlossaryList, Lede, Section, Table } from "@/components/domain-ui";
import {
  AuthorizationDiagram,
  BankLayersDiagram,
  BankTimeHorizonChart,
  BankValueChainDiagram,
  LineageDiagram,
  PaymentSwimlaneDiagram,
  paymentSteps,
} from "@/components/banking-diagrams";

const views = [
  { id: "overview", label: "Overview" },
  { id: "glossary", label: "Glossary" },
  { id: "systems", label: "Systems" },
  { id: "flow", label: "Data flow" },
  { id: "payments", label: "Payments" },
  { id: "operators", label: "Operators" },
] as const;

const whyNotOne = [
  {
    title: "Different speeds",
    body: "A card authorization has to be answered within a few hundred milliseconds. Interest accrues in the end-of-day batch. Capital is reported quarterly. No single product is good at all three.",
  },
  {
    title: "The core is hard to replace",
    body: "Many large banks still run their ledger on mainframe code that is decades old. Replacing it is risky: TSB's 2018 migration to a new platform locked customers out for weeks. Banks wrap the core instead of swapping it.",
  },
  {
    title: "Specialists win each layer",
    body: "Card processing, fraud scoring, AML, treasury, and regulatory reporting each have their own vendors and their own certifications. A core vendor rarely leads in all of them.",
  },
  {
    title: "Regulation draws lines",
    body: "PCI DSS scope, data residency, outsourcing rules, and operational resilience rules push card data, keys, and critical services into separate, tightly controlled systems.",
  },
  {
    title: "Mergers stack systems",
    body: "Banks grow by acquisition. Each acquired bank arrives with its own core and its own customer numbers, and migrating them can take years.",
  },
  {
    title: "Always-on rails",
    body: "Instant payment systems and card networks run 24/7. The bank cannot stop to run a batch, so it splits real-time processing from the systems that close the books.",
  },
] as const;

const coreDoes = [
  ["Customers and accounts", "Customer records, account opening, ownership, mandates, account status"],
  ["Deposits", "Current and savings accounts, term deposits, balances, holds, overdrafts"],
  ["Loans", "Disbursement, repayment schedules, arrears, restructuring, write-off"],
  ["Interest and fees", "Accruals, capitalization, fee charging, tax withholding, often in the end-of-day batch"],
  ["Postings", "Every debit and credit on every account, with value date and booking date"],
  ["Product catalog", "Product rules, rates, and pricing, sometimes in a separate product engine"],
] as const;

const coreDoesNot = [
  ["Card authorization", "Real-time approve or decline. This lives in the card host and its fraud engine"],
  ["Payment messages", "ISO 20022 and SWIFT messages, routing, cut-offs, and sanctions checks. This is the payments hub"],
  ["Fraud and AML", "Real-time scores, transaction monitoring, alerts, and case files. These live in financial crime systems"],
  ["Market positions", "FX, bonds, derivatives, and hedges. These live in treasury systems"],
  ["Risk and capital", "Expected loss, RWA, liquidity ratios. These live in risk engines and the data warehouse"],
] as const;

const systemsRows = [
  ["Channel", "Digital banking", "Mobile and internet banking, onboarding journeys", "Backbase, Temenos Infinity, Q2, in-house"],
  ["Channel", "CRM", "Customer view, sales, service cases, campaigns", "Salesforce Financial Services Cloud, Microsoft Dynamics, Pega"],
  ["Channel", "ATM and POS switch", "Drives ATMs, routes card traffic", "ACI (BASE24, Postilion), Euronet, NCR / Diebold Nixdorf software"],
  ["Integration", "API gateway, ESB, events", "Connects channels to back-end systems, open-banking APIs", "IBM MQ and App Connect, MuleSoft, Apigee, Kong, Kafka (Confluent)"],
  ["Product", "Core banking", "Customers, accounts, deposits, loans, postings", "Temenos Transact, Oracle FLEXCUBE, Infosys Finacle, TCS BaNCS, FIS, Fiserv, Thought Machine Vault, Mambu, in-house"],
  ["Product", "Card issuing and processing", "Card accounts, authorization, clearing, disputes", "TSYS, Fiserv, FIS, OpenWay Way4, HPS PowerCARD, Marqeta, in-house"],
  ["Product", "Payments hub", "Transfers, instant payments, SWIFT, cut-offs", "ACI, Volante, Finastra, Bottomline, Temenos Payments"],
  ["Product", "Loan origination", "Applications, decisioning, documents", "nCino, Pega, FIS, Finastra, in-house"],
  ["Product", "Treasury", "FX, money markets, securities, derivatives", "Murex, Calypso, Finastra Kondor and Summit"],
  ["Risk", "Fraud", "Real-time scoring, rules, case management", "FICO Falcon, Feedzai, Featurespace, SAS, NICE Actimize"],
  ["Risk", "AML and sanctions", "Transaction monitoring, screening, KYC, case files", "NICE Actimize, Oracle FCCM, SAS, Quantexa, LexisNexis"],
  ["Risk", "Credit, market, liquidity risk", "Expected loss, VaR, ALM, stress tests", "Moody's, SAS, QRM, in-house models"],
  ["Finance", "General ledger", "Books, consolidation, statutory accounts", "SAP S/4HANA (incl. FPSL), Oracle Financials"],
  ["Finance", "Regulatory reporting", "Capital, liquidity, statistical returns", "Regnology, AxiomSL, Wolters Kluwer OneSumX, in-house"],
  ["Data", "Warehouse and lake", "Single store of record for analytics and risk", "Teradata, Oracle Exadata, Snowflake, Databricks, Cloudera"],
  ["Infra", "Hardware security modules", "Keys, PIN, and card cryptography", "Thales, Utimaco, Futurex"],
] as const;

const standards = [
  ["ISO 8583", "The message format most card networks still use for authorization and clearing."],
  ["ISO 20022", "The XML standard for payment messages. Used by SEPA, most new instant payment systems, and SWIFT cross-border payments after its migration from MT."],
  ["SWIFT", "The network banks use to send cross-border payment and securities messages to each other."],
  ["EMV", "The chip and contactless card standard. Generates a cryptogram the issuer checks on every transaction."],
  ["PCI DSS", "The security standard for anyone that stores, processes, or sends card data."],
  ["Open banking", "Regulated APIs for account information and payment initiation: PSD2 in the EU, Open Banking in the UK, and the central bank's open banking rules in Türkiye."],
  ["BIAN", "A reference model that splits a bank into standard service domains, used to plan and integrate systems."],
  ["BCBS 239", "Basel principles for risk data: accuracy, completeness, timeliness, and lineage from source to report."],
] as const;

const dataGaps = [
  {
    title: "No single customer",
    body: "The same person can have different customer numbers in the core, the card system, the loan system, and CRM. Building one view takes matching and manual review.",
  },
  {
    title: "End-of-day lag",
    body: "Many balances, accruals, and risk figures are only final after the overnight batch. During the day, systems work from holds and estimates.",
  },
  {
    title: "Text that never reaches a table",
    body: "Call notes, complaints, KYC documents, credit memos, and analyst comments on alerts explain most decisions. They rarely link to the transactions they describe.",
  },
  {
    title: "Codes and field names",
    body: "Product codes, transaction codes, and GL mappings were set up over decades. Old field names in core systems need someone who knows the bank to read them.",
  },
  {
    title: "Finance and risk disagree",
    body: "The GL and the risk data mart cut the same balances differently, on different timings. Reconciling them is a standing monthly job.",
  },
  {
    title: "Many copies of the truth",
    body: "A single payment appears in the channel, the payments hub, the core, the fraud system, the warehouse, and the GL. Each has its own timing and status.",
  },
] as const;

const paymentFacts = [
  ["≈1–2 s", "from tap to approval on the terminal"],
  ["< 300 ms", "a common budget for the issuer's own decision"],
  ["10 s", "maximum end-to-end time for a SEPA Instant transfer"],
  ["24/7/365", "instant rails like FAST in Türkiye never close"],
  ["65,000+", "transaction messages per second Visa says VisaNet can handle"],
  ["≈T+1", "typical interbank settlement of card transactions"],
  ["120 days", "a typical window for cardholder disputes"],
  ["5–10 years", "record retention under AML and banking rules"],
] as const;

const authLoop = [
  ["Receive", "The authorization host receives an ISO 8583 request from the card scheme: card number, amount, merchant, terminal data, and the chip cryptogram."],
  ["Verify", "The HSM checks the cryptogram, and the PIN if one was entered. Keys never leave the HSM."],
  ["Check", "The host checks card status, daily and per-transaction limits, and the available balance or credit line."],
  ["Score", "The fraud engine scores the transaction against the customer's history and known fraud patterns. High scores decline or trigger a step-up check."],
  ["Answer", "The host approves or declines within the scheme timeout. If the bank does not answer in time, the scheme may stand in and decide using rules the bank set."],
  ["Hold and post", "An approval places a hold on the available balance. Clearing files later turn it into a final posting in the core, and settlement goes to the GL."],
] as const;

const paymentSchedule = [
  ["Every transaction", "Authorization host, fraud engine", "Approve or decline, hold funds"],
  ["Seconds", "Fraud case management", "Alert, block card, SMS the customer"],
  ["Intraday", "Treasury, payments hub", "Liquidity at the central bank, payment cut-offs, queue release"],
  ["End of day", "Core banking batch", "Final postings, interest accrual, fees, statements"],
  ["Daily", "Clearing, reconciliation", "Scheme clearing files, settlement, nostro reconciliation"],
  ["Monthly to quarterly", "Finance, risk, reporting", "Close the books, capital and liquidity returns, stress tests"],
] as const;

const operators = [
  ["Ziraat Bankası", "Türkiye's largest bank by assets, state-owned, with a large branch network and subsidiaries abroad", "In-house", "Technology is run by its subsidiary Ziraat Teknoloji."],
  ["Türkiye İş Bankası", "One of Türkiye's largest private banks, with a large retail and corporate franchise", "In-house", "Software is built by its subsidiary Softtech."],
  ["Garanti BBVA", "Large Turkish private bank, majority-owned by BBVA", "In-house", "Long known for in-house development of its core and digital platforms."],
  ["DenizBank", "Turkish bank owned by Emirates NBD", "In-house", "Technology is run by its subsidiary Intertech."],
  ["Kuveyt Türk", "Participation (Islamic) bank in Türkiye", "In-house", "Software is built by its subsidiary Architecht."],
  ["JPMorgan Chase", "The largest US bank, with retail, card, commercial, and investment banking", "Moving to cloud-native core", "Chase UK launched in 2021 on Thought Machine's Vault core."],
  ["Lloyds Banking Group", "The largest UK retail bank", "Modernizing core", "Has publicly partnered with and invested in Thought Machine."],
  ["Commonwealth Bank of Australia", "Australia's largest bank", "Packaged core", "Replaced its core with SAP in a multi-year program completed in the early 2010s."],
  ["Santander", "Global bank across Europe and the Americas", "Core moved to cloud", "Has publicly described moving its core banking off the mainframe to the cloud (Gravity)."],
  ["TSB", "UK retail bank", "Migrated platform", "Its 2018 migration from Lloyds systems to Sabadell's platform caused weeks of outages and became a reference case for regulators."],
] as const;

const glossary = [
  ["Core banking", "The system of record for customers, accounts, balances, and postings."],
  ["General ledger (GL)", "The bank's books. Core and other systems post summarized entries into it."],
  ["Sub-ledger", "A detailed ledger for one product line, for example deposits or cards, that rolls up to the GL."],
  ["End-of-day (EOD)", "The nightly batch that finalizes postings, accrues interest, and charges fees."],
  ["Hold / memo post", "A temporary reduction of the available balance after an approval, before final posting."],
  ["Authorization", "The real-time decision to approve or decline a card transaction."],
  ["Clearing", "Exchanging transaction details between banks so each knows what it owes."],
  ["Settlement", "Actually moving the money between banks, often through central bank accounts."],
  ["Issuer / acquirer", "The cardholder's bank, and the merchant's bank."],
  ["Card scheme", "The network that connects issuers and acquirers, for example Visa, Mastercard, or Troy in Türkiye."],
  ["Stand-in", "When the issuer cannot answer in time, the scheme decides on its behalf using agreed rules."],
  ["Chargeback", "A disputed card transaction reversed back to the merchant through the scheme."],
  ["RTGS", "Real-time gross settlement. The central bank system for large payments, for example EFT in Türkiye or TARGET2 in Europe."],
  ["Instant payments", "24/7 transfers that settle in seconds, for example FAST in Türkiye, SEPA Inst in Europe, Faster Payments in the UK."],
  ["SWIFT", "The messaging network for cross-border payments between banks."],
  ["Nostro / vostro", "Accounts a bank holds at another bank (nostro), and accounts other banks hold at it (vostro)."],
  ["KYC / CDD", "Know your customer, customer due diligence. Identifying customers and understanding their risk."],
  ["AML", "Anti-money laundering. Monitoring transactions and reporting suspicious activity."],
  ["Sanctions screening", "Checking customers and payments against sanctions lists before money moves."],
  ["HSM", "Hardware security module. Stores keys and runs PIN and card cryptography."],
  ["PCI DSS", "The security standard for card data."],
  ["ALM", "Asset and liability management. Matching the bank's funding with its lending by rate and maturity."],
  ["LCR / NSFR", "Basel liquidity ratios: short-term stress cover and stable funding."],
  ["RWA / CET1", "Risk-weighted assets, and the core capital held against them."],
  ["BRSA (BDDK)", "Türkiye's banking regulator. Sets rules on information systems, outsourcing, and data location."],
] as const;

function Overview() {
  return (
    <div className="grid gap-6">
      <Section kicker="Customer to ledger">
        <Lede>
          A universal bank takes deposits, lends, moves money, and manages its own funding and risk. Like an industrial producer, it almost never runs on one system. The usual shape is a core banking system as the system of record, specialist systems for cards, payments, and risk around it, and one general ledger and data layer on top.
        </Lede>
        <BankValueChainDiagram />
        <Caption>
          One finance and data layer spans the bank. Under it, each stage runs its own applications because each stage works at a different speed and under different rules. A single card payment touches all five.
        </Caption>
      </Section>
      <Section kicker="The layers">
        <Lede>
          Banks describe their architecture in layers. Customer requests go down from channels through an integration layer into product systems. Postings, positions, and reports come back up. The perimeter between the internet and the bank&apos;s systems is tightly controlled, the same way a plant separates IT from OT.
        </Lede>
        <BankLayersDiagram />
      </Section>
      <Section kicker="Why not one system">
        <Cards items={whyNotOne} />
      </Section>
      <Section kicker="What the core owns">
        <Table head={["Area", "What it covers"]} rows={coreDoes} mono={1} />
        <Lede>What stays outside the core:</Lede>
        <Table head={["Data", "Where it lives"]} rows={coreDoesNot} mono={1} />
      </Section>
    </div>
  );
}

function Systems() {
  return (
    <div className="grid gap-6">
      <Section kicker="System map">
        <Lede>
          The systems by layer, with vendors commonly found in retail and commercial banks. Most banks run several of these side by side, and large Turkish banks build much of it in-house. The vendor names are typical examples from public sources, and specific banks differ.
        </Lede>
        <Table head={["Layer", "System", "Job", "Typical vendors"]} rows={systemsRows} mono={1} />
      </Section>
      <Section kicker="How they connect">
        <Table head={["Standard", "What it does"]} rows={standards} mono={1} />
      </Section>
    </div>
  );
}

function Flow() {
  return (
    <div className="grid gap-6">
      <Section kicker="Tap to statement">
        <Lede>
          One card payment touches every layer. The black path is the real-time authorization. The orange path is everything that happens afterwards to clear, settle, and book it.
        </Lede>
        <PaymentSwimlaneDiagram />
        <ol className="mt-6 grid max-w-4xl gap-2">
          {paymentSteps.map((step, index) => (
            <li key={index} className="grid grid-cols-[2rem_minmax(0,1fr)] border-t border-line pt-2 text-sm leading-relaxed text-faint">
              <span className="font-mono text-[0.75rem] text-foreground">{index + 1}</span>
              {step.text}
            </li>
          ))}
        </ol>
      </Section>
      <Section kicker="Clocks">
        <Lede>
          Each system works on a different time scale, which is the main reason they stay separate. Records are the exception: every message is kept for years for audit, disputes, and regulators, so the archive becomes the bridge between real time and reporting.
        </Lede>
        <BankTimeHorizonChart />
      </Section>
      <Section kicker="Lineage">
        <Lede>
          Regulators expect every reported number to trace back to its source. Up to the sub-ledger, each transaction has an ID. From the general ledger on, data is summed and reshaped, and the bank has to prove how each figure was built, as BCBS 239 requires.
        </Lede>
        <LineageDiagram />
      </Section>
      <Section kicker="Where the data breaks">
        <Cards items={dataGaps} />
      </Section>
    </div>
  );
}

function Payments() {
  return (
    <div className="grid gap-6">
      <Section kicker="The authorization">
        <Lede>
          Card authorization is the bank&apos;s hardest real-time problem. Every card transaction needs an answer in a fraction of a second, all day, every day. The authorization host and its fraud engine sit at the center, and everything else is built around that loop.
        </Lede>
        <Facts items={paymentFacts} />
        <AuthorizationDiagram />
        <Table head={["Step", "What happens"]} rows={authLoop} mono={1} />
      </Section>
      <Section kicker="Who decides what, and when">
        <Table head={["Cadence", "System", "Decision"]} rows={paymentSchedule} mono={1} />
      </Section>
    </div>
  );
}

function Operators() {
  return (
    <Section kicker="Banks">
      <Lede>
        Large banks in Türkiye and abroad, with what they have made public about their systems. Treat it as a starting point and confirm it against current sources before relying on it.
      </Lede>
      <Table head={["Bank", "Footprint", "Core approach", "Public systems notes"]} rows={operators} mono={1} />
    </Section>
  );
}

export function BankingSwitch() {
  return (
    <DomainShell
      title="Banking · retail and commercial bank"
      label="Banking view"
      views={views}
      panels={{
        overview: <Overview />,
        glossary: <GlossaryList items={glossary} />,
        systems: <Systems />,
        flow: <Flow />,
        payments: <Payments />,
        operators: <Operators />,
      }}
    />
  );
}
