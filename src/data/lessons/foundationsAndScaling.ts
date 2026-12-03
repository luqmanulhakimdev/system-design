import type { Lesson } from '../../types/curriculum';

export const sqlVsNosqlLesson: Lesson = {
  id: 'sql-vs-nosql',
  moduleId: 'data-storage',
  orderInModule: 1,
  title: 'SQL vs NoSQL Selection',
  subtitle: 'Choosing between relational ACID guarantees and horizontal document/wide-column scale.',
  duration: '9 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'Relational schemas & ACID transactions',
    'Document, Key-Value, and Wide-Column models',
    'Access-pattern-driven NoSQL modeling',
  ],
  steps: [
    {
      id: 'sn-1',
      stepNumber: 1,
      shortLabel: 'Compare',
      phase: 'TRADE-OFF',
      title: 'Structured relations vs flexible scale',
      description:
        'SQL databases (PostgreSQL, MySQL) enforce schemas and multi-table ACID transactions. NoSQL stores (DynamoDB, MongoDB, Cassandra) trade complex JOINs for horizontal write scaling and flexible schemas.',
      keyIdea: 'Default to PostgreSQL unless you have a proven scale or data-model reason to pick NoSQL.',
      calloutBanner: 'SQL: ad-hoc queries & ACID · NoSQL: known access patterns & scale',
      metrics: [
        { label: 'SQL STRENGTH', value: 'ACID + JOINs', tone: 'good' },
        { label: 'NOSQL STRENGTH', value: 'horizontal scale', tone: 'good' },
        { label: 'DEFAULT PICK', value: 'PostgreSQL', tone: 'default' },
      ],
      nodes: [
        { id: 'app', label: 'Application', x: 165, y: 215, shape: 'box', tone: 'peach', detail: 'Routes transactional vs high-volume telemetry writes.' },
        { id: 'sql', label: 'PostgreSQL', sublabel: 'ACID / Billing', x: 485, y: 135, shape: 'database', tone: 'lavender', detail: 'Stores users, orders, and financial ledger.' },
        { id: 'nosql', label: 'Cassandra', sublabel: 'Time-series / Logs', x: 485, y: 295, shape: 'database', tone: 'green', detail: 'Ingests millions of events/sec.' },
      ],
      edges: [
        { id: 'e1', from: 'app', to: 'sql', packetType: 'response', label: 'ACID' },
        { id: 'e2', from: 'app', to: 'nosql', packetType: 'request', label: 'high-write' },
      ],
    },
  ],
  documentation: {
    explanation:
      'SQL vs NoSQL is the choice between two main database styles. SQL (relational) stores data in structured tables with strict columns and relationships, ideal for transactions that require high accuracy. NoSQL (non-relational) stores data as flexible documents or key-value pairs to handle massive write speeds and changing schemas.\n\nThink of SQL like a neat office filing cabinet where every folder follows the exact same form and links by ID number. NoSQL is like a giant flexible storage bin where you can toss in millions of notes quickly without requiring every note to share the same layout.',
    coreMechanics: [
      'SQL (RDBMS): Normalized tables, foreign keys, B-Tree indexes, and ACID transactions.',
      'Key-Value / Document (Redis, MongoDB, DynamoDB): Fast O(1) key lookups and nested JSON documents.',
      'Wide-Column (Cassandra, ScyllaDB): Log-structured merge trees (LSM) optimized for massive append-heavy writes.',
    ],
    whenToUse: [
      'Use SQL for 90% of apps: user accounts, payments, inventory, and reporting.',
      'Use NoSQL for IoT telemetry, real-time leaderboards, session stores, and massive append-only chat logs.',
    ],
    whenToAvoid: [
      'Avoid NoSQL if your product requires frequent ad-hoc filtering across many fields or multi-entity transactions.',
    ],
    tradeoffs: [
      {
        aspect: 'Schema Flexibility',
        pros: 'NoSQL allows rapid iteration without ALTER TABLE locks.',
        cons: 'Schema enforcement shifts into application code, risking dirty data.',
      },
    ],
    realWorldCase: {
      company: 'Uber',
      system: 'Docstore (MySQL) + Cassandra Polyglot Architecture',
      scaleMetrics: ['28M+ trips/day', 'Petabytes of GPS pings', 'Multi-region'],
      problem:
        'Financial trip receipts needed strict relational integrity, whereas millions of real-time driver GPS pings per second would melt a single SQL cluster.',
      solution:
        'Uber uses relational storage for trip ledgers and billing, while routing high-frequency GPS telemetry and time-series metrics to distributed NoSQL/columnar stores.',
      outcome:
        'Zero lost trip payments alongside real-time driver ETA tracking worldwide.',
      codeTitle: 'repository-pattern.ts — Abstracting SQL & NoSQL Behind Clean Interfaces',
      codeLanguage: 'typescript',
      codeSnippet: `export interface OrderRecord {
  id: string;
  userId: string;
  totalCents: number;
}

// Transactional store interface (backed by PostgreSQL)
export interface OrderRepository {
  createWithLedger(order: OrderRecord): Promise<void>;
}

// High-throughput telemetry store (backed by DynamoDB / Cassandra)
export interface TelemetryStore {
  appendLocationPing(driverId: string, lat: number, lng: number, ts: number): Promise<void>;
}`,
    },
  },
};

