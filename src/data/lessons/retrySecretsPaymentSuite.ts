import type { Lesson } from '../../types/curriculum';

export const retryMechanismLesson: Lesson = {
  id: 'retry-mechanism',
  moduleId: 'reliability',
  orderInModule: 3,
  title: 'Retry Mechanism (Backoff, Jitter & Budgets)',
  subtitle: 'Recovering from transient network blips without triggering a self-inflicted retry storm.',
  duration: '9 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Retryable (503, 429, timeout) vs Non-Retryable (400, 401, 404) errors',
    'Fixed vs Exponential Backoff + Full Jitter',
    'Retry Budgets to prevent cascading retry amplification',
  ],
  steps: [
    {
      id: 'rm-1',
      stepNumber: 1,
      shortLabel: 'Backoff + Jitter',
      phase: 'PATTERN',
      title: 'Exponential Backoff with Full Jitter & Retry Budget',
      description:
        'Attempt 1 fails with `503`. Instead of retrying immediately, the client waits `random(0, 200ms)`, then `random(0, 400ms)`, honoring `Retry-After` headers and capping total retries at 10% of fleet traffic (Retry Budget).',
      keyIdea: 'A Retry Budget stops retries automatically if >10% of requests are failing — protecting a struggling server from a retry storm.',
      calloutBanner: 'Fail (503) -> Wait rand(0, 200ms) -> Wait rand(0, 400ms) -> Budget Cap',
      metrics: [
        { label: 'RETRY BUDGET', value: 'max 10%', tone: 'good' },
        { label: 'BACKOFF', value: 'exp + jitter', tone: 'good' },
        { label: '4XX RETRIES', value: '0 (never)', tone: 'good' },
      ],
      nodes: [
        { id: 'caller', label: 'Caller Service', sublabel: 'Retry Budget 10%', x: 150, y: 215, shape: 'box', tone: 'peach', detail: 'Tracks retry ratio & applies Full Jitter.' },
        { id: 'target', label: 'Downstream API', sublabel: '503 -> 200 OK', x: 510, y: 215, shape: 'gateway', tone: 'green', highlight: true, detail: 'Recovers smoothly without synchronized thundering herd.' },
      ],
      edges: [
        { id: 'e1', from: 'caller', to: 'target', packetType: 'failed', dashed: true, label: 'try 1 (503)' },
        { id: 'e2', from: 'caller', to: 'target', packetType: 'response', label: 'jittered OK' },
      ],
    },
  ],
  documentation: {
    explanation:
      'A Retry Mechanism automatically re-attempts failed transient operations using bounded attempts, Exponential Backoff (`base * 2^attempt`), randomized Jitter, and Retry Budgets (limiting total retries to e.g. 10% of normal traffic). Only transient errors (`429`, `502`, `503`, `504`, network resets) on idempotent calls should be retried.\n\nThink of a Retry Mechanism like knocking on a friend’s door: if they don’t answer immediately, you don’t bang the door 50 times in 2 seconds. You wait 10 seconds, then 20 seconds, then 40 seconds — and if the whole neighborhood is knocking at once, you stop so you don’t break the door down.',
    coreMechanics: [
      'Error Classification: Retry `5xx` / `429` / network timeouts; NEVER retry `400`, `401`, `403`, or `404`.',
      'Respect `Retry-After`: When an API returns `429 Too Many Requests` with `Retry-After: 5`, wait at least 5 seconds.',
      'Retry Budget: Limit retries globally (e.g., max 10% extra requests) so a downed dependency isn’t hit with 3x traffic.',
    ],
    whenToUse: [
      'Use for transient network glitches, brief pod restarts, and rate-limit backoffs on idempotent requests.',
    ],
    whenToAvoid: [
      'Never retry at every layer of a 5-service call chain (3^5 = 243x amplification!) — retry only at the outermost client or use per-hop budgets.',
    ],
    tradeoffs: [
      {
        aspect: 'Success Rate vs Tail Latency',
        pros: 'Masks transient 1% infrastructure blips from end users.',
        cons: 'Multiple retries add seconds to P99 latency if timeouts are too loose.',
      },
    ],
    realWorldCase: {
      company: 'Envoy Proxy / Linkerd',
      system: 'Adaptive Retry Budgets in Service Mesh',
      scaleMetrics: ['Millions of RPCs/sec', 'Max 20% retry budget', 'Zero retry storms'],
      problem:
        'Fixed "retry 3 times" policies turned small brownouts into full-cluster outages due to 3x–9x traffic amplification.',
      solution:
        'Envoy enforces a cluster-wide `retry_budget` (e.g., max 20% of active requests can be retries) alongside jittered backoff.',
      outcome:
        'Transient errors heal automatically while prolonged outages fail fast without melting servers.',
      codeTitle: 'retry-budget.ts — Retry Mechanism with Budget & Status Filter',
      codeLanguage: 'typescript',
      codeSnippet: `const RETRYABLE_STATUS = new Set([429, 502, 503, 504]);

export function shouldRetry(statusCode: number, activeRetriesPct: number): boolean {
  if (activeRetriesPct > 0.1) return false; // Enforce 10% retry budget
  return RETRYABLE_STATUS.has(statusCode);
}`,
    },
  },
};

