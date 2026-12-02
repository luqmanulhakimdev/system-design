import type { Lesson } from '../../types/curriculum';

export const paymentActorsLesson: Lesson = {
  id: 'payment-actors',
  moduleId: 'payment-platform',
  orderInModule: 2,
  title: 'Merchant, Payment Gateway, PSP & Acquirer',
  subtitle: 'Understanding who does what when a customer clicks "Pay" — from online store to acquiring bank.',
  duration: '10 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'Role of the Merchant vs Payment Gateway',
    'What a PSP (Stripe, Midtrans, Xendit) handles end-to-end',
    'Role of the Acquirer (Acquiring Bank) & Card Networks',
  ],
  steps: [
    {
      id: 'pa-1',
      stepNumber: 1,
      shortLabel: '4 Actors',
      phase: 'SETUP',
      title: 'The 4 key players in every digital payment',
      description:
        'A Merchant (online shop) collects checkout details via a Payment Gateway (secure encrypted pipe), hands off routing/fraud/webhooks to a PSP, and receives funds through an Acquirer (licensed bank connected to Visa/Mastercard/BI-FAST).',
      keyIdea: 'Gateway = encrypted checkout pipe; PSP = full payment platform; Acquirer = licensed bank holding the merchant’s settlement rail.',
      calloutBanner: 'Merchant -> Payment Gateway -> PSP -> Acquirer Bank',
      metrics: [
        { label: 'AUTH LATENCY', value: '400 ms', tone: 'default' },
        { label: 'ENCRYPTION', value: 'PCI-DSS L1', tone: 'good' },
        { label: 'ACTORS', value: '4 roles', tone: 'default' },
      ],
      nodes: [
        { id: 'm', label: 'Merchant', sublabel: 'Sells goods', x: 115, y: 215, shape: 'users', tone: 'neutral', detail: 'Online store or SaaS business.' },
        { id: 'gw', label: 'Payment Gateway', sublabel: 'Tokenize', x: 265, y: 215, shape: 'gateway', tone: 'blue', detail: 'Encrypts & tokenizes card/payment data.' },
        { id: 'psp', label: 'PSP', sublabel: 'Stripe / Midtrans', x: 420, y: 215, shape: 'box', tone: 'peach', highlight: true, detail: 'Orchestrates multi-method routing, fraud & ledger.' },
        { id: 'acq', label: 'Acquirer Bank', sublabel: 'Visa / BI-FAST', x: 570, y: 215, shape: 'database', tone: 'lavender', detail: 'Clears & settles funds into merchant account.' },
      ],
      edges: [
        { id: 'e1', from: 'm', to: 'gw', packetType: 'request' },
        { id: 'e2', from: 'gw', to: 'psp', packetType: 'request' },
        { id: 'e3', from: 'psp', to: 'acq', packetType: 'response' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Every electronic payment flows across four distinct roles: the **Merchant** (seller), the **Payment Gateway** (PCI-compliant interface that encrypts and tokenizes payment credentials), the **PSP / Payment Service Provider** (orchestrator managing routing, fraud checks, multi-method APIs, and payouts), and the **Acquirer** (the licensed financial institution connected to card networks or local bank rails that clears and settles funds).\n\nThink of it like a concert: the **Merchant** is the band selling tickets; the **Payment Gateway** is the secure ticket scanner at the door; the **PSP** is the event organizer handling receipts, security, and payouts; and the **Acquirer** is the bank vault where the ticket money actually lands.',
    coreMechanics: [
      'Merchant: Owns the product/checkout UX and bears commercial & chargeback liability.',
      'Payment Gateway: Isolates raw card numbers (PAN/CVV) from merchant servers via tokenization.',
      'PSP: Aggregates cards, Virtual Accounts, QRIS, and e-wallets behind one unified API & webhook.',
      'Acquirer: Underwrites the merchant risk and connects directly to Visa/Mastercard/local clearing houses.',
    ],
    whenToUse: [
      'Use an all-in-one PSP (Stripe, Midtrans, Xendit) for 95% of businesses to get Gateway + Acquirer rails in days.',
    ],
    whenToAvoid: [
      'Avoid building your own PCI-DSS Level 1 card vault unless you are a payment company — always tokenize at the Gateway/PSP.',
    ],
    tradeoffs: [
      {
        aspect: 'PSP Aggregator vs Direct Acquirer',
        pros: 'PSP gives fast onboarding and multiple payment methods out of the box.',
        cons: 'Direct Acquirer contracts can negotiate lower MDR at massive scale, at the cost of months of bank certification.',
      },
    ],
    realWorldCase: {
      company: 'Midtrans / Stripe',
      system: 'Unified PSP + Gateway Tokenization',
      scaleMetrics: ['20+ payment rails', 'Zero raw card on merchant DB', 'Sub-second routing'],
      problem:
        'Integrating directly with 5 banks and 4 e-wallets forced merchants to maintain 9 different protocols and PCI audits.',
      solution:
        'The PSP tokenizes card data at the Gateway and routes transactions to the optimal Acquirer behind one API.',
      outcome:
        'Merchants go live in days with minimal PCI scope.',
      codeTitle: 'payment-router.ts — Multi-Acquirer Routing',
      codeLanguage: 'typescript',
      codeSnippet: `export function selectAcquirer(method: 'CARD' | 'VA_BCA' | 'QRIS'): string {
  switch (method) {
    case 'CARD':
      return 'acquirer_visa_mc_primary';
    case 'VA_BCA':
      return 'acquirer_bca_host_to_host';
    case 'QRIS':
      return 'acquirer_qris_switching';
  }
}`,
    },
  },
};

export const openCloseAmountLesson: Lesson = {
  id: 'payment-open-close-amount',
  moduleId: 'payment-platform',
  orderInModule: 3,
  title: 'Open Amount vs Close Amount',
  subtitle: 'Enforcing exact invoice totals vs allowing flexible user-entered amounts on Virtual Accounts and QR.',
  duration: '8 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'Close Amount (fixed invoice protection)',
    'Open Amount (top-up, donation, flexible bills)',
    'Preventing underpayment & overpayment edge cases',
  ],
  steps: [
    {
      id: 'oca-1',
      stepNumber: 1,
      shortLabel: 'Amount Modes',
      phase: 'PATTERN',
      title: 'Locking invoice totals vs flexible top-ups',
      description:
        'In Close Amount mode, a Virtual Account is locked to exactly Rp150.000 — any other amount is rejected by the bank. In Open Amount mode, the user can transfer any amount (e.g. Rp50.000 or Rp200.000) to top up their wallet.',
      keyIdea: 'Use Close Amount for fixed-price orders so you never have to deal with partial-payment refunds.',
      calloutBanner: 'Close Amount (exact Rp150.000) vs Open Amount (any > 0)',
      metrics: [
        { label: 'CLOSE AMOUNT', value: 'exact match', tone: 'good' },
        { label: 'OPEN AMOUNT', value: 'user input', tone: 'default' },
        { label: 'UNDERPAY RISK', value: '0 (Close)', tone: 'good' },
      ],
      nodes: [
        { id: 'close', label: 'Close Amount VA', sublabel: 'Fixed Rp150k', x: 165, y: 145, shape: 'box', tone: 'green', highlight: true, detail: 'Bank rejects Rp149k or Rp151k automatically.' },
        { id: 'open', label: 'Open Amount VA', sublabel: 'Any Rp > 0', x: 165, y: 285, shape: 'box', tone: 'yellow', detail: 'Credits whatever amount user transfers.' },
        { id: 'ledger', label: 'PSP Ledger', sublabel: 'Validates & Credits', x: 500, y: 215, shape: 'database', tone: 'lavender', detail: 'Records exact settled amount.' },
      ],
      edges: [
        { id: 'e1', from: 'close', to: 'ledger', packetType: 'response', label: 'exact' },
        { id: 'e2', from: 'open', to: 'ledger', packetType: 'request', label: 'flexible' },
      ],
    },
  ],
  documentation: {
    explanation:
      '**Close Amount** locks a payment instrument (Virtual Account, QRIS, or checkout link) to an exact pre-defined invoice amount so the bank rejects any mismatch. **Open Amount** permits the payer to enter an arbitrary amount (optionally within min/max bounds), ideal for e-wallet top-ups, donations, or recurring utility balances.\n\nThink of Close Amount like a vending machine for a Rp15.000 bottle of water — it only accepts the exact price. Open Amount is like a charity donation box or e-wallet top-up counter where you decide whether to put in Rp20.000 or Rp500.000.',
    coreMechanics: [
      'Close Amount Validation: Acquirer verifies `paid_amount === expected_amount` before approving.',
      'Open Amount Validation: PSP credits `paid_amount` dynamically and emits the actual amount in the webhook.',
    ],
    whenToUse: [
      'Use Close Amount for e-commerce checkouts, flight tickets, and fixed SaaS invoices.',
      'Use Open Amount for e-wallet top-ups, crowdfunding/donations, and static merchant QR codes.',
    ],
    whenToAvoid: [
      'Never use Open Amount for fixed-price e-commerce orders — users mistyping 1 zero creates messy manual refund tickets.',
    ],
    tradeoffs: [
      {
        aspect: 'Flexibility vs Reconciliation Simplicity',
        pros: 'Open Amount lets one static VA number be reused forever by a user.',
        cons: 'Close Amount requires generating a fresh VA/order ID per checkout, but guarantees zero underpayment.',
      },
    ],
    realWorldCase: {
      company: 'Xendit / GoPay / OVO',
      system: 'Static Open-Amount Top-Up VA vs Dynamic Close-Amount Checkout VA',
      scaleMetrics: ['Millions of VAs', 'Zero underpayment', 'Reusable top-up VAs'],
      problem:
        'Users topping up e-wallets wanted one permanent VA number saved in their mobile banking app, while e-commerce needed exact invoice matching.',
      solution:
        'Wallets issue a permanent Open-Amount VA per user (`8801 + phone`), while checkout orders issue single-use Close-Amount VAs.',
      outcome:
        'Smooth recurring top-ups alongside strict invoice accuracy.',
      codeTitle: 'amount-validator.ts — Open vs Close Amount Guard',
      codeLanguage: 'typescript',
      codeSnippet: `export function validateAmount(
  mode: 'OPEN' | 'CLOSE',
  paidCents: number,
  expectedCents?: number
): boolean {
  if (paidCents <= 0) return false;
  if (mode === 'CLOSE') return paidCents === expectedCents;
  return true;
}`,
    },
  },
};

export const negativeConfirmationLesson: Lesson = {
  id: 'payment-negative-confirmation',
  moduleId: 'payment-platform',
  orderInModule: 4,
  title: 'Negative Confirmation & Reconciliation',
  subtitle: 'Understanding silent-success clearing protocols vs explicit webhooks, and why daily reconciliation is mandatory.',
  duration: '9 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Positive Confirmation (explicit ACK/Webhook) vs Negative Confirmation',
    'Why Negative Confirmation is risky on unreliable networks',
    'Automated End-of-Day (EOD) Settlement Reconciliation',
  ],
  steps: [
    {
      id: 'nc-1',
      stepNumber: 1,
      shortLabel: 'Neg Confirm',
      phase: 'TRADE-OFF',
      title: 'No rejection within T seconds = assumed settled',
      description:
        'On some legacy clearing rails, the bank only sends a message if a transaction FAILS (Negative Confirmation). If no NACK arrives within the window, it is assumed successful — so you MUST run daily EOD file reconciliation!',
      keyIdea: 'Negative Confirmation saves bandwidth on legacy rails, but a dropped NACK can cause silent discrepancies unless reconciled daily.',
      calloutBanner: 'Positive: Explicit "PAID" webhook · Negative: No "FAILED" within T = Assumed OK',
      metrics: [
        { label: 'BANDWIDTH', value: 'lower', tone: 'good' },
        { label: 'SILENT LOSS RISK', value: 'high if no recon', tone: 'bad' },
        { label: 'SAFEGUARD', value: 'EOD Recon', tone: 'good' },
      ],
      nodes: [
        { id: 'psp', label: 'PSP', sublabel: 'Submits Batch', x: 145, y: 215, shape: 'box', tone: 'peach', detail: 'Waits T window for any NACK.' },
        { id: 'rail', label: 'Clearing Rail', sublabel: 'Negative Confirm', x: 350, y: 215, shape: 'gateway', tone: 'yellow', highlight: true, detail: 'Only emits errors; silence = success.' },
        { id: 'recon', label: 'EOD Recon Job', sublabel: 'Matches CSV/MT940', x: 540, y: 215, shape: 'database', tone: 'green', detail: 'Catches any missed NACKs at midnight.' },
      ],
      edges: [
        { id: 'e1', from: 'psp', to: 'rail', packetType: 'request', label: 'clear' },
        { id: 'e2', from: 'rail', to: 'psp', packetType: 'failed', dashed: true, label: 'NACK only' },
        { id: 'e3', from: 'rail', to: 'recon', packetType: 'response', label: 'EOD file' },
      ],
    },
  ],
  documentation: {
    explanation:
      'In payment clearing, **Positive Confirmation** requires an explicit success acknowledgment (e.g., `200 OK` + signed `payment.succeeded` webhook) before marking an order paid. **Negative Confirmation** assumes a submitted transaction succeeded unless a rejection/NACK arrives within a defined timeout window — a pattern found in some legacy bank clearing batches and offline protocols.\n\nThink of Negative Confirmation like sending an invite that says "Reply ONLY if you CANNOT come": if your letter gets lost in the mail, you might wrongly assume your friend is coming! That is why banks and PSPs always run a nightly roll-call (EOD Reconciliation) to verify every single transaction.',
    coreMechanics: [
      'Positive Confirmation: Default for modern REST/Webhook APIs (`PAID` / `FAILED` explicit states).',
      'Negative Confirmation: Silence = assumed success; requires strict timeout windows and EOD reconciliation.',
      'Three-Way Reconciliation: Match Internal Ledger vs PSP Webhook Log vs Acquirer Bank Settlement File.',
    ],
    whenToUse: [
      'Always use Positive Confirmation when designing new APIs; implement automated EOD reconciliation when integrating legacy rails that use Negative Confirmation.',
    ],
    whenToAvoid: [
      'Never ship high-value instant digital goods (like crypto/gift cards) on Negative Confirmation without explicit status verification.',
    ],
    tradeoffs: [
      {
        aspect: 'Message Volume vs Certainty',
        pros: 'Negative Confirmation cuts 90%+ acknowledgment chatter on batch rails.',
        cons: 'A lost NACK creates phantom "paid" orders until caught by reconciliation.',
      },
    ],
    realWorldCase: {
      company: 'ACH / SEPA / Legacy Bank Clearing',
      system: 'Negative Confirmation + T+1 Reconciliation',
      scaleMetrics: ['Billions in batch clearing', 'Nightly EOD matching', 'Zero un-reconciled drift'],
      problem:
        'Batch clearing networks do not send individual real-time "success" pings for millions of cleared debits.',
      solution:
        'PSPs treat un-rejected batch items provisionally and run automated EOD reconciliation against bank settlement reports to catch late returns.',
      outcome:
        'Accurate financial ledgers even when working with legacy banking rails.',
      codeTitle: 'reconcile-ledger.ts — EOD Ledger vs Bank File Reconciliation',
      codeLanguage: 'typescript',
      codeSnippet: `export function findDiscrepancies(
  ledgerIds: Set<string>,
  bankSettledIds: Set<string>
) {
  const missingInBank = [...ledgerIds].filter((id) => !bankSettledIds.has(id));
  const missingInLedger = [...bankSettledIds].filter((id) => !ledgerIds.has(id));
  return { missingInBank, missingInLedger };
}`,
    },
  },
};

