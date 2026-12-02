import type { Lesson } from '../../types/curriculum';

export const idempotencyKeyLesson: Lesson = {
  id: 'idempotency-key',
  moduleId: 'reliability',
  orderInModule: 3,
  title: 'Idempotency Key',
  subtitle: 'Making retries 100% safe so double-clicks or network retries never charge a customer twice.',
  duration: '9 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'What Idempotency means in HTTP & payments',
    'Storing Idempotency-Key + cached response in Redis/DB',
    'Handling concurrent in-flight duplicate requests',
  ],
  steps: [
    {
      id: 'ik-1',
      stepNumber: 1,
      shortLabel: 'Safe Retry',
      phase: 'PATTERN',
      title: 'Same key, same result — charged only once',
      description:
        'Client sends `POST /pay` with `Idempotency-Key: pay_abc`. The network drops before the client sees `200 OK`. Client retries with the SAME key — the server returns the cached `200 OK` without charging the card again!',
      keyIdea: 'Without an Idempotency Key, retrying a timeout on a payment or order creation causes duplicate charges.',
      calloutBanner: 'Retry 1 (pay_abc) -> Charged $50 · Retry 2 (pay_abc) -> Cached $50 (0 extra charge)',
      metrics: [
        { label: 'DOUBLE CHARGES', value: '0', tone: 'good' },
        { label: 'HEADER', value: 'Idempotency-Key', tone: 'default' },
        { label: 'KEY TTL', value: '24 hours', tone: 'default' },
      ],
      nodes: [
        { id: 'client', label: 'Mobile App', sublabel: 'pay_abc (x2)', x: 145, y: 215, shape: 'users', tone: 'neutral', detail: 'Retries safely using the same UUID key.' },
        { id: 'api', label: 'Payments API', sublabel: 'Dedup Check', x: 345, y: 215, shape: 'gateway', tone: 'blue', highlight: true, detail: 'Checks Redis/DB for pay_abc before charging.' },
        { id: 'store', label: 'Idempotency Store', sublabel: 'pay_abc -> 200', x: 535, y: 215, shape: 'cache', tone: 'green', detail: 'Returns saved response on repeat.' },
      ],
      edges: [
        { id: 'e1', from: 'client', to: 'api', packetType: 'request', label: 'pay_abc' },
        { id: 'e2', from: 'api', to: 'store', packetType: 'response', label: 'cached 200' },
      ],
    },
  ],
  documentation: {
    explanation:
      'An Idempotency Key is a unique client-generated token (usually a UUIDv4) sent in a header (`Idempotency-Key`) on mutating `POST`/`PATCH` requests. The server atomically records the key and caches the first response so any subsequent retry with the same key returns the exact same result without re-executing the side effect.\n\nThink of an Idempotency Key like an elevator button: pressing the "Floor 5" button once lights it up; pressing it 10 more times because you are impatient does NOT summon 10 elevators — it still just brings you to Floor 5 once.',
    coreMechanics: [
      'Client-Generated Key: Client creates a fresh UUID per user intent (e.g., per checkout attempt) and reuses it across retries.',
      'Atomic Lock + Cache: Acquire an in-flight lock for `key` (return `409 Conflict` if still running), execute once, and save the response for 24h.',
      'Payload Hash Check: Reject with `422` if the client reuses an old key with a *different* request body.',
    ],
    whenToUse: [
      'Mandatory on all payment charges, bank transfers, order submissions, and webhook consumers.',
    ],
    whenToAvoid: [
      'Not needed for naturally idempotent HTTP methods like `GET`, `PUT` (full replace), or `DELETE`.',
    ],
    tradeoffs: [
      {
        aspect: 'Storage & TTL',
        pros: 'Eliminates duplicate financial transactions under flaky mobile networks.',
        cons: 'Requires storing keys + response payloads in Redis/Postgres for 24–72 hours.',
      },
    ],
    realWorldCase: {
      company: 'Stripe',
      system: 'ACID Idempotency Layer for Payment Intents',
      scaleMetrics: ['Billions of API calls', 'Zero duplicate charges', '24h key retention'],
      problem:
        'Mobile users in tunnels frequently lost connection right after tapping "Pay", causing apps to retry and double-charge.',
      solution:
        'Stripe stores `Idempotency-Key` in an atomic database layer alongside atomic recovery points so retries replay the exact original outcome.',
      outcome:
        'Made payment retries completely safe across unreliable mobile networks.',
      codeTitle: 'idempotency-handler.ts — Idempotent Request Wrapper',
      codeLanguage: 'typescript',
      codeSnippet: `export async function executeIdempotently<T>(
  key: string,
  cache: Map<string, T>,
  action: () => Promise<T>
): Promise<{ result: T; replayed: boolean }> {
  const existing = cache.get(key);
  if (existing !== undefined) {
    return { result: existing, replayed: true };
  }
  const result = await action();
  cache.set(key, result);
  return { result, replayed: false };
}`,
    },
  },
};

