import type { Lesson } from '../../types/curriculum';

export const monitoringLesson: Lesson = {
  id: 'monitoring',
  moduleId: 'observability',
  orderInModule: 1,
  title: 'Monitoring',
  subtitle: 'Tracking known health indicators, uptime SLAs, and threshold dashboards to detect when a system breaks.',
  duration: '8 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'Monitoring "known unknowns" (CPU, RAM, HTTP 5xx, uptime)',
    'Black-box vs White-box monitoring',
    'How Monitoring differs from Observability',
  ],
  steps: [
    {
      id: 'mon-1',
      stepNumber: 1,
      shortLabel: 'Health Checks',
      phase: 'SETUP',
      title: 'Watching predefined health thresholds',
      description:
        'Monitoring continuously polls predefined health checks (`/healthz`, CPU %, disk space, HTTP 5xx rate) and displays them on dashboards. When a known threshold is crossed, it flags the failure.',
      keyIdea: 'Monitoring answers "Is the system healthy right now?" based on failure modes you already predicted.',
      calloutBanner: 'Monitoring = Known Unknowns (CPU > 85%, 5xx > 1%, Disk > 90%)',
      metrics: [
        { label: 'FOCUS', value: 'known failures', tone: 'default' },
        { label: 'UPTIME CHECK', value: 'every 10s', tone: 'good' },
        { label: 'SCOPE', value: 'system health', tone: 'good' },
      ],
      nodes: [
        { id: 'app', label: 'Prod Fleet', sublabel: '/healthz', x: 155, y: 215, shape: 'box', tone: 'peach', detail: 'Exposes health status & resource usage.' },
        { id: 'mon', label: 'Monitor Poller', sublabel: 'Prometheus / Ping', x: 355, y: 215, shape: 'gateway', tone: 'blue', highlight: true, detail: 'Checks predefined thresholds every 10s.' },
        { id: 'dash', label: 'SLA Dashboard', sublabel: '99.98% Up', x: 540, y: 215, shape: 'cache', tone: 'green', detail: 'Shows green/red status for known checks.' },
      ],
      edges: [
        { id: 'e1', from: 'mon', to: 'app', packetType: 'request', label: 'poll' },
        { id: 'e2', from: 'mon', to: 'dash', packetType: 'response', label: 'status' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Monitoring is the practice of collecting and checking predefined metrics and health checks to verify whether a system is operating within expected thresholds (known unknowns), such as CPU saturation, disk usage, or HTTP 5xx error rates.\n\nThink of Monitoring like the dashboard gauges in your car: the speedometer, fuel gauge, and "Check Engine" light tell you *that* something you already know about is wrong (e.g., fuel is low or engine is overheating) — even if they don’t tell you *which* tiny wire caused it.',
    coreMechanics: [
      'Black-Box Monitoring: Probes the system from the outside (HTTP uptime pings, synthetic checkout bots) without knowing internal state.',
      'White-Box Monitoring: Reads internal telemetry exposed by the app (DB pool usage, queue depth, GC pauses).',
    ],
    whenToUse: [
      'Always set up Monitoring on day 1 for uptime, SSL expiry, disk space, and 5xx error rates.',
    ],
    whenToAvoid: [
      'Do not rely on Monitoring dashboards alone to debug complex, never-before-seen bugs in microservices — that requires Observability.',
    ],
    tradeoffs: [
      {
        aspect: 'Simplicity vs Depth',
        pros: 'Cheap, lightweight, and immediately tells you when the site is down.',
        cons: 'Cannot explain novel "unknown-unknown" failures affecting specific user subsets.',
      },
    ],
    realWorldCase: {
      company: 'Pingdom / UptimeRobot + Datadog',
      system: 'Multi-Region Synthetic Uptime Monitoring',
      scaleMetrics: ['Checks every 30s', '5 global regions', '< 1 min outage detection'],
      problem:
        'Internal server metrics looked green even though a broken DNS record prevented users in Europe from reaching the login page.',
      solution:
        'Synthetic black-box monitors run real headless browser checks from 5 continents every 30 seconds.',
      outcome:
        'Detects external DNS/CDN outages immediately before customers complain.',
      codeTitle: 'health-endpoint.ts — Readiness & Liveness Check',
      codeLanguage: 'typescript',
      codeSnippet: `export async function checkReadiness(dbPing: () => Promise<boolean>, redisPing: () => Promise<boolean>) {
  const [dbOk, redisOk] = await Promise.all([dbPing(), redisPing()]);
  const healthy = dbOk && redisOk;
  return {
    status: healthy ? 200 : 503,
    body: { status: healthy ? 'ready' : 'degraded', dbOk, redisOk },
  };
}`,
    },
  },
};

export const observabilityLesson: Lesson = {
  id: 'observability',
  moduleId: 'observability',
  orderInModule: 2,
  title: 'Observability',
  subtitle: 'Debugging novel "unknown-unknown" failures using high-cardinality telemetry without shipping new code.',
  duration: '10 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Monitoring (Is it broken?) vs Observability (Why is it broken?)',
    'High-cardinality slicing (by user_id, shard_id, region)',
    'Combining Logs, Metrics, Traces, and Correlation IDs',
  ],
  steps: [
    {
      id: 'obs-new-1',
      stepNumber: 1,
      shortLabel: 'Slice & Debug',
      phase: 'PATTERN',
      title: 'Asking arbitrary questions of production',
      description:
        'Monitoring says "99.5% requests are OK". Observability lets you slice that failing 0.5% by `tenant_id`, `shard_id`, and `app_version` to discover that only `v2.4` on `shard_3` is failing.',
      keyIdea: 'Monitoring tells you THAT something is broken; Observability lets you ask WHY without guessing or redeploying.',
      calloutBanner: 'Observability = Unknown Unknowns (Slice by shard_id, tenant_id, trace_id)',
      metrics: [
        { label: 'FOCUS', value: 'root cause (why)', tone: 'good' },
        { label: 'CARDINALITY', value: 'high (per-user)', tone: 'good' },
        { label: 'MTTR', value: '-70%', tone: 'good' },
      ],
      nodes: [
        { id: 'svc', label: 'App Telemetry', sublabel: 'Logs + Traces', x: 155, y: 215, shape: 'box', tone: 'peach', detail: 'Emits wide structured events with context.' },
        { id: 'store', label: 'Observability Engine', sublabel: 'Honeycomb / Tempo', x: 365, y: 215, shape: 'database', tone: 'lavender', highlight: true, detail: 'Queries arbitrary dimensions in seconds.' },
        { id: 'eng', label: 'Engineer', sublabel: 'Finds Shard 3 bug', x: 545, y: 215, shape: 'users', tone: 'green', detail: 'Pinpoints root cause without redeploying.' },
      ],
      edges: [
        { id: 'e1', from: 'svc', to: 'store', packetType: 'request', label: 'wide events' },
        { id: 'e2', from: 'eng', to: 'store', packetType: 'response', label: 'slice/query' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Observability is a property of a system that allows engineers to understand its internal state and debug novel, unpredicted failures ("unknown unknowns") purely by inspecting external outputs (Metrics, Structured Logs, and Distributed Traces) without deploying new debug code.\n\nThink of Observability like a hospital MRI & blood-lab workup: whereas Monitoring is just a thermometer saying "you have a fever", Observability lets the doctor zoom into your exact cells, trace where the blockage is, and pinpoint *why* it is happening.',
    coreMechanics: [
      'High-Cardinality Context: Attach `user_id`, `tenant_id`, `shard_id`, `release_sha`, and `trace_id` to events.',
      'Wide Canonical Events: Emit one rich structured event per request per service instead of 20 scattered `console.log` lines.',
    ],
    whenToUse: [
      'Essential for distributed systems and microservices where failures happen in weird combinations of user, region, and version.',
    ],
    whenToAvoid: [
      'Avoid dumping unstructured plain-text logs everywhere — unstructured text cannot be sliced or aggregated cleanly.',
    ],
    tradeoffs: [
      {
        aspect: 'Telemetry Cost vs Debug Speed',
        pros: 'Cuts Mean Time to Resolution (MTTR) from hours to minutes.',
        cons: 'High-cardinality indexing costs more storage — use smart tail-based sampling.',
      },
    ],
    realWorldCase: {
      company: 'Honeycomb / Slack',
      system: 'High-Cardinality Wide-Event Observability',
      scaleMetrics: ['Millions of events/sec', 'Sub-second slice queries', 'Zero blind spots'],
      problem:
        'Average latency dashboards looked normal while enterprise customers on a specific database shard experienced 8-second timeouts.',
      solution:
        'Engineers sliced wide telemetry events by `customer_tier` and `db_shard` in real time, immediately isolating the noisy-neighbor shard.',
      outcome:
        'Resolved subtle, customer-specific production incidents in minutes without guesswork.',
      codeTitle: 'wide-event.ts — Canonical Wide Event Context',
      codeLanguage: 'typescript',
      codeSnippet: `export interface WideEvent {
  traceId: string;
  correlationId: string;
  service: string;
  route: string;
  statusCode: number;
  durationMs: number;
  tenantId?: string;
  dbShard?: string;
  error?: string;
}`,
    },
  },
};

export const loggingLesson: Lesson = {
  id: 'logging',
  moduleId: 'observability',
  orderInModule: 3,
  title: 'Logging (Structured & Centralized)',
  subtitle: 'Recording searchable JSON events across hundreds of servers without leaking secrets or drowning in noise.',
  duration: '8 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'Plain-text vs Structured JSON logging',
    'Log levels (DEBUG, INFO, WARN, ERROR)',
    'Centralized aggregation (ELK / Grafana Loki) & PII scrubbing',
  ],
  steps: [
    {
      id: 'log-1',
      stepNumber: 1,
      shortLabel: 'Central Logs',
      phase: 'PATTERN',
      title: 'Shipping structured JSON logs to one place',
      description:
        'Instead of SSH-ing into 20 servers to `grep` text files, every container writes structured JSON to `stdout`. A log collector ships them to Loki/Elasticsearch for instant search.',
      keyIdea: 'Always log structured JSON with `trace_id` and `level` — never concatenate unstructured strings.',
      calloutBanner: 'JSON stdout -> Log Collector -> Loki / Elasticsearch',
      metrics: [
        { label: 'FORMAT', value: 'JSON', tone: 'good' },
        { label: 'RETENTION', value: '30 days', tone: 'default' },
        { label: 'PII MASKING', value: 'enabled', tone: 'good' },
      ],
      nodes: [
        { id: 's1', label: 'Pod 1 (stdout)', x: 155, y: 145, shape: 'box', tone: 'peach', detail: 'Emits JSON log lines.' },
        { id: 's2', label: 'Pod 2 (stdout)', x: 155, y: 285, shape: 'box', tone: 'peach', detail: 'Emits JSON log lines.' },
        { id: 'ship', label: 'FluentBit / Agent', x: 355, y: 215, shape: 'queue', tone: 'yellow', detail: 'Batches & scrubs sensitive fields.' },
        { id: 'loki', label: 'Loki / ELK', x: 540, y: 215, shape: 'database', tone: 'blue', highlight: true, detail: 'Central searchable log store.' },
      ],
      edges: [
        { id: 'e1', from: 's1', to: 'ship', packetType: 'request' },
        { id: 'e2', from: 's2', to: 'ship', packetType: 'request' },
        { id: 'e3', from: 'ship', to: 'loki', packetType: 'response' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Logging captures immutable, timestamped records of discrete events inside an application. Modern systems use structured JSON logging emitted to `stdout` and shipped asynchronously by log agents (FluentBit/Vector) into centralized search engines (Grafana Loki, Elasticsearch, Datadog).\n\nThink of Logging like an airplane’s black-box flight recorder: while everything is flying smoothly you rarely read it, but the moment something goes wrong, you open the exact timestamped log to see every switch that flipped right before the error.',
    coreMechanics: [
      'Structured JSON: `{ "level": "error", "trace_id": "abc", "order_id": 42, "msg": "Payment timeout" }` is machine-searchable.',
      'Log Levels: Use `ERROR` for actionable failures, `WARN` for recoverable anomalies, `INFO` for key lifecycle events, and `DEBUG` only in dev/staging.',
      'PII Scrubbing: Strip passwords, JWTs, and credit card numbers before logs leave the process.',
    ],
    whenToUse: [
      'Log every unexpected error with its stack trace, `correlation_id`, and safe business context (`order_id`).',
    ],
    whenToAvoid: [
      'Never log inside tight loops or log full request bodies containing passwords/tokens — it explodes storage bills and creates security breaches.',
    ],
    tradeoffs: [
      {
        aspect: 'Log Volume vs Cost',
        pros: 'Detailed `INFO`/`DEBUG` logs make debugging easy.',
        cons: 'Verbose logging at 50k RPS can generate terabytes/day and cost thousands of dollars.',
      },
    ],
    realWorldCase: {
      company: 'Grafana Labs (Loki)',
      system: 'Label-Indexed Centralized Log Aggregation',
      scaleMetrics: ['Petabytes of logs', '10x cheaper than full-text', 'Correlated with Traces'],
      problem:
        'Full-text indexing every single word in gigabytes of JSON logs per minute made Elasticsearch clusters huge and expensive.',
      solution:
        'Loki indexes only small metadata labels (`service`, `env`, `level`) and compresses raw log chunks in S3, jumping directly from a Trace ID to the exact log lines.',
      outcome:
        'Cut log storage costs dramatically while keeping incident debugging fast.',
      codeTitle: 'safe-logger.ts — Structured JSON Logger with PII Redaction',
      codeLanguage: 'typescript',
      codeSnippet: `const SENSITIVE_KEYS = new Set(['password', 'token', 'authorization', 'cardNumber']);

export function redactPii(obj: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(obj).map(([k, v]) => [k, SENSITIVE_KEYS.has(k) ? '[REDACTED]' : v])
  );
}`,
    },
  },
};

export const metricsLesson: Lesson = {
  id: 'metrics',
  moduleId: 'observability',
  orderInModule: 4,
  title: 'Metrics (Counters, Gauges, Histograms)',
  subtitle: 'Lightweight numeric time-series that power real-time dashboards and auto-scalers.',
  duration: '9 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'Counter vs Gauge vs Histogram',
    'RED Method (Rate, Errors, Duration) & USE Method',
    'Pull (Prometheus) vs Push (StatsD/OTLP)',
  ],
  steps: [
    {
      id: 'met-1',
      stepNumber: 1,
      shortLabel: 'Time-Series',
      phase: 'PATTERN',
      title: 'Aggregating millions of requests into tiny numbers',
      description:
        'Instead of storing 10,000 log lines per second, the app increments in-memory Counters and Histogram buckets. Prometheus scrapes `/metrics` every 15 seconds.',
      keyIdea: 'Metrics are cheap to store and super fast to graph over 30 days because they store aggregated numbers, not per-request text.',
      calloutBanner: 'Counter (total reqs) · Gauge (active conns) · Histogram (P99)',
      metrics: [
        { label: 'STORAGE COST', value: 'very low', tone: 'good' },
        { label: 'SCRAPE INTERVAL', value: '15 sec', tone: 'default' },
        { label: 'P99 ACCURACY', value: 'histogram', tone: 'good' },
      ],
      nodes: [
        { id: 'app', label: 'App (/metrics)', sublabel: 'Counters + Buckets', x: 155, y: 215, shape: 'box', tone: 'peach', detail: 'Exposes numeric metrics in memory.' },
        { id: 'prom', label: 'Prometheus', sublabel: 'TSDB', x: 365, y: 215, shape: 'database', tone: 'green', highlight: true, detail: 'Scrapes and stores time-series data.' },
        { id: 'graf', label: 'Grafana', sublabel: 'RED Dashboards', x: 545, y: 215, shape: 'cache', tone: 'blue', detail: 'Plots RPS, error %, and P99 latency.' },
      ],
      edges: [
        { id: 'e1', from: 'prom', to: 'app', packetType: 'request', label: 'scrape 15s' },
        { id: 'e2', from: 'prom', to: 'graf', packetType: 'response', label: 'PromQL' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Metrics are numeric measurements sampled over time intervals (time-series) using Counters (monotonically increasing totals), Gauges (current snapshots like active connections), and Histograms (latency distribution buckets for P50/P95/P99).\n\nThink of Metrics like a fitness smartwatch: it doesn’t write a diary paragraph for every heartbeat (that’s Logging); instead it tracks compact numbers — steps per minute, current heart rate, and average pace — so you can see 30-day trends at a glance.',
    coreMechanics: [
      'Counter: Only goes up (e.g., `http_requests_total`) — use `rate()` to get RPS.',
      'Gauge: Goes up and down (e.g., `active_db_connections`, `queue_depth`).',
      'Histogram: Groups latencies into buckets (`<10ms`, `<50ms`, `<200ms`) so P99 can be computed across 100 servers.',
    ],
    whenToUse: [
      'Use Metrics for real-time dashboards, Kubernetes auto-scaling (HPA), and SLO alerting.',
    ],
    whenToAvoid: [
      'Never put unbounded values like `user_id` or `email` into metric labels — it causes cardinality explosion and crashes Prometheus!',
    ],
    tradeoffs: [
      {
        aspect: 'Efficiency vs Granularity',
        pros: 'Tiny storage footprint even at 100k+ RPS.',
        cons: 'Aggregated numbers cannot tell you *which specific user* hit an error.',
      },
    ],
    realWorldCase: {
      company: 'SoundCloud / Prometheus',
      system: 'Pull-Based Time-Series Metrics at Scale',
      scaleMetrics: ['Millions of time-series', '15s scrape resolution', 'RED dashboards'],
      problem:
        'Traditional monitoring tools struggled to track dynamic, ephemeral microservice containers that scaled up and down constantly.',
      solution:
        'SoundCloud created Prometheus: a pull-based time-series database with multi-dimensional labels and PromQL.',
      outcome:
        'Became the cloud-native industry standard for Kubernetes and microservice metrics.',
      codeTitle: 'red-metrics.ts — Lightweight RED Metrics Collector',
      codeLanguage: 'typescript',
      codeSnippet: `export class RedMetrics {
  requestsTotal = 0;
  errorsTotal = 0;
  latenciesMs: number[] = [];

  record(statusCode: number, durationMs: number): void {
    this.requestsTotal += 1;
    if (statusCode >= 500) this.errorsTotal += 1;
    this.latenciesMs.push(durationMs);
  }
}`,
    },
  },
};

export const distributedTracesLesson: Lesson = {
  id: 'distributed-traces',
  moduleId: 'observability',
  orderInModule: 5,
  title: 'Distributed Traces',
  subtitle: 'Following a single request’s waterfall across 10 microservices to spot the exact slow hop.',
  duration: '10 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Trace vs Span vs Parent-Child waterfall',
    'W3C traceparent header propagation',
    'Head-based vs Tail-based sampling',
  ],
  steps: [
    {
      id: 'dt-1',
      stepNumber: 1,
      shortLabel: 'Waterfall',
      phase: 'PATTERN',
      title: 'Pinpointing the 1.8s bottleneck in a 10-hop call',
      description:
        'A checkout request takes 2.1s. The Distributed Trace waterfall (`trace_id=9f2a`) immediately reveals: Gateway (12 ms) -> Orders (40 ms) -> FraudDB query (1,850 ms!).',
      keyIdea: 'Every service must forward the `traceparent` HTTP/gRPC header so spans stitch into one unified timeline.',
      calloutBanner: 'Trace 9f2a: Gateway (12ms) -> Orders (40ms) -> FraudDB (1850ms)',
      metrics: [
        { label: 'TOTAL TIME', value: '2,100 ms', tone: 'bad' },
        { label: 'BOTTLENECK', value: 'FraudDB (88%)', tone: 'bad' },
        { label: 'PROTOCOL', value: 'W3C OTel', tone: 'good' },
      ],
      nodes: [
        { id: 'gw', label: 'Span 1: Gateway', sublabel: '12 ms', x: 140, y: 215, shape: 'gateway', tone: 'green', detail: 'Creates root trace_id.' },
        { id: 'ord', label: 'Span 2: Orders', sublabel: '40 ms', x: 335, y: 215, shape: 'box', tone: 'peach', detail: 'Forwards traceparent header.' },
        { id: 'fraud', label: 'Span 3: FraudDB', sublabel: '1,850 ms !', x: 535, y: 215, shape: 'database', tone: 'red', highlight: true, detail: 'Missing SQL index found immediately!' },
      ],
      edges: [
        { id: 'e1', from: 'gw', to: 'ord', packetType: 'request', label: 'trace_id' },
        { id: 'e2', from: 'ord', to: 'fraud', packetType: 'failed', label: '1.85s' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Distributed Tracing tracks the end-to-end journey of a single request as it hops across multiple microservices, databases, and queues. Each unit of work is recorded as a Span (`startTime`, `duration`, `parentSpanId`) stitched together by a shared `trace_id` propagated via W3C `traceparent` headers.\n\nThink of Distributed Tracing like a package tracking timeline from an online store: instead of just knowing "your package was late", you see *every stop* — Packed at Warehouse (1 hour), Airport Customs (18 hours!), Local Courier (2 hours) — so you know immediately that Customs was the bottleneck.',
    coreMechanics: [
      'Root Span & Child Spans: The edge gateway starts a `trace_id`; every downstream RPC/DB call creates a child span.',
      'Context Propagation: Pass `traceparent` across HTTP headers, gRPC metadata, and Kafka message headers.',
      'Tail-Based Sampling: Buffer spans briefly and keep 100% of traces that had errors or P99 slowness, while sampling 1% of normal traffic.',
    ],
    whenToUse: [
      'Essential whenever a user request touches 3+ services or asynchronous queues.',
    ],
    whenToAvoid: [
      'Avoid 100% tracing in production at massive RPS without sampling — collector bandwidth and storage will spike.',
    ],
    tradeoffs: [
      {
        aspect: 'Head vs Tail Sampling',
        pros: 'Head sampling (decide at entry) uses zero buffer RAM.',
        cons: 'Tail sampling catches 100% of rare errors because it decides *after* the request finishes.',
      },
    ],
    realWorldCase: {
      company: 'Uber (Jaeger)',
      system: 'OpenTelemetry & Jaeger Microservice Tracing',
      scaleMetrics: ['4,000+ services', 'Millions of spans/sec', 'Sub-second root cause'],
      problem:
        'When ride-matching latency spiked, engineers could not tell which of 50 downstream microservices was responsible.',
      solution:
        'Uber built Jaeger to instrument RPCs, Redis, and storage calls uniformly across Go, Java, and Python services.',
      outcome:
        'Engineers pinpoint slow RPCs and N+1 database queries in a single waterfall view.',
      codeTitle: 'trace-context.ts — Propagating W3C Trace Headers',
      codeLanguage: 'typescript',
      codeSnippet: `export function buildTraceHeaders(traceId: string, spanId: string): Record<string, string> {
  // W3C Trace Context format: version-traceId-spanId-flags
  return {
    traceparent: \`00-\${traceId}-\${spanId}-01\`,
  };
}`,
    },
  },
};

export const alertingLesson: Lesson = {
  id: 'alerting',
  moduleId: 'observability',
  orderInModule: 6,
  title: 'Alerting & Incident Response',
  subtitle: 'Waking engineers up only when real users are hurt — avoiding alert fatigue with SLO burn-rate alerts.',
  duration: '8 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'Symptom-based (SLO) vs Cause-based (CPU) alerts',
    'Preventing Alert Fatigue',
    'Runbooks, severity tiers, and escalation policies',
  ],
  steps: [
    {
      id: 'al-1',
      stepNumber: 1,
      shortLabel: 'SLO Alert',
      phase: 'PATTERN',
      title: 'Page on user pain, not noisy CPU spikes',
      description:
        'CPU hitting 85% for 2 minutes while users see 200 OK in 30 ms is NOT an emergency. Page the on-call engineer only when Error Budget burn rate threatens the 99.9% user SLO.',
      keyIdea: 'Every wake-up page must be actionable, urgent, and linked to a clear Runbook.',
      calloutBanner: 'CPU 85% -> Slack warning · Checkout 5xx > 1% -> PagerDuty Page!',
      metrics: [
        { label: 'FALSE ALARMS', value: '-80%', tone: 'good' },
        { label: 'TRIGGER', value: 'SLO burn rate', tone: 'good' },
        { label: 'RUNBOOK', value: 'attached', tone: 'good' },
      ],
      nodes: [
        { id: 'prom', label: 'Alertmanager', sublabel: 'SLO Rules', x: 165, y: 215, shape: 'gateway', tone: 'yellow', highlight: true, detail: 'Evaluates error-budget burn rate.' },
        { id: 'slack', label: 'Slack (#ops-info)', sublabel: 'Low priority', x: 485, y: 135, shape: 'box', tone: 'blue', detail: 'Non-urgent warnings for morning review.' },
        { id: 'pager', label: 'PagerDuty (On-Call)', sublabel: 'Urgent Page!', x: 485, y: 295, shape: 'users', tone: 'red', detail: 'Wakes engineer with Runbook link.' },
      ],
      edges: [
        { id: 'e1', from: 'prom', to: 'slack', packetType: 'response', dashed: true, label: 'warn' },
        { id: 'e2', from: 'prom', to: 'pager', packetType: 'failed', label: 'SLO burn' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Alerting evaluates telemetry rules continuously and notifies engineers via Slack, email, or PagerDuty when a system breaches or is rapidly burning its Service Level Objective (SLO). Effective alerting prioritizes symptom-based user impact over noisy low-level resource spikes.\n\nThink of Alerting like a home smoke alarm: if the alarm goes off every time you fry an egg (noisy CPU alert), you will eventually unplug the battery (Alert Fatigue) and miss a real fire! Good alerting only rings loudly when real users are actually getting burned.',
    coreMechanics: [
      'Symptom-Based Alerting: Page when checkout errors or P99 latency breach SLO — not just because 1 of 20 pods had high CPU.',
      'Burn-Rate Alerts: Detect fast outages (2% of monthly error budget burned in 1 hour) without noisy single-spike pages.',
      'Actionable Runbooks: Every critical alert URL links directly to diagnosis & rollback steps.',
    ],
    whenToUse: [
      'Page on-call engineers ONLY for urgent user-facing outages or imminent data loss.',
    ],
    whenToAvoid: [
      'Never send critical pages for non-actionable warnings — route those to a ticket or Slack channel.',
    ],
    tradeoffs: [
      {
        aspect: 'Sensitivity vs Alert Fatigue',
        pros: 'Tight thresholds catch issues seconds earlier.',
        cons: 'Too many false positives cause engineers to ignore real emergencies.',
      },
    ],
    realWorldCase: {
      company: 'Google SRE',
      system: 'Multi-Window SLO Error Budget Alerting',
      scaleMetrics: ['99.95%+ SLOs', 'Near-zero false pages', 'Runbook-driven'],
      problem:
        'Thousands of threshold alerts on individual servers overwhelmed on-call SREs with false alarms.',
      solution:
        'Google SRE shifted to multi-window SLO burn-rate alerts that only page when user-visible error rates will exhaust the monthly error budget.',
      outcome:
        'Dramatically reduced on-call burnout while catching real outages faster.',
      codeTitle: 'slo-burn-rate.ts — Error Budget Burn Rate Check',
      codeLanguage: 'typescript',
      codeSnippet: `export function shouldPageOnCall(
  errorRate: number, // e.g., 0.02 (2% 5xx)
  sloTarget = 0.999  // 99.9% availability => 0.001 allowed error budget
): boolean {
  const allowedBudget = 1 - sloTarget;
  const burnRate = errorRate / allowedBudget;
  // Burn rate >= 14.4x exhausts a 30-day budget in < 2 days -> page immediately!
  return burnRate >= 14.4;
}`,
    },
  },
};

export const correlationIdLesson: Lesson = {
  id: 'correlation-id',
  moduleId: 'observability',
  orderInModule: 7,
  title: 'Correlation ID',
  subtitle: 'Tagging every log, queue job, and API call with one shared ID so nothing gets lost across services.',
  duration: '7 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'Generating X-Correlation-Id at the API Gateway',
    'Propagating Correlation ID across HTTP and Message Queues',
    'Difference between Correlation ID and Trace ID',
  ],
  steps: [
    {
      id: 'cid-1',
      stepNumber: 1,
      shortLabel: 'Tag & Follow',
      phase: 'PATTERN',
      title: 'One ID stitched through API, Queue, and Worker',
      description:
        'The API Gateway generates `X-Correlation-Id: req_8f21` (or accepts one from mobile), returns it in the response header, and passes it into Kafka jobs and worker logs.',
      keyIdea: 'When a user reports "Error ID: req_8f21", searching that single string shows every log across every service and background worker.',
      calloutBanner: 'Gateway (req_8f21) -> Orders -> Kafka -> Email Worker (req_8f21)',
      metrics: [
        { label: 'HEADER', value: 'X-Correlation-Id', tone: 'default' },
        { label: 'LOG SEARCH', value: '1 query', tone: 'good' },
        { label: 'OVERHEAD', value: '< 0.01 ms', tone: 'good' },
      ],
      nodes: [
        { id: 'gw', label: 'API Gateway', sublabel: 'req_8f21', x: 145, y: 215, shape: 'gateway', tone: 'blue', highlight: true, detail: 'Generates UUID if missing.' },
        { id: 'ord', label: 'Orders Svc', sublabel: 'req_8f21', x: 335, y: 215, shape: 'box', tone: 'peach', detail: 'Includes req_8f21 in every JSON log.' },
        { id: 'q', label: 'Kafka Job', sublabel: 'req_8f21', x: 525, y: 215, shape: 'queue', tone: 'yellow', detail: 'Preserves ID even asynchronously!' },
      ],
      edges: [
        { id: 'e1', from: 'gw', to: 'ord', packetType: 'request', label: 'req_8f21' },
        { id: 'e2', from: 'ord', to: 'q', packetType: 'response', label: 'req_8f21' },
      ],
    },
  ],
  documentation: {
    explanation:
      'A Correlation ID (`X-Correlation-Id` or `X-Request-Id`) is a unique identifier generated at the system’s entry edge and propagated across every downstream HTTP/gRPC call, message queue payload, and structured log entry belonging to the same user business flow.\n\nThink of a Correlation ID like a hospital wristband number: from the moment you walk into the ER, through X-ray, blood lab, and pharmacy, every department writes that same wristband number on your chart — so anyone can pull your entire story with one lookup.',
    coreMechanics: [
      'Edge Generation: Gateway checks for incoming `X-Correlation-Id`; if absent, generates a UUIDv4/ULID.',
      'Async Propagation: Attach the Correlation ID inside Kafka/SQS message headers so background workers keep the chain alive.',
      'User Support: Return `X-Request-Id` in HTTP error responses so users can paste it to support.',
    ],
    whenToUse: [
      'Implement Correlation IDs in every backend API — even in a simple monolith, it separates concurrent users’ logs cleanly.',
    ],
    whenToAvoid: [
      'Do not trust raw arbitrary client-supplied Correlation IDs without length/character sanitization (prevent log injection).',
    ],
    tradeoffs: [
      {
        aspect: 'Correlation ID vs Trace ID',
        pros: 'Correlation ID is dead-simple (just 1 header + log field) with zero extra agent infra.',
        cons: 'Unlike Distributed Tracing spans, Correlation ID alone does not measure exact parent-child timing waterfalls.',
      },
    ],
    realWorldCase: {
      company: 'Stripe & GitHub APIs',
      system: 'Request-Id Header on Every API Response',
      scaleMetrics: ['Every HTTP response', 'Instant log lookup', 'Support-friendly'],
      problem:
        'When a merchant reported a failed charge, searching logs by timestamp among thousands of concurrent requests took forever.',
      solution:
        'Stripe returns `Request-Id: req_...` on every response and attaches it to all internal logs and webhook deliveries.',
      outcome:
        'Support and engineers locate the exact failing execution path in one search.',
      codeTitle: 'correlation-middleware.ts — Express / Fetch Correlation Middleware',
      codeLanguage: 'typescript',
      codeSnippet: `export function resolveCorrelationId(headers: Record<string, string | undefined>): string {
  const incoming = headers['x-correlation-id'];
  if (incoming && /^[a-zA-Z0-9_-]{8,64}$/.test(incoming)) {
    return incoming;
  }
  return crypto.randomUUID();
}`,
    },
  },
};