export const mdrSettlementLesson: Lesson = {
  id: 'payment-mdr-settlement',
  moduleId: 'payment-platform',
  orderInModule: 5,
  title: 'MDR & Settlement (T+1 / T+2)',
  subtitle: 'How transaction fees (Merchant Discount Rate) are deducted and net funds are settled to merchants.',
  duration: '8 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'MDR (Merchant Discount Rate) breakdown: Interchange + Scheme + PSP fee',
    'Gross vs Net Settlement calculation',
    'Settlement cycles (Real-time, T+1, T+2)',
  ],
  steps: [
    {
      id: 'ms-1',
      stepNumber: 1,
      shortLabel: 'MDR & Payout',
      phase: 'PATTERN',
      title: 'Gross payment minus MDR = Net Settlement',
      description:
        'A customer pays $100.00. The Acquirer/PSP deducts the 2.9% + $0.30 MDR fee ($3.20), and batches the remaining $96.80 into the merchant’s T+1 Settlement payout.',
      keyIdea: 'Always store Gross Amount, MDR Fee, and Net Settlement as separate immutable ledger lines for clean accounting.',
      calloutBanner: 'Gross $100.00 - MDR $3.20 (2.9%+$0.30) = Net $96.80 (Settled T+1)',
      metrics: [
        { label: 'GROSS', value: '$100.00', tone: 'default' },
        { label: 'MDR FEE', value: '$3.20', tone: 'warn' },
        { label: 'NET SETTLED', value: '$96.80', tone: 'good' },
      ],
      nodes: [
        { id: 'gross', label: 'Captured Tx', sublabel: '$100.00 Gross', x: 145, y: 215, shape: 'box', tone: 'peach', detail: 'Total paid by customer.' },
        { id: 'mdr', label: 'MDR Engine', sublabel: '-2.9% + $0.30', x: 345, y: 215, shape: 'gateway', tone: 'yellow', highlight: true, detail: 'Splits Interchange, Network & PSP fees.' },
        { id: 'settle', label: 'Merchant Bank', sublabel: '$96.80 (T+1)', x: 540, y: 215, shape: 'database', tone: 'green', detail: 'Batch payout transferred next business day.' },
      ],
      edges: [
        { id: 'e1', from: 'gross', to: 'mdr', packetType: 'request', label: '$100' },
        { id: 'e2', from: 'mdr', to: 'settle', packetType: 'response', label: '$96.80' },
      ],
    },
  ],
  documentation: {
    explanation:
      '**MDR (Merchant Discount Rate)** is the percentage and/or flat fee charged to a merchant per processed transaction (covering Issuing Bank Interchange, Card Network scheme fees, and Acquirer/PSP margin). **Settlement** is the batch transfer of net funds (`Gross - MDR - Refunds/Chargebacks`) to the merchant’s bank account on a schedule such as `T+1` or `T+2`.\n\nThink of MDR and Settlement like selling food on a delivery app: if a customer pays Rp100.000, the platform takes a small service cut (MDR, say Rp3.000), and transfers the remaining Rp97.000 (Settlement) to your restaurant’s bank account the next day (T+1).',
    coreMechanics: [
      'MDR Components: Interchange Fee (to customer’s bank) + Scheme Fee (Visa/Mastercard) + Acquirer/PSP Markup.',
      'Settlement Cutoff: Transactions captured before 23:59 settle in the next T+1/T+2 batch.',
      'Rolling Reserve: High-risk merchants may have 5–10% held temporarily to cover potential chargebacks.',
    ],
    whenToUse: [
      'Model MDR and Settlement as explicit double-entry ledger accounts so finance teams can reconcile every cent.',
    ],
    whenToAvoid: [
      'Never pay out settlement funds before the transaction reaches `CAPTURED`/`SETTLED` status — authorized holds can still expire.',
    ],
    tradeoffs: [
      {
        aspect: 'Instant Payout vs T+1/T+2',
        pros: 'Instant settlement improves merchant cash flow.',
        cons: 'Increases fraud exposure if chargebacks arrive days later — PSPs often charge extra for instant payout.',
      },
    ],
    realWorldCase: {
      company: 'Adyen / Stripe / Xendit',
      system: 'Automated Double-Entry Settlement Batching',
      scaleMetrics: ['Multi-currency payouts', 'T+1 automated', '100% ledger parity'],
      problem:
        'Calculating MDR manually across mixed card, QRIS, and VA rates caused accounting mismatches at month-end.',
      solution:
        'Every captured payment immediately writes Gross, MDR, Tax, and Net Payable entries into an immutable ledger.',
      outcome:
        'Automated daily payouts with transparent fee breakdowns.',
      codeTitle: 'mdr-ledger.ts — Gross, MDR & Net Settlement Entry',
      codeLanguage: 'typescript',
      codeSnippet: `export function buildSettlementEntry(grossCents: number, mdrRate: number, flatFeeCents: number) {
  const mdrCents = Math.round(grossCents * mdrRate) + flatFeeCents;
  return {
    grossCents,
    mdrCents,
    netPayoutCents: grossCents - mdrCents,
  };
}`,
    },
  },
};

