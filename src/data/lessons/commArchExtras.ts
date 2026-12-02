import type { Lesson } from '../../types/curriculum';

export const restRpcGraphqlLesson: Lesson = {
  id: 'rest-rpc-graphql',
  moduleId: 'communication',
  orderInModule: 1,
  title: 'REST, RPC & GraphQL',
  subtitle: 'Choosing the right API style: standard web resources, ultra-fast internal gRPC, or flexible GraphQL queries.',
  duration: '10 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'REST resources & HTTP caching',
    'gRPC with Protobuf for fast service-to-service calls',
    'GraphQL to solve over-fetching & under-fetching',
  ],
  steps: [
    {
      id: 'rrg-1',
      stepNumber: 1,
      shortLabel: 'Compare 3 APIs',
      phase: 'TRADE-OFF',
      title: 'Right API protocol for each boundary',
      description:
        'Public web/mobile apps love REST (simple HTTP/JSON, easy CDN caching) or GraphQL (fetch exact fields in 1 request). Internal microservices love gRPC (compact binary Protobuf over HTTP/2).',
      keyIdea: 'Use REST/GraphQL at the public edge, and gRPC for fast internal service-to-service communication.',
      calloutBanner: 'Public Edge: REST / GraphQL · Internal Mesh: gRPC (Protobuf)',
      metrics: [
        { label: 'REST', value: 'cache-friendly', tone: 'good' },
        { label: 'GRPC', value: '5x smaller/faster', tone: 'good' },
        { label: 'GRAPHQL', value: '0 over-fetching', tone: 'good' },
      ],
      nodes: [
        { id: 'mobile', label: 'Mobile / Web', x: 140, y: 215, shape: 'users', tone: 'neutral', detail: 'Needs flexible or cacheable JSON.' },
        { id: 'gw', label: 'API Gateway', sublabel: 'REST / GraphQL', x: 335, y: 215, shape: 'gateway', tone: 'blue', detail: 'Translates external JSON to internal gRPC.' },
        { id: 'svc1', label: 'Orders Svc', sublabel: 'gRPC HTTP/2', x: 535, y: 145, shape: 'box', tone: 'green', detail: 'Strict binary Protobuf contract.' },
        { id: 'svc2', label: 'Billing Svc', sublabel: 'gRPC HTTP/2', x: 535, y: 285, shape: 'box', tone: 'peach', detail: 'Low-latency internal RPC.' },
      ],
      edges: [
        { id: 'e1', from: 'mobile', to: 'gw', packetType: 'request', label: 'JSON' },
        { id: 'e2', from: 'gw', to: 'svc1', packetType: 'response', label: 'gRPC' },
        { id: 'e3', from: 'gw', to: 'svc2', packetType: 'response', label: 'gRPC' },
      ],
    },
  ],
  documentation: {
    explanation:
      'REST, gRPC, and GraphQL represent three distinct API communication paradigms: REST maps resources to HTTP verbs and leverages standard HTTP caching; gRPC uses strongly typed Protocol Buffers over HTTP/2 multiplexing for low-latency binary RPCs; GraphQL exposes a typed schema over a single endpoint so clients declare exact field selections.\n\nThink of ordering at a restaurant: REST is like ordering fixed combo meals from a menu (easy, predictable). GraphQL is like a custom salad bar where you pick only the exact ingredients you want in one bowl. gRPC is like kitchen staff shouting shorthand codes to each other — super fast and compact, not meant for customers.',
    coreMechanics: [
      'REST: Uses standard HTTP verbs (`GET`, `POST`, `PUT`, `DELETE`) and URLs (`/users/42`).',
      'gRPC: Uses binary Protocol Buffers over HTTP/2 multiplexing — tiny payloads and strict schemas.',
      'GraphQL: Single `/graphql` endpoint where the client specifies the exact JSON shape it needs.',
    ],
    whenToUse: [
      'Use REST for public APIs, webhooks, and endpoints that benefit from CDN HTTP caching.',
      'Use gRPC for internal microservice-to-microservice calls and streaming.',
      'Use GraphQL when mobile/web screens need data from many entities in a single round trip.',
    ],
    whenToAvoid: [
      'Avoid GraphQL without query depth/complexity limits — a malicious nested query can crash your DB.',
    ],
    tradeoffs: [
      {
        aspect: 'Simplicity vs Efficiency',
        pros: 'gRPC saves CPU & bandwidth; GraphQL saves mobile round trips.',
        cons: 'REST is easiest to debug with `curl` and browser DevTools.',
      },
    ],
    realWorldCase: {
      company: 'Netflix & Meta',
      system: 'GraphQL / Falcor at Edge + gRPC Internally',
      scaleMetrics: ['1,000+ device types', 'Single edge round-trip', 'Typed Protobuf mesh'],
      problem:
        'Mobile apps on slow 3G networks had to make 6 separate REST calls just to render one home screen.',
      solution:
        'They exposed a GraphQL / BFF layer at the edge so mobile gets everything in 1 call, while backend services talk over gRPC.',
      outcome:
        'Faster mobile page loads and strict internal API contracts.',
      codeTitle: 'order-service.proto — Compact gRPC Service Contract',
      codeLanguage: 'protobuf',
      codeSnippet: `syntax = "proto3";

service OrderService {
  rpc GetOrder (OrderRequest) returns (OrderResponse);
}

message OrderRequest {
  string order_id = 1;
}

message OrderResponse {
  string order_id = 1;
  int64 total_cents = 2;
  string status = 3;
}`,
    },
  },
};

