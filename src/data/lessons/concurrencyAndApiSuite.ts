import type { Lesson } from '../../types/curriculum';

export const singleApiLesson: Lesson = {
  id: 'single-api',
  moduleId: 'communication',
  orderInModule: 2,
  title: 'Single API (Unified Endpoint & BFF)',
  subtitle: 'Consolidating chatty microservice calls behind one client-facing API facade to cut mobile latency and simplify frontend code.',
  duration: '10 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Why multiple micro-API calls hurt mobile and web latency',
    'How a Single API / Backend-for-Frontend (BFF) aggregates internal calls',
    'Balancing client simplicity against aggregation coupling & payload size',
  ],
  steps: [
    {
      id: 'sapi-1',
      stepNumber: 1,
      shortLabel: 'Chatty APIs',
      phase: 'PROBLEM',
      title: 'Multiple micro-API calls create client waterfalls',
      description:
        'Without a Single API, a mobile app opening one screen has to call User Service, Cart Service, Pricing Service, and Recommendations separately over slow cellular networks, multiplying round-trip latency and battery drain.',
      keyIdea: 'Every extra round-trip over public internet adds 50–150 ms on mobile networks and creates partial-failure states in the UI.',
      calloutBanner: '1 Screen -> 4 Public Round-Trips = Slow Waterfall',
      metrics: [
        { label: 'PUBLIC CALLS', value: '4–8 requests', tone: 'warn' },
        { label: 'MOBILE LATENCY', value: '~420 ms', tone: 'bad' },
        { label: 'CLIENT COUPLING', value: 'High', tone: 'bad' },
      ],
      nodes: [
        { id: 'app', label: 'Mobile App', sublabel: '4G / 5G', x: 130, y: 215, shape: 'users', tone: 'neutral', detail: 'Must orchestrate 4 separate endpoints and merge JSON.' },
        { id: 'usr', label: 'User API', x: 380, y: 100, shape: 'box', tone: 'peach', detail: 'Returns profile and membership tier.' },
        { id: 'cart', label: 'Cart API', x: 380, y: 215, shape: 'box', tone: 'blue', detail: 'Returns items in cart.' },
        { id: 'prc', label: 'Pricing API', x: 380, y: 330, shape: 'box', tone: 'yellow', detail: 'Waits for Cart ID, then calculates promos.' },
        { id: 'rec', label: 'Promo API', x: 560, y: 215, shape: 'box', tone: 'lavender', detail: 'Extra call for personalized banners.' },
      ],
      edges: [
        { id: 'e1', from: 'app', to: 'usr', packetType: 'request', label: '1. GET /user' },
        { id: 'e2', from: 'app', to: 'cart', packetType: 'request', label: '2. GET /cart' },
        { id: 'e3', from: 'app', to: 'prc', packetType: 'request', label: '3. GET /price' },
        { id: 'e4', from: 'app', to: 'rec', packetType: 'request', label: '4. GET /promo' },
      ],
    },
    {
      id: 'sapi-2',
      stepNumber: 2,
      shortLabel: 'Single API',
      phase: 'PATTERN',
      title: 'Unified Single API aggregates in parallel inside the datacenter',
      description:
        'The client sends ONE request to the Single API (or BFF). Inside the fast datacenter network (< 2 ms), the Single API fans out in parallel to User, Cart, Pricing, and Promo, handles fallbacks if Promo times out, and returns one tailored JSON response.',
      keyIdea: 'Move orchestration from slow client networks into a fast server-side Single API facade.',
      calloutBanner: '1 Client Request -> Parallel Internal Fan-Out -> 1 Tailored Response',
      metrics: [
        { label: 'PUBLIC CALLS', value: '1 request', tone: 'good' },
        { label: 'MOBILE LATENCY', value: '~85 ms', tone: 'good' },
        { label: 'GRACEFUL FALLBACK', value: 'Built-in', tone: 'good' },
      ],
      nodes: [
        { id: 'app', label: 'Mobile App', sublabel: '1 Call', x: 120, y: 215, shape: 'users', tone: 'neutral', detail: 'Sends one request: GET /api/v1/checkout-view.' },
        { id: 'sapi', label: 'Single API / BFF', sublabel: 'Aggregator', x: 330, y: 215, shape: 'gateway', tone: 'green', highlight: true, detail: 'Fans out concurrently, applies timeouts/fallbacks, shapes one payload.' },
        { id: 'usr', label: 'User Service', x: 550, y: 105, shape: 'box', tone: 'peach', detail: 'Internal gRPC call (~2 ms).' },
        { id: 'cart', label: 'Cart Service', x: 550, y: 215, shape: 'box', tone: 'blue', detail: 'Internal gRPC call (~3 ms).' },
        { id: 'prc', label: 'Pricing Service', x: 550, y: 325, shape: 'box', tone: 'yellow', detail: 'Internal gRPC call (~4 ms).' },
      ],
      edges: [
        { id: 'e1', from: 'app', to: 'sapi', packetType: 'request', label: '1 Request' },
        { id: 'e2', from: 'sapi', to: 'usr', packetType: 'request', label: 'Parallel' },
        { id: 'e3', from: 'sapi', to: 'cart', packetType: 'request', label: 'Parallel' },
        { id: 'e4', from: 'sapi', to: 'prc', packetType: 'request', label: 'Parallel' },
        { id: 'e5', from: 'sapi', to: 'app', packetType: 'response', label: '1 Unified JSON' },
      ],
    },
  ],
  documentation: {
    explanation:
      'A Single API (often implemented as a Unified API Gateway or Backend-for-Frontend / BFF) exposes one cohesive endpoint for a client application instead of forcing the client to call dozens of separate internal services. The Single API receives one request, fetches data from multiple backend services in parallel inside the fast datacenter, and returns one combined response.\n\nThink of a hotel concierge: instead of you personally calling the kitchen, housekeeping, taxi stand, and spa on separate phone lines, you make one call to the concierge, and they coordinate everyone behind the scenes and call you back once with everything ready.',
    whyImplement:
      'Modern backends are often split into many specialized services, but mobile and web clients suffer when forced to make 6–10 separate requests over slow networks. A Single API hides internal service boundaries, cuts round-trip latency, and keeps frontend code clean.',
    goals: [
      'Reduce client-to-server HTTP round-trips down to a single call per screen or workflow',
      'Decouple frontend apps from internal microservice refactors and protocol changes',
      'Apply consistent auth, rate limiting, timeouts, and partial fallbacks in one place',
    ],
    benefits: [
      'Faster page and screen loads, especially on high-latency 3G/4G mobile networks',
      'Smaller, tailored payloads that remove unused fields and save client bandwidth',
      'Graceful degradation: if a non-critical service (like recommendations) fails, the Single API still returns the core response',
    ],
    coreMechanics: [
      'Parallel Fan-Out: Uses `Promise.allSettled` / async goroutines to query independent internal services concurrently.',
      'Payload Shaping: Combines and trims fields specifically for the caller (e.g., compact JSON for mobile, richer fields for web).',
      'Partial Failure Isolation: Wraps optional downstream calls with short timeouts and fallback defaults so one slow service does not break the whole screen.',
    ],
    whenToUse: [
      'Use a Single API / BFF when a UI screen needs data from 3+ backend services or when serving mobile clients on high-latency networks.',
      'Use it to hide internal gRPC/microservice topologies behind a clean, versioned public contract.',
    ],
    whenToAvoid: [
      'Avoid building one monolithic Single API that puts heavy business logic or direct database queries inside the gateway layer.',
      'Avoid forcing every client (web, mobile, IoT, webhooks) into one rigid payload if their data needs differ wildly — split into per-client BFFs instead.',
    ],
    tradeoffs: [
      {
        aspect: 'Client Speed & Simplicity vs Gateway Bottleneck',
        pros: 'Cuts public round-trips and simplifies frontend state management with one unified response.',
        cons: 'Introduces an extra network hop and a shared aggregation layer that must be scaled and kept free of business logic.',
      },
      {
        aspect: 'Coupling & Release Ownership',
        pros: 'Internal services can be split or renamed without breaking mobile apps.',
        cons: 'Every new UI field may require updating the Single API aggregation layer unless GraphQL or schema-driven composition is used.',
      },
    ],
    realWorldCase: {
      company: 'Netflix / SoundCloud',
      system: 'Backend-for-Frontend (BFF) & Unified API Composition',
      scaleMetrics: ['1 client call per view', '10+ internal fan-outs', 'Sub-100ms p95'],
      problem:
        'A single home screen needed data from user profile, playback history, recommendations, and licensing services; calling each from TVs and phones caused slow startups and brittle client code.',
      solution:
        'Netflix introduced tailored BFF / Unified API endpoints per device family that fan out internally over fast RPC, apply strict per-dependency timeouts, and return one screen-ready payload.',
      outcome:
        'Cut mobile startup round-trips dramatically while allowing backend teams to evolve microservices independently.',
      codeTitle: 'single-api-bff.ts — Parallel Fan-Out with Graceful Fallback',
      codeLanguage: 'typescript',
      codeSnippet: `export async function getCheckoutView(userId: string) {
  const [userRes, cartRes, promoRes] = await Promise.allSettled([
    fetchUser(userId),
    fetchCart(userId),
    fetchPromosWithTimeout(userId, 120),
  ]);

  if (userRes.status === 'rejected' || cartRes.status === 'rejected') {
    throw new Error('Core checkout data unavailable');
  }

  return {
    user: userRes.value,
    cart: cartRes.value,
    promos: promoRes.status === 'fulfilled' ? promoRes.value : [], // graceful fallback
  };
}`,
    },
  },
};

