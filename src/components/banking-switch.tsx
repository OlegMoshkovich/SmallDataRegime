"use client";

import { Fragment, useState } from "react";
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
import { BankingSlides } from "@/components/banking-slides";

const views = [
  { id: "overview", label: "Overview" },
  { id: "glossary", label: "Glossary" },
  { id: "systems", label: "Systems" },
  { id: "flow", label: "Data flow" },
  { id: "payments", label: "Payments" },
  { id: "operators", label: "Operators" },
  { id: "slides", label: "Slides" },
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

type BankOperatorDetail = {
  bank: string;
  footprint: string;
  coreApproach: string;
  notes: string;
  operations: string;
  stack: string;
  problems: readonly string[];
  aiValue: readonly string[];
  simulationValue: readonly string[];
};

const operators: readonly BankOperatorDetail[] = [
  {
    bank: "Ziraat Bankası",
    footprint: "Türkiye's largest bank by assets, state-owned, with a large branch network and subsidiaries abroad",
    coreApproach: "In-house",
    notes: "Technology is run by its subsidiary Ziraat Teknoloji.",
    operations:
      "Runs Türkiye's largest retail, agricultural, SME, and corporate banking franchise across thousands of domestic branches, digital channels, and international subsidiaries across Europe, Central Asia, and the Middle East.",
    stack:
      "In-house core banking, branch, and digital platforms built and operated by Ziraat Teknoloji; domestic payment rails (EFT, FAST, Troy) alongside Visa/Mastercard card hosts; BRSA (BDDK)-compliant local data centers, enterprise data warehouse, and regulatory reporting.",
    problems: [
      "Managing massive agricultural and SME loan portfolios with seasonal cash flows, state-subsidized credit programs, and high branch-level document volume.",
      "Operating 24/7 FAST instant payments and card authorizations at national scale while keeping nightly EOD and BRSA/CBRT reporting airtight.",
      "Coordinating compliance, AML, and credit policies across domestic branches and diverse foreign banking subsidiaries.",
    ],
    aiValue: [
      "SME and agricultural credit-underwriting agents that extract financials, land/collateral registries, and subsidy eligibility into structured credit memos.",
      "Compliance and regulatory-reporting agents that reconcile core postings, sub-ledgers, and BRSA/CBRT return templates automatically.",
      "AML and FAST fraud-triage agents that summarize suspicious transaction chains and draft MASAK case narratives for analysts.",
    ],
    simulationValue: [
      "Agricultural and SME portfolio stress simulators modeling drought, inflation, and policy-rate shifts across regional loan books and collateral values.",
      "Liquidity and ALM simulators testing deposit repricing, FX-protected deposit rollovers, and reserve-requirement changes under CBRT scenarios.",
      "Peak-load payment simulators stress-testing FAST, EFT, and branch/mobile channels during tax deadlines, holiday payrolls, and subsidy disbursements.",
    ],
  },
  {
    bank: "Türkiye İş Bankası",
    footprint: "One of Türkiye's largest private banks, with a large retail and corporate franchise",
    coreApproach: "In-house",
    notes: "Software is built by its subsidiary Softtech.",
    operations:
      "Flagship private universal bank in Türkiye spanning retail, commercial, corporate, trade finance, and wealth management, supported by a broad group ecosystem (insurance, brokerage, payments, and digital ventures).",
    stack:
      "In-house core banking and mobile/digital platforms developed by Softtech; high-volume card issuing/acquiring (Maximum) and payment switches; enterprise data platform, risk/ALM engines, and local on-prem/private-cloud infrastructure.",
    problems: [
      "Maintaining release velocity and operational resilience across a huge in-house codebase serving millions of mobile users and corporate treasuries.",
      "Reducing false positives in card-fraud and AML monitoring without slowing down real-time authorizations or instant payments.",
      "Delivering timely corporate credit reviews and trade-finance document checks under tight FX and macro volatility.",
    ],
    aiValue: [
      "Trade-finance and corporate-credit agents that verify letters of credit, invoices, and financial statements against internal credit policy.",
      "Fraud and dispute-resolution agents that correlate card-host alerts, device telemetry, and customer history to clear false positives fast.",
      "Engineering and ops copilots for Softtech teams that trace incident logs across microservices, core batches, and payment switches.",
    ],
    simulationValue: [
      "Card-authorization and fraud-rule simulators replaying historical transaction streams to measure approval-rate vs. fraud-loss trade-offs before deploying new rules.",
      "Macro-credit and FX-volatility simulators testing corporate and retail default migration, RWA, and CET1 ratios under Turkish rate and currency paths.",
      "Core-batch and release-impact simulators modeling EOD window duration and downstream data-warehouse effects before major Softtech deployments.",
    ],
  },
  {
    bank: "Garanti BBVA",
    footprint: "Large Turkish private bank, majority-owned by BBVA",
    coreApproach: "In-house",
    notes: "Long known for in-house development of its core and digital platforms.",
    operations:
      "Leading Turkish private bank with strong digital adoption, consumer and SME lending, Bonus card franchise, corporate/investment banking, and alignment with BBVA Group's global risk, data, and reporting standards.",
    stack:
      "In-house core banking and digital channels (Garanti BBVA Technology); real-time card and payment engines; modern data/analytics stack synchronized with BBVA Group risk, capital, and ESG reporting.",
    problems: [
      "Reconciling local BRSA/TFRS regulatory reporting with BBVA Group IFRS, BCBS 239 lineage, and consolidated capital requirements.",
      "Personalizing credit offers and pricing across millions of retail and SME customers while staying within strict risk-appetite guardrails.",
      "Keeping 24/7 digital channels and high-volume Bonus card campaigns resilient during peak retail events.",
    ],
    aiValue: [
      "Dual-reporting lineage agents that trace discrepancies between local BRSA/TFRS books and BBVA Group IFRS/RWA submissions.",
      "Relationship-manager copilots preparing SME and corporate client briefs from account flows, POS turnover, and sector news.",
      "Customer-service and chargeback agents that assemble card-scheme evidence and resolve routine disputes end to end.",
    ],
    simulationValue: [
      "Pricing and campaign elasticity simulators testing retail loan, credit-card installment, and deposit-rate offers against net interest margin and churn.",
      "Dual-regime capital simulators modeling how portfolio shifts affect both local BRSA ratios and BBVA Group consolidated CET1/LCR.",
      "Digital-channel and Bonus-campaign load simulators stress-testing authorization hosts and mobile APIs ahead of Black Friday and holiday peaks.",
    ],
  },
  {
    bank: "DenizBank",
    footprint: "Turkish bank owned by Emirates NBD",
    coreApproach: "In-house",
    notes: "Technology is run by its subsidiary Intertech.",
    operations:
      "Universal Turkish bank with strong positions in agriculture, tourism, maritime, SME, and retail banking, plus international presence (including DenizBank AG in Europe) and parent reporting to Emirates NBD.",
    stack:
      "In-house core banking (inter-Vision) and digital platforms built and licensed by Intertech; card and payment switches; enterprise data warehouse and risk/reporting systems aligned with both BRSA and Emirates NBD.",
    problems: [
      "Managing sector-concentrated credit books (tourism, agriculture, maritime) with sharp seasonal cash-flow swings and FX exposure.",
      "Supporting Intertech's dual role of running DenizBank's production bank while licensing and upgrading its platform for external banks.",
      "Maintaining consistent AML, sanctions screening, and cross-border payment controls across Türkiye, Europe, and UAE corridors.",
    ],
    aiValue: [
      "Sector-specialist credit agents analyzing seasonal cash flows, booking/harvest data, and collateral for tourism and agribusiness borrowers.",
      "Cross-border sanctions and SWIFT-screening agents that resolve name-match alerts with audit-ready rationale across Turkish and European entities.",
      "Platform-upgrade agents for Intertech that map schema changes, API contracts, and regression tests across core releases.",
    ],
    simulationValue: [
      "Seasonal sector-shock simulators stress-testing tourism occupancy drops, agricultural yield swings, and FX moves on NPLs and provisioning.",
      "Cross-border liquidity and funding simulators modeling treasury flows and nostro balances across Türkiye, Europe, and Emirates NBD corridors.",
      "Core-platform release simulators validating Intertech upgrades against synthetic multi-currency transaction volumes before customer cutovers.",
    ],
  },
  {
    bank: "Kuveyt Türk",
    footprint: "Participation (Islamic) bank in Türkiye",
    coreApproach: "In-house",
    notes: "Software is built by its subsidiary Architecht.",
    operations:
      "Türkiye's largest participation (interest-free / Islamic) bank, offering murabaha financing, profit-and-loss sharing accounts, precious-metals banking, digital banking (Senin Bankan), and fintech/BaaS platforms.",
    stack:
      "In-house participation core banking (BOA) and open-banking/BaaS stack built by Architecht; Sharia-compliant product and profit-distribution engines; domestic payment rails (FAST/EFT/Troy) and gold/FX trading systems.",
    problems: [
      "Enforcing Sharia compliance (underlying asset verification, invoice matching, murabaha sequencing) on every financing transaction without slowing down digital origination.",
      "Calculating accurate profit-sharing pool distributions across thousands of participation accounts with varying maturities and currencies.",
      "Managing high-frequency gold/precious-metals and FX trading volumes alongside open-banking BaaS partners.",
    ],
    aiValue: [
      "Murabaha and Sharia-audit agents that verify invoices, goods-delivery proofs, and contract sequencing automatically before disbursement.",
      "Profit-pool reconciliation agents that check asset-pool allocations, weightings, and payout calculations against accounting and regulatory rules.",
      "BaaS and open-banking onboarding agents that review partner API integrations, compliance docs, and transaction-monitoring rules.",
    ],
    simulationValue: [
      "Profit-sharing pool simulators modeling how financing-yield changes, early withdrawals, and currency shifts affect depositor profit rates and liquidity.",
      "Precious-metals and FX volatility simulators stress-testing gold-account hedging, spread pricing, and intraday liquidity buffers.",
      "New participation-product simulators testing Sharia contract flows and BOA ledger postings before launching retail or BaaS offerings.",
    ],
  },
  {
    bank: "JPMorgan Chase",
    footprint: "The largest US bank, with retail, card, commercial, and investment banking",
    coreApproach: "Moving to cloud-native core",
    notes: "Chase UK launched in 2021 on Thought Machine's Vault core.",
    operations:
      "Global systemically important bank spanning US consumer/card banking, Chase UK digital retail, commercial banking, asset/wealth management, and global markets/payments moving trillions of dollars daily.",
    stack:
      "Multi-core estate combining legacy mainframe deposit/card ledgers with cloud-native cores (Thought Machine Vault for Chase UK and next-gen retail); massive AWS/private-cloud data platforms, real-time fraud/payments, and proprietary risk/trading systems.",
    problems: [
      "Running parallel legacy mainframes and cloud-native cores while keeping customer views, GL rollups, and regulatory reporting unified.",
      "Combating real-time card, Zelle/instant-payment, and check fraud at unmatched transaction scale.",
      "Meeting continuous Fed CCAR, GSIB capital, and BCBS 239 data-lineage scrutiny across hundreds of product systems.",
    ],
    aiValue: [
      "Cross-core reconciliation and lineage agents tracing GL variances and CCAR/regulatory figures across mainframe and Vault sub-ledgers.",
      "Real-time fraud-investigation and dispute agents synthesizing transaction graphs, merchant history, and call transcripts.",
      "Commercial-banking and treasury copilots drafting credit reviews, covenant checks, and liquidity proposals from internal and market data.",
    ],
    simulationValue: [
      "Core-migration shadow-run simulators replaying millions of production retail postings on cloud-native cores to catch ledger drift before customer cutover.",
      "Intraday liquidity and Fed/CCAR stress simulators modeling deposit-flight speed, collateral haircuts, and wholesale-funding shocks.",
      "Adversarial fraud and scam simulators generating synthetic attack patterns to test real-time card and instant-payment defenses before losses hit.",
    ],
  },
  {
    bank: "Lloyds Banking Group",
    footprint: "The largest UK retail bank",
    coreApproach: "Modernizing core",
    notes: "Has publicly partnered with and invested in Thought Machine.",
    operations:
      "UK's largest domestic retail and commercial banking group (Lloyds, Halifax, Bank of Scotland, Scottish Widows), serving tens of millions of UK households and SMEs across mortgages, current accounts, cards, and insurance.",
    stack:
      "Heritage multi-brand mainframe cores undergoing progressive modernization with cloud-native components (including Thought Machine Vault); UK Faster Payments/BACS/CHAPS rails; Google Cloud/Azure data platforms and PRA/FCA regulatory reporting.",
    problems: [
      "Migrating millions of heritage current-account, savings, and mortgage products off legacy mainframes without customer disruption.",
      "Managing UK mortgage-book refinancing waves, Consumer Duty compliance, and vulnerable-customer affordability checks.",
      "Preventing authorized push payment (APP) scams under UK mandatory reimbursement rules.",
    ],
    aiValue: [
      "Consumer Duty and complaint-handling agents auditing product communications, fee outcomes, and remediation cases at scale.",
      "APP-scam and fraud-triage agents analyzing Faster Payments journeys, payee history, and behavioral signals in real time.",
      "Mortgage-underwriting and arrears-support agents summarizing income proofs, affordability checks, and forbearance options.",
    ],
    simulationValue: [
      "Phased mainframe-to-Vault migration simulators testing product-by-product cutover sequences, batch windows, and rollback thresholds.",
      "UK mortgage-refinancing and rate-shock simulators modeling payment-shock arrears, LTV shifts, and capital impact across regional housing markets.",
      "APP-scam reimbursement and friction simulators evaluating payment-warning interventions against customer drop-off and fraud-loss savings.",
    ],
  },
  {
    bank: "Commonwealth Bank of Australia",
    footprint: "Australia's largest bank",
    coreApproach: "Packaged core",
    notes: "Replaced its core with SAP in a multi-year program completed in the early 2010s.",
    operations:
      "Australia's leading retail, business, and institutional bank with dominant home-loan, deposit, and merchant-acquiring franchises, plus ASB in New Zealand, known for real-time banking and heavy digital engagement.",
    stack:
      "SAP Core Banking (real-time ledger) surrounded by cloud-hosted digital channels, real-time decisioning (Customer Engagement Engine), NPP/PayID instant payments, and APRA-compliant risk/data platforms.",
    problems: [
      "Keeping a heavily customized SAP core and surrounding real-time decisioning estate agile as instant-payment scams and open-banking rules evolve.",
      "Managing high Australian household debt and variable-rate mortgage sensitivity to RBA rate moves.",
      "Maintaining strict APRA operational-resilience (CPS 230) and AML/CTF (AUSTRAC) compliance across all channels and third parties.",
    ],
    aiValue: [
      "Real-time scam and AUSTRAC AML agents correlating PayID/NPP transfers, behavioral biometrics, and mule-account networks.",
      "Business-banking credit agents automating financial spreading, cash-flow analysis, and annual facility reviews.",
      "APRA CPS 230 resilience agents mapping critical-operation dependencies, vendor SLAs, and incident impact automatically.",
    ],
    simulationValue: [
      "RBA rate-path and housing-market simulators stress-testing variable-to-fixed mortgage cliffs, offset-account buffers, and expected credit losses.",
      "CPS 230 operational-resilience simulators modeling third-party cloud, payment-rail, or SAP-interface outages against recovery tolerances.",
      "Real-time decisioning simulators testing next-best-action and scam-friction policies on historical customer journeys before production rollout.",
    ],
  },
  {
    bank: "Santander",
    footprint: "Global bank across Europe and the Americas",
    coreApproach: "Core moved to cloud",
    notes: "Has publicly described moving its core banking off the mainframe to the cloud (Gravity).",
    operations:
      "Global universal bank operating major retail, commercial, auto-finance, and corporate franchises across Spain, UK, Brazil, Mexico, US, Poland, and other markets under a shared global platform strategy.",
    stack:
      "Proprietary cloud-native core banking platform (Gravity) replacing regional mainframes across countries; global payments (PagoNxt) and Openbank digital stack; multi-cloud infrastructure and local/ECB/Fed/BCB regulatory reporting.",
    problems: [
      "Rolling out Gravity across diverse countries with different local payment rails, tax rules, and regulatory regimes without breaking live operations.",
      "Consolidating risk, liquidity, and AML visibility across European, Latin American, and US subsidiaries.",
      "Managing consumer auto-finance and retail credit quality across divergent inflation and interest-rate cycles.",
    ],
    aiValue: [
      "Country-rollout migration agents comparing legacy mainframe outputs against Gravity cloud postings to isolate parity defects fast.",
      "Multi-jurisdiction regulatory agents translating local ledger feeds into ECB, PRA, Fed, and local central-bank reporting packs.",
      "Auto-finance and retail collections agents personalizing restructuring offers based on local affordability and recovery history.",
    ],
    simulationValue: [
      "Gravity parallel-run simulators replaying full country-level transaction days in the cloud to prove balance, interest, and fee parity before mainframe retirement.",
      "Multi-currency capital and FX-contagion simulators modeling simultaneous macro shocks across Eurozone, UK, Brazil, Mexico, and US subsidiaries.",
      "Global cloud-cost and latency simulators optimizing Gravity workload placement and peak EOD scaling across regions.",
    ],
  },
  {
    bank: "TSB",
    footprint: "UK retail bank",
    coreApproach: "Migrated platform",
    notes: "Its 2018 migration from Lloyds systems to Sabadell's platform caused weeks of outages and became a reference case for regulators.",
    operations:
      "UK retail and SME bank serving millions of current-account, mortgage, and savings customers across branches and digital channels, operating under heightened UK regulatory focus on operational resilience.",
    stack:
      "Migrated core platform (Proteo4UK / Sabadell heritage) with UK payment rails (Faster Payments, BACS, Visa), cloud-modernized digital channels, and strict PRA/FCA operational-resilience monitoring.",
    problems: [
      "Ensuring rock-solid operational resilience, change management, and disaster recovery under intense PRA/FCA scrutiny post-2018.",
      "Competing on mortgage and savings margins against much larger UK ring-fenced banks while keeping cost-to-income tight.",
      "Managing fraud, APP scams, and high customer-service expectations with lean operations teams.",
    ],
    aiValue: [
      "Change-risk and release-readiness agents that inspect deployment plans, dependency graphs, and test coverage before any core or channel change.",
      "Customer-operations copilots that resolve routine account, mortgage, and fraud-claim queries without long call-center queues.",
      "Continuous-reconciliation agents monitoring core-to-channel balance consistency and payment-rail queues in real time.",
    ],
    simulationValue: [
      "Migration and major-change rehearsal simulators stress-testing data-cutover volumes, concurrency bottlenecks, and automated rollback paths before go-live.",
      "Operational-resilience chaos simulators modeling payment-rail, mobile-app, and core-database failures against PRA impact tolerances.",
      "Retail deposit and mortgage-pricing simulators testing net-interest-margin sensitivity and customer retention under UK base-rate changes.",
    ],
  },
];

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
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());

  function toggle(bank: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(bank)) next.delete(bank);
      else next.add(bank);
      return next;
    });
  }

  const allOpen = expanded.size === operators.length;

  return (
    <Section kicker="Banks">
      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <p className="max-w-3xl text-base leading-relaxed text-faint">
          Large banks in Türkiye and abroad, with what they have made public about their systems. Select any row to inspect operations, technology stack, likely bottlenecks, where AI agents deliver value, and where AI simulation provides value. Treat public system notes as a starting point and confirm against current sources.
        </p>
        <button
          type="button"
          onClick={() => setExpanded(allOpen ? new Set() : new Set(operators.map((op) => op.bank)))}
          className="h-[31px] shrink-0 border border-line px-3 font-mono text-[0.75rem] tracking-[-0.015rem] text-muted uppercase hover:border-foreground hover:text-foreground"
        >
          {allOpen ? "Collapse all" : "Expand all"}
        </button>
      </div>
      <div className="mt-8 overflow-x-auto border border-line">
        <table className="w-full min-w-[48rem] border-collapse text-left">
          <thead className="bg-[#f4f3f2] font-mono text-[0.75rem] tracking-[-0.015rem] uppercase">
            <tr>
              <th className="w-10 px-3 py-3 font-normal text-muted" aria-label="Expand" />
              <th className="px-4 py-3 font-normal text-muted">Bank</th>
              <th className="px-4 py-3 font-normal text-muted">Footprint</th>
              <th className="px-4 py-3 font-normal text-muted">Core approach</th>
              <th className="px-4 py-3 font-normal text-muted">Public systems notes</th>
            </tr>
          </thead>
          <tbody>
            {operators.map((op) => {
              const open = expanded.has(op.bank);
              return (
                <Fragment key={op.bank}>
                  <tr
                    onClick={() => toggle(op.bank)}
                    className={`cursor-pointer border-t border-line align-top transition-colors hover:bg-[#f4f3f2]/60 ${
                      open ? "bg-[#f4f3f2]/60" : ""
                    }`}
                  >
                    <td className="px-3 py-3 text-center">
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-label={open ? `Collapse ${op.bank}` : `Expand ${op.bank}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          toggle(op.bank);
                        }}
                        className="inline-flex size-5 items-center justify-center border border-line bg-surface font-mono text-[0.75rem] text-foreground"
                      >
                        {open ? "−" : "+"}
                      </button>
                    </td>
                    <td className="px-4 py-3 font-mono text-[0.75rem] tracking-[-0.015rem] whitespace-nowrap uppercase">
                      {op.bank}
                    </td>
                    <td className="px-4 py-3 text-sm text-faint">{op.footprint}</td>
                    <td className="px-4 py-3 text-sm text-faint">{op.coreApproach}</td>
                    <td className="px-4 py-3 text-sm text-faint">{op.notes}</td>
                  </tr>
                  {open ? (
                    <tr className="border-t border-line bg-background">
                      <td colSpan={5} className="px-4 py-6 lg:px-8">
                        <div className="grid gap-6 md:grid-cols-2">
                          <div className="border border-line bg-surface p-4">
                            <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">
                              Operations
                            </p>
                            <p className="mt-2 text-sm leading-relaxed text-faint">{op.operations}</p>
                          </div>
                          <div className="border border-line bg-surface p-4">
                            <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">
                              Technology stack
                            </p>
                            <p className="mt-2 text-sm leading-relaxed text-faint">{op.stack}</p>
                          </div>
                          <div className="border border-line bg-surface p-4">
                            <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">
                              Potential problems
                            </p>
                            <ul className="mt-2 grid gap-2">
                              {op.problems.map((problem) => (
                                <li key={problem} className="flex gap-2 text-sm leading-relaxed text-faint">
                                  <span className="mt-2 size-1 shrink-0 bg-muted" aria-hidden />
                                  <span>{problem}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="border border-accent/40 bg-surface p-4">
                            <p className="flex items-center gap-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-accent uppercase">
                              <span className="size-1.5 bg-accent" aria-hidden />
                              Where AI agents deliver value
                            </p>
                            <ul className="mt-2 grid gap-2">
                              {op.aiValue.map((item) => (
                                <li key={item} className="flex gap-2 text-sm leading-relaxed text-faint">
                                  <span className="mt-2 size-1 shrink-0 bg-accent" aria-hidden />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="border border-accent/40 bg-surface p-4 md:col-span-2">
                            <p className="flex items-center gap-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-accent uppercase">
                              <span className="size-1.5 bg-accent" aria-hidden />
                              Simulation · where AI systems provide value
                            </p>
                            <ul className="mt-2 grid gap-2">
                              {op.simulationValue.map((item) => (
                                <li key={item} className="flex gap-2 text-sm leading-relaxed text-faint">
                                  <span className="mt-2 size-1 shrink-0 bg-accent" aria-hidden />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : null}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

export function BankingSwitch() {
  return (
    <DomainShell
      title="Banking · retail and commercial bank"
      label="Banking view"
      views={views}
      glossary={glossary}
      panels={{
        overview: <Overview />,
        glossary: <GlossaryList items={glossary} />,
        systems: <Systems />,
        flow: <Flow />,
        payments: <Payments />,
        operators: <Operators />,
        slides: <BankingSlides />,
      }}
    />
  );
}