export const readReplicasLesson: Lesson = {
  id: 'read-replicas',
  moduleId: 'data-storage',
  orderInModule: 2,
  title: 'Read Replicas & Replication Lag',
  subtitle: 'Scaling read-heavy databases while handling asynchronous replication delay.',
  duration: '9 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Primary-Replica asynchronous replication',
    'Read-your-own-writes consistency',
    'Handling replica failover',
  ],
  steps: [
    {
      id: 'rr-1',
      stepNumber: 1,
      shortLabel: 'Split Reads',
      phase: 'PATTERN',
      title: 'Offloading SELECTs to replicas',
      description:
        'Most apps are 80–95% reads. Route all `INSERT`/`UPDATE` writes to the Primary DB, and spread `SELECT` queries across Read Replicas fed by the primary’s Write-Ahead Log (WAL).',
      keyIdea: 'Read replicas scale reads effortlessly, but they do NOT scale writes — every replica still replays every write.',
      calloutBanner: 'Writes -> Primary · Reads -> Replicas (10-50ms lag)',
      metrics: [
        { label: 'READ CAPACITY', value: '3x', tone: 'good' },
        { label: 'REPLICATION LAG', value: '15 ms', tone: 'warn' },
        { label: 'WRITE CAPACITY', value: '1x', tone: 'default' },
      ],
      nodes: [
        { id: 'app', label: 'App Servers', x: 150, y: 215, shape: 'box', tone: 'peach', detail: 'Separates write pool from read pool.' },
        { id: 'primary', label: 'Primary DB', sublabel: 'Reads + Writes', x: 365, y: 130, shape: 'database', tone: 'lavender', highlight: true, detail: 'Streams WAL changes to replicas.' },
        { id: 'rep1', label: 'Replica 1', sublabel: 'SELECT only', x: 535, y: 215, shape: 'database', tone: 'green', detail: 'Serves dashboard & catalog reads.' },
        { id: 'rep2', label: 'Replica 2', sublabel: 'SELECT only', x: 535, y: 315, shape: 'database', tone: 'green', detail: 'Serves analytics reads.' },
      ],
      edges: [
        { id: 'e1', from: 'app', to: 'primary', packetType: 'request', label: 'WRITE' },
        { id: 'e2', from: 'app', to: 'rep1', packetType: 'response', label: 'READ' },
        { id: 'e3', from: 'primary', to: 'rep1', packetType: 'response', dashed: true, label: 'WAL' },
        { id: 'e4', from: 'primary', to: 'rep2', packetType: 'response', dashed: true, label: 'WAL' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Read Replicas copy data from one writable Primary database to one or more read-only Replica databases. The Primary handles all writes (inserts, updates, deletes), while Replicas serve read queries so the main database does not get bogged down.\n\nThink of an author writing one master manuscript (Primary) and printing 5 photocopies (Read Replicas) so 500 readers can read at the same time without interrupting the author. Because copying takes a split second, a reader might occasionally see a page from a moment ago.',
    coreMechanics: [
      'WAL Streaming: Primary streams binary log / WAL entries to replicas.',
      'Read-Your-Own-Writes: After a user updates their profile, route their reads to Primary for ~2 seconds so they don’t see stale data.',
    ],
    whenToUse: [
      'Use Read Replicas when CPU on your primary DB is saturated by `SELECT` queries.',
    ],
    whenToAvoid: [
      'Avoid Read Replicas if your bottleneck is `INSERT`/`UPDATE` write throughput — use sharding or queuing instead.',
    ],
    tradeoffs: [
      {
        aspect: 'Async vs Sync Replication',
        pros: 'Async keeps write latency low.',
        cons: 'Async risks losing the last few milliseconds of writes on sudden primary crash.',
      },
    ],
    realWorldCase: {
      company: 'GitHub',
      system: 'MySQL Read Replicas with Sticky Primary Reads',
      scaleMetrics: ['100M+ developers', 'Thousands of QPS', 'Zero stale post-edit UI'],
      problem:
        'After a developer created a Pull Request, an immediate redirect to the PR page sometimes hit a lagging replica and returned a 404.',
      solution:
        'GitHub tracks the last write timestamp/LSN in the user session and pins that user’s reads to the Primary until replicas catch up.',
      outcome:
        'Scaled reads horizontally across dozens of replicas without confusing users with disappearing writes.',
      codeTitle: 'read-replica-router.ts — Read-Your-Own-Writes Session Pinning',
      codeLanguage: 'typescript',
      codeSnippet: `export class ReplicaRouter {
  private lastWriteByUser = new Map<string, number>();

  markWrite(userId: string): void {
    this.lastWriteByUser.set(userId, Date.now());
  }

  pickTarget(userId: string, replicas: string[], primary: string): string {
    const lastWrite = this.lastWriteByUser.get(userId) ?? 0;
    // Pin user to Primary for 2 seconds after their own write
    if (Date.now() - lastWrite < 2000 || replicas.length === 0) {
      return primary;
    }
    return replicas[Math.floor(Math.random() * replicas.length)];
  }
}`,
    },
  },
};

export const messageQueuesLesson: Lesson = {
  id: 'message-queues',
  moduleId: 'communication',
  orderInModule: 1,
  title: 'Message Queues & Pub/Sub',
  subtitle: 'Decoupling producers from consumers and smoothing out massive traffic spikes.',
  duration: '11 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Point-to-point queues vs Pub/Sub topics',
    'Load leveling and backpressure',
    'At-least-once delivery & idempotency',
  ],
  steps: [
    {
      id: 'mq-1',
      stepNumber: 1,
      shortLabel: 'Buffer Spikes',
      phase: 'PATTERN',
      title: 'Asynchronous load leveling',
      description:
        'Instead of making the user wait 8 seconds for video encoding or email delivery, the API pushes a job onto a queue (SQS / RabbitMQ / Kafka) and returns `202 Accepted` in 15 ms. Workers drain the queue at their own pace.',
      keyIdea: 'Queues absorb 10x traffic spikes without crashing downstream databases or third-party APIs.',
      calloutBanner: 'API -> Queue (15 ms) -> Workers drain steadily',
      metrics: [
        { label: 'API LATENCY', value: '15 ms', tone: 'good' },
        { label: 'SPIKE BUFFER', value: '100k jobs', tone: 'good' },
        { label: 'DELIVERY', value: 'at-least-once', tone: 'warn' },
      ],
      nodes: [
        { id: 'api', label: 'API Server', x: 150, y: 215, shape: 'box', tone: 'peach', detail: 'Enqueues job and returns 202 Accepted.' },
        { id: 'q', label: 'Message Queue', sublabel: 'Kafka / SQS', x: 350, y: 215, shape: 'queue', tone: 'yellow', highlight: true, detail: 'Durable buffer decoupling producer and consumer.' },
        { id: 'w1', label: 'Worker 1', x: 540, y: 145, shape: 'box', tone: 'green', detail: 'Processes jobs idempotently.' },
        { id: 'w2', label: 'Worker 2', x: 540, y: 285, shape: 'box', tone: 'green', detail: 'Auto-scales based on queue depth.' },
      ],
      edges: [
        { id: 'e1', from: 'api', to: 'q', packetType: 'request' },
        { id: 'e2', from: 'q', to: 'w1', packetType: 'response' },
        { id: 'e3', from: 'q', to: 'w2', packetType: 'response' },
      ],
    },
  ],
  documentation: {
    explanation:
      'A Message Queue is an asynchronous communication mechanism between apps or services that temporarily holds messages in a queue until a receiver is ready to process them. The sender and receiver do not need to be active or respond at the same time.\n\nThink of ordering photos at a busy studio: instead of making you wait 15 minutes at the counter, the cashier puts your order on a ticket board and hands you a receipt in 10 seconds. The print worker processes orders one by one at a steady pace without blocking the cashier.',
    coreMechanics: [
      'Point-to-Point Queue (SQS, RabbitMQ): Each message is processed by exactly one worker.',
      'Pub/Sub Log (Kafka, SNS): Multiple independent consumer groups can read the same event stream.',
      'Dead-Letter Queue (DLQ): Poison messages that fail N retries move to a DLQ for inspection without blocking healthy jobs.',
    ],
    whenToUse: [
      'Use queues for slow background work (emails, PDFs, webhooks, video transcoding) and cross-service event propagation.',
    ],
    whenToAvoid: [
      'Avoid queues when the user needs an immediate synchronous answer (e.g., login validation).',
    ],
    tradeoffs: [
      {
        aspect: 'At-Least-Once Delivery',
        pros: 'Guarantees no job is lost even if a worker crashes mid-flight.',
        cons: 'Workers MUST be idempotent because duplicate deliveries will happen.',
      },
    ],
    realWorldCase: {
      company: 'Stripe',
      system: 'Idempotent Webhook & Payout Queueing',
      scaleMetrics: ['Billions of events/day', 'Strict idempotency', 'Exponential backoff'],
      problem:
        'Merchant webhook endpoints frequently go down or time out. Processing them synchronously during a card charge would break checkout.',
      solution:
        'Stripe enqueues webhook events into durable queues with exponential backoff retries, Dead-Letter Queues, and deterministic `event_id` keys.',
      outcome:
        'Checkout stays sub-second even when thousands of merchant servers are unreachable.',
      codeTitle: 'idempotent-consumer.ts — Safe At-Least-Once Worker',
      codeLanguage: 'typescript',
      codeSnippet: `export async function processEventIdempotently(
  eventId: string,
  processedStore: Set<string>,
  handler: () => Promise<void>
): Promise<'processed' | 'duplicate'> {
  if (processedStore.has(eventId)) {
    return 'duplicate'; // Safe no-op on redelivery
  }
  await handler();
  processedStore.add(eventId);
  return 'processed';
}`,
    },
  },
};

export const rateLimitingLesson: Lesson = {
  id: 'rate-limiting',
  moduleId: 'reliability',
  orderInModule: 1,
  title: 'Rate Limiting Algorithms',
  subtitle: 'Protecting APIs from abuse, bots, and noisy neighbors using Token Bucket & Sliding Window.',
  duration: '10 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Token Bucket vs Leaky Bucket vs Sliding Window',
    'Distributed rate limiting with Redis Lua scripts',
    '429 Too Many Requests & Retry-After headers',
  ],
  steps: [
    {
      id: 'rl-1',
      stepNumber: 1,
      shortLabel: 'Token Bucket',
      phase: 'PATTERN',
      title: 'Allowing bursts while capping average rate',
      description:
        'Each user gets a bucket holding up to `B` tokens, refilled at `R` tokens/sec. Normal traffic sails through; sudden bursts are allowed up to `B`, and abusive floods get rejected with HTTP `429`.',
      keyIdea: 'Token Bucket is the industry standard because it allows legitimate short bursts without penalizing users.',
      calloutBanner: 'HTTP 429 + Retry-After: 12s',
      metrics: [
        { label: 'CHECK LATENCY', value: '< 1 ms (Redis)', tone: 'good' },
        { label: 'BURST SUPPORT', value: 'yes', tone: 'good' },
        { label: 'ABUSE BLOCKED', value: '429', tone: 'bad' },
      ],
      nodes: [
        { id: 'users', label: 'API Clients', x: 145, y: 215, shape: 'users', tone: 'neutral', detail: 'Mix of normal users and scraper bots.' },
        { id: 'gw', label: 'Rate Limiter', sublabel: 'Token Bucket', x: 345, y: 215, shape: 'gateway', tone: 'blue', highlight: true, detail: 'Checks atomic Redis token count.' },
        { id: 'api', label: 'Backend API', x: 540, y: 145, shape: 'box', tone: 'green', detail: 'Receives clean, bounded traffic.' },
        { id: 'blocked', label: '429 Rejected', x: 540, y: 290, shape: 'box', tone: 'red', detail: 'Scraper dropped before hitting DB.' },
      ],
      edges: [
        { id: 'e1', from: 'users', to: 'gw', packetType: 'request' },
        { id: 'e2', from: 'gw', to: 'api', packetType: 'response' },
        { id: 'e3', from: 'gw', to: 'blocked', packetType: 'failed', dashed: true },
      ],
    },
  ],
  documentation: {
    explanation:
      'Rate Limiting restricts how many requests a single user, IP address, or API key can send within a time window (for example, 100 requests per minute). Its goal is to protect backend servers from spam, bots, abuse, and sudden traffic spikes.\n\nThink of a theme park ride pass that refills 10 tickets every minute. Regular visitors ride smoothly, but if a bot tries to rush the gate 1,000 times in one second, its tickets run out immediately and the gate rejects it with HTTP 429 (Too Many Requests).',
    coreMechanics: [
      'Token Bucket: Refills at steady rate; supports bursts up to bucket capacity.',
      'Sliding Window Log/Counter: Eliminates boundary-spike bugs of Fixed Window counters.',
      'Atomic Redis Execution: Use Redis Lua scripts or `INCR`+`EXPIRE` so concurrent servers don’t race.',
    ],
    whenToUse: [
      'Enforce rate limits on every public API, login endpoint, and expensive AI/search endpoint.',
    ],
    whenToAvoid: [
      'Avoid hard-failing internal health checks or critical billing webhooks behind user rate limits.',
    ],
    tradeoffs: [
      {
        aspect: 'Accuracy vs Memory',
        pros: 'Sliding Window Log is 100% exact.',
        cons: 'Storing every timestamp uses more Redis RAM than Token Bucket (2 numbers per key).',
      },
    ],
    realWorldCase: {
      company: 'Stripe',
      system: 'Distributed Token Bucket API Rate Limiter',
      scaleMetrics: ['100k+ req/sec', 'Per-merchant quotas', 'Redis-backed'],
      problem:
        'A buggy merchant script in an infinite loop could accidentally flood Stripe’s shared API fleet and degrade other merchants.',
      solution:
        'Stripe enforces multi-tier Token Bucket rate limiters in Redis (per-API-key, per-IP, and concurrency limiters) at the edge.',
      outcome:
        'Isolated noisy-neighbor spikes cleanly while returning clear `429` + `Retry-After` guidance.',
      codeTitle: 'token-bucket.ts — Production Token Bucket Rate Limiter',
      codeLanguage: 'typescript',
      codeSnippet: `export class TokenBucketLimiter {
  private buckets = new Map<string, { tokens: number; lastRefill: number }>();

  constructor(private capacity: number, private refillPerSec: number) {}

  allow(key: string, now = Date.now()): boolean {
    const bucket = this.buckets.get(key) ?? { tokens: this.capacity, lastRefill: now };
    const elapsedSec = (now - bucket.lastRefill) / 1000;
    bucket.tokens = Math.min(this.capacity, bucket.tokens + elapsedSec * this.refillPerSec);
    bucket.lastRefill = now;

    if (bucket.tokens < 1) {
      this.buckets.set(key, bucket);
      return false; // Return HTTP 429
    }

    bucket.tokens -= 1;
    this.buckets.set(key, bucket);
    return true;
  }
}`,
    },
  },
};