export const pubsubEventsLesson: Lesson = {
  id: 'pubsub-events',
  moduleId: 'communication',
  orderInModule: 3,
  title: 'Pub/Sub & Events',
  subtitle: 'Broadcasting domain events to many independent subscribers without knowing who is listening.',
  duration: '10 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Queue (1 consumer) vs Pub/Sub (N independent consumers)',
    'Event-driven decoupling between domains',
    'Replayable event logs (Kafka) vs ephemeral Pub/Sub',
  ],
  steps: [
    {
      id: 'ps-1',
      stepNumber: 1,
      shortLabel: 'Fan-Out',
      phase: 'PATTERN',
      title: 'One event triggers many independent reactions',
      description:
        'When a customer pays, `Orders` publishes ONE `OrderPaid` event to a topic. `Email`, `Analytics`, and `Warehouse` each have their own subscription and react independently.',
      keyIdea: 'In a Message Queue, only 1 worker takes each job. In Pub/Sub, EVERY subscriber group receives a copy of the event.',
      calloutBanner: '1 OrderPaid Event -> Email + Analytics + Warehouse',
      metrics: [
        { label: 'SUBSCRIBERS', value: '3+ (decoupled)', tone: 'good' },
        { label: 'ORDER SVC', value: 'unblocked', tone: 'good' },
        { label: 'EXTENSIBILITY', value: 'add anytime', tone: 'good' },
      ],
      nodes: [
        { id: 'orders', label: 'Orders Svc', x: 140, y: 215, shape: 'box', tone: 'peach', detail: 'Publishes OrderPaid once.' },
        { id: 'topic', label: 'Event Topic', sublabel: 'Kafka / SNS', x: 335, y: 215, shape: 'queue', tone: 'yellow', highlight: true, detail: 'Broadcasts event to all subscribers.' },
        { id: 'email', label: 'Email Svc', x: 540, y: 115, shape: 'box', tone: 'green', detail: 'Sends receipt email.' },
        { id: 'analytics', label: 'Analytics', x: 540, y: 215, shape: 'box', tone: 'blue', detail: 'Updates revenue dashboard.' },
        { id: 'warehouse', label: 'Warehouse', x: 540, y: 315, shape: 'box', tone: 'lavender', detail: 'Prepares shipping label.' },
      ],
      edges: [
        { id: 'e1', from: 'orders', to: 'topic', packetType: 'request' },
        { id: 'e2', from: 'topic', to: 'email', packetType: 'response' },
        { id: 'e3', from: 'topic', to: 'analytics', packetType: 'response' },
        { id: 'e4', from: 'topic', to: 'warehouse', packetType: 'response' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Publish/Subscribe (Pub/Sub) is an asynchronous messaging pattern where producers emit immutable domain events to a logical topic/broker (Kafka, SNS, NATS) without coupling to downstream consumers. Multiple independent subscriber groups receive copies of each event and process them at their own pace.\n\nThink of Pub/Sub (Publish/Subscribe) like a YouTube channel: the creator uploads ONE video (event), and every subscriber gets notified and watches it on their own schedule. Adding a new subscriber never requires changing the creator’s code.',
    coreMechanics: [
      'Publisher: Emits an immutable fact (`OrderPaid`) without knowing who consumes it.',
      'Topic / Event Stream: Stores or fans out events to multiple independent consumer groups.',
      'Event Replay (Kafka): Consumers can rewind offsets to reprocess historical events after a bug fix.',
    ],
    whenToUse: [
      'Use Pub/Sub when one business action needs to trigger multiple side effects across different teams/services.',
    ],
    whenToAvoid: [
      'Avoid Pub/Sub when you need a synchronous return value from a single worker.',
    ],
    tradeoffs: [
      {
        aspect: 'Decoupling vs Tracing',
        pros: 'Adding new features (e.g. Loyalty Points) requires zero changes to Checkout.',
        cons: 'Debugging async event flows requires distributed `trace_id` propagation.',
      },
    ],
    realWorldCase: {
      company: 'LinkedIn',
      system: 'Apache Kafka Event Backbone',
      scaleMetrics: ['7+ trillion messages/day', 'Petabytes/day', 'Sub-10ms publish'],
      problem:
        'Point-to-point integrations between search, feed, analytics, and notifications created a tangled N×N spaghetti of brittle pipelines.',
      solution:
        'LinkedIn built Apache Kafka as a central, durable Pub/Sub log where every service publishes activity events once and any consumer reads at its own pace.',
      outcome:
        'Eliminated N×N coupling and enabled real-time feed updates and offline Hadoop pipelines from the same stream.',
      codeTitle: 'event-bus.ts — Typed Pub/Sub Event Dispatcher',
      codeLanguage: 'typescript',
      codeSnippet: `type Handler<T> = (payload: T) => Promise<void>;

export class EventBus {
  private subscribers = new Map<string, Handler<unknown>[]>();

  subscribe<T>(topic: string, handler: Handler<T>): void {
    const list = this.subscribers.get(topic) ?? [];
    list.push(handler as Handler<unknown>);
    this.subscribers.set(topic, list);
  }

  async publish<T>(topic: string, payload: T): Promise<void> {
    const handlers = this.subscribers.get(topic) ?? [];
    await Promise.allSettled(handlers.map((fn) => fn(payload)));
  }
}`,
    },
  },
};

export const timeoutsRetriesLesson: Lesson = {
  id: 'timeouts-retries',
  moduleId: 'reliability',
  orderInModule: 2,
  title: 'Timeouts & Retries',
  subtitle: 'Why waiting forever kills your server, and how exponential backoff + jitter prevents retry storms.',
  duration: '9 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'Connect timeout vs Read timeout',
    'Exponential Backoff + Full Jitter',
    'Idempotency keys to avoid duplicate charges',
  ],
  steps: [
    {
      id: 'tr-1',
      stepNumber: 1,
      shortLabel: 'Jitter Retry',
      phase: 'PATTERN',
      title: 'Spread out retries with Exponential Backoff + Jitter',
      description:
        'If 10,000 clients fail at 12:00:00 and all retry at exactly 12:00:01, they DDoS your recovering server. Add random jitter (e.g., 100ms, 340ms, 820ms) so the server recovers smoothly.',
      keyIdea: 'Never retry without a timeout, a max-retry cap (e.g. 3), and random jitter.',
      calloutBanner: 'Timeout 500ms -> Retry 1 (rand) -> Retry 2 (rand) -> Give up',
      metrics: [
        { label: 'MAX RETRIES', value: '3', tone: 'good' },
        { label: 'RETRY STORM', value: 'prevented', tone: 'good' },
        { label: 'IDEMPOTENT', value: 'required', tone: 'warn' },
      ],
      nodes: [
        { id: 'client', label: 'Client', sublabel: 'Backoff + Jitter', x: 155, y: 215, shape: 'box', tone: 'peach', detail: 'Waits random delay before retrying.' },
        { id: 'api', label: 'Target API', sublabel: 'Recovering', x: 485, y: 215, shape: 'gateway', tone: 'green', highlight: true, detail: 'Recovers cleanly without synchronized spike.' },
      ],
      edges: [
        { id: 'e1', from: 'client', to: 'api', packetType: 'request', label: 'jittered' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Timeouts bound the maximum duration a client waits for TCP connection establishment or response bytes, preventing thread-pool and socket exhaustion. Retries recover from transient 5xx/network faults using Exponential Backoff with Full Jitter (`random(0, base * 2^attempt)`) paired with idempotency keys to avoid duplicate side effects.\n\nThink of calling a busy friend on the phone: a Timeout means you hang up after 10 rings instead of waiting forever. A Retry with Backoff + Jitter means you wait 1 minute, then 2 minutes, then 5 minutes (with a bit of randomness) rather than redialing every second.',
    coreMechanics: [
      'Always Set Timeouts: Default HTTP clients in many languages have infinite timeouts — always set explicit connect + request timeouts.',
      'Exponential Backoff + Full Jitter: Wait `random(0, min(cap, base * 2^attempt))`.',
      'Only Retry Safe/Idempotent Calls: Retrying a `POST /charge` without an `Idempotency-Key` can charge a user twice!',
    ],
    whenToUse: [
      'Apply timeouts to every network, database, and cache call. Apply jittered retries for transient 503/network glitches.',
    ],
    whenToAvoid: [
      'Never retry 4xx client errors (400 Bad Request, 401 Unauthorized, 404 Not Found) — retrying won’t fix them.',
    ],
    tradeoffs: [
      {
        aspect: 'Retry Amplification',
        pros: 'Turns transient 1% network blips into 99.99% user success.',
        cons: 'If 3 layers in a call chain each retry 3 times, 1 failure becomes 3×3×3 = 27x load! Retry only at the edge or with retry budgets.',
      },
    ],
    realWorldCase: {
      company: 'AWS SDKs',
      system: 'Exponential Backoff with Full Jitter',
      scaleMetrics: ['Millions of API calls/sec', 'Standard across AWS CLI/SDK', 'Zero thundering herd'],
      problem:
        'Synchronized retries from thousands of EC2 workers overwhelmed DynamoDB and S3 during brief throttling events.',
      solution:
        'AWS standardized Full Jitter backoff in all official SDKs, spreading retry attempts evenly across time.',
      outcome:
        'Dramatically reduced recovery time and eliminated self-inflicted retry DDoS.',
      codeTitle: 'retry-jitter.ts — Safe Retry with Exponential Backoff & Jitter',
      codeLanguage: 'typescript',
      codeSnippet: `export async function retryWithJitter<T>(
  fn: () => Promise<T>,
  maxAttempts = 3,
  baseMs = 150
): Promise<T> {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (attempt === maxAttempts - 1) throw err;
      const delay = Math.floor(Math.random() * baseMs * 2 ** attempt);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw new Error('Unreachable');
}`,
    },
  },
};

export const sagasLesson: Lesson = {
  id: 'sagas-distributed-tx',
  moduleId: 'architecture',
  orderInModule: 4,
  title: 'Sagas & Distributed Transactions',
  subtitle: 'Coordinating multi-step workflows across microservices without global 2-Phase Commit locks.',
  duration: '12 min',
  difficulty: 'Advanced',
  learningObjectives: [
    'Why 2-Phase Commit (2PC) does not scale across microservices',
    'Choreography vs Orchestration Sagas',
    'Compensating transactions for clean rollback',
  ],
  steps: [
    {
      id: 'sg-1',
      stepNumber: 1,
      shortLabel: 'Saga Flow',
      phase: 'PATTERN',
      title: 'Step-by-step local commits + compensating undo',
      description:
        'Booking a trip touches 3 services: Flight -> Hotel -> Payment. If Payment fails at step 3, the Saga runs compensating actions: `CancelHotel` and `CancelFlight` to restore consistency.',
      keyIdea: 'A Saga replaces one big distributed lock with a sequence of local transactions plus undo steps if anything fails.',
      calloutBanner: 'Flight OK -> Hotel OK -> Pay FAIL -> Undo Hotel -> Undo Flight',
      metrics: [
        { label: 'GLOBAL LOCKS', value: '0', tone: 'good' },
        { label: 'ROLLBACK', value: 'compensating', tone: 'warn' },
        { label: 'AVAILABILITY', value: 'high', tone: 'good' },
      ],
      nodes: [
        { id: 'orch', label: 'Saga Orchestrator', x: 155, y: 215, shape: 'gateway', tone: 'blue', highlight: true, detail: 'Tracks workflow state & triggers undo on failure.' },
        { id: 'flight', label: '1. Flight Svc', sublabel: 'Reserve / Cancel', x: 455, y: 115, shape: 'box', tone: 'green', detail: 'Local commit + compensating cancel.' },
        { id: 'hotel', label: '2. Hotel Svc', sublabel: 'Book / Refund', x: 455, y: 215, shape: 'box', tone: 'peach', detail: 'Local commit + compensating refund.' },
        { id: 'pay', label: '3. Payment Svc', sublabel: 'FAILED', x: 455, y: 315, shape: 'box', tone: 'red', detail: 'Card declined -> triggers rollback.' },
      ],
      edges: [
        { id: 'e1', from: 'orch', to: 'flight', packetType: 'response', label: 'undo' },
        { id: 'e2', from: 'orch', to: 'hotel', packetType: 'response', label: 'undo' },
        { id: 'e3', from: 'orch', to: 'pay', packetType: 'failed', label: 'declined' },
      ],
    },
  ],
  documentation: {
    explanation:
      'The Saga pattern manages data consistency across distributed microservices without blocking 2-Phase Commit (2PC) locks. A Saga executes a sequence of local ACID transactions (via event Choreography or a central Orchestrator); if any step fails, it runs deterministic compensating transactions in reverse order to undo prior side effects.\n\nThink of booking a vacation online: you reserve a flight, book a hotel, and pay. Because airlines, hotels, and banks are separate companies, they cannot share one database lock. If the payment fails, a Saga automatically runs the "undo" steps (cancels the hotel, cancels the flight).',
    coreMechanics: [
      'Choreography: Services emit events (`FlightBooked`) and react to each other (good for 2–3 steps).',
      'Orchestration: A central Saga Orchestrator (like Temporal) directs each step and handles retries/compensations (best for 4+ steps).',
      'Compensating Action: Semantic undo (`RefundPayment`, `RestockItem`) — since local commits are already visible.',
    ],
    whenToUse: [
      'Use Sagas when a business workflow spans multiple microservices that each own their own database.',
    ],
    whenToAvoid: [
      'If all tables live in one database, just use a normal SQL ACID transaction — much simpler!',
    ],
    tradeoffs: [
      {
        aspect: 'No Isolation Between Steps',
        pros: 'High throughput and zero distributed locks across services.',
        cons: 'Intermediate states (like "Pending Order") are briefly visible until the Saga finishes or compensates.',
      },
    ],
    realWorldCase: {
      company: 'Uber & Temporal',
      system: 'Durable Saga Orchestration for Trip & Payout Workflows',
      scaleMetrics: ['Millions of workflows/day', 'Survives process crashes', 'Deterministic replay'],
      problem:
        'A multi-step rider payout or trip settlement could crash mid-way between ledger, fraud check, and bank transfer.',
      solution:
        'Uber pioneered Cadence/Temporal: durable workflow execution that persists every step and automatically runs compensating rollbacks on failure.',
      outcome:
        'Zero stuck transactions even across server restarts and third-party bank outages.',
      codeTitle: 'saga-orchestrator.ts — Minimal Orchestrated Saga with Rollback',
      codeLanguage: 'typescript',
      codeSnippet: `interface SagaStep {
  name: string;
  execute: () => Promise<void>;
  compensate: () => Promise<void>;
}

export async function runSaga(steps: SagaStep[]): Promise<void> {
  const completed: SagaStep[] = [];
  for (const step of steps) {
    try {
      await step.execute();
      completed.push(step);
    } catch (err) {
      for (const done of completed.reverse()) {
        await done.compensate();
      }
      throw err;
    }
  }
}`,
    },
  },
};
