import type { Lesson } from '../../types/curriculum';

export const latencyThroughputLesson: Lesson = {
  id: 'latency-throughput',
  moduleId: 'foundations',
  orderInModule: 1,
  title: 'Latency & Throughput',
  subtitle: 'How fast a single request finishes vs how many requests your system can handle at the same time.',
  duration: '8 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'Difference between Latency (speed) and Throughput (volume)',
    'Why high traffic increases latency (queuing delay)',
    'P50 vs P95 vs P99 tail latency',
  ],
  steps: [
    {
      id: 'lt-1',
      stepNumber: 1,
      shortLabel: 'Single Car',
      phase: 'SETUP',
      title: 'Latency = travel time for 1 request',
      description:
        'Imagine a highway. Latency is how many minutes it takes 1 car to drive from home to the office (e.g., 20 ms). Throughput is how many cars can pass the toll gate every second (e.g., 5,000 req/sec).',
      keyIdea: 'A fast road (low latency) can still have low capacity (one lane), and a wide road (high throughput) can still be slow if it is very long.',
      calloutBanner: '1 Request = 20 ms (Latency) · 5,000 req/s (Throughput)',
      metrics: [
        { label: 'LATENCY (P50)', value: '20 ms', tone: 'good' },
        { label: 'THROUGHPUT', value: '500 req/s', tone: 'default' },
        { label: 'QUEUE WAIT', value: '0 ms', tone: 'good' },
      ],
      nodes: [
        { id: 'user', label: '1 User', x: 150, y: 215, shape: 'users', tone: 'neutral', detail: 'Sends a single request on an empty road.' },
        { id: 'api', label: 'App Server', sublabel: '10% CPU', x: 350, y: 215, shape: 'box', tone: 'green', detail: 'Processes immediately with zero waiting.' },
        { id: 'db', label: 'Database', x: 540, y: 215, shape: 'database', tone: 'lavender', detail: 'Responds in 5 ms.' },
      ],
      edges: [
        { id: 'e1', from: 'user', to: 'api', packetType: 'request', label: '10 ms' },
        { id: 'e2', from: 'api', to: 'db', packetType: 'response', label: '10 ms' },
      ],
    },
    {
      id: 'lt-2',
      stepNumber: 2,
      shortLabel: 'Traffic Jam',
      phase: 'PROBLEM',
      title: 'When throughput maxes out, latency spikes',
      description:
        'When 20,000 users arrive at once on a 1-lane server, requests pile up in a waiting line. Even if processing takes 20 ms, waiting in line adds 1,500 ms!',
      keyIdea: 'Always measure P95 and P99 latency (the slowest 5% and 1% of users), not just the average — averages hide traffic jams.',
      calloutBanner: 'Saturated server -> Queuing delay explodes latency',
      metrics: [
        { label: 'LATENCY (P99)', value: '1,520 ms', tone: 'bad' },
        { label: 'THROUGHPUT', value: 'maxed out', tone: 'warn' },
        { label: 'QUEUE WAIT', value: '1,500 ms', tone: 'bad' },
      ],
      nodes: [
        { id: 'user', label: '20k Users', x: 150, y: 215, shape: 'users', tone: 'neutral', detail: 'Requests pile up waiting for a free worker.' },
        { id: 'api', label: 'App Server', sublabel: '100% CPU', x: 350, y: 215, shape: 'box', tone: 'red', highlight: true, detail: 'Saturated — queue grows every second.' },
        { id: 'db', label: 'Database', x: 540, y: 215, shape: 'database', tone: 'lavender', detail: 'Waiting on slow connections.' },
      ],
      edges: [
        { id: 'e1', from: 'user', to: 'api', packetType: 'failed', label: 'queued' },
        { id: 'e2', from: 'api', to: 'db', packetType: 'request', dashed: true },
      ],
    },
  ],
  documentation: {
    explanation:
      'Latency measures the round-trip duration (in ms/µs) for a single request from client dispatch to response receipt, whereas Throughput (RPS/QPS) measures the total number of requests a system completes per unit time. As concurrency approaches saturation, queuing theory (Little’s Law: L = λW) dictates that wait time grows non-linearly, spiking P95/P99 tail latency.\n\nThink of a coffee shop: Latency is how long it takes to make ONE cup of coffee from order to handoff (say, 2 minutes). Throughput is how many cups the shop can serve per hour (say, 120 cups). If 50 people walk in at once and there is only 1 barista, the coffee still takes 2 minutes to make, but your wait time (latency) jumps to 30 minutes!',
    coreMechanics: [
      'Latency: The round-trip time for a single request to travel, be processed, and return.',
      'Throughput (RPS / QPS): Total number of requests a system successfully finishes per second.',
      'Percentiles (P50, P95, P99): P99 = 200 ms means 99 out of 100 requests finish within 200 ms.',
    ],
    whenToUse: [
      'Optimize Latency for interactive user actions (login, search autocomplete, page loads).',
      'Optimize Throughput for background batch jobs (sending 1M emails, video encoding).',
    ],
    whenToAvoid: [
      'Never rely on "average latency" in dashboards — 1% of users waiting 10 seconds can ruin checkout conversion.',
    ],
    tradeoffs: [
      {
        aspect: 'Batching vs Speed',
        pros: 'Grouping 100 database inserts into 1 batch dramatically boosts throughput.',
        cons: 'Waiting to fill a batch adds delay (latency) for the first item in the batch.',
      },
    ],
    realWorldCase: {
      company: 'Google Search',
      system: 'Tail-Latency Hedged Requests',
      scaleMetrics: ['8.5B+ searches/day', '< 200 ms P99', 'Thousands of leaf servers'],
      problem:
        'A single search fans out to 100+ servers. If just ONE server is slow (garbage collection or noisy neighbor), the entire search page waits for that slowest 1%.',
      solution:
        'Google uses "Hedged Requests": if a replica does not reply within 10 ms, the parent sends the same read to a second replica and takes whichever answers first.',
      outcome:
        'Cut P99 tail latency by over 50% with only ~2% extra backend traffic.',
      codeTitle: 'percentile-tracker.ts — Computing P50, P95 & P99 Latency',
      codeLanguage: 'typescript',
      codeSnippet: `export function getLatencyPercentiles(samplesMs: number[]) {
  const sorted = [...samplesMs].sort((a, b) => a - b);
  const pick = (p: number) => sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))] ?? 0;

  return {
    p50: pick(50),
    p95: pick(95),
    p99: pick(99),
  };
}`,
    },
  },
};

