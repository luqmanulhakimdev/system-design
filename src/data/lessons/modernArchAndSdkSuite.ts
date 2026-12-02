import type { Lesson } from '../../types/curriculum';

export const sdkLesson: Lesson = {
  id: 'sdk',
  moduleId: 'communication',
  orderInModule: 7,
  title: 'SDK (Software Development Kit)',
  subtitle: 'Packaging APIs, types, auth signing, and jittered retries into an ergonomic client library.',
  duration: '8 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'API vs SDK: why raw HTTP is error-prone for consumers',
    'Built-in retries, timeouts, idempotency, and TypeScript types',
    'Semantic Versioning (SemVer) & backward compatibility',
  ],
  steps: [
    {
      id: 'sdk-1',
      stepNumber: 1,
      shortLabel: 'SDK Wrapper',
      phase: 'PATTERN',
      title: 'Hiding network boilerplate behind one clean method',
      description:
        'Instead of every developer manually writing `fetch()`, auth headers, HMAC signing, timeout budgets, and exponential backoff, your SDK exposes `stripe.charges.create(...)` with built-in resilience.',
      keyIdea: 'A great SDK encodes your best practices (timeouts, retries, idempotency keys) automatically so callers cannot misuse your API.',
      calloutBanner: 'app.pay() -> [SDK: Auth + Timeout + Jitter Retry] -> HTTPS API',
      metrics: [
        { label: 'DEV INTEGRATION', value: '5 min', tone: 'good' },
        { label: 'SAFE RETRIES', value: 'built-in', tone: 'good' },
        { label: 'TYPE SAFETY', value: '100%', tone: 'good' },
      ],
      nodes: [
        { id: 'app', label: 'Developer App', sublabel: 'sdk.pay()', x: 145, y: 215, shape: 'box', tone: 'peach', detail: 'Calls one typed method.' },
        { id: 'sdk', label: 'Official SDK', sublabel: 'Auth + Retries', x: 345, y: 215, shape: 'gateway', tone: 'green', highlight: true, detail: 'Adds Bearer token, Idempotency-Key, and backoff.' },
        { id: 'api', label: 'Cloud API', x: 540, y: 215, shape: 'box', tone: 'blue', detail: 'Receives clean, compliant requests.' },
      ],
      edges: [
        { id: 'e1', from: 'app', to: 'sdk', packetType: 'request', label: '1 call' },
        { id: 'e2', from: 'sdk', to: 'api', packetType: 'response', label: 'HTTPS' },
      ],
    },
  ],
  documentation: {
    explanation:
      'A Software Development Kit (SDK) is a language-specific client library that wraps raw HTTP/gRPC endpoints into idiomatic, strongly-typed functions while bundling cross-cutting concerns such as authentication signing, connection pooling, timeouts, idempotency key generation, and jittered retries.\n\nThink of an SDK like buying a microwave meal vs buying raw spices and a stove: an API gives you raw ingredients over HTTP, while an SDK gives you a ready-to-press button ("Heat 2 min") with safety checks already built in.',
    coreMechanics: [
      'Ergonomic DX: Typed inputs/outputs, IDE autocomplete, and clear error classes (`RateLimitError`, `AuthError`).',
      'Built-in Resilience: Automatic `Idempotency-Key` generation, connection keep-alive, and Full Jitter retries.',
      'SemVer Discipline: Never break existing method signatures in minor/patch releases.',
    ],
    whenToUse: [
      'Publish official SDKs (TypeScript, Python, Go) when external developers or multiple internal teams consume your API.',
    ],
    whenToAvoid: [
      'Avoid embedding secret admin keys inside frontend/mobile SDKs — only use public/publishable keys on clients.',
    ],
    tradeoffs: [
      {
        aspect: 'Maintenance Cost vs Adoption',
        pros: 'Cuts developer onboarding time from days to minutes and reduces support tickets.',
        cons: 'Maintaining SDKs across 5 languages adds release overhead — use OpenAPI/Stainless codegen to automate it.',
      },
    ],
    realWorldCase: {
      company: 'Stripe',
      system: 'Multi-Language Generated SDKs with Auto-Retries',
      scaleMetrics: ['7+ languages', 'Auto idempotency keys', 'Pinned API versions'],
      problem:
        'Developers integrating raw HTTP frequently forgot timeouts, idempotency keys, or webhook HMAC verification.',
      solution:
        'Stripe provides official SDKs that auto-generate idempotency keys, retry network blips safely, and expose `webhooks.constructEvent()`.',
      outcome:
        'Became the gold standard for developer experience and drastically reduced integration bugs.',
      codeTitle: 'mini-sdk.ts — Ergonomic Client SDK with Built-in Timeout & Key',
      codeLanguage: 'typescript',
      codeSnippet: `export class PaymentSdk {
  constructor(private apiKey: string, private baseUrl = 'https://api.example.com') {}

  async createCharge(amountCents: number, idempotencyKey = crypto.randomUUID()) {
    const res = await fetch(\`\${this.baseUrl}/v1/charges\`, {
      method: 'POST',
      headers: {
        Authorization: \`Bearer \${this.apiKey}\`,
        'Idempotency-Key': idempotencyKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ amountCents }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(\`API Error: \${res.status}\`);
    return res.json();
  }
}`,
    },
  },
};