export const circuitBreakerLesson: Lesson = {
  id: 'circuit-breaker',
  moduleId: 'reliability',
  orderInModule: 2,
  title: 'Circuit Breaker & Retries',
  subtitle: 'Stopping cascading failures when a downstream dependency slows down or crashes.',
  duration: '9 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Closed, Open, and Half-Open states',
    'Exponential backoff with full jitter',
    'Fallback responses & graceful degradation',
  ],
  steps: [
    {
      id: 'cb-1',
      stepNumber: 1,
      shortLabel: 'Trip Open',
      phase: 'PATTERN',
      title: 'Fail fast instead of exhausting threads',
      description:
        'When Recommendations Service starts timing out (50% error rate), the Circuit Breaker trips OPEN. Requests immediately return a cached fallback in 1 ms instead of waiting 5 seconds and exhausting thread pools.',
      keyIdea: 'Retrying a dying service without a circuit breaker creates a retry storm that kills it faster.',
      calloutBanner: 'CLOSED -> OPEN (fail fast) -> HALF-OPEN (probe)',
      metrics: [
        { label: 'BREAKER STATE', value: 'OPEN', tone: 'bad' },
        { label: 'THREAD POOL', value: 'protected', tone: 'good' },
        { label: 'FALLBACK', value: '1 ms', tone: 'good' },
      ],
      nodes: [
        { id: 'app', label: 'Storefront', x: 155, y: 215, shape: 'box', tone: 'peach', detail: 'Protected by Circuit Breaker.' },
        { id: 'cb', label: 'Circuit Breaker', sublabel: 'OPEN', x: 350, y: 215, shape: 'gateway', tone: 'yellow', highlight: true, detail: 'Short-circuits calls and returns fallback.' },
        { id: 'down', label: 'Recs Service', sublabel: '500 / Timeout', x: 540, y: 215, shape: 'box', tone: 'red', dimmed: true, detail: 'Given breathing room to recover.' },
      ],
      edges: [
        { id: 'e1', from: 'app', to: 'cb', packetType: 'response' },
        { id: 'e2', from: 'cb', to: 'down', packetType: 'failed', dashed: true },
      ],
    },
  ],
  documentation: {
    explanation:
      'A Circuit Breaker is a safety switch that temporarily stops calling a failing or slow downstream service and immediately returns a fallback response instead. This prevents one broken service from causing a chain reaction that brings down the entire system.\n\nThink of a circuit breaker in your home electrical panel: if a short circuit happens in the kitchen, the breaker trips open in a fraction of a second so the whole house does not catch fire. In software, if the Recommendations service is down, the breaker shows a fallback list so the storefront still loads fast.',
    coreMechanics: [
      'Closed: Normal traffic flows; failures are counted in a sliding window.',
      'Open: Calls fail immediately without touching the network.',
      'Half-Open: After a cooldown, a few probe requests are allowed; if they succeed, the circuit closes.',
    ],
    whenToUse: [
      'Wrap every synchronous network call to external APIs or non-critical internal microservices.',
    ],
    whenToAvoid: [
      'Avoid wrapping local in-memory operations or idempotent fire-and-forget queues.',
    ],
    tradeoffs: [
      {
        aspect: 'Fail-Fast vs Retry',
        pros: 'Prevents thread-pool exhaustion and cascading outages.',
        cons: 'Requires designing sensible fallback UX (e.g., generic popular items instead of personalized recs).',
      },
    ],
    realWorldCase: {
      company: 'Netflix',
      system: 'Hystrix / Resilience4j Fault Isolation',
      scaleMetrics: ['100+ microservices', 'Graceful degradation', 'Zero cascade outages'],
      problem:
        'A single slow personalization service could tie up every Tomcat thread in the API gateway, taking down video playback for everyone.',
      solution:
        'Netflix isolated every dependency behind a Circuit Breaker + Bulkhead thread pool with pre-computed fallback responses.',
      outcome:
        'If Recommendations dies, users still stream movies seamlessly with generic trending rows.',
      codeTitle: 'circuit-breaker.ts — 3-State Circuit Breaker',
      codeLanguage: 'typescript',
      codeSnippet: `type State = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

export class CircuitBreaker {
  private state: State = 'CLOSED';
  private failures = 0;
  private openedAt = 0;

  constructor(private threshold = 5, private cooldownMs = 15_000) {}

  async exec<T>(fn: () => Promise<T>, fallback: () => T): Promise<T> {
    if (this.state === 'OPEN') {
      if (Date.now() - this.openedAt > this.cooldownMs) {
        this.state = 'HALF_OPEN';
      } else {
        return fallback();
      }
    }

    try {
      const res = await fn();
      this.failures = 0;
      this.state = 'CLOSED';
      return res;
    } catch {
      this.failures++;
      if (this.failures >= this.threshold) {
        this.state = 'OPEN';
        this.openedAt = Date.now();
      }
      return fallback();
    }
  }
}`,
    },
  },
};