export const statelessServicesLesson: Lesson = {
  id: 'stateless-services',
  moduleId: 'scaling',
  orderInModule: 2,
  title: 'Stateless Services',
  subtitle: 'Why keeping user state out of your app server RAM is the secret to effortless horizontal scaling.',
  duration: '9 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'Stateful vs Stateless server memory',
    'Moving sessions to Redis and files to S3',
    'Zero-downtime deploys and auto-scaling',
  ],
  steps: [
    {
      id: 'ss-1',
      stepNumber: 1,
      shortLabel: 'Stateful Trap',
      phase: 'PROBLEM',
      title: 'Why storing sessions in server RAM breaks',
      description:
        'If Server 1 saves "User is logged in" in its own local RAM, and the next click goes to Server 2, Server 2 has no idea who the user is and logs them out!',
      keyIdea: 'Stateful servers cannot be easily restarted or auto-scaled without dropping active users.',
      calloutBanner: 'Login on Server 1 -> Next request on Server 2 = Logged out!',
      metrics: [
        { label: 'AUTO-SCALE', value: 'broken', tone: 'bad' },
        { label: 'DEPLOY IMPACT', value: 'users logged out', tone: 'bad' },
        { label: 'STICKY SESSIONS', value: 'fragile', tone: 'warn' },
      ],
      nodes: [
        { id: 'user', label: 'User', x: 145, y: 215, shape: 'users', tone: 'neutral', detail: 'Second request hits a different server.' },
        { id: 's1', label: 'Server 1', sublabel: 'has session', x: 430, y: 135, shape: 'box', tone: 'peach', detail: 'Session stuck inside Server 1 RAM.' },
        { id: 's2', label: 'Server 2', sublabel: '401 Unauthorized', x: 430, y: 295, shape: 'box', tone: 'red', highlight: true, detail: 'Does not have User session!' },
      ],
      edges: [
        { id: 'e1', from: 'user', to: 's1', packetType: 'response', label: 'req 1' },
        { id: 'e2', from: 'user', to: 's2', packetType: 'failed', label: 'req 2' },
      ],
    },
    {
      id: 'ss-2',
      stepNumber: 2,
      shortLabel: 'Stateless',
      phase: 'PATTERN',
      title: 'Externalize state to Redis & Object Storage',
      description:
        'Store sessions in a shared Redis store (or stateless JWTs) and uploaded files in S3. Now ANY server can handle ANY request, and you can add or kill servers anytime.',
      keyIdea: 'Treat app servers like replaceable lightbulbs — no precious data should live inside their local disk or RAM.',
      calloutBanner: 'Shared Redis + S3 -> Every server is 100% interchangeable',
      metrics: [
        { label: 'AUTO-SCALE', value: 'instant', tone: 'good' },
        { label: 'DEPLOY IMPACT', value: 'zero', tone: 'good' },
        { label: 'SPOF', value: 'eliminated', tone: 'good' },
      ],
      nodes: [
        { id: 'user', label: 'User', x: 135, y: 215, shape: 'users', tone: 'neutral', detail: 'Any server can serve any request.' },
        { id: 's1', label: 'Server 1', x: 335, y: 135, shape: 'box', tone: 'green', detail: 'Stateless worker.' },
        { id: 's2', label: 'Server 2', x: 335, y: 295, shape: 'box', tone: 'green', detail: 'Stateless worker.' },
        { id: 'redis', label: 'Shared Redis', sublabel: 'Sessions', x: 535, y: 215, shape: 'cache', tone: 'lavender', highlight: true, detail: 'Shared session & state store.' },
      ],
      edges: [
        { id: 'e1', from: 'user', to: 's1', packetType: 'request' },
        { id: 'e2', from: 'user', to: 's2', packetType: 'request' },
        { id: 'e3', from: 's1', to: 'redis', packetType: 'response' },
        { id: 'e4', from: 's2', to: 'redis', packetType: 'response' },
      ],
    },
  ],
  documentation: {
    explanation:
      'A Stateless Service stores zero client-session or application state in local process memory or local disk between requests. All persistent or session state is externalized to shared backing stores (Redis, PostgreSQL, S3), allowing load balancers to route any request to any healthy instance and enabling zero-downtime auto-scaling.\n\nThink of a stateless service like a fast-food cashier who writes every order onto a shared kitchen screen rather than keeping it in their head. If that cashier goes on break and a new cashier steps in, the customer still gets their exact burger without repeating the order.',
    coreMechanics: [
      'Externalized Sessions: Keep login sessions in Redis or signed JWT cookies instead of server memory.',
      'Externalized Files: Upload avatars/PDFs directly to Object Storage (S3/R2) instead of local `/uploads` folders.',
    ],
    whenToUse: [
      'Use stateless architecture for all REST/GraphQL APIs, web backends, and serverless functions.',
    ],
    whenToAvoid: [
      'Only keep state in memory for specialized low-latency actors like multiplayer game rooms or WebSocket gateways (and even then, back them with Redis).',
    ],
    tradeoffs: [
      {
        aspect: 'Network Hop for State',
        pros: 'Unlimited horizontal scaling and zero-downtime rolling deploys.',
        cons: 'Reading session state from Redis adds ~0.5 ms network hop compared to local RAM.',
      },
    ],
    realWorldCase: {
      company: 'Netflix',
      system: 'Stateless Edge & Playback APIs on AWS',
      scaleMetrics: ['100k+ EC2/containers', 'Auto-scaling in seconds', 'Multi-AZ'],
      problem:
        'With thousands of servers spinning up and down every hour, sticky sessions caused uneven load and dropped users whenever an instance terminated.',
      solution:
        'Netflix keeps all API servers completely stateless, storing playback state and user tokens in distributed caches (EVCache) and Cassandra.',
      outcome:
        'Servers can be terminated or auto-scaled anytime without interrupting a single movie stream.',
      codeTitle: 'stateless-session.ts — Redis-Backed Session Middleware',
      codeLanguage: 'typescript',
      codeSnippet: `export interface SessionStore {
  get(sessionId: string): Promise<{ userId: string } | null>;
  set(sessionId: string, data: { userId: string }, ttlSec: number): Promise<void>;
}

export async function authenticateStateless(cookieId: string, store: SessionStore) {
  // Any app server instance reads from the same shared Redis store
  return store.get(cookieId);
}`,
    },
  },
};