export const secretManagementLesson: Lesson = {
  id: 'secret-management',
  moduleId: 'security',
  orderInModule: 5,
  title: 'Secret Management (Vault & Secrets Manager)',
  subtitle: 'Storing, injecting, auditing, and auto-rotating database passwords and API keys safely.',
  duration: '9 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Why .env files and Git commits leak credentials',
    'Centralized Secrets Manager (AWS Secrets Manager / HashiCorp Vault)',
    'Dynamic short-lived credentials & zero-downtime rotation',
  ],
  steps: [
    {
      id: 'sm-1',
      stepNumber: 1,
      shortLabel: 'Vault Lease',
      phase: 'PATTERN',
      title: 'Injecting & rotating short-lived secrets at runtime',
      description:
        'Instead of baking static passwords into `.env` or Docker images, the app authenticates to Vault/Secrets Manager using its IAM/K8s identity and receives short-lived credentials that auto-rotate.',
      keyIdea: 'Treat every secret as temporary: short-lived dynamic credentials + automated rotation limit the blast radius of any leak.',
      calloutBanner: 'Pod IAM Identity -> Vault -> 1-Hour Dynamic DB Password -> Audit Log',
      metrics: [
        { label: 'GIT SECRETS', value: '0', tone: 'good' },
        { label: 'CREDENTIAL TTL', value: '1 hour', tone: 'good' },
        { label: 'AUDIT TRAIL', value: '100%', tone: 'good' },
      ],
      nodes: [
        { id: 'pod', label: 'App Pod', sublabel: 'IAM / K8s Token', x: 145, y: 215, shape: 'box', tone: 'peach', detail: 'Authenticates without static password.' },
        { id: 'vault', label: 'Vault / Secrets Mgr', sublabel: 'Auto-Rotation', x: 350, y: 140, shape: 'gateway', tone: 'yellow', highlight: true, detail: 'Issues dynamic lease & logs access.' },
        { id: 'db', label: 'PostgreSQL', sublabel: '1h User Lease', x: 540, y: 215, shape: 'database', tone: 'lavender', detail: 'Accepts short-lived DB user.' },
      ],
      edges: [
        { id: 'e1', from: 'pod', to: 'vault', packetType: 'request', label: 'IAM auth' },
        { id: 'e2', from: 'vault', to: 'pod', packetType: 'response', label: 'temp creds' },
        { id: 'e3', from: 'pod', to: 'db', packetType: 'response', label: 'connect' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Secret Management centralizes the encrypted storage, access control, audit logging, and automated rotation of sensitive credentials (database passwords, API keys, TLS private keys) using tools like HashiCorp Vault, AWS Secrets Manager, or GCP Secret Manager. Workloads authenticate via platform identity (IAM/OIDC) rather than static `.env` files.\n\nThink of Secret Management like a hotel digital keycard system: instead of giving every guest a permanent metal master key that works forever even if lost, the front desk (Vault) issues a temporary keycard that expires automatically at checkout and logs every door it opens.',
    coreMechanics: [
      'Platform Identity Auth: Pods prove who they are via AWS IAM Roles or Kubernetes ServiceAccount JWTs (no "secret zero" problem).',
      'Dynamic Secrets: Vault creates a fresh Postgres user (`v-app-9a2f`) with a 1-hour TTL and drops it automatically on expiry.',
      'Dual-Key Zero-Downtime Rotation: Keep both `current` and `next` keys valid during rotation so active requests never fail.',
    ],
    whenToUse: [
      'Always use a Secrets Manager in staging and production; enable `gitleaks`/`trufflehog` pre-commit hooks locally.',
    ],
    whenToAvoid: [
      'Never call Secrets Manager on every single incoming HTTP request — cache secrets in memory for a few minutes or inject via sidecar.',
    ],
    tradeoffs: [
      {
        aspect: 'Security vs Startup Dependency',
        pros: 'Zero hardcoded secrets, full audit trail, and painless key rotation.',
        cons: 'If Vault is unreachable at pod boot time, new pods cannot start (mitigate with HA Vault clusters & local agent caching).',
      },
    ],
    realWorldCase: {
      company: 'HashiCorp Vault / AWS Secrets Manager',
      system: 'Automated Dual-User Database Password Rotation',
      scaleMetrics: ['Zero static DB creds', 'Auto-rotate every 24h/1h', 'Full IAM audit'],
      problem:
        'Rotating a shared database password manually caused outages whenever one forgotten microservice still used the old password.',
      solution:
        'Secrets Manager alternates between two cloning users (`user_a`, `user_b`), updating one while apps read the other, ensuring zero dropped connections.',
      outcome:
        'Continuous compliance and effortless credential rotation across hundreds of services.',
      codeTitle: 'secret-cache.ts — In-Memory TTL Secret Loader',
      codeLanguage: 'typescript',
      codeSnippet: `export class SecretLoader {
  private cached: { value: string; expiresAt: number } | null = null;

  async getSecret(fetchFromVault: () => Promise<string>, ttlMs = 300_000): Promise<string> {
    if (this.cached && Date.now() < this.cached.expiresAt) {
      return this.cached.value;
    }
    const value = await fetchFromVault();
    this.cached = { value, expiresAt: Date.now() + ttlMs };
    return value;
  }
}`,
    },
  },
};

export const paymentPlatformLesson: Lesson = {
  id: 'payment-platform-glossary',
  moduleId: 'whole-systems',
  orderInModule: 2,
  title: 'Payment Platform & FinTech Glossary',
  subtitle: 'End-to-end money flow & essential terms: Gateway, PSP, Acquirer, Merchant, MDR, Settlement, Chargeback, Refund, KYC, Open/Close Amount & Negative Confirmation.',
  duration: '16 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Money Flow: Merchant -> Payment Gateway -> PSP -> Acquirer',
    'Open Amount vs Close Amount & Negative Confirmation',
    'MDR (Merchant Discount Rate), Settlement, Refund & Chargeback',
    'KYC (Know Your Customer) compliance & fraud prevention',
  ],
  steps: [
    {
      id: 'pay-1',
      stepNumber: 1,
      shortLabel: 'Checkout Flow',
      phase: 'SETUP',
      title: 'Merchant, Gateway, PSP & Acquirer',
      description:
        'A Merchant (online store) sends card/VA details through a Payment Gateway (secure encrypted pipe) to a PSP (Stripe/Midtrans/Xendit), which routes authorization to the Acquirer (the bank/network processing the merchant’s funds).',
      keyIdea: 'Gateway = encrypted checkout pipe; PSP = full payment platform (routing, fraud, payout); Acquirer = bank holding the merchant’s settlement account.',
      calloutBanner: 'Merchant -> Payment Gateway -> PSP -> Acquirer (Card Network / Bank)',
      metrics: [
        { label: 'AUTH TIME', value: '300–800 ms', tone: 'default' },
        { label: 'COMPLIANCE', value: 'PCI-DSS + KYC', tone: 'good' },
        { label: 'SETTLEMENT', value: 'T+1 / T+2', tone: 'default' },
      ],
      nodes: [
        { id: 'merch', label: 'Merchant', sublabel: 'Online Store', x: 120, y: 215, shape: 'users', tone: 'neutral', detail: 'Business selling goods/services.' },
        { id: 'gw', label: 'Payment Gateway', sublabel: 'Tokenize / TLS', x: 270, y: 215, shape: 'gateway', tone: 'blue', detail: 'Securely captures & encrypts payment info.' },
        { id: 'psp', label: 'PSP', sublabel: 'Stripe / Midtrans', x: 425, y: 215, shape: 'box', tone: 'peach', highlight: true, detail: 'Orchestrates routing, KYC, fraud, and ledger.' },
        { id: 'acq', label: 'Acquirer Bank', sublabel: 'Settlement', x: 575, y: 215, shape: 'database', tone: 'lavender', detail: 'Communicates with Visa/Mastercard/BI-FAST & settles funds.' },
      ],
      edges: [
        { id: 'e1', from: 'merch', to: 'gw', packetType: 'request', label: 'pay' },
        { id: 'e2', from: 'gw', to: 'psp', packetType: 'request', label: 'route' },
        { id: 'e3', from: 'psp', to: 'acq', packetType: 'response', label: 'auth' },
      ],
    },
    {
      id: 'pay-2',
      stepNumber: 2,
      shortLabel: 'Amount & Confirm',
      phase: 'PATTERN',
      title: 'Open vs Close Amount & Negative Confirmation',
      description:
        'Close Amount locks the exact invoice total (e.g. Rp150.000 — payer cannot alter it). Open Amount lets the user type any amount (e.g. e-wallet top-up / donation). Negative Confirmation assumes success unless a rejection arrives within a window (used in some legacy/offline clearing rails — risky without reconciliation!).',
      keyIdea: 'Always prefer Close Amount for invoices to prevent underpayment, and use explicit Positive Confirmation (webhook + status poll) over Negative Confirmation whenever possible.',
      calloutBanner: 'Close Amount (exact) vs Open Amount (flexible) · Negative Confirmation (no error = assumed OK)',
      metrics: [
        { label: 'INVOICE RULE', value: 'Close Amount', tone: 'good' },
        { label: 'TOP-UP / DONATE', value: 'Open Amount', tone: 'default' },
        { label: 'NEG CONFIRM', value: 'needs recon', tone: 'warn' },
      ],
      nodes: [
        { id: 'close', label: 'Close Amount', sublabel: 'Exact Rp150k', x: 170, y: 145, shape: 'box', tone: 'green', detail: 'Amount locked by merchant; rejects mismatch.' },
        { id: 'open', label: 'Open Amount', sublabel: 'User enters Rp', x: 170, y: 285, shape: 'box', tone: 'yellow', detail: 'Flexible input for top-up, charity, or biller.' },
        { id: 'rail', label: 'Clearing Rail', sublabel: 'Negative Confirm', x: 485, y: 215, shape: 'gateway', tone: 'lavender', highlight: true, detail: 'No NACK within T window = assumed settled (must reconcile!).' },
      ],
      edges: [
        { id: 'e1', from: 'close', to: 'rail', packetType: 'response' },
        { id: 'e2', from: 'open', to: 'rail', packetType: 'request' },
      ],
    },
    {
      id: 'pay-3',
      stepNumber: 3,
      shortLabel: 'Settlement & Disputes',
      phase: 'REAL-WORLD',
      title: 'KYC, MDR, Settlement, Refund & Chargeback',
      description:
        'Before onboarding, PSPs verify the merchant via KYC. On Settlement (T+1/T+2), funds reach the merchant minus MDR (fee e.g. 0.7%–2.9%). Later, a merchant-initiated return is a Refund, while a bank-forced reversal from a customer dispute is a Chargeback.',
      keyIdea: 'Refund = voluntary return by Merchant; Chargeback = forced reversal by Issuing Bank (+ penalty fee to Merchant).',
      calloutBanner: 'Gross $100 - MDR (2.9%) = $97.10 Settled · Refund (merchant) vs Chargeback (bank dispute)',
      metrics: [
        { label: 'MDR FEE', value: '0.7% – 2.9%', tone: 'default' },
        { label: 'SETTLEMENT', value: 'T+1 / T+2', tone: 'good' },
        { label: 'DISPUTE', value: 'Chargeback', tone: 'bad' },
      ],
      nodes: [
        { id: 'kyc', label: 'KYC Verified', sublabel: 'ID + Business', x: 140, y: 215, shape: 'gateway', tone: 'blue', detail: 'Anti-money-laundering (AML) onboarding check.' },
        { id: 'settle', label: 'Settlement', sublabel: 'Net - MDR', x: 345, y: 140, shape: 'database', tone: 'green', highlight: true, detail: 'Batch payout to merchant bank account.' },
        { id: 'rev', label: 'Refund / Chargeback', sublabel: 'Reversals', x: 345, y: 290, shape: 'box', tone: 'red', detail: 'Deducted from merchant balance or next settlement.' },
      ],
      edges: [
        { id: 'e1', from: 'kyc', to: 'settle', packetType: 'response', label: 'approved' },
        { id: 'e2', from: 'settle', to: 'rev', packetType: 'failed', dashed: true, label: 'dispute' },
      ],
    },
  ],
  documentation: {
    explanation:
      'A Payment Platform orchestrates electronic money movement across four core actors — Merchant, Payment Gateway, PSP, and Acquirer — governed by KYC compliance, amount validation rules (Open vs Close Amount), confirmation protocols (Positive vs Negative Confirmation), clearing/settlement minus MDR fees, and post-transaction reversals (Refund & Chargeback).\n\nThink of a Payment Platform like a concert venue: the **Merchant** is the band selling tickets; the **Payment Gateway** is the secure ticket scanner; the **PSP** is the full event organizer handling fraud checks, receipts, and payouts; the **Acquirer** is the bank receiving the money; **MDR** is the small organizer fee; **Settlement** is transferring the net earnings after the show; a **Refund** is the band politely returning ticket money; and a **Chargeback** is the credit card company forcibly pulling the money back because a fan claimed fraud!',
    coreMechanics: [
      'Merchant / Payment Gateway / PSP / Acquirer: Merchant sells goods; Gateway encrypts/tokenizes card data; PSP routes & settles; Acquirer is the licensed bank/processor connected to Visa/Mastercard/local rails.',
      'Open Amount vs Close Amount: Close Amount enforces an exact pre-set invoice total (e.g., e-commerce checkout); Open Amount lets the payer enter any amount (e.g., e-wallet top-up or donation).',
      'Negative Confirmation: A clearing/notification pattern where absence of a rejection/NACK within a timeout window is treated as success (requires daily EOD reconciliation files to catch silent failures).',
      'MDR (Merchant Discount Rate) & Settlement: MDR is the percentage/flat fee deducted per transaction; Settlement is the scheduled batch payout (T+1/T+2) of net funds to the merchant.',
      'Refund vs Chargeback & KYC: Refund is initiated voluntarily by the Merchant; Chargeback is a forced bank reversal triggered by a cardholder dispute (incurring dispute fees). KYC (Know Your Customer) verifies merchant/user identity for AML compliance.',
    ],
    whenToUse: [
      'Use Close Amount for all fixed-price orders and Virtual Accounts; reserve Open Amount for top-ups, tips, and donations.',
      'Always pair any rail using Negative Confirmation with automated daily settlement reconciliation.',
    ],
    whenToAvoid: [
      'Never skip KYC before enabling live settlements, and never treat a Chargeback as a normal Refund in your ledger (track dispute fees separately).',
    ],
    tradeoffs: [
      {
        aspect: 'PSP Aggregator vs Direct Acquirer',
        pros: 'Using a PSP (Stripe, Midtrans, Xendit) gives instant multi-method integration and unified webhooks.',
        cons: 'Direct Acquirer integration can lower MDR at massive enterprise volume, at the cost of months of bank certification.',
      },
    ],
    realWorldCase: {
      company: 'Stripe / Midtrans / Xendit',
      system: 'Multi-Rail Payment Orchestration & Ledger Settlement',
      scaleMetrics: ['Billions in TPV', 'Close & Open VA', 'Automated T+1 settlement'],
      problem:
        'Integrating dozens of banks, e-wallets, and card networks directly forced merchants to handle different amount rules, negative confirmations, and settlement files.',
      solution:
        'PSPs unify Gateway tokenization, KYC onboarding, Close/Open Amount VA validation, automated MDR calculation, and T+1 settlement reconciliation behind one API.',
      outcome:
        'Merchants launch payments in days with clean ledger accounting for settlements, refunds, and chargebacks.',
      codeTitle: 'settlement-calc.ts — MDR, Settlement & Close-Amount Validator',
      codeLanguage: 'typescript',
      codeSnippet: `export function calculateNetSettlement(grossCents: number, mdrRate: number, fixedFeeCents = 0) {
  const mdrFee = Math.round(grossCents * mdrRate) + fixedFeeCents;
  return {
    grossCents,
    mdrFee,
    netSettlementCents: grossCents - mdrFee,
  };
}

export function validatePaymentAmount(
  mode: 'OPEN_AMOUNT' | 'CLOSE_AMOUNT',
  expectedCents: number,
  paidCents: number
): boolean {
  if (mode === 'CLOSE_AMOUNT') return paidCents === expectedCents;
  return paidCents > 0;
}`,
    },
  },
};
