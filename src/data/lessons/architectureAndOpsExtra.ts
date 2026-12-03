import type { Lesson } from '../../types/curriculum';

export const consistentHashingLesson: Lesson = {
  id: 'consistent-hashing',
  moduleId: 'architecture',
  orderInModule: 2,
  title: 'Consistent Hashing',
  subtitle: 'Minimizing cache & shard key reshuffling when nodes join or leave a cluster.',
  duration: '10 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Why hash(key) % N breaks on resize',
    'Hash Ring & clockwise node lookup',
    'Virtual Nodes (vnodes) for uniform balance',
  ],
  steps: [
    {
      id: 'ch-1',
      stepNumber: 1,
      shortLabel: 'Hash Ring',
      phase: 'PATTERN',
      title: 'Only 1/N keys move when scaling',
      description:
        'With naive `hash(k) % N`, adding 1 cache server remaps ~75% of all keys, causing a massive cache miss storm. Placing servers and keys on a `0..2³²-1` Hash Ring means only `1/N` keys move when a node is added or removed.',
      keyIdea: 'Add 100–200 Virtual Nodes per physical server on the ring so load stays evenly balanced.',
      calloutBanner: 'Add Node 4 -> only ~25% of keys move (not 75%)',
      metrics: [
        { label: 'KEYS REMAPPED', value: '~1/N', tone: 'good' },
        { label: 'CACHE MISS STORM', value: 'prevented', tone: 'good' },
        { label: 'VIRTUAL NODES', value: '150 / server', tone: 'default' },
      ],
      nodes: [
        { id: 'router', label: 'Hash Ring Router', x: 155, y: 215, shape: 'gateway', tone: 'blue', highlight: true, detail: 'Maps key hash clockwise to next vnode.' },
        { id: 'n1', label: 'Cache A', sublabel: '0°–120°', x: 475, y: 115, shape: 'cache', tone: 'green', detail: 'Owns 1/3 of ring.' },
        { id: 'n2', label: 'Cache B', sublabel: '120°–240°', x: 475, y: 215, shape: 'cache', tone: 'peach', detail: 'Owns 1/3 of ring.' },
        { id: 'n3', label: 'Cache C', sublabel: '240°–360°', x: 475, y: 315, shape: 'cache', tone: 'lavender', detail: 'Owns 1/3 of ring.' },
      ],
      edges: [
        { id: 'e1', from: 'router', to: 'n1', packetType: 'response' },
        { id: 'e2', from: 'router', to: 'n2', packetType: 'request' },
        { id: 'e3', from: 'router', to: 'n3', packetType: 'response' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Consistent Hashing is a technique for spreading data evenly across multiple cache or database servers by mapping both servers and data keys onto a virtual ring. Its key benefit is that when you add or remove a server, only a small fraction of keys need to move.\n\nIf you split keys using a simple remainder formula, adding one new server forces almost every key to move at once and empties your cache. Consistent Hashing places servers around a clock ring so adding a new server only shifts the nearby keys.',
    coreMechanics: [
      'Ring Placement: Hash server IPs and keys with FNV-1a or MurmurHash3.',
      'Virtual Nodes: Each physical machine registers 100+ points around the ring to prevent uneven slices.',
    ],
    whenToUse: [
      'Use for distributed caches (Memcached/Redis Cluster), sharded KV stores (DynamoDB/Cassandra), and sticky load balancing.',
    ],
    whenToAvoid: [
      'Avoid if your dataset is small enough for a single node or if you need range scans (`BETWEEN A AND Z`).',
    ],
    tradeoffs: [
      {
        aspect: 'Virtual Node Count',
        pros: 'More vnodes = tighter load balance across servers.',
        cons: 'More vnodes = slightly larger ring lookup table in memory.',
      },
    ],
    realWorldCase: {
      company: 'Discord',
      system: 'Consistent Hashing for Guild (Server) Routing',
      scaleMetrics: ['Millions of guilds', 'Stateful Elixir/Rust processes', 'Zero-downtime deploys'],
      problem:
        'Each Discord server (Guild) runs as a stateful actor in memory; naive modulo routing would disconnect millions of users whenever a node restarted.',
      solution:
        'Discord uses Consistent Hashing to map `guild_id` to Erlang/Rust nodes, gracefully draining and migrating only the affected slice during rolling deploys.',
      outcome:
        'Predictable memory distribution and minimal disruption during cluster scaling.',
      codeTitle: 'consistent-hashing.ts — Binary-Search Ring Lookup',
      codeLanguage: 'typescript',
      codeSnippet: `export function lookupRing(ring: { hash: number; node: string }[], keyHash: number): string {
  let lo = 0;
  let hi = ring.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (ring[mid].hash >= keyHash) hi = mid - 1;
    else lo = mid + 1;
  }
  return ring[lo % ring.length].node;
}`,
    },
  },
};

export const serviceDiscoveryLesson: Lesson = {
  id: 'service-discovery',
  moduleId: 'architecture',
  orderInModule: 3,
  title: 'Service Discovery',
  subtitle: 'How microservices find each other’s dynamic IPs in ephemeral container environments.',
  duration: '9 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Why hardcoded IPs break in Kubernetes/ECS',
    'Client-side vs Server-side discovery',
    'Service Registry (Consul / etcd / CoreDNS)',
  ],
  steps: [
    {
      id: 'sd-1',
      stepNumber: 1,
      shortLabel: 'Register & Resolve',
      phase: 'PATTERN',
      title: 'Dynamic registry + health-checked DNS',
      description:
        'When a new `Payments` pod boots at `10.0.4.19:8080`, it registers in the Service Registry (etcd/Consul/K8s). `Orders` queries `payments.internal` and gets only healthy pod IPs.',
      keyIdea: 'Never hardcode IP addresses in microservices — resolve logical service names dynamically.',
      calloutBanner: 'Orders -> resolve("payments.internal") -> [10.0.4.19, 10.0.4.22]',
      metrics: [
        { label: 'IP LIFETIME', value: 'ephemeral', tone: 'warn' },
        { label: 'STALE IPS', value: 'evicted', tone: 'good' },
        { label: 'REGISTRY', value: 'CP (etcd)', tone: 'good' },
      ],
      nodes: [
        { id: 'orders', label: 'Orders Svc', x: 145, y: 215, shape: 'box', tone: 'peach', detail: 'Needs current IP of Payments.' },
        { id: 'reg', label: 'Service Registry', sublabel: 'Consul / etcd', x: 350, y: 130, shape: 'cache', tone: 'lavender', highlight: true, detail: 'Tracks healthy service instances via TTL heartbeats.' },
        { id: 'pay', label: 'Payments Pods', sublabel: '10.0.4.19', x: 540, y: 215, shape: 'box', tone: 'green', detail: 'Auto-registers on startup.' },
      ],
      edges: [
        { id: 'e1', from: 'orders', to: 'reg', packetType: 'request', label: 'lookup' },
        { id: 'e2', from: 'pay', to: 'reg', packetType: 'response', dashed: true, label: 'heartbeat' },
        { id: 'e3', from: 'orders', to: 'pay', packetType: 'response' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Service Discovery lets services in dynamic cloud or container environments find each other’s network addresses automatically without hardcoding IP addresses. Each running instance registers its current address in a central registry so callers can look it up on demand.\n\nThink of a hotel front desk: every time a guest checks into a room, they register at reception. When one service needs to call another, it simply asks the front desk instead of memorizing room numbers that change whenever servers restart.',
    coreMechanics: [
      'Service Registry: A strongly consistent (CP) store like etcd, Consul, or ZooKeeper holding `{ service -> [healthy IPs] }`.',
      'Server-Side Discovery: Client calls a stable Load Balancer / K8s Service VIP which routes to healthy pods.',
      'Client-Side Discovery: Client queries registry directly and load-balances locally (e.g., gRPC + Envoy xDS).',
    ],
    whenToUse: [
      'Essential for any multi-service architecture running on Kubernetes, Nomad, or auto-scaling VMs.',
    ],
    whenToAvoid: [
      'Unnecessary overhead for a single monolith talking to 1–2 static managed databases.',
    ],
    tradeoffs: [
      {
        aspect: 'Client-Side vs Server-Side',
        pros: 'Client-side removes an extra network hop.',
        cons: 'Server-side (K8s Services / ALB) keeps client code language-agnostic and simple.',
      },
    ],
    realWorldCase: {
      company: 'Uber',
      system: 'Envoy xDS & Dynamic Service Mesh Discovery',
      scaleMetrics: ['4,000+ microservices', 'Millions of RPCs/sec', 'Sub-second updates'],
      problem:
        'DNS caching in language runtimes (JVM/Go) caused clients to keep calling terminated container IPs for minutes.',
      solution:
        'Uber uses sidecar proxies (Envoy) fed by a streaming xDS control plane that pushes endpoint additions/removals in milliseconds.',
      outcome:
        'Near-zero failed RPCs during rapid deployments and autoscaling events.',
      codeTitle: 'service-registry.ts — TTL-Based Service Registry',
      codeLanguage: 'typescript',
      codeSnippet: `export class ServiceRegistry {
  private instances = new Map<string, { address: string; expiresAt: number }[]>();

  register(service: string, address: string, ttlMs = 15_000): void {
    const list = (this.instances.get(service) ?? []).filter((i) => i.address !== address);
    list.push({ address, expiresAt: Date.now() + ttlMs });
    this.instances.set(service, list);
  }

  discover(service: string): string[] {
    const now = Date.now();
    const healthy = (this.instances.get(service) ?? []).filter((i) => i.expiresAt > now);
    this.instances.set(service, healthy);
    return healthy.map((i) => i.address);
  }
}`,
    },
  },
};

export const websocketLesson: Lesson = {
  id: 'websocket',
  moduleId: 'communication',
  orderInModule: 2,
  title: 'WebSocket & Real-Time Push',
  subtitle: 'Full-duplex persistent connections for live chat, collaborative cursors, and trading tickers.',
  duration: '10 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'HTTP Polling vs SSE vs WebSockets',
    'Scaling stateful WebSocket gateways with Redis Pub/Sub',
    'Heartbeats & reconnection with jitter',
  ],
  steps: [
    {
      id: 'ws-1',
      stepNumber: 1,
      shortLabel: 'Pub/Sub Fan-Out',
      phase: 'PATTERN',
      title: 'Scaling WebSockets across servers',
      description:
        'User A connects to WS Gateway 1, and User B connects to WS Gateway 2. When A sends a message, Gateway 1 publishes to Redis Pub/Sub `room:42`, and Gateway 2 pushes it down B’s open socket instantly.',
      keyIdea: 'WebSockets are stateful — you need a shared Pub/Sub backplane (Redis / NATS / Kafka) to route messages across gateway servers.',
      calloutBanner: 'User A -> GW1 -> Redis Pub/Sub -> GW2 -> User B (< 15 ms)',
      metrics: [
        { label: 'PUSH LATENCY', value: '< 15 ms', tone: 'good' },
        { label: 'DIRECTION', value: 'full-duplex', tone: 'good' },
        { label: 'BACKPLANE', value: 'Redis Pub/Sub', tone: 'default' },
      ],
      nodes: [
        { id: 'ua', label: 'User A', x: 135, y: 135, shape: 'users', tone: 'neutral', detail: 'Connected to WS Gateway 1.' },
        { id: 'gw1', label: 'WS Gateway 1', x: 310, y: 135, shape: 'gateway', tone: 'peach', detail: 'Holds 50k open TCP sockets.' },
        { id: 'redis', label: 'Redis Pub/Sub', x: 470, y: 215, shape: 'queue', tone: 'yellow', highlight: true, detail: 'Broadcasts room events across gateways.' },
        { id: 'gw2', label: 'WS Gateway 2', x: 310, y: 295, shape: 'gateway', tone: 'green', detail: 'Forwards event to User B.' },
        { id: 'ub', label: 'User B', x: 135, y: 295, shape: 'users', tone: 'neutral', detail: 'Receives message in real time.' },
      ],
      edges: [
        { id: 'e1', from: 'ua', to: 'gw1', packetType: 'request' },
        { id: 'e2', from: 'gw1', to: 'redis', packetType: 'request' },
        { id: 'e3', from: 'redis', to: 'gw2', packetType: 'response' },
        { id: 'e4', from: 'gw2', to: 'ub', packetType: 'response' },
      ],
    },
  ],
  documentation: {
    explanation:
      'WebSocket is a two-way communication protocol that keeps a single connection open continuously between the browser and server. This allows the server to push live updates to the user immediately without waiting for the user to ask.\n\nStandard HTTP is like sending letters: every time you want to check for news, you must send a question first. WebSocket is like an open phone call: as soon as the other side speaks, you hear it right away.',
    coreMechanics: [
      'HTTP 101 Upgrade: Handshake starts over HTTP/HTTPS, then switches to binary/text frames.',
      'Pub/Sub Backplane: Gateways subscribe only to channels/rooms that have locally connected users.',
      'Ping/Pong Heartbeats: Detect silent mobile network drops and clean up dead sockets.',
    ],
    whenToUse: [
      'Use WebSockets for bidirectional low-latency apps: chat, multiplayer games, live cursors, and order books.',
      'Use SSE (Server-Sent Events) if you only need server-to-client streaming (e.g., AI token streaming, live feeds).',
    ],
    whenToAvoid: [
      'Avoid WebSockets for standard CRUD APIs — persistent connections consume RAM and complicate load balancing.',
    ],
    tradeoffs: [
      {
        aspect: 'Stateful Connections',
        pros: 'Zero polling waste and sub-20ms bi-directional push.',
        cons: 'Gateway deploys drop connections — clients must reconnect with exponential backoff + jitter.',
      },
    ],
    realWorldCase: {
      company: 'Slack',
      system: 'Edge WebSocket Gateways + Channel Pub/Sub',
      scaleMetrics: ['Millions of concurrent sockets', 'Global edge PoPs', '< 50ms message fan-out'],
      problem:
        'Keeping millions of mobile and desktop clients connected in real time without overwhelming core application databases.',
      solution:
        'Slack terminates WebSockets at regional edge gateways that subscribe to internal message-routing channels, keeping connection state decoupled from business logic.',
      outcome:
        'Instantaneous message delivery and typing indicators at global enterprise scale.',
      codeTitle: 'ws-reconnect.ts — Exponential Backoff + Jitter Reconnect',
      codeLanguage: 'typescript',
      codeSnippet: `export function getReconnectDelayMs(attempt: number, baseMs = 500, maxMs = 30_000): number {
  const exp = Math.min(maxMs, baseMs * 2 ** attempt);
  // Full jitter prevents thundering herd when a gateway restarts
  return Math.floor(Math.random() * exp);
}`,
    },
  },
};

export const monitoringObservabilityLesson: Lesson = {
  id: 'monitoring-observability',
  moduleId: 'observability',
  orderInModule: 1,
  title: 'Monitoring & Observability',
  subtitle: 'Understanding what is broken and why using Metrics, Structured Logs, and Distributed Tracing.',
  duration: '10 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Three Pillars: Metrics, Logs, and Traces',
    'RED Method (Rate, Errors, Duration) & SLIs/SLOs',
    'Distributed Trace Context (trace_id) propagation',
  ],
  steps: [
    {
      id: 'obs-1',
      stepNumber: 1,
      shortLabel: '3 Pillars',
      phase: 'PATTERN',
      title: 'Correlating Metrics, Logs, and Traces',
      description:
        'A Prometheus alert fires: `Checkout p99 > 2s` (Metric). You open a slow trace (`trace_id=9f2a`) and see 1.8s spent in `Payments -> FraudDB` (Trace), then inspect the exact SQL timeout error (Log).',
      keyIdea: 'Metrics tell you something is wrong; Traces tell you where; Logs tell you why.',
      calloutBanner: 'Alert (Metric) -> Bottleneck (Trace) -> Root Cause (Log)',
      metrics: [
        { label: 'P99 LATENCY', value: 'tracked', tone: 'good' },
        { label: 'TRACE SAMPLE', value: '1% + 100% errs', tone: 'good' },
        { label: 'MTTR', value: '-70%', tone: 'good' },
      ],
      nodes: [
        { id: 'svc', label: 'Microservices', sublabel: 'OTel SDK', x: 160, y: 215, shape: 'box', tone: 'peach', detail: 'Propagates W3C traceparent header.' },
        { id: 'metrics', label: 'Prometheus', sublabel: 'RED Metrics', x: 485, y: 115, shape: 'cache', tone: 'green', detail: 'Time-series counters & histograms.' },
        { id: 'traces', label: 'Jaeger / Tempo', sublabel: 'Spans', x: 485, y: 215, shape: 'gateway', tone: 'lavender', highlight: true, detail: 'End-to-end request waterfall.' },
        { id: 'logs', label: 'Loki / ELK', sublabel: 'JSON Logs', x: 485, y: 315, shape: 'database', tone: 'blue', detail: 'Searchable structured events.' },
      ],
      edges: [
        { id: 'e1', from: 'svc', to: 'metrics', packetType: 'response' },
        { id: 'e2', from: 'svc', to: 'traces', packetType: 'request' },
        { id: 'e3', from: 'svc', to: 'logs', packetType: 'response' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Observability is the ability to understand what is happening inside a system and diagnose unexpected failures using three types of output data: Metrics (numerical stats), Logs (timestamped event records), and Distributed Traces (end-to-end request paths).\n\nThink of a doctor examining a patient: Metrics are like a thermometer telling you there is a fever, Tracing is like an X-ray showing where the blockage is, and Logs are the detailed notes explaining why it happened.',
    coreMechanics: [
      'RED Metrics: Monitor Request Rate, Error Rate, and Duration (p50/p95/p99) for every service.',
      'OpenTelemetry (OTel): Vendor-neutral SDK that injects `trace_id` across HTTP/gRPC and queue boundaries.',
      'Tail-Based Sampling: Keep 100% of error/slow traces while sampling 1% of healthy traffic to control storage costs.',
    ],
    whenToUse: [
      'Instrument every production service from day 1 with structured JSON logs and RED metrics.',
    ],
    whenToAvoid: [
      'Avoid logging PII (passwords, credit cards) or putting unbounded high-cardinality IDs (`user_id`) into Prometheus metric labels.',
    ],
    tradeoffs: [
      {
        aspect: 'Telemetry Granularity vs Cost',
        pros: '100% trace retention catches every rare edge case.',
        cons: 'Storing every span at high RPS can cost more than the compute fleet itself — use smart sampling.',
      },
    ],
    realWorldCase: {
      company: 'Shopify / Honeycomb',
      system: 'OpenTelemetry Distributed Tracing & SLO Alerting',
      scaleMetrics: ['Millions of spans/sec', 'Sub-minute MTTR', 'SLO burn-rate alerts'],
      problem:
        'Averages hid critical checkout failures affecting 0.5% of merchants on specific database shards.',
      solution:
        'Propagating `trace_id` and `shard_id` across all services allowed engineers to slice p99 latency by shard in seconds.',
      outcome:
        'Cut incident Mean Time to Resolution (MTTR) dramatically and eliminated noisy CPU alerts in favor of user-facing SLO alerts.',
      codeTitle: 'otel-logger.ts — Structured Log with Trace Correlation',
      codeLanguage: 'typescript',
      codeSnippet: `export function logStructured(
  level: 'info' | 'warn' | 'error',
  message: string,
  traceId: string,
  meta: Record<string, unknown> = {}
): void {
  console.log(
    JSON.stringify({
      ts: new Date().toISOString(),
      level,
      trace_id: traceId,
      msg: message,
      ...meta,
    })
  );
}`,
    },
  },
};