export const refundChargebackLesson: Lesson = {
  id: 'payment-refund-chargeback',
  moduleId: 'payment-platform',
  orderInModule: 6,
  title: 'Refund vs Chargeback',
  subtitle: 'Voluntary merchant returns vs forced bank reversals from customer fraud disputes.',
  duration: '8 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'Full vs Partial Refunds (and Void before settlement)',
    'Chargeback lifecycle: Dispute -> Representment -> Arbitration',
    'Impact on merchant balance & chargeback ratio thresholds',
  ],
  steps: [
    {
      id: 'rc-1',
      stepNumber: 1,
      shortLabel: 'Dispute Flow',
      phase: 'TRADE-OFF',
      title: 'Voluntary Refund vs Forced Chargeback',
      description:
        'When a buyer asks the store for a return, the Merchant issues a friendly **Refund** (full or partial). When a buyer complains directly to their bank ("I didn’t authorize this!"), the bank forces a **Chargeback** plus a penalty fee!',
      keyIdea: 'Refunds are initiated by the Merchant; Chargebacks are forced by the Issuing Bank and hurt your merchant risk score.',
      calloutBanner: 'Refund (Merchant-initiated, friendly) · Chargeback (Bank-forced + $15–$25 fee)',
      metrics: [
        { label: 'REFUND', value: 'merchant-initiated', tone: 'good' },
        { label: 'CHARGEBACK', value: 'bank-forced', tone: 'bad' },
        { label: 'VISA LIMIT', value: '< 0.9% ratio', tone: 'warn' },
      ],
      nodes: [
        { id: 'merch', label: 'Merchant', sublabel: 'Issues Refund', x: 150, y: 145, shape: 'box', tone: 'green', detail: 'Voluntary full/partial return.' },
        { id: 'bank', label: 'Issuing Bank', sublabel: 'Forces Chargeback', x: 150, y: 285, shape: 'gateway', tone: 'red', highlight: true, detail: 'Pulls funds + penalty fee on dispute.' },
        { id: 'ledger', label: 'Settlement Ledger', sublabel: 'Reversal Applied', x: 500, y: 215, shape: 'database', tone: 'lavender', detail: 'Deducts from merchant balance.' },
      ],
      edges: [
        { id: 'e1', from: 'merch', to: 'ledger', packetType: 'response', label: 'Refund' },
        { id: 'e2', from: 'bank', to: 'ledger', packetType: 'failed', label: 'Chargeback' },
      ],
    },
  ],
  documentation: {
    explanation:
      'A **Refund** is a voluntary reversal initiated by the Merchant (full or partial) to return funds to a customer; if done before daily settlement cutoff, it is often a free **Void**. A **Chargeback** is a forced reversal initiated by the cardholder’s Issuing Bank after a fraud or service dispute, immediately debiting the merchant plus a dispute fee unless won via evidence (Representment).\n\nThink of it like returning shoes: a **Refund** is walking back into the store and the cashier happily giving your money back. A **Chargeback** is calling your credit card company to forcibly yank the money out of the store’s bank account — and the store gets fined a penalty fee on top!',
    coreMechanics: [
      'Void vs Refund: Void cancels an un-settled authorization immediately; Refund reverses an already-settled charge.',
      'Chargeback Representment: Merchant submits delivery receipts, IP logs, and 3DS proof to contest an unfair dispute.',
      'Monitoring Thresholds: Exceeding ~0.9%–1% monthly chargeback ratio risks heavy card-network fines or account termination.',
    ],
    whenToUse: [
      'Issue quick Refunds when customers report legitimate issues — a $20 refund is far cheaper than a $20 chargeback + $25 dispute fee.',
    ],
    whenToAvoid: [
      'Never refund a transaction twice — guard refund endpoints with `Idempotency-Key` and check `refunded_amount <= captured_amount`.',
    ],
    tradeoffs: [
      {
        aspect: 'Friction vs Fraud Protection',
        pros: '3D Secure (OTP) shifts fraud chargeback liability from Merchant to Issuing Bank.',
        cons: 'Extra OTP steps can slightly reduce checkout conversion.',
      },
    ],
    realWorldCase: {
      company: 'Shopify Protect / Stripe Radar',
      system: 'Automated Fraud Scoring & Chargeback Evidence Submission',
      scaleMetrics: ['< 0.1% fraud rate', 'Auto-generated evidence PDFs', '3DS liability shift'],
      problem:
        'Friendly fraud and stolen cards cost online merchants both lost inventory and chargeback penalty fees.',
      solution:
        'ML fraud scoring blocks high-risk cards before capture, triggers 3DS when needed, and auto-compiles shipping + IP evidence for disputes.',
      outcome:
        'Keeps merchants well below card-network chargeback thresholds.',
      codeTitle: 'refund-guard.ts — Safe Partial & Full Refund Validator',
      codeLanguage: 'typescript',
      codeSnippet: `export function canRefund(capturedCents: number, alreadyRefundedCents: number, requestCents: number): boolean {
  if (requestCents <= 0) return false;
  return alreadyRefundedCents + requestCents <= capturedCents;
}`,
    },
  },
};