export const dlqLesson: Lesson = {
  id: 'dlq',
  moduleId: 'reliability',
  orderInModule: 6,
  title: 'DLQ (Dead-Letter Queue)',
  subtitle: 'Isolating "poison pill" messages that keep failing so healthy jobs never get blocked.',
  duration: '8 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'How poison-pill messages crash workers in infinite loops',
    'MaxReceiveCount -> routing to a Dead-Letter Queue',
    'Inspecting, fixing, and redriving DLQ messages safely',
  ],
  steps: [
    {
      id: 'dlq-1',
      stepNumber: 1,
      shortLabel: 'Quarantine',
      phase: 'PATTERN',
      title: 'Quarantining failing jobs after N retries',
      description:
        'A malformed JSON message crashes the worker 3 times in a row. Instead of blocking the main queue forever, the broker moves it to the Dead-Letter Queue (DLQ) and alerts the team.',
      keyIdea: 'A DLQ turns a fatal infinite crash loop into an inspectable, replayable quarantine lane.',
      calloutBanner: 'Main Queue -> Fail 3x -> Move to DLQ -> Healthy jobs keep flowing!',
      metrics: [
        { label: 'MAX RETRIES', value: '3 attempts', tone: 'default' },
        { label: 'MAIN QUEUE', value: 'unblocked', tone: 'good' },
        { label: 'DATA LOSS', value: '0%', tone: 'good' },
      ],
      nodes: [
        { id: 'main', label: 'Main Queue', sublabel: '10k jobs', x: 145, y: 215, shape: 'queue', tone: 'yellow', detail: 'Healthy jobs flow smoothly.' },
        { id: 'worker', label: 'Worker', sublabel: '3x fails', x: 345, y: 215, shape: 'box', tone: 'peach', detail: 'Rejects malformed poison message.' },
        { id: 'dlq', label: 'Dead-Letter Queue', sublabel: 'Quarantine', x: 540, y: 215, shape: 'queue', tone: 'red', highlight: true, detail: 'Holds failed message + error metadata for replay.' },
      ],
      edges: [
        { id: 'e1', from: 'main', to: 'worker', packetType: 'request' },
        { id: 'e2', from: 'worker', to: 'dlq', packetType: 'failed', label: 'max retries' },
      ],
    },
  ],
  documentation: {
    explanation:
      'A Dead-Letter Queue (DLQ) is a secondary holding queue where message brokers (SQS, RabbitMQ, Kafka) automatically route messages that exceed a configured maximum delivery/retry count (`maxReceiveCount`) or expire via TTL. This isolates corrupt "poison pill" payloads without halting healthy queue throughput.\n\nThink of a DLQ like an airport baggage "Problem Desk": if one suitcase has a torn barcode that jams the main conveyor belt 3 times, staff pull that suitcase aside to a special inspection desk so the other 5,000 bags keep moving smoothly.',
    coreMechanics: [
      'Redrive Policy: Configure `maxReceiveCount: 3` on the primary queue.',
      'Alert on DLQ Depth > 0: Any message landing in a DLQ should trigger a Slack/Ops alert.',
      'DLQ Redrive (Replay): Once you deploy a bug fix, replay messages from the DLQ back into the main queue.',
    ],
    whenToUse: [
      'Always attach a DLQ to every production message queue and async event consumer.',
    ],
    whenToAvoid: [
      'Never set infinite retries without a DLQ — one bad payload can starve your entire worker fleet indefinitely.',
    ],
    tradeoffs: [
      {
        aspect: 'Ordering vs Isolation',
        pros: 'Prevents head-of-line blocking on standard queues and preserves failed payloads for debugging.',
        cons: 'In strict FIFO/partitioned streams (like Kafka), moving 1 message to a DLQ can break strict per-key ordering for later messages.',
      },
    ],
    realWorldCase: {
      company: 'Shopify / AWS SQS',
      system: 'Automated DLQ Quarantine & Redrive',
      scaleMetrics: ['Millions of jobs/hour', 'Zero lost webhook events', '1-click redrive'],
      problem:
        'A rare Unicode bug in an order-sync worker crashed pods repeatedly on the same 5 messages, burning 100% CPU.',
      solution:
        'Messages failing 5 attempts automatically moved to SQS DLQ, allowing healthy orders to clear while engineers fixed the parser and redrove the 5 messages.',
      outcome:
        'Zero lost orders and instant recovery without manual database surgery.',
      codeTitle: 'dlq-consumer.ts — Safe Retry & DLQ Routing',
      codeLanguage: 'typescript',
      codeSnippet: `export async function handleWithDlq<T>(
  msg: { id: string; attempts: number; payload: T },
  processFn: (p: T) => Promise<void>,
  sendToDlq: (m: unknown, reason: string) => Promise<void>,
  maxAttempts = 3
): Promise<void> {
  try {
    await processFn(msg.payload);
  } catch (err) {
    if (msg.attempts >= maxAttempts) {
      await sendToDlq(msg, err instanceof Error ? err.message : 'Unknown error');
      return;
    }
    throw err; // Requeue for retry
  }
}`,
    },
  },
};