export const lockingLesson: Lesson = {
  id: 'locking',
  moduleId: 'data-storage',
  orderInModule: 7,
  title: 'Locking (Optimistic, Pessimistic, Distributed)',
  subtitle: 'Coordinating exclusive access to shared resources in a single DB or across multiple servers.',
  duration: '10 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Pessimistic Locking (SELECT FOR UPDATE)',
    'Optimistic Locking (version column / CAS)',
    'Distributed Locks (Redis SET NX EX) & Fencing Tokens',
  ],
  steps: [
    {
      id: 'lk-1',
      stepNumber: 1,
      shortLabel: '3 Lock Types',
      phase: 'PATTERN',
      title: 'Choosing between Optimistic, Pessimistic & Distributed Locks',
      description:
        'Use Optimistic Locking (`WHERE version = 3`) when conflicts are rare, Pessimistic (`SELECT FOR UPDATE`) when contention is high, and a Distributed Lock (Redis/etcd) to coordinate across multiple servers.',
      keyIdea: 'Distributed locks need a TTL (so a crashed server does not hold the lock forever) and Fencing Tokens to prevent stale writes.',
      calloutBanner: 'Optimistic (version) · Pessimistic (DB row lock) · Distributed (Redis/etcd)',
      metrics: [
        { label: 'OPTIMISTIC', value: 'high speed', tone: 'good' },
        { label: 'PESSIMISTIC', value: 'zero retry', tone: 'default' },
        { label: 'DISTRIBUTED', value: 'TTL + fence', tone: 'warn' },
      ],
      nodes: [
        { id: 'w1', label: 'Worker 1 (Holds Lock)', x: 150, y: 145, shape: 'box', tone: 'green', detail: 'Acquired lock with 10s TTL.' },
        { id: 'w2', label: 'Worker 2 (Blocked)', x: 150, y: 285, shape: 'box', tone: 'red', detail: 'Waits or skips until lock releases.' },
        { id: 'lock', label: 'Lock Manager', sublabel: 'Redis / etcd', x: 425, y: 215, shape: 'gateway', tone: 'yellow', highlight: true, detail: 'Grants exclusive lease + fencing token.' },
      ],
      edges: [
        { id: 'e1', from: 'w1', to: 'lock', packetType: 'response', label: 'acquired' },
        { id: 'e2', from: 'w2', to: 'lock', packetType: 'failed', dashed: true, label: 'busy' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Locking serializes concurrent access to a shared resource to prevent race conditions. Pessimistic locking blocks other transactions upfront (`SELECT FOR UPDATE`); Optimistic locking detects conflicts at commit time via a `version` column; Distributed locking coordinates mutual exclusion across separate machines via Redis (`SET key val NX PX`) or etcd leases.\n\nThink of Locking like a restroom key at a coffee shop: **Pessimistic** means taking the physical key so nobody else can enter until you come out. **Optimistic** means no key — you just check if anyone changed the room while you were inside, and if they did, you step back and try again.',
    coreMechanics: [
      'Optimistic (`UPDATE ... SET balance = 90, version = version + 1 WHERE id = 1 AND version = 5`): Zero lock wait; retries on conflict.',
      'Pessimistic (`SELECT ... FOR UPDATE`): Holds DB row lock until `COMMIT`; best for hot inventory.',
      'Distributed Lock + Fencing Token: Attach an ever-increasing token number so a paused/GC’d worker cannot overwrite newer work.',
    ],
    whenToUse: [
      'Use Optimistic locking for low-contention edits (updating user profiles or docs).',
      'Use Pessimistic locking for high-contention flash sales; use Distributed locks for cron jobs so only 1 pod runs a scheduled task.',
    ],
    whenToAvoid: [
      'Never use a Distributed Lock without an expiration TTL — if the worker crashes, the lock stays stuck forever!',
    ],
    tradeoffs: [
      {
        aspect: 'Throughput vs Contention',
        pros: 'Optimistic locking scales reads and writes with zero lock blocking.',
        cons: 'Under extreme contention (e.g. 1,000 users buying 1 item), Optimistic causes excessive retries — Pessimistic is better there.',
      },
    ],
    realWorldCase: {
      company: 'Ticketmaster / Flash Sales',
      system: 'Hybrid Redis Lease + DB Pessimistic Seat Hold',
      scaleMetrics: ['100k+ concurrent buyers', '10-min seat hold TTL', 'Zero double-booked seats'],
      problem:
        'Thousands of fans click the exact same concert seat simultaneously during a ticket drop.',
      solution:
        'A Redis atomic lease (`SET seat:A12 user_99 NX EX 600`) reserves the seat for 10 minutes during checkout, backed by an ACID DB check on payment.',
      outcome:
        'Prevents double-booking while automatically releasing abandoned carts after 10 minutes.',
      codeTitle: 'optimistic-lock.ts — Version-Based Optimistic Locking',
      codeLanguage: 'typescript',
      codeSnippet: `export interface VersionedRow {
  id: string;
  version: number;
  balance: number;
}

export function updateWithOptimisticLock(row: VersionedRow, expectedVersion: number, delta: number): VersionedRow {
  if (row.version !== expectedVersion) {
    throw new Error('Conflict: row was modified by another transaction');
  }
  return { ...row, balance: row.balance + delta, version: row.version + 1 };
}`,
    },
  },
};

export const containersLesson: Lesson = {
  id: 'containers',
  moduleId: 'shipping',
  orderInModule: 1,
  title: 'Containers & Orchestration',
  subtitle: 'Packaging apps with Docker so they run identically everywhere, and orchestrating fleets with Kubernetes.',
  duration: '10 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'Containers (namespaces/cgroups) vs Virtual Machines',
    'Immutable Docker images & multi-stage builds',
    'Orchestration (Kubernetes): Pods, scaling, self-healing',
  ],
  steps: [
    {
      id: 'cnt-1',
      stepNumber: 1,
      shortLabel: 'Docker + K8s',
      phase: 'PATTERN',
      title: 'Pack once, run identically across any server',
      description:
        'A Docker container bundles your app code, Node/Go runtime, and OS libraries into one lightweight image. Kubernetes schedules containers onto healthy nodes and restarts crashed ones automatically.',
      keyIdea: 'Containers share the host Linux kernel, booting in milliseconds instead of minutes like full Virtual Machines.',
      calloutBanner: 'Docker Image -> Immutable Artifact -> Kubernetes Self-Healing Fleet',
      metrics: [
        { label: 'BOOT TIME', value: '< 1 sec', tone: 'good' },
        { label: 'PARITY', value: 'dev = prod', tone: 'good' },
        { label: 'SELF-HEAL', value: 'automatic', tone: 'good' },
      ],
      nodes: [
        { id: 'img', label: 'Docker Image', sublabel: 'app:v2.1', x: 145, y: 215, shape: 'cache', tone: 'blue', detail: 'Immutable, versioned artifact.' },
        { id: 'k8s', label: 'Orchestrator', sublabel: 'Kubernetes', x: 345, y: 215, shape: 'gateway', tone: 'lavender', highlight: true, detail: 'Schedules pods, scales replicas, restarts crashes.' },
        { id: 'p1', label: 'Pod 1', x: 540, y: 140, shape: 'box', tone: 'green', detail: 'Isolated CPU/RAM via cgroups.' },
        { id: 'p2', label: 'Pod 2', x: 540, y: 290, shape: 'box', tone: 'green', detail: 'Identical runtime environment.' },
      ],
      edges: [
        { id: 'e1', from: 'img', to: 'k8s', packetType: 'request', label: 'pull' },
        { id: 'e2', from: 'k8s', to: 'p1', packetType: 'response' },
        { id: 'e3', from: 'k8s', to: 'p2', packetType: 'response' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Containers (Docker/OCI) package an application and all its dependencies into an isolated user-space environment using Linux namespaces (process/network isolation) and cgroups (CPU/RAM limits), sharing the host OS kernel. Orchestrators like Kubernetes automate scheduling, scaling, service discovery, and self-healing across server clusters.\n\nThink of Containers like standardized shipping containers at a port: before shipping containers existed, loading loose boxes onto ships was slow and fragile ("works on my laptop, breaks on the server!"). With a standard container, cranes (Kubernetes) can lift, stack, and move any app onto any ship identically.',
    coreMechanics: [
      'Namespaces & cgroups: Isolate each container’s processes and cap its memory/CPU so one leaky container cannot starve others.',
      'Multi-Stage Builds: Compile TypeScript/Go in a build stage, then copy only the binary into a tiny `distroless`/`alpine` runtime image.',
      'Reconciliation Loop: Kubernetes continuously compares desired state (`replicas: 5`) vs actual state and heals drifted pods.',
    ],
    whenToUse: [
      'Use Docker containers for consistent local-to-production parity and clean CI/CD deployments.',
    ],
    whenToAvoid: [
      'Avoid running a complex multi-node Kubernetes cluster for a tiny 2-person app — managed container runners (Cloud Run, Fly.io, ECS) are much simpler.',
    ],
    tradeoffs: [
      {
        aspect: 'Containers vs VMs',
        pros: 'Sub-second startup, tiny memory overhead, and high server density.',
        cons: 'Shared host kernel offers slightly weaker isolation than hardware-virtualized VMs (use Firecracker/gVisor for untrusted code).',
      },
    ],
    realWorldCase: {
      company: 'Spotify',
      system: 'Containerized Microservices on Kubernetes (GKE)',
      scaleMetrics: ['Thousands of services', 'Sub-second pod scaling', 'Zero "works on my machine"'],
      problem:
        'Deploying diverse Python, Java, and Node services across bare VMs caused dependency conflicts and slow provisioning.',
      solution:
        'Spotify standardized every service into immutable Docker containers orchestrated on Kubernetes.',
      outcome:
        'Faster deployments, higher server utilization, and automatic recovery from hardware failures.',
      codeTitle: 'Dockerfile — Lean Multi-Stage Production Build',
      codeLanguage: 'dockerfile',
      codeSnippet: `FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
USER node
CMD ["node", "dist/server.js"]`,
    },
  },
};

export const ssoLesson: Lesson = {
  id: 'sso',
  moduleId: 'security',
  orderInModule: 4,
  title: 'SSO (Single Sign-On)',
  subtitle: 'Logging in once via Google, Okta, or Azure AD to access dozens of apps securely with OIDC & SAML.',
  duration: '9 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Identity Provider (IdP) vs Service Provider (SP)',
    'OIDC (OAuth2 + ID Token) vs SAML 2.0',
    'Centralized offboarding & MFA enforcement',
  ],
  steps: [
    {
      id: 'sso-1',
      stepNumber: 1,
      shortLabel: 'OIDC Flow',
      phase: 'PATTERN',
      title: 'One trusted Identity Provider for all apps',
      description:
        'User clicks "Sign in with Google/Okta" on App A. They authenticate once at the IdP (with MFA) and get redirected back with a signed ID Token. Opening App B logs them in automatically!',
      keyIdea: 'SSO centralizes passwords and MFA at one hardened Identity Provider — revoking 1 employee account locks them out of 50 apps instantly.',
      calloutBanner: 'App A -> Redirect to IdP (Okta/Google) -> Signed ID Token -> Logged into App A & B',
      metrics: [
        { label: 'PROTOCOLS', value: 'OIDC / SAML', tone: 'default' },
        { label: 'OFFBOARDING', value: '1-click revoke', tone: 'good' },
        { label: 'PASSWORD REUSE', value: 'eliminated', tone: 'good' },
      ],
      nodes: [
        { id: 'user', label: 'Employee', x: 140, y: 215, shape: 'users', tone: 'neutral', detail: 'Logs in once per day.' },
        { id: 'idp', label: 'Identity Provider', sublabel: 'Okta / Google', x: 345, y: 125, shape: 'gateway', tone: 'yellow', highlight: true, detail: 'Verifies password + MFA, issues signed ID Token.' },
        { id: 'appA', label: 'App A (Slack)', x: 535, y: 155, shape: 'box', tone: 'green', detail: 'Trusts IdP signature.' },
        { id: 'appB', label: 'App B (Jira)', x: 535, y: 280, shape: 'box', tone: 'blue', detail: 'Reuses active IdP session.' },
      ],
      edges: [
        { id: 'e1', from: 'user', to: 'idp', packetType: 'request', label: 'login + MFA' },
        { id: 'e2', from: 'idp', to: 'appA', packetType: 'response', label: 'ID token' },
        { id: 'e3', from: 'idp', to: 'appB', packetType: 'response', label: 'SSO' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Single Sign-On (SSO) is a federated authentication architecture where multiple applications (Service Providers) delegate login to a central Identity Provider (IdP) using OpenID Connect (OIDC, JSON/JWT-based) or SAML 2.0 (XML-based). Users authenticate once at the IdP and gain seamless access across connected apps.\n\nThink of SSO like a theme-park wristband: instead of buying a separate ticket at every single ride (typing a new password on 20 apps), you check in once at the main gate (Google/Okta), get a verified wristband, and every ride lets you right through!',
    coreMechanics: [
      'OIDC (OpenID Connect): Modern JSON/JWT layer on top of OAuth 2.0 — ideal for web & mobile apps.',
      'SAML 2.0: XML assertion standard widely used by enterprise B2B IT teams (Okta, Azure AD).',
      'PKCE + `state` Parameter: Protects OAuth/OIDC redirects against CSRF and authorization code interception.',
    ],
    whenToUse: [
      'Use OIDC ("Sign in with Google/GitHub") for consumer apps and SAML/OIDC for enterprise B2B SaaS.',
    ],
    whenToAvoid: [
      'Never skip validating the `state` parameter or the JWT `aud` (audience) and `iss` (issuer) claims.',
    ],
    tradeoffs: [
      {
        aspect: 'Centralization Risk',
        pros: '1-click employee offboarding, enforced MFA, and fewer forgotten passwords.',
        cons: 'If your Identity Provider goes down, users cannot start new login sessions until it recovers.',
      },
    ],
    realWorldCase: {
      company: 'Slack / Enterprise SaaS',
      system: 'SAML 2.0 & OIDC Multi-Workspace SSO',
      scaleMetrics: ['Millions of enterprise seats', 'Instant SCIM offboarding', 'MFA enforced at IdP'],
      problem:
        'Enterprise companies needed to revoke access to Slack, GitHub, and Jira within seconds when an employee left.',
      solution:
        'Integrating Okta/Azure AD SSO + SCIM automatically deprovisions sessions across all SaaS apps from one directory.',
      outcome:
        'Eliminated orphaned accounts and simplified enterprise security compliance.',
      codeTitle: 'oidc-verify.ts — Validating OIDC Callback State & Claims',
      codeLanguage: 'typescript',
      codeSnippet: `export function verifyOidcCallback(
  expectedState: string,
  receivedState: string,
  claims: { iss: string; aud: string; exp: number }
): boolean {
  if (expectedState !== receivedState) return false; // Prevent CSRF
  if (claims.iss !== 'https://accounts.google.com') return false;
  if (claims.aud !== 'my-client-id') return false;
  return Date.now() / 1000 < claims.exp;
}`,
    },
  },
};

export const callbacksLesson: Lesson = {
  id: 'callbacks',
  moduleId: 'communication',
  orderInModule: 5,
  title: 'Callbacks (Async & OAuth)',
  subtitle: 'Passing a return URL so an external system can notify your app once a slow or user-approved task finishes.',
  duration: '8 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'Sync response vs Async Callback URL pattern',
    'OAuth2 redirect_uri callbacks',
    'Securing callback endpoints (allowlists & state)',
  ],
  steps: [
    {
      id: 'cbk-1',
      stepNumber: 1,
      shortLabel: 'Callback URL',
      phase: 'PATTERN',
      title: 'Handing over a return address for async completion',
      description:
        'You submit a video job to an external API with `callbackUrl: "https://api.app.com/cb/job_12"`. The API replies `202 Accepted` immediately, and 3 minutes later POSTs the finished video URL to your callback.',
      keyIdea: 'A Callback is a per-request return address you supply upfront, unlike a Webhook which is subscribed once globally for all future events.',
      calloutBanner: 'POST /render { callbackUrl } -> 202 Accepted ... (3m later) -> POST callbackUrl',
      metrics: [
        { label: 'CONNECTION', value: 'non-blocking', tone: 'good' },
        { label: 'SCOPE', value: 'per-request', tone: 'default' },
        { label: 'VALIDATION', value: 'HMAC / state', tone: 'good' },
      ],
      nodes: [
        { id: 'app', label: 'Your App', sublabel: '/cb/job_12', x: 150, y: 215, shape: 'box', tone: 'peach', detail: 'Supplies callbackUrl in initial request.' },
        { id: 'ext', label: 'External API', sublabel: 'Video / OAuth', x: 510, y: 215, shape: 'gateway', tone: 'blue', highlight: true, detail: 'Calls back when work or user login finishes.' },
      ],
      edges: [
        { id: 'e1', from: 'app', to: 'ext', packetType: 'request', label: 'callbackUrl' },
        { id: 'e2', from: 'ext', to: 'app', packetType: 'response', label: 'done!' },
      ],
    },
  ],
  documentation: {
    explanation:
      'In distributed systems, a Callback is a per-request return endpoint (`callbackUrl` or OAuth `redirect_uri`) passed by a caller so an external service can asynchronously deliver the completion result of that specific job or user authorization flow.\n\nThink of a Callback like leaving your phone number at a busy dry cleaner: instead of standing at the counter for 2 hours, you hand them your number for *that specific suit* and go home; when the suit is ready, they call that exact number.',
    coreMechanics: [
      'Async Job Callbacks: Client sends `callback_url` in `POST /jobs`; worker POSTs result when done.',
      'OAuth Redirect Callbacks: Browser returns to `https://app.com/auth/callback?code=...&state=...` after user approves login.',
      'Strict Allowlist: Validate `redirect_uri` / `callbackUrl` against registered domains to prevent Open Redirect or SSRF attacks.',
    ],
    whenToUse: [
      'Use Callbacks for long-running external jobs (AI generation, KYC verification, transcoding) and OAuth/payment checkout redirects.',
    ],
    whenToAvoid: [
      'Never let users pass arbitrary internal IPs (`http://169.254.169.254`) as a `callbackUrl` — that enables SSRF!',
    ],
    tradeoffs: [
      {
        aspect: 'Callback vs Polling',
        pros: 'Zero wasted polling requests and instant completion notification.',
        cons: 'Your callback endpoint must be publicly reachable over HTTPS and handle retries idempotently.',
      },
    ],
    realWorldCase: {
      company: 'Midtrans / PayPal / OAuth2',
      system: 'Per-Transaction Payment & Auth Redirect Callbacks',
      scaleMetrics: ['Millions of checkouts/day', 'Strict domain allowlist', 'State-verified'],
      problem:
        'Users leave your site to complete 3DS bank verification or Google login, so your app needs a secure way to resume their session.',
      solution:
        'The provider redirects or POSTs back to a signed, allowlisted `callbackUrl` carrying a one-time `code` and `state` token.',
      outcome:
        'Seamless handoff between third-party flows and your application without holding open connections.',
      codeTitle: 'callback-guard.ts — SSRF-Safe Callback URL Validator',
      codeLanguage: 'typescript',
      codeSnippet: `const ALLOWED_HOSTS = new Set(['api.myapp.com', 'hooks.myapp.com']);

export function isSafeCallbackUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' && ALLOWED_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}`,
    },
  },
};

export const webhooksLesson: Lesson = {
  id: 'webhooks',
  moduleId: 'communication',
  orderInModule: 6,
  title: 'Webhooks',
  subtitle: 'Event-driven HTTP push notifications from SaaS platforms to your server — secured with HMAC signatures.',
  duration: '10 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Callback (per-request) vs Webhook (global event subscription)',
    'Verifying HMAC-SHA256 webhook signatures',
    'Fast 200 ACK + async queue processing + retries',
  ],
  steps: [
    {
      id: 'wh-1',
      stepNumber: 1,
      shortLabel: 'Push & Verify',
      phase: 'PATTERN',
      title: 'Verify HMAC signature, ACK fast, process in queue',
      description:
        'Stripe POSTs `invoice.paid` to your `/webhooks/stripe` endpoint. Your handler verifies the `Stripe-Signature` HMAC, pushes the payload into a local queue, and returns `200 OK` in < 50 ms!',
      keyIdea: 'Never run slow DB/email work synchronously inside a webhook handler — verify, enqueue, return 200 OK immediately.',
      calloutBanner: 'Stripe POST -> Verify HMAC -> Enqueue -> 200 OK (< 50 ms)',
      metrics: [
        { label: 'ACK TIME', value: '< 50 ms', tone: 'good' },
        { label: 'SECURITY', value: 'HMAC-SHA256', tone: 'good' },
        { label: 'IDEMPOTENT', value: 'event.id', tone: 'good' },
      ],
      nodes: [
        { id: 'saas', label: 'Stripe / GitHub', sublabel: 'Event Emitter', x: 145, y: 215, shape: 'gateway', tone: 'yellow', detail: 'Signs payload with shared webhook secret.' },
        { id: 'ep', label: 'Webhook Endpoint', sublabel: 'HMAC Verify', x: 345, y: 215, shape: 'box', tone: 'blue', highlight: true, detail: 'Verifies signature & returns 200 OK fast.' },
        { id: 'q', label: 'Local Queue', sublabel: 'Async Worker', x: 535, y: 215, shape: 'queue', tone: 'green', detail: 'Processes event idempotently by event.id.' },
      ],
      edges: [
        { id: 'e1', from: 'saas', to: 'ep', packetType: 'request', label: 'POST + sig' },
        { id: 'e2', from: 'ep', to: 'q', packetType: 'response', label: 'enqueue' },
      ],
    },
  ],
  documentation: {
    explanation:
      'A Webhook is a user-registered HTTP endpoint that receives real-time `POST` push notifications whenever subscribed events occur on an external platform (e.g., `payment.succeeded`, `git.push`). Production webhook receivers verify cryptographic HMAC-SHA256 signatures, enqueue events for asynchronous idempotent processing, and return `200 OK` immediately.\n\nThink of a Webhook like subscribing to a magazine delivery: you give the publisher your home address once, and every time a new issue is printed, they drop it in your mailbox automatically — no need for you to walk to the newsstand every morning asking "Is it out yet?".',
    coreMechanics: [
      'HMAC Signature Verification: Compute `HMAC_SHA256(secret, timestamp + "." + rawBody)` and compare with constant-time equality.',
      'Fast 200 ACK: Providers time out after 3–5 seconds and retry; enqueue heavy work and respond `200` immediately.',
      'Replay Protection & Idempotency: Reject timestamps older than 5 minutes and deduplicate by `event.id`.',
    ],
    whenToUse: [
      'Use Webhooks to react to asynchronous third-party events (Stripe payments, GitHub PRs, WhatsApp/Twilio messages).',
    ],
    whenToAvoid: [
      'Never trust an incoming webhook payload without verifying its HMAC signature — anyone on the internet can POST fake JSON to your URL!',
    ],
    tradeoffs: [
      {
        aspect: 'Push vs Pull',
        pros: 'Real-time event delivery with zero polling waste.',
        cons: 'If your server goes down, you rely on the sender’s retry schedule (or a reconciliation polling cron as backup).',
      },
    ],
    realWorldCase: {
      company: 'GitHub & Stripe',
      system: 'Signed Webhook Delivery with Exponential Retries',
      scaleMetrics: ['Billions of deliveries/month', 'HMAC-SHA256 signed', '3-day retry backoff'],
      problem:
        'Slow merchant servers timed out during webhook delivery, causing duplicate retries and missed payment confirmations.',
      solution:
        'Providers sign raw bodies with HMAC-SHA256 and document the "verify -> enqueue -> 200 OK" pattern with idempotent `event.id` keys.',
      outcome:
        'Reliable, tamper-proof event delivery across millions of integrations.',
      codeTitle: 'webhook-verify.ts — Timing-Safe Webhook Signature Check',
      codeLanguage: 'typescript',
      codeSnippet: `import { createHmac, timingSafeEqual } from 'node:crypto';

export function verifyWebhookSignature(rawBody: string, headerSig: string, secret: string): boolean {
  const expected = createHmac('sha256', secret).update(rawBody).digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(headerSig, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}`,
    },
  },
};