export const kycLesson: Lesson = {
  id: 'payment-kyc',
  moduleId: 'payment-platform',
  orderInModule: 7,
  title: 'KYC (Know Your Customer)',
  subtitle: 'Verifying user and merchant identities for AML compliance before enabling live payouts.',
  duration: '8 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'KYC (Individual) vs KYB (Business) verification',
    'Sanctions/PEP screening & AML transaction monitoring',
    'Tiered limits & payout gating',
  ],
  steps: [
    {
      id: 'kyc-1',
      stepNumber: 1,
      shortLabel: 'Verify & Gate',
      phase: 'PATTERN',
      title: 'Identity verification before enabling settlements',
      description:
        'A new merchant uploads their ID/NPWP and business license. The KYC pipeline runs OCR, liveness selfie check, and sanctions screening before flipping `payouts_enabled = true`.',
      keyIdea: 'Gate live payouts behind `kyc_status === APPROVED` — you can let merchants test or accept limited payments while KYC is pending, but never settle cash out!',
      calloutBanner: 'Upload ID + Liveness -> AML Screen -> kyc_status = APPROVED -> Enable Settlement',
      metrics: [
        { label: 'COMPLIANCE', value: 'AML / CFT', tone: 'good' },
        { label: 'PAYOUT GATE', value: 'kyc_approved', tone: 'good' },
        { label: 'AUTO-CHECK', value: '< 30 sec', tone: 'default' },
      ],
      nodes: [
        { id: 'user', label: 'Merchant / User', sublabel: 'ID + Selfie', x: 145, y: 215, shape: 'users', tone: 'neutral', detail: 'Submits KTP/Passport & business docs.' },
        { id: 'kyc', label: 'KYC Engine', sublabel: 'OCR + AML', x: 350, y: 215, shape: 'gateway', tone: 'blue', highlight: true, detail: 'Verifies liveness & screens watchlists.' },
        { id: 'settle', label: 'Payout Gate', sublabel: 'Unlocked', x: 540, y: 215, shape: 'database', tone: 'green', detail: 'Enables T+1 bank settlements.' },
      ],
      edges: [
        { id: 'e1', from: 'user', to: 'kyc', packetType: 'request', label: 'docs' },
        { id: 'e2', from: 'kyc', to: 'settle', packetType: 'response', label: 'approved' },
      ],
    },
  ],
  documentation: {
    explanation:
      '**KYC (Know Your Customer)** — and **KYB (Know Your Business)** for companies — is the mandatory regulatory process of verifying a user or merchant’s real-world identity, checking government IDs, biometric liveness, and screening against AML (Anti-Money Laundering) / sanctions watchlists before granting full financial capabilities.\n\nThink of KYC like opening a bank account in person: the bank asks to see your national ID (KTP/Passport) and checks your face before handing you a debit card — so criminals cannot open anonymous accounts to launder stolen money.',
    coreMechanics: [
      'Document OCR + Liveness: Confirms the government ID is genuine and matches a live camera selfie.',
      'AML & Sanctions Screening: Checks names against global watchlists (OFAC, PEP, local regulators).',
      'Progressive Onboarding: Allow sandbox testing immediately, small limits at Tier 1, and full settlements after KYC approval.',
    ],
    whenToUse: [
      'Required by financial regulators for any e-wallet, marketplace, PSP, lending app, or crypto exchange.',
    ],
    whenToAvoid: [
      'Never store raw unencrypted KTP/passport scans in public S3 buckets — encrypt at rest with strict KMS access and retention policies.',
    ],
    tradeoffs: [
      {
        aspect: 'Strict Onboarding vs Conversion',
        pros: 'Blocks fraud rings and keeps your payment license compliant.',
        cons: 'Asking for 5 documents upfront drops signup conversion — use progressive KYC tiers.',
      },
    ],
    realWorldCase: {
      company: 'Stripe Connect / Wise / GoPay',
      system: 'Progressive Tiered KYC & Automated Payout Gating',
      scaleMetrics: ['Global onboarding', 'Sub-minute auto-KYC', 'Strict AML compliance'],
      problem:
        'Manual compliance review took 5–7 days, causing new merchants to abandon onboarding.',
      solution:
        'Automated OCR + liveness checks approve 85%+ of legitimate users in under 60 seconds while flagging edge cases for human review.',
      outcome:
        'Fast merchant activation with full regulatory compliance.',
      codeTitle: 'kyc-gate.ts — Payout Eligibility Gate',
      codeLanguage: 'typescript',
      codeSnippet: `export type KycStatus = 'UNVERIFIED' | 'PENDING' | 'APPROVED' | 'REJECTED';

export function canSettlePayout(kycStatus: KycStatus, amountCents: number): boolean {
  if (kycStatus !== 'APPROVED') return false;
  return amountCents > 0;
}`,
    },
  },
};