export const eventDrivenLesson: Lesson = {
  id: 'event-driven',
  moduleId: 'architecture',
  orderInModule: 5,
  title: 'Event-Driven Architecture (EDA)',
  subtitle: 'Building loosely coupled systems that react to immutable domain events instead of synchronous RPC chains.',
  duration: '11 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Command (Do X) vs Event (X happened)',
    'Event Notification vs Event-Carried State Transfer vs Event Sourcing',
    'CQRS (separating write models from read projections)',
  ],
  steps: [
    {
      id: 'eda-1',
      stepNumber: 1,
      shortLabel: 'Event Flow',
      phase: 'PATTERN',
      title: 'Reacting to facts asynchronously',
      description:
        'When `OrderPlaced` is emitted to the Event Broker, `Inventory`, `Billing`, and `Notifications` react independently. If `Notifications` is down for 5 minutes, Checkout still succeeds 100%!',
      keyIdea: 'Event-Driven Architecture eliminates temporal coupling — services do not have to be online at the exact same millisecond.',
      calloutBanner: 'OrderPlaced -> Broker -> Inventory + Billing + Email (Decoupled)',
      metrics: [
        { label: 'COUPLING', value: 'loose (async)', tone: 'good' },
        { label: 'AVAILABILITY', value: 'high', tone: 'good' },
        { label: 'CONSISTENCY', value: 'eventual', tone: 'warn' },
      ],
      nodes: [
        { id: 'ord', label: 'Orders Svc', sublabel: 'Emits Event', x: 140, y: 215, shape: 'box', tone: 'peach', detail: 'Publishes OrderPlaced fact.' },
        { id: 'bus', label: 'Event Broker', sublabel: 'Kafka / EventBridge', x: 340, y: 215, shape: 'queue', tone: 'yellow', highlight: true, detail: 'Durable event backbone.' },
        { id: 'inv', label: 'Inventory', x: 540, y: 120, shape: 'box', tone: 'green', detail: 'Reserves stock asynchronously.' },
        { id: 'bill', label: 'Billing', x: 540, y: 215, shape: 'box', tone: 'blue', detail: 'Generates invoice PDF.' },
        { id: 'notif', label: 'Notifications', x: 540, y: 310, shape: 'box', tone: 'lavender', detail: 'Sends email/push notification.' },
      ],
      edges: [
        { id: 'e1', from: 'ord', to: 'bus', packetType: 'request', label: 'OrderPlaced' },
        { id: 'e2', from: 'bus', to: 'inv', packetType: 'response' },
        { id: 'e3', from: 'bus', to: 'bill', packetType: 'response' },
        { id: 'e4', from: 'bus', to: 'notif', packetType: 'response' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Event-Driven Architecture (EDA) structures software around producing, detecting, and reacting to immutable domain events ("OrderPlaced", "PaymentFailed") via an event broker rather than synchronous request-response chains. Advanced forms include Event-Carried State Transfer (embedding payload state) and Event Sourcing + CQRS.\n\nThink of Event-Driven Architecture like a wedding announcement: instead of the bride personally calling 200 guests one by one and waiting on hold (synchronous RPC), she posts the announcement on the community board (Event Broker), and the caterer, photographer, and guests all prepare at their own pace.',
    coreMechanics: [
      'Event Notification: Small signal (`{ orderId }`); consumer calls back if it needs details.',
      'Event-Carried State Transfer: Carries full snapshot (`{ orderId, items, total }`) so consumers keep local read copies.',
      'Transactional Outbox: Write the DB row and the outbox event in the same SQL transaction so events are never lost.',
    ],
    whenToUse: [
      'Use EDA for cross-domain workflows, audit logs, real-time analytics, and decoupling slow side effects from user-facing APIs.',
    ],
    whenToAvoid: [
      'Avoid pure EDA when the user needs immediate synchronous confirmation (e.g., checking if a username is already taken).',
    ],
    tradeoffs: [
      {
        aspect: 'Resilience vs Complexity',
        pros: 'High fault isolation, easy extensibility, and natural spike buffering.',
        cons: 'Harder to trace end-to-end flow and requires handling eventual consistency and out-of-order events.',
      },
    ],
    realWorldCase: {
      company: 'Netflix / Uber',
      system: 'Event-Driven Domain Backbone (Kafka)',
      scaleMetrics: ['Trillions of events/day', 'Zero sync bottlenecks', 'CQRS read views'],
      problem:
        'Tight synchronous chains caused one slow analytics or notification service to degrade core user actions.',
      solution:
        'Core services emit domain events into Kafka; downstream services consume asynchronously and build optimized read views.',
      outcome:
        'Core user journeys stay sub-50ms regardless of downstream batch or analytics load.',
      codeTitle: 'outbox-event.ts — Transactional Outbox Pattern',
      codeLanguage: 'typescript',
      codeSnippet: `export interface OutboxEvent {
  id: string;
  aggregateType: 'Order';
  aggregateId: string;
  eventType: 'OrderPlaced';
  payload: Record<string, unknown>;
  published: boolean;
}`,
    },
  },
};

export const p2pLesson: Lesson = {
  id: 'p2p',
  moduleId: 'communication',
  orderInModule: 8,
  title: 'P2P (Peer-to-Peer)',
  subtitle: 'Decentralized networks where every participant acts as both client and server without a central bottleneck.',
  duration: '9 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Client-Server vs Unstructured P2P vs Structured DHT (Kademlia)',
    'WebRTC & NAT Traversal (STUN / TURN)',
    'Bandwidth sharing & resilience vs coordination overhead',
  ],
  steps: [
    {
      id: 'p2p-1',
      stepNumber: 1,
      shortLabel: 'Mesh / DHT',
      phase: 'PATTERN',
      title: 'Sharing bandwidth & data directly between peers',
      description:
        'Instead of 10,000 users downloading a 4 GB ISO from one central server, Peer A downloads chunks from Peer B, C, and D directly — total capacity actually *grows* as more users join!',
      keyIdea: 'In Client-Server, more users = more server load. In P2P, more users = more aggregate bandwidth and storage.',
      calloutBanner: 'Peer A <-> Peer B <-> Peer C (No central media bottleneck)',
      metrics: [
        { label: 'SERVER COST', value: 'near zero', tone: 'good' },
        { label: 'CAPACITY', value: 'scales with peers', tone: 'good' },
        { label: 'NAT TRAVERSAL', value: 'STUN / TURN', tone: 'warn' },
      ],
      nodes: [
        { id: 'pa', label: 'Peer A', x: 165, y: 145, shape: 'users', tone: 'green', detail: 'Downloads & uploads chunks.' },
        { id: 'pb', label: 'Peer B', x: 505, y: 145, shape: 'users', tone: 'peach', detail: 'Shares chunks directly.' },
        { id: 'pc', label: 'Peer C', x: 335, y: 295, shape: 'users', tone: 'blue', detail: 'Routes DHT lookups.' },
      ],
      edges: [
        { id: 'e1', from: 'pa', to: 'pb', packetType: 'response', label: 'chunks' },
        { id: 'e2', from: 'pb', to: 'pc', packetType: 'request', label: 'DHT' },
        { id: 'e3', from: 'pc', to: 'pa', packetType: 'response', label: 'chunks' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Peer-to-Peer (P2P) is a decentralized network topology where participating nodes (peers) communicate directly with one another, acting simultaneously as both clients and servers without relying on a central coordination server for data transfer. Routing often uses Distributed Hash Tables (DHT like Kademlia) or WebRTC with STUN/TURN for NAT traversal.\n\nThink of P2P like a neighborhood potluck vs a restaurant: in a restaurant (Client-Server), one kitchen cooks for everyone and gets overwhelmed if 500 people show up. At a potluck (P2P), every guest brings a dish and shares directly with neighbors — the more guests arrive, the more food there is!',
    coreMechanics: [
      'Distributed Hash Table (DHT): Maps content hashes to peers in O(log N) hops without a central directory.',
      'WebRTC + ICE (STUN/TURN): Lets browsers discover their public IP behind home routers (NAT) and stream video/audio peer-to-peer.',
      'Gossip Protocols: Peers exchange membership and state updates with random neighbors.',
    ],
    whenToUse: [
      'Use P2P for 1-on-1 video/voice calls (WebRTC), large file distribution (BitTorrent/Docker P2P), and decentralized blockchains/IPFS.',
    ],
    whenToAvoid: [
      'Avoid P2P for systems requiring central moderation, strict consistency, or 100-person video calls (use an SFU media server instead).',
    ],
    tradeoffs: [
      {
        aspect: 'Zero Origin Cost vs Reliability',
        pros: 'Eliminates central bandwidth bottlenecks and single points of failure.',
        cons: 'Peers go offline unpredictably, corporate firewalls block direct UDP (requiring fallback TURN relays), and security/trust is harder.',
      },
    ],
    realWorldCase: {
      company: 'Google Meet / Discord / BitTorrent',
      system: 'WebRTC P2P & Hybrid Media Routing',
      scaleMetrics: ['Sub-50ms 1:1 audio/video', 'Zero central media relay (STUN)', 'NAT traversal'],
      problem:
        'Routing millions of 1-on-1 HD video calls through central servers costs huge bandwidth and adds extra round-trip latency.',
      solution:
        'For 1-on-1 calls, WebRTC uses STUN to connect Peer A and Peer B directly over UDP, falling back to TURN relays only when strict firewalls block P2P.',
      outcome:
        'Crisp, low-latency calls with minimal server media cost.',
      codeTitle: 'dht-xor-distance.ts — Kademlia DHT XOR Distance Metric',
      codeLanguage: 'typescript',
      codeSnippet: `// Kademlia DHT routes to the peer with the smallest XOR distance to the target key
export function xorDistance(idA: number, idB: number): number {
  return (idA ^ idB) >>> 0;
}`,
    },
  },
};

export const serverlessLesson: Lesson = {
  id: 'serverless',
  moduleId: 'scaling',
  orderInModule: 6,
  title: 'Serverless (FaaS & Edge)',
  subtitle: 'Running functions on-demand with automatic scale-to-zero and zero server patching.',
  duration: '9 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'FaaS (AWS Lambda, Cloudflare Workers) & scale-to-zero',
    'Cold starts vs warm invocations',
    'Execution time limits & DB connection pooling',
  ],
  steps: [
    {
      id: 'sl-1',
      stepNumber: 1,
      shortLabel: 'Scale to Zero',
      phase: 'PATTERN',
      title: 'Pay only for the milliseconds your code runs',
      description:
        'When nobody visits your app at 3 AM, 0 containers run and you pay \$0. At 9 AM when 500 requests hit `/resize`, the cloud spins up 500 isolated micro-VMs in parallel and bills per millisecond.',
      keyIdea: 'Serverless removes server management completely, but watch out for Cold Starts and database connection exhaustion.',
      calloutBanner: '0 req -> 0 instances ($0) · 500 req -> 500 functions in parallel',
      metrics: [
        { label: 'IDLE COST', value: '$0 (scale to 0)', tone: 'good' },
        { label: 'COLD START', value: '50–400 ms', tone: 'warn' },
        { label: 'OPS OVERHEAD', value: 'minimal', tone: 'good' },
      ],
      nodes: [
        { id: 'trigger', label: 'HTTP / S3 / Cron', x: 145, y: 215, shape: 'gateway', tone: 'blue', detail: 'Wakes function only when an event arrives.' },
        { id: 'fn', label: 'Lambda / Worker', sublabel: 'Auto-scaled', x: 350, y: 215, shape: 'box', tone: 'green', highlight: true, detail: 'Runs for 45 ms, then freezes.' },
        { id: 'db', label: 'HTTP DB / Pooler', x: 540, y: 215, shape: 'database', tone: 'lavender', detail: 'Uses connection proxy (RDS Proxy / Neon).' },
      ],
      edges: [
        { id: 'e1', from: 'trigger', to: 'fn', packetType: 'request', label: 'invoke' },
        { id: 'e2', from: 'fn', to: 'db', packetType: 'response', label: 'pooled' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Serverless (Function-as-a-Service like AWS Lambda or Edge Workers) is a cloud execution model where the provider dynamically provisions lightweight micro-VMs (Firecracker/V8 isolates) on each incoming event or HTTP trigger, scales concurrency automatically, and bills strictly per invocation duration — scaling down to zero when idle.\n\nThink of Serverless like taking a taxi (Grab/Uber) vs owning a car: owning a car (24/7 EC2 server) means you pay parking and maintenance even while sleeping. Taking a taxi (Serverless) means you pay only for the exact 10-minute ride — though sometimes you wait 30 seconds for the driver to arrive (Cold Start).',
    coreMechanics: [
      'Event Triggers: Triggered by HTTP API Gateway, S3 file uploads, SQS queues, or Cron schedules.',
      'Cold Start: First invocation after idle must boot the runtime (50–400 ms on Node/Python; <5 ms on V8 Edge isolates).',
      'Connection Pooling: Always connect to SQL databases via an HTTP proxy or RDS Proxy/PgBouncer so 1,000 Lambdas don’t exhaust DB connections.',
    ],
    whenToUse: [
      'Great for spiky/unpredictable traffic, webhooks, image thumbnails, cron jobs, and fast-moving startups.',
    ],
    whenToAvoid: [
      'Avoid for steady 24/7 high-CPU workloads (containers/VMs are 2x–4x cheaper) or long-running jobs > 15 minutes.',
    ],
    tradeoffs: [
      {
        aspect: 'Zero Ops vs Cold Starts & Cost at Scale',
        pros: 'Zero server patching, instant elasticity, and $0 idle cost.',
        cons: 'Cold-start latency spikes, stateless execution limits (15 min max), and higher per-request cost at constant high RPS.',
      },
    ],
    realWorldCase: {
      company: 'Cloudflare Workers / Vercel',
      system: 'V8 Isolate Edge Serverless',
      scaleMetrics: ['< 5 ms cold start', '300+ global cities', 'Millions of requests/sec'],
      problem:
        'Traditional container-based FaaS had 300ms–2s cold starts in a single region.',
      solution:
        'Cloudflare Workers runs lightweight V8 JavaScript isolates instead of full OS containers, booting in under 5 ms at every edge PoP.',
      outcome:
        'Eliminated noticeable cold starts for edge APIs, auth middleware, and A/B routing.',
      codeTitle: 'edge-worker.ts — Stateless Edge Serverless Handler',
      codeLanguage: 'typescript',
      codeSnippet: `export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    return Response.json({
      ok: true,
      path: url.pathname,
      servedAt: new Date().toISOString(),
    });
  },
};`,
    },
  },
};

export const dddLesson: Lesson = {
  id: 'domain-driven-design',
  moduleId: 'architecture',
  orderInModule: 6,
  title: 'Domain-Driven Design (DDD)',
  subtitle: 'Modeling complex software around real business domains, Ubiquitous Language, and Bounded Contexts.',
  duration: '11 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Ubiquitous Language (shared vocabulary between devs & domain experts)',
    'Bounded Contexts (why "User" means different things in Billing vs Auth)',
    'Entities, Value Objects, and Aggregates',
  ],
  steps: [
    {
      id: 'ddd-1',
      stepNumber: 1,
      shortLabel: 'Bounded Contexts',
      phase: 'PATTERN',
      title: 'Separating models by Bounded Context',
      description:
        'In Auth, a "Customer" is `{ id, email, passwordHash }`. In Shipping, a "Customer" is `{ id, streetAddress, phone }`. Trying to cram both into one giant `User` class creates a tangled mess. Give each Bounded Context its own clean model!',
      keyIdea: 'Bounded Contexts are the best blueprint for deciding where to draw module or microservice boundaries.',
      calloutBanner: 'Auth Context (Credentials) ≠ Billing Context (Invoice) ≠ Shipping Context (Address)',
      metrics: [
        { label: 'MODEL CLARITY', value: 'high', tone: 'good' },
        { label: 'GOD CLASSES', value: 'eliminated', tone: 'good' },
        { label: 'SERVICE BOUNDARY', value: 'aligned', tone: 'good' },
      ],
      nodes: [
        { id: 'auth', label: 'Auth Context', sublabel: 'User + Token', x: 155, y: 215, shape: 'box', tone: 'blue', detail: 'Owns credentials & login.' },
        { id: 'bill', label: 'Billing Context', sublabel: 'Customer + Ledger', x: 350, y: 140, shape: 'box', tone: 'yellow', highlight: true, detail: 'Owns invoices & tax ID.' },
        { id: 'ship', label: 'Shipping Context', sublabel: 'Recipient + Address', x: 350, y: 290, shape: 'box', tone: 'green', detail: 'Owns tracking & delivery.' },
      ],
      edges: [
        { id: 'e1', from: 'auth', to: 'bill', packetType: 'response', dashed: true, label: 'userId' },
        { id: 'e2', from: 'bill', to: 'ship', packetType: 'request', label: 'OrderPaid' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Domain-Driven Design (DDD) is a software modeling methodology for complex business systems. Strategic DDD divides large domains into explicit **Bounded Contexts** (each with its own Ubiquitous Language shared by engineers and business experts), while Tactical DDD structures code using Entities, immutable Value Objects, Aggregates (transactional consistency boundaries), and Domain Events.\n\nThink of DDD like departments in a hospital: to the Receptionist, a "Patient" means name and insurance card; to the Pharmacy, a "Patient" means allergies and prescriptions; to Billing, it means invoices. Giving each department its own focused form prevents one giant 50-page spreadsheet that nobody understands!',
    coreMechanics: [
      'Ubiquitous Language: Code class/method names match real business terms (`Order.cancel()`, not `OrderHelper.setStatus(9)`).',
      'Entity vs Value Object: An Entity has a persistent ID (`Order #42`); a Value Object is defined by its value (`Money(50, "USD")`, immutable).',
      'Aggregate Root: Enforces business invariants inside one transaction boundary (e.g., `Order` controls `OrderItems`).',
    ],
    whenToUse: [
      'Use DDD for rich, complex business domains (fintech, e-commerce, logistics, healthcare) and when splitting a monolith into modules/microservices.',
    ],
    whenToAvoid: [
      'Avoid heavy tactical DDD boilerplate for simple CRUD admin panels or basic landing-page backends.',
    ],
    tradeoffs: [
      {
        aspect: 'Long-Term Maintainability vs Upfront Modeling',
        pros: 'Prevents "Big Ball of Mud" codebases and aligns teams cleanly.',
        cons: 'Takes experience and upfront domain collaboration; over-engineering simple CRUD wastes time.',
      },
    ],
    realWorldCase: {
      company: 'Shopify / Domain-Aligned Teams',
      system: 'Modular Monolith Organized by Bounded Contexts',
      scaleMetrics: ['30+ domain components', 'Strict Packwerk boundaries', 'Zero cross-domain spaghetti'],
      problem:
        'A single shared `Order` & `Shop` ActiveRecord model accumulated thousands of methods touched by every team.',
      solution:
        'Shopify split the codebase into explicit Bounded Context packages (Billing, Shipping, Inventory, Checkout) communicating only via public APIs and domain events.',
      outcome:
        'Teams iterate independently without accidentally breaking unrelated business rules.',
      codeTitle: 'value-object.ts — Immutable DDD Value Object (Money)',
      codeLanguage: 'typescript',
      codeSnippet: `export class Money {
  constructor(public readonly cents: number, public readonly currency: 'USD' | 'IDR') {
    if (cents < 0) throw new Error('Money cannot be negative');
  }

  add(other: Money): Money {
    if (this.currency !== other.currency) throw new Error('Currency mismatch');
    return new Money(this.cents + other.cents, this.currency);
  }
}`,
    },
  },
};

export const cleanArchitectureLesson: Lesson = {
  id: 'clean-architecture',
  moduleId: 'architecture',
  orderInModule: 7,
  title: 'Clean Architecture (Hexagonal)',
  subtitle: 'Keeping core business rules 100% independent of frameworks, HTTP routers, and databases.',
  duration: '10 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'The Dependency Rule (outer layers depend on inner domain, never reverse)',
    'Ports (interfaces) & Adapters (Postgres, Express, Redis)',
    'Fast, DB-free unit testing of core business logic',
  ],
  steps: [
    {
      id: 'ca-1',
      stepNumber: 1,
      shortLabel: 'Dependency Rule',
      phase: 'PATTERN',
      title: 'Dependencies point inward toward the Domain',
      description:
        'Your core Use Case (`PlaceOrder`) defines a `OrderRepository` interface (Port). PostgreSQL and Express live in the outer Adapter layer and implement that interface — so you can swap Postgres or test in milliseconds with an in-memory mock!',
      keyIdea: 'Frameworks, databases, and UIs are replaceable details; your business rules are the core asset.',
      calloutBanner: 'HTTP / Postgres (Outer Adapters) ---> Use Cases ---> Domain Entities (Core)',
      metrics: [
        { label: 'DOMAIN COUPLING', value: 'zero', tone: 'good' },
        { label: 'UNIT TEST SPEED', value: 'milliseconds', tone: 'good' },
        { label: 'DB SWAP', value: '1 adapter', tone: 'good' },
      ],
      nodes: [
        { id: 'http', label: 'HTTP / REST', sublabel: 'Outer Adapter', x: 145, y: 145, shape: 'gateway', tone: 'peach', detail: 'Translates HTTP JSON to UseCase input.' },
        { id: 'db', label: 'Postgres Repo', sublabel: 'Outer Adapter', x: 145, y: 285, shape: 'database', tone: 'lavender', detail: 'Implements OrderRepository port.' },
        { id: 'uc', label: 'Use Cases', sublabel: 'PlaceOrder', x: 350, y: 215, shape: 'box', tone: 'blue', detail: 'Orchestrates domain rules via interfaces.' },
        { id: 'dom', label: 'Domain Core', sublabel: 'Pure TS/Go', x: 540, y: 215, shape: 'cache', tone: 'green', highlight: true, detail: 'Zero imports from Express, Prisma, or AWS.' },
      ],
      edges: [
        { id: 'e1', from: 'http', to: 'uc', packetType: 'request', label: 'calls' },
        { id: 'e2', from: 'db', to: 'uc', packetType: 'response', dashed: true, label: 'implements' },
        { id: 'e3', from: 'uc', to: 'dom', packetType: 'response', label: 'uses' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Clean Architecture (closely related to Hexagonal / Ports & Adapters) organizes code into concentric layers governed by the Dependency Rule: source code dependencies may only point inward. Core business Entities and Use Cases define abstract Ports (interfaces) and have zero imports from outer frameworks, HTTP servers, or database drivers.\n\nThink of Clean Architecture like a universal USB-C port on a laptop: the laptop’s internal brain (Domain Core) doesn’t care whether you plug in a Samsung monitor, a Sony mouse, or a Kingston drive (Adapters) — as long as they fit the standard USB-C Port (Interface), you can swap hardware anytime without rebuilding the laptop!',
    coreMechanics: [
      'Inner Core (Entities & Use Cases): Pure business rules with zero framework imports.',
      'Ports (Interfaces): `interface PaymentGateway { charge(amount): Promise<Receipt> }` owned by the Use Case layer.',
      'Adapters (Outer Layer): Concrete Express controllers, Stripe SDK clients, and Postgres repositories.',
    ],
    whenToUse: [
      'Use Clean Architecture for long-lived backend services with nontrivial business rules, multiple entry points (HTTP + Queue + CLI), or strict unit testing.',
    ],
    whenToAvoid: [
      'Avoid creating 5 layers of boilerplate interfaces for a simple 2-endpoint CRUD microservice.',
    ],
    tradeoffs: [
      {
        aspect: 'Testability vs Boilerplate',
        pros: 'Core logic tests run in 5 ms without Docker/DB, and migrating ORMs or web frameworks is painless.',
        cons: 'More files, DTO mappings, and interfaces upfront compared to putting SQL directly in route handlers.',
      },
    ],
    realWorldCase: {
      company: 'Monzo / Modern Fintech Backends',
      system: 'Hexagonal Services with Pure Domain Testing',
      scaleMetrics: ['Hundreds of Go/TS services', '100% isolated unit tests', 'Zero vendor lock-in'],
      problem:
        'Coupling core banking rules directly to third-party card processors and specific SQL libraries made testing slow and migrations risky.',
      solution:
        'Core ledger use cases depend only on Go/TS interfaces; concrete database and card-network adapters sit at the outer edge.',
      outcome:
        'Fast, deterministic unit tests for financial rules and painless provider swaps.',
      codeTitle: 'ports-and-adapters.ts — Clean Use Case with Port Interface',
      codeLanguage: 'typescript',
      codeSnippet: `// Port (defined in Use Case layer — zero DB imports)
export interface OrderRepo {
  save(order: { id: string; totalCents: number }): Promise<void>;
}

// Use Case depends ONLY on the Port interface
export class CreateOrderUseCase {
  constructor(private repo: OrderRepo) {}

  async execute(totalCents: number) {
    if (totalCents <= 0) throw new Error('Total must be positive');
    const order = { id: crypto.randomUUID(), totalCents };
    await this.repo.save(order);
    return order;
  }
}`,
    },
  },
};