export const transactionsIsolationLesson: Lesson = {
  id: 'transactions-isolation',
  moduleId: 'data-storage',
  orderInModule: 6,
  title: 'Transactions & Isolation',
  subtitle: 'Preventing double-spending and race conditions when two users edit the same row at once.',
  duration: '11 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'ACID properties (Atomicity, Consistency, Isolation, Durability)',
    'Race conditions: Dirty Read, Lost Update, Phantom Read',
    'Isolation Levels: Read Committed vs Repeatable Read vs Serializable',
  ],
  steps: [
    {
      id: 'ti-1',
      stepNumber: 1,
      shortLabel: 'Race Condition',
      phase: 'PROBLEM',
      title: 'Two people buying the last concert ticket',
      description:
        'Without proper isolation, Alice and Bob both read `tickets_left = 1` at the exact same millisecond. Both see `1 > 0`, both pay, and `tickets_left` becomes `-1`!',
      keyIdea: 'Reading a balance, checking it in app code, and then writing it back without a lock or atomic update causes Lost Updates.',
      calloutBanner: 'Alice & Bob both read stock=1 -> Oversold!',
      metrics: [
        { label: 'ISOLATION', value: 'none', tone: 'bad' },
        { label: 'OVERSOLD', value: 'yes (-1)', tone: 'bad' },
        { label: 'FIX', value: 'Row Lock / ACID', tone: 'good' },
      ],
      nodes: [
        { id: 'alice', label: 'Alice (Pay)', x: 145, y: 135, shape: 'users', tone: 'neutral', detail: 'Reads stock = 1.' },
        { id: 'bob', label: 'Bob (Pay)', x: 145, y: 295, shape: 'users', tone: 'neutral', detail: 'Also reads stock = 1.' },
        { id: 'db', label: 'Tickets DB', sublabel: 'stock: -1 !', x: 465, y: 215, shape: 'database', tone: 'red', highlight: true, detail: 'Both transactions committed!' },
      ],
      edges: [
        { id: 'e1', from: 'alice', to: 'db', packetType: 'request', label: 'buy 1' },
        { id: 'e2', from: 'bob', to: 'db', packetType: 'failed', label: 'buy 1' },
      ],
    },
    {
      id: 'ti-2',
      stepNumber: 2,
      shortLabel: 'ACID Lock',
      phase: 'PATTERN',
      title: 'Atomic update or SELECT FOR UPDATE',
      description:
        'Wrap the check and decrement in a database transaction using `SELECT ... FOR UPDATE` (pessimistic lock) or `UPDATE tickets SET qty = qty - 1 WHERE qty > 0`. Bob waits or gets a clean "Sold Out".',
      keyIdea: 'Atomicity guarantees all-or-nothing: if payment fails after reserving the ticket, the database rolls back automatically.',
      calloutBanner: 'Alice wins (qty=0) · Bob gets "Sold Out"',
      metrics: [
        { label: 'ACID', value: 'guaranteed', tone: 'good' },
        { label: 'OVERSOLD', value: '0', tone: 'good' },
        { label: 'ROLLBACK', value: 'automatic', tone: 'good' },
      ],
      nodes: [
        { id: 'alice', label: 'Alice (Wins)', x: 145, y: 135, shape: 'users', tone: 'green', detail: 'Acquires row lock, commits qty=0.' },
        { id: 'bob', label: 'Bob (Sold Out)', x: 145, y: 295, shape: 'users', tone: 'red', detail: 'Blocked until Alice commits; sees qty=0.' },
        { id: 'db', label: 'Tickets DB', sublabel: 'ACID Lock', x: 465, y: 215, shape: 'database', tone: 'lavender', highlight: true, detail: 'Serializes conflicting writes safely.' },
      ],
      edges: [
        { id: 'e1', from: 'alice', to: 'db', packetType: 'response', label: '200 OK' },
        { id: 'e2', from: 'bob', to: 'db', packetType: 'failed', label: '409 Sold Out' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Database Transactions group multiple read/write operations into an atomic unit governed by ACID guarantees (Atomicity, Consistency, Isolation, Durability). Isolation levels (Read Committed, Repeatable Read, Serializable) use MVCC snapshots or row-level locks (`SELECT FOR UPDATE`) to prevent concurrency anomalies such as Dirty Reads, Lost Updates, and Phantom Reads.\n\nThink of a database Transaction like a bank transfer: taking $100 from Account A and adding $100 to Account B must happen together (Atomicity) — never half-done if power goes out. Isolation ensures two people using the ATM at the same time cannot withdraw the same $100 twice.',
    coreMechanics: [
      'Atomicity: Either every SQL statement in the transaction succeeds, or all of them roll back.',
      'Read Committed (Postgres default): You never see uncommitted dirty writes from other users.',
      'Optimistic Locking (`version` column) vs Pessimistic Locking (`SELECT FOR UPDATE`).',
    ],
    whenToUse: [
      'Always use ACID transactions for money transfers, inventory deduction, seat booking, and order creation.',
    ],
    whenToAvoid: [
      'Keep transactions short! Never make slow external HTTP calls (like sending an email) while holding a database row lock.',
    ],
    tradeoffs: [
      {
        aspect: 'Strict Isolation vs Speed',
        pros: 'Serializable isolation eliminates every race condition.',
        cons: 'Higher isolation levels cause more lock waits and serialization retries under heavy contention.',
      },
    ],
    realWorldCase: {
      company: 'Stripe / Modern Banks',
      system: 'Double-Entry Ledger with Serializable / Pessimistic Locking',
      scaleMetrics: ['Zero lost cents', 'Idempotent ledger writes', 'ACID Postgres/Spanner'],
      problem:
        'Concurrent refunds, payouts, and charges hitting the same merchant balance at once could corrupt account totals.',
      solution:
        'Stripe models balances as an append-only double-entry ledger inside ACID transactions with strict row ordering to prevent deadlocks.',
      outcome:
        '100% auditable financial accuracy even under thousands of concurrent API calls.',
      codeTitle: 'atomic-inventory.sql — Safe Conditional Decrement',
      codeLanguage: 'sql',
      codeSnippet: `BEGIN;
-- Atomic conditional update prevents overselling without app-level race conditions
UPDATE inventory
SET quantity = quantity - 1
WHERE product_id = 'sku_123' AND quantity > 0
RETURNING quantity;
COMMIT;`,
    },
  },
};