export const concurrencyVsParallelismLesson: Lesson = {
  id: 'concurrency-vs-parallelism',
  moduleId: 'foundations',
  orderInModule: 2,
  title: 'Concurrency vs Parallelism',
  subtitle: 'Dealing with many tasks at once (Concurrency) vs executing multiple tasks at the exact same instant (Parallelism).',
  duration: '9 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'The exact difference between Concurrency (structure) and Parallelism (execution)',
    'When single-core Concurrency shines (I/O-bound workloads)',
    'When multi-core Parallelism is required (CPU-bound workloads)',
  ],
  steps: [
    {
      id: 'cvp-1',
      stepNumber: 1,
      shortLabel: 'Concurrency',
      phase: 'SETUP',
      title: 'Concurrency: 1 CPU core interleaving multiple I/O tasks',
      description:
        'Concurrency means structuring a program to handle multiple tasks whose lifetimes overlap. Even on a single CPU core, the runtime starts Task A, switches to Task B while Task A waits on a database or network response, and resumes Task A when data arrives.',
      keyIdea: 'Concurrency is about dealing with lots of things at once — hiding I/O wait time through smart task switching.',
      calloutBanner: '1 Core: Task A (wait I/O) -> switch -> Task B (run) -> switch -> Task A (finish)',
      metrics: [
        { label: 'CPU CORES', value: '1 Core (or more)', tone: 'default' },
        { label: 'BEST FOR', value: 'I/O-bound (DB/HTTP)', tone: 'good' },
        { label: 'EXECUTION', value: 'Interleaved', tone: 'good' },
      ],
      nodes: [
        { id: 't1', label: 'Request A', sublabel: 'Waiting on DB', x: 150, y: 130, shape: 'users', tone: 'blue', detail: 'Sends SQL query and yields CPU while waiting.' },
        { id: 't2', label: 'Request B', sublabel: 'Active Now', x: 150, y: 295, shape: 'users', tone: 'green', detail: 'Runs on the CPU while Request A waits for disk/network.' },
        { id: 'cpu', label: 'Single CPU Core', sublabel: 'Event Loop / Scheduler', x: 390, y: 215, shape: 'box', tone: 'peach', highlight: true, detail: 'Rapidly interleaves tasks so no CPU cycle is wasted waiting on I/O.' },
        { id: 'io', label: 'DB / Network I/O', x: 575, y: 215, shape: 'database', tone: 'lavender', detail: 'Handles slow external reads asynchronously.' },
      ],
      edges: [
        { id: 'e1', from: 't1', to: 'cpu', packetType: 'request', label: 'Start -> Yield' },
        { id: 'e2', from: 't2', to: 'cpu', packetType: 'request', label: 'Switch & Run' },
        { id: 'e3', from: 'cpu', to: 'io', packetType: 'request', label: 'Async I/O' },
      ],
    },
    {
      id: 'cvp-2',
      stepNumber: 2,
      shortLabel: 'Parallelism',
      phase: 'PATTERN',
      title: 'Parallelism: Multiple CPU cores executing at the exact same instant',
      description:
        'Parallelism means literally running two or more computations at the exact same physical instant using multiple CPU cores or machines. Heavy CPU work like video encoding, image resizing, or encryption scales linearly when split across cores.',
      keyIdea: 'Parallelism is about doing lots of things at once — multiplying raw compute throughput across hardware cores.',
      calloutBanner: 'Core 1 runs Job A || Core 2 runs Job B (Simultaneously)',
      metrics: [
        { label: 'CPU CORES', value: '2+ Cores', tone: 'good' },
        { label: 'BEST FOR', value: 'CPU-bound work', tone: 'good' },
        { label: 'EXECUTION', value: 'Simultaneous', tone: 'good' },
      ],
      nodes: [
        { id: 'q', label: 'Work Splitter', sublabel: 'Thread Pool', x: 140, y: 215, shape: 'queue', tone: 'neutral', detail: 'Splits heavy compute job into independent chunks.' },
        { id: 'c1', label: 'CPU Core 1', sublabel: 'Chunk 1', x: 380, y: 125, shape: 'box', tone: 'green', highlight: true, detail: 'Processes Chunk 1 at t=0..100ms.' },
        { id: 'c2', label: 'CPU Core 2', sublabel: 'Chunk 2', x: 380, y: 305, shape: 'box', tone: 'blue', highlight: true, detail: 'Processes Chunk 2 at the exact same t=0..100ms.' },
        { id: 'out', label: 'Merged Result', x: 570, y: 215, shape: 'box', tone: 'peach', detail: 'Combines outputs in half the wall-clock time.' },
      ],
      edges: [
        { id: 'e1', from: 'q', to: 'c1', packetType: 'request', label: 'Thread 1' },
        { id: 'e2', from: 'q', to: 'c2', packetType: 'request', label: 'Thread 2' },
        { id: 'e3', from: 'c1', to: 'out', packetType: 'response', label: 'Done' },
        { id: 'e4', from: 'c2', to: 'out', packetType: 'response', label: 'Done' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Concurrency is the ability to manage and make progress on multiple tasks at overlapping times by switching between them whenever one task has to wait (such as waiting for a database or network call). Parallelism is executing multiple tasks at the exact same physical instant using multiple CPU cores.\n\nThink of cooking in a kitchen: Concurrency is one chef juggling two dishes — while the soup simmers on the stove, the chef chops vegetables for the salad. Parallelism is hiring two chefs who cook the soup and the salad at the exact same second.',
    whyImplement:
      'Choosing the wrong model wastes hardware or freezes your app: running heavy CPU math on a single-threaded event loop blocks every other user, while spawning thousands of OS threads for idle network waits wastes gigabytes of RAM on context switching.',
    goals: [
      'Keep CPU cores busy during slow network/disk waits using asynchronous concurrency',
      'Speed up heavy computation by splitting independent work across multiple CPU cores in parallel',
      'Recognize whether a workload is I/O-bound or CPU-bound before choosing an execution model',
    ],
    benefits: [
      'Concurrency lets a single server handle tens of thousands of simultaneous network connections with minimal memory',
      'Parallelism cuts wall-clock processing time for data pipelines, video rendering, and ML inference',
      'Combining both (async I/O + multi-core worker pools) maximizes hardware efficiency',
    ],
    coreMechanics: [
      'Event Loop / Async Coroutines (Concurrency): One thread parks tasks waiting on I/O and immediately runs ready tasks without OS thread overhead.',
      'Multi-Core Threads / Worker Pools (Parallelism): The OS schedules separate threads or processes onto distinct physical CPU cores simultaneously.',
      'Hybrid Model (Go Goroutines / Tokio / Node Worker Threads): M:N schedulers multiplex thousands of lightweight concurrent tasks across N parallel CPU cores.',
    ],
    whenToUse: [
      'Use async Concurrency (async/await, event loops, goroutines) for I/O-bound APIs, chat servers, and proxy gateways.',
      'Use Parallelism (worker threads, multiprocessing, distributed batch jobs) for CPU-bound tasks like PDF generation, compression, and analytics.',
    ],
    whenToAvoid: [
      'Avoid running long synchronous CPU loops on a single-threaded event loop (e.g., Node.js main thread) — it stalls all concurrent users.',
      'Avoid spawning thousands of OS threads for simple I/O waits — memory and context-switch overhead will degrade throughput.',
    ],
    tradeoffs: [
      {
        aspect: 'Async Concurrency vs Multi-Thread Parallelism',
        pros: 'Async concurrency uses tiny memory per task and avoids many lock bugs on a single core.',
        cons: 'Cannot speed up pure CPU computation on its own; requires worker pools or multi-process clustering to use all CPU cores.',
      },
      {
        aspect: 'Shared-Memory Threads vs Isolated Processes',
        pros: 'Threads share memory for fast data exchange without serialization.',
        cons: 'Shared mutable state introduces race conditions, deadlocks, and subtle timing bugs.',
      },
    ],
    realWorldCase: {
      company: 'Nginx & Go Runtime',
      system: 'Event-Driven Concurrency + Multi-Core Worker Parallelism',
      scaleMetrics: ['100k+ concurrent connections', 'All CPU cores utilized', 'Low RAM footprint'],
      problem:
        'Traditional thread-per-connection servers (like early Apache) ran out of RAM and spent huge CPU time context-switching when 10,000+ slow clients stayed connected at once (the C10K problem).',
      solution:
        'Nginx uses one non-blocking event-loop worker process per CPU core: each worker handles thousands of connections concurrently via epoll/kqueue, while multiple workers run in parallel across all cores.',
      outcome:
        'Enabled a single commodity server to handle 100,000+ concurrent connections with predictable sub-millisecond overhead.',
      codeTitle: 'worker-pool.ts — Combining Concurrency (I/O) & Parallelism (CPU)',
      codeLanguage: 'typescript',
      codeSnippet: `// I/O Concurrency: overlap network waits without blocking the thread
export async function fetchAllProfiles(userIds: string[]) {
  return Promise.all(userIds.map((id) => fetch(\`/api/users/\${id}\`).then((r) => r.json())));
}

// CPU Parallelism: split heavy work across N CPU cores
export function chunkForWorkers<T>(items: T[], coreCount: number): T[][] {
  const chunks: T[][] = Array.from({ length: coreCount }, () => []);
  items.forEach((item, idx) => chunks[idx % coreCount].push(item));
  return chunks;
}`,
    },
  },
};

export const concurrencyHazardsLesson: Lesson = {
  id: 'concurrency-hazards',
  moduleId: 'foundations',
  orderInModule: 3,
  title: 'Concurrency Hazards: Race Conditions, Deadlocks, Starvation & Non-determinism',
  subtitle: 'The four classic bugs that happen when multiple threads or requests share state — and how to prevent each one.',
  duration: '12 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'How Race Conditions corrupt shared state via read-modify-write timing',
    'How Deadlocks freeze two or more processes in a circular lock wait',
    'How Starvation blocks low-priority tasks indefinitely',
    'Why Non-determinism makes concurrent bugs hard to reproduce and test',
  ],
  steps: [
    {
      id: 'chz-1',
      stepNumber: 1,
      shortLabel: 'Race Condition',
      phase: 'PROBLEM',
      title: 'Race Condition: Two requests overwrite each other’s update',
      description:
        'A Race Condition happens when two tasks read the same value (balance = 100), calculate a new value independently (100 - 40 = 60), and write it back. Even though 80 was deducted in total, the final balance wrongly becomes 60 instead of 20.',
      keyIdea: 'Never do read-then-write in application memory for shared counters — use atomic database updates or locks.',
      calloutBanner: 'Req A reads 100, Req B reads 100 -> Both write 60 (Lost Update!)',
      metrics: [
        { label: 'INITIAL BALANCE', value: '$100', tone: 'default' },
        { label: 'EXPECTED', value: '$20', tone: 'good' },
        { label: 'ACTUAL (BUG)', value: '$60 (Lost $40!)', tone: 'bad' },
      ],
      nodes: [
        { id: 'a', label: 'Request A (-$40)', sublabel: 'Reads 100 -> Writes 60', x: 150, y: 125, shape: 'users', tone: 'red', detail: 'Reads balance=100 before Request B writes.' },
        { id: 'b', label: 'Request B (-$40)', sublabel: 'Reads 100 -> Writes 60', x: 150, y: 300, shape: 'users', tone: 'red', detail: 'Also reads stale balance=100 and overwrites Request A.' },
        { id: 'db', label: 'Shared Account Row', sublabel: 'Final: $60 (Wrong!)', x: 480, y: 215, shape: 'database', tone: 'yellow', highlight: true, detail: 'Lacks atomic decrement or row lock (SELECT FOR UPDATE).' },
      ],
      edges: [
        { id: 'e1', from: 'a', to: 'db', packetType: 'failed', label: 'Write 60' },
        { id: 'e2', from: 'b', to: 'db', packetType: 'failed', label: 'Overwrite 60' },
      ],
    },
    {
      id: 'chz-2',
      stepNumber: 2,
      shortLabel: 'Deadlock',
      phase: 'PROBLEM',
      title: 'Deadlock: Circular wait freezes both transactions forever',
      description:
        'Transaction A locks Account 1 and waits to lock Account 2. At the exact same moment, Transaction B locks Account 2 and waits to lock Account 1. Neither can move forward until one is aborted by a deadlock detector or timeout.',
      keyIdea: 'Always acquire multiple locks in a strict global order (e.g., lowest ID first) and set lock timeouts.',
      calloutBanner: 'Tx A holds Lock 1 -> wants Lock 2 | Tx B holds Lock 2 -> wants Lock 1',
      metrics: [
        { label: 'PROGRESS', value: '0% (Frozen)', tone: 'bad' },
        { label: 'CAUSE', value: 'Circular Lock Order', tone: 'warn' },
        { label: 'FIX', value: 'Order Locks (min ID first)', tone: 'good' },
      ],
      nodes: [
        { id: 'txa', label: 'Transaction A', sublabel: 'Holds Lock #1', x: 160, y: 215, shape: 'box', tone: 'red', highlight: true, detail: 'Waiting for Lock #2 to be released by Tx B.' },
        { id: 'txb', label: 'Transaction B', sublabel: 'Holds Lock #2', x: 520, y: 215, shape: 'box', tone: 'red', highlight: true, detail: 'Waiting for Lock #1 to be released by Tx A.' },
        { id: 'l1', label: 'Lock #1 (Acct A)', x: 340, y: 110, shape: 'database', tone: 'yellow', detail: 'Owned by Tx A, requested by Tx B.' },
        { id: 'l2', label: 'Lock #2 (Acct B)', x: 340, y: 320, shape: 'database', tone: 'yellow', detail: 'Owned by Tx B, requested by Tx A.' },
      ],
      edges: [
        { id: 'e1', from: 'txa', to: 'l1', packetType: 'response', label: 'Holds' },
        { id: 'e2', from: 'txa', to: 'l2', packetType: 'failed', dashed: true, label: 'Waits for' },
        { id: 'e3', from: 'txb', to: 'l2', packetType: 'response', label: 'Holds' },
        { id: 'e4', from: 'txb', to: 'l1', packetType: 'failed', dashed: true, label: 'Waits for' },
      ],
    },
    {
      id: 'chz-3',
      stepNumber: 3,
      shortLabel: 'Starvation',
      phase: 'PROBLEM',
      title: 'Starvation: Low-priority tasks never get resources to run',
      description:
        'Starvation occurs when a thread or job is ready to run but is perpetually denied CPU time, locks, or DB connections because higher-priority or greedy tasks keep jumping ahead in line. Fix it with fair queues and priority aging.',
      keyIdea: 'Use fair scheduling (FIFO queues or priority aging) so waiting tasks eventually rise to the front.',
      calloutBanner: 'High-Priority Flood -> Low-Priority Job Waits Forever',
      metrics: [
        { label: 'VIP QUEUE', value: '100% CPU', tone: 'warn' },
        { label: 'REPORT JOB', value: 'Wait > 60 min', tone: 'bad' },
        { label: 'FIX', value: 'Fair Queue / Aging', tone: 'good' },
      ],
      nodes: [
        { id: 'hi', label: 'High-Priority Flood', sublabel: 'Continuous stream', x: 150, y: 135, shape: 'users', tone: 'peach', detail: 'Keeps grabbing every available worker slot.' },
        { id: 'lo', label: 'Low-Priority Job', sublabel: 'Starved!', x: 150, y: 300, shape: 'users', tone: 'red', highlight: true, detail: 'Valid job that never gets scheduled.' },
        { id: 'pool', label: 'Unfair Scheduler', sublabel: 'Strict Priority', x: 460, y: 215, shape: 'queue', tone: 'yellow', detail: 'Always picks High-Priority queue before checking Low-Priority.' },
      ],
      edges: [
        { id: 'e1', from: 'hi', to: 'pool', packetType: 'request', label: 'Always Served' },
        { id: 'e2', from: 'lo', to: 'pool', packetType: 'failed', dashed: true, label: 'Never Picked' },
      ],
    },
    {
      id: 'chz-4',
      stepNumber: 4,
      shortLabel: 'Non-determinism',
      phase: 'TRADE-OFF',
      title: 'Non-determinism: Same input produces different outputs across runs',
      description:
        'In concurrent systems, thread scheduling and network jitter vary on every run. If logic depends on which message arrives first ("A then B" vs "B then A"), the same test can pass 99 times and fail randomly on the 100th run ("Heisenbug").',
      keyIdea: 'Tame non-determinism using sequence numbers, version checks, idempotency, and deterministic state transitions.',
      calloutBanner: 'Run 1: A -> B (Pass) | Run 2: B -> A (Random Failure!)',
      metrics: [
        { label: 'REPRODUCIBILITY', value: 'Unpredictable', tone: 'bad' },
        { label: 'ROOT CAUSE', value: 'Timing & Ordering', tone: 'warn' },
        { label: 'FIX', value: 'Versioning & Ordering', tone: 'good' },
      ],
      nodes: [
        { id: 'e1', label: 'Event A: OrderCreated', x: 150, y: 135, shape: 'box', tone: 'blue', detail: 'Takes 12 ms on Run 1, 80 ms on Run 2.' },
        { id: 'e2', label: 'Event B: OrderCancelled', x: 150, y: 300, shape: 'box', tone: 'lavender', detail: 'Takes 45 ms on Run 1, 10 ms on Run 2.' },
        { id: 'st', label: 'Order State Machine', sublabel: 'Depends on arrival!', x: 490, y: 215, shape: 'database', tone: 'yellow', highlight: true, detail: 'Final state flips between Cancelled and Created unless events carry sequence numbers.' },
      ],
      edges: [
        { id: 'ed1', from: 'e1', to: 'st', packetType: 'request', label: '12ms or 80ms?' },
        { id: 'ed2', from: 'e2', to: 'st', packetType: 'failed', label: '45ms or 10ms?' },
      ],
    },
  ],
  documentation: {
    explanation:
      'When multiple requests or threads run concurrently and share data, four classic hazards appear: Race Conditions (two updates overwrite each other), Deadlocks (two tasks wait forever for each other’s locks), Starvation (a task is perpetually bypassed and never gets resources), and Non-determinism (outputs change unpredictably depending on timing).\n\nThink of a busy intersection without traffic lights: a Race Condition is two cars grabbing the same parking spot at once; a Deadlock is four cars blocking each other in a circle so nobody can move; Starvation is a side-street car waiting forever because main-road traffic never stops; and Non-determinism is arriving at different destinations depending on which car blinked first.',
    whyImplement:
      'Concurrent bugs rarely show up on a developer’s laptop with 1 user, but they cause silent data corruption, frozen services, and unexplainable production incidents once thousands of users hit the system simultaneously.',
    goals: [
      'Prevent lost updates and corrupted balances caused by Race Conditions',
      'Eliminate circular lock dependencies and infinite waits from Deadlocks and Starvation',
      'Make concurrent workflows predictable and debuggable despite Non-deterministic timing',
    ],
    benefits: [
      'Financial and inventory numbers stay accurate even under thousands of simultaneous requests',
      'Services stay responsive under heavy load instead of freezing or dropping background work',
      'Bugs become reproducible and easier to test using versioned state and ordered locks',
    ],
    coreMechanics: [
      'Race Condition: Happens when correctness depends on timing of shared read-modify-write. Prevent with atomic SQL (`balance = balance - 40 WHERE balance >= 40`), locks, or optimistic version checks.',
      'Deadlock: Happens when 2+ tasks hold one lock and wait for another in a circle. Prevent by acquiring locks in a fixed global order (e.g., sort account IDs ascending) and adding lock timeouts.',
      'Starvation: Happens when greedy or high-priority tasks monopolize CPU, locks, or queues. Prevent with fair FIFO queues, resource quotas, and priority aging.',
      'Non-determinism: Happens when execution order varies across runs due to thread scheduling or network delays. Tame with sequence numbers, idempotency keys, and deterministic state machines.',
    ],
    whenToUse: [
      'Use atomic updates, row locks, or optimistic versioning whenever multiple requests can modify the same record.',
      'Enforce strict lock ordering and timeouts whenever a transaction needs more than one lock.',
    ],
    whenToAvoid: [
      'Avoid holding database or distributed locks across slow external HTTP calls — it multiplies deadlock and starvation risk.',
      'Avoid assuming network events arrive in the exact order they were sent without checking timestamps or sequence numbers.',
    ],
    tradeoffs: [
      {
        aspect: 'Strict Locking vs Throughput',
        pros: 'Locks and serializable isolation eliminate race conditions completely.',
        cons: 'Coarse locks reduce concurrency, increase waiting time, and risk deadlocks if ordered inconsistently.',
      },
      {
        aspect: 'Strict Priority Queues vs Fair Scheduling',
        pros: 'Strict priority ensures VIP or urgent traffic finishes first.',
        cons: 'Can starve low-priority background jobs unless paired with fair quotas or priority aging.',
      },
    ],
    realWorldCase: {
      company: 'PostgreSQL & Payment Ledgers',
      system: 'Ordered Row Locking + Deadlock Detection + Atomic Updates',
      scaleMetrics: ['Zero lost updates', '1s deadlock detector', 'Deterministic balances'],
      problem:
        'Simultaneous wallet transfers between Account A -> B and B -> A caused both lost balances (race conditions) and frozen database transactions (deadlocks).',
      solution:
        'Ledgers use atomic conditional updates, sort account IDs before acquiring `SELECT FOR UPDATE` locks so locks are always taken in ascending ID order, and configure `lock_timeout` as a safety net.',
      outcome:
        'Eliminated transfer deadlocks and guaranteed exact ledger balances under high concurrent load.',
      codeTitle: 'safe-transfer.ts — Preventing Race Conditions & Deadlocks',
      codeLanguage: 'typescript',
      codeSnippet: `export async function transferFunds(db: any, fromId: string, toId: string, amount: number) {
  // 1. Prevent Deadlock: always lock accounts in deterministic sorted order
  const [firstId, secondId] = fromId < toId ? [fromId, toId] : [toId, fromId];

  await db.transaction(async (tx: any) => {
    await tx.query('SELECT id FROM accounts WHERE id IN ($1, $2) ORDER BY id FOR UPDATE', [
      firstId,
      secondId,
    ]);
    // 2. Prevent Race Condition: atomic conditional debit
    const res = await tx.query(
      'UPDATE accounts SET balance = balance - $1 WHERE id = $2 AND balance >= $1',
      [amount, fromId]
    );
    if (res.rowCount === 0) throw new Error('Insufficient funds');
    await tx.query('UPDATE accounts SET balance = balance + $1 WHERE id = $2', [amount, toId]);
  });
}`,
    },
  },
};
