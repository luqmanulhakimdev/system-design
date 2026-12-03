import type { Lesson } from '../../types/curriculum';

export const clientServerLesson: Lesson = {
  id: 'client-server-dns',
  moduleId: 'foundations',
  orderInModule: 1,
  title: 'Client-Server & DNS Resolution',
  subtitle: 'How a browser finds your server across the globe in under 50 milliseconds.',
  duration: '8 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'Recursive DNS resolution & TTL caching',
    'TCP handshake & TLS termination',
    'Reverse proxy & origin server flow',
  ],
  steps: [
    {
      id: 'csd-1',
      stepNumber: 1,
      shortLabel: 'DNS Lookup',
      phase: 'SETUP',
      title: 'Translating names to IP addresses',
      description:
        'Before a single byte of HTML is fetched, the client asks a DNS resolver to translate `api.shop.com` into an IPv4/IPv6 address. Cached DNS records at the browser, OS, or ISP resolver avoid hitting root/TLD nameservers.',
      keyIdea: 'DNS TTL balances fast failover (low TTL like 60s) against lower lookup latency (high TTL like 3600s).',
      calloutBanner: 'api.shop.com -> 104.18.22.41',
      metrics: [
        { label: 'DNS CACHE HIT', value: '< 2 ms', tone: 'good' },
        { label: 'COLD LOOKUP', value: '35 ms', tone: 'warn' },
        { label: 'PROTOCOL', value: 'UDP / DoH', tone: 'default' },
      ],
      nodes: [
        { id: 'client', label: 'Browser', x: 150, y: 220, shape: 'users', tone: 'neutral', detail: 'Checks local browser & OS DNS cache first.' },
        { id: 'dns', label: 'DNS Resolver', sublabel: '1.1.1.1 / ISP', x: 350, y: 130, shape: 'cache', tone: 'blue', detail: 'Recursive resolver querying Root -> TLD -> Authoritative NS.' },
        { id: 'edge', label: 'Edge Server', sublabel: '104.18.22.41', x: 540, y: 220, shape: 'gateway', tone: 'green', detail: 'Nearest Anycast edge PoP returned by DNS.' },
      ],
      edges: [
        { id: 'e1', from: 'client', to: 'dns', packetType: 'request', label: 'A record?' },
        { id: 'e2', from: 'dns', to: 'client', packetType: 'response', label: '104.18.22.41' },
      ],
    },
    {
      id: 'csd-2',
      stepNumber: 2,
      shortLabel: 'TLS & Origin',
      phase: 'PATTERN',
      title: 'TLS termination & origin routing',
      description:
        'The client opens a TCP + TLS 1.3 connection to the Edge Proxy. The proxy terminates TLS encryption, inspects HTTP headers, and forwards the request over a persistent keep-alive pool to the backend origin server.',
      keyIdea: 'Terminating TLS at the edge saves backend CPUs from expensive cryptographic handshakes.',
      calloutBanner: 'TLS 1.3 (1-RTT) -> Persistent Origin Pool',
      metrics: [
        { label: 'TLS HANDSHAKE', value: '1-RTT', tone: 'good' },
        { label: 'ORIGIN REUSE', value: 'keep-alive', tone: 'good' },
        { label: 'LATENCY SAVED', value: '~45 ms', tone: 'good' },
      ],
      nodes: [
        { id: 'client', label: 'Browser', x: 150, y: 220, shape: 'users', tone: 'neutral', detail: 'Establishes encrypted HTTPS session.' },
        { id: 'edge', label: 'Edge Proxy', sublabel: 'TLS 1.3', x: 350, y: 220, shape: 'gateway', tone: 'blue', detail: 'Decrypts TLS and enforces rate limits.' },
        { id: 'origin', label: 'App Server', sublabel: 'Node / Go', x: 540, y: 220, shape: 'box', tone: 'peach', detail: 'Receives clean HTTP over warm internal connections.' },
      ],
      edges: [
        { id: 'e1', from: 'client', to: 'edge', packetType: 'request' },
        { id: 'e2', from: 'edge', to: 'origin', packetType: 'response' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Client-Server & DNS architecture is the fundamental flow of how a user device finds and connects to a web server. First, DNS translates a human-readable domain name (like shop.com) into an IP address, then the browser opens a secure encrypted connection (HTTPS/TLS) and sends the request to the backend server.\n\nThink of DNS like the contacts app on your phone: you type "shop.com", and DNS looks up the actual IP number (like 104.18.22.41) so your browser knows which server to call before opening a secure connection.',
    coreMechanics: [
      'Hierarchical DNS: Browser Cache -> OS Cache -> Recursive Resolver -> Root -> TLD (.com) -> Authoritative Nameserver.',
      'Anycast Routing: Multiple global edge servers advertise the same IP address; BGP routes users to the nearest healthy PoP.',
      'Connection Pooling: Reverse proxies maintain warm TCP connections to origin servers to eliminate per-request handshake overhead.',
    ],
    whenToUse: [
      'Use low DNS TTLs (30–60s) when relying on DNS-based failover or blue-green IP swaps.',
      'Use Anycast + Edge TLS termination for any public-facing API or web application with global users.',
    ],
    whenToAvoid: [
      'Avoid relying solely on DNS round-robin for instant health-check failover — clients and ISPs often ignore short TTLs.',
    ],
    tradeoffs: [
      {
        aspect: 'DNS TTL Duration',
        pros: 'High TTL (1h+) reduces DNS query volume and improves p50 latency.',
        cons: 'High TTL delays traffic shifting during an outage; low TTL increases resolver load.',
      },
    ],
    realWorldCase: {
      company: 'Cloudflare',
      system: '1.1.1.1 Anycast DNS & Edge Termination',
      scaleMetrics: ['330+ cities worldwide', '< 14 ms global DNS p50', '55M+ req/sec'],
      problem:
        'Traditional centralized DNS and TLS origin servers added 100–300 ms of round-trip handshake latency for users far from US/EU data centers.',
      solution:
        'Cloudflare terminates DNS and TLS 1.3 at 330+ Anycast edge locations close to the user, then routes traffic to origins over optimized persistent backbone tunnels.',
      outcome:
        'Cut connection setup time by over 60% globally while absorbing multi-terabit DDoS attacks at the edge.',
      codeTitle: 'dns-cache-resolver.ts — TTL-Aware DNS Cache',
      codeLanguage: 'typescript',
      codeSnippet: `interface DnsRecord {
  ip: string;
  expiresAt: number;
}

export class TtlDnsCache {
  private cache = new Map<string, DnsRecord>();

  get(hostname: string): string | null {
    const entry = this.cache.get(hostname);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(hostname);
      return null;
    }
    return entry.ip;
  }

  set(hostname: string, ip: string, ttlSeconds: number): void {
    this.cache.set(hostname, {
      ip,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }
}`,
    },
  },
};

export const capTheoremLesson: Lesson = {
  id: 'cap-theorem',
  moduleId: 'foundations',
  orderInModule: 2,
  title: 'CAP Theorem & Consistency',
  subtitle: 'Why distributed databases must choose between Consistency and Availability during a network partition.',
  duration: '10 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Consistency, Availability, and Partition Tolerance',
    'CP vs AP behavior during a split-brain',
    'PACELC: latency vs consistency in normal operation',
  ],
  steps: [
    {
      id: 'cap-1',
      stepNumber: 1,
      shortLabel: 'Healthy Cluster',
      phase: 'SETUP',
      title: 'Normal operation: both C and A work',
      description:
        'When the network link between Node A and Node B is healthy, a write to Node A replicates synchronously to Node B. Every read sees the latest write, and every node responds.',
      keyIdea: 'CAP only forces a trade-off when a network partition (P) actually occurs.',
      calloutBanner: 'Healthy network -> Consistent AND Available',
      metrics: [
        { label: 'CONSISTENCY', value: 'strong', tone: 'good' },
        { label: 'AVAILABILITY', value: '100%', tone: 'good' },
        { label: 'PARTITION', value: 'none', tone: 'good' },
      ],
      nodes: [
        { id: 'client', label: 'App Client', x: 145, y: 215, shape: 'users', tone: 'neutral', detail: 'Sends read/write requests.' },
        { id: 'n1', label: 'DB Node A', sublabel: 'Leader', x: 350, y: 140, shape: 'database', tone: 'lavender', detail: 'Accepts writes and replicates to Node B.' },
        { id: 'n2', label: 'DB Node B', sublabel: 'Follower', x: 350, y: 290, shape: 'database', tone: 'lavender', detail: 'Stays in sync with Node A.' },
      ],
      edges: [
        { id: 'e1', from: 'client', to: 'n1', packetType: 'request' },
        { id: 'e2', from: 'n1', to: 'n2', packetType: 'response', label: 'sync' },
      ],
    },
    {
      id: 'cap-2',
      stepNumber: 2,
      shortLabel: 'CP Choice',
      phase: 'TRADE-OFF',
      title: 'Partition: CP rejects stale reads/writes',
      description:
        'The fiber link between Node A and Node B snaps. In a CP system (like ZooKeeper, etcd, or strict-quorum Postgres), the minority side refuses writes rather than risk divergent data.',
      keyIdea: 'Choose CP for financial ledgers, inventory locks, and leader election where stale data causes corruption.',
      calloutBanner: 'Network Split -> Minority node returns 503',
      metrics: [
        { label: 'CONSISTENCY', value: 'guaranteed', tone: 'good' },
        { label: 'AVAILABILITY', value: 'degraded', tone: 'bad' },
        { label: 'STALE READS', value: '0', tone: 'good' },
      ],
      nodes: [
        { id: 'client', label: 'App Client', x: 145, y: 215, shape: 'users', tone: 'neutral', detail: 'Write to isolated node is rejected.' },
        { id: 'n1', label: 'DB Node A', sublabel: 'Majority', x: 380, y: 130, shape: 'database', tone: 'green', detail: 'Has quorum, stays writable.' },
        { id: 'n2', label: 'DB Node B', sublabel: 'Isolated (503)', x: 380, y: 295, shape: 'database', tone: 'red', highlight: true, detail: 'Refuses writes to prevent split-brain.' },
      ],
      edges: [
        { id: 'e1', from: 'client', to: 'n2', packetType: 'failed' },
        { id: 'e2', from: 'n1', to: 'n2', packetType: 'failed', dashed: true, label: 'cut' },
      ],
    },
    {
      id: 'cap-3',
      stepNumber: 3,
      shortLabel: 'AP Choice',
      phase: 'PATTERN',
      title: 'Partition: AP stays writable, merges later',
      description:
        'In an AP system (like Cassandra or DynamoDB), both sides keep accepting reads and writes during a partition. Once the network heals, conflicts are resolved using Last-Write-Wins (LWW) or CRDTs.',
      keyIdea: 'Choose AP for shopping carts, social feeds, and telemetry where uptime matters more than instant consistency.',
      calloutBanner: 'Network Split -> Both nodes accept writes (eventual sync)',
      metrics: [
        { label: 'CONSISTENCY', value: 'eventual', tone: 'warn' },
        { label: 'AVAILABILITY', value: '100%', tone: 'good' },
        { label: 'CONFLICT RES', value: 'LWW / CRDT', tone: 'default' },
      ],
      nodes: [
        { id: 'client', label: 'App Client', x: 145, y: 215, shape: 'users', tone: 'neutral', detail: 'Writes succeed on any reachable node.' },
        { id: 'n1', label: 'DB Node A', sublabel: 'Accepting', x: 380, y: 130, shape: 'database', tone: 'green', detail: 'Stores local write with vector clock.' },
        { id: 'n2', label: 'DB Node B', sublabel: 'Accepting', x: 380, y: 295, shape: 'database', tone: 'yellow', detail: 'Stores local write; reconciles after heal.' },
      ],
      edges: [
        { id: 'e1', from: 'client', to: 'n1', packetType: 'response' },
        { id: 'e2', from: 'client', to: 'n2', packetType: 'response' },
      ],
    },
  ],
  documentation: {
    explanation:
      'The CAP Theorem (also known as Brewer’s Theorem) is a principle in distributed systems stating that a distributed data store can guarantee at most two of three properties at the same time: Consistency (every read sees the latest write), Availability (every request gets a non-error response), and Partition Tolerance (the system keeps working even if network links between nodes break).\n\nThink of two store cashiers writing stock counts in separate notebooks when the phone line between them cuts out (Partition). If they choose Consistency (CP), they pause sales so stock never mismatches. If they choose Availability (AP), both keep serving customers and reconcile their notebooks once the line comes back.',
    coreMechanics: [
      'Quorum Consensus (Raft/Paxos): Require W + R > N nodes to agree so reads always overlap with the latest write (CP).',
      'Eventual Consistency & Gossip: Nodes accept writes locally and exchange deltas asynchronously (AP).',
      'PACELC Extension: Even without partitions (Else), you still trade Latency (L) for Consistency (C).',
    ],
    whenToUse: [
      'Use CP (PostgreSQL, etcd, Spanner) for bank balances, seat reservations, and distributed locks.',
      'Use AP (Cassandra, DynamoDB) for user activity logs, analytics, likes, and shopping carts.',
    ],
    whenToAvoid: [
      'Avoid AP for financial double-spend checks — Last-Write-Wins can silently drop a debit.',
    ],
    tradeoffs: [
      {
        aspect: 'CP vs AP',
        pros: 'CP eliminates conflicting state and stale reads.',
        cons: 'CP sacrifices availability during cross-AZ or cross-region partitions.',
      },
    ],
    realWorldCase: {
      company: 'Amazon DynamoDB',
      system: 'Tunable Quorum Shopping Cart & Order Storage',
      scaleMetrics: ['100M+ req/sec Peak', 'Single-digit ms p99', '99.999% SLA'],
      problem:
        'During Prime Day, Amazon could never afford to show customers an error when adding items to their cart, even if a data center link degraded.',
      solution:
        'Amazon designed Dynamo around AP principles with tunable quorums: carts used eventual consistency + conflict resolution so writes never blocked, while final checkout switched to strong consistency.',
      outcome:
        'Zero lost cart revenue during network blips while preserving strict accuracy at payment time.',
      codeTitle: 'quorum-calculator.ts — Tunable Quorum (N, W, R)',
      codeLanguage: 'typescript',
      codeSnippet: `export interface QuorumConfig {
  replicas: number; // N
  writeQuorum: number; // W
  readQuorum: number; // R
}

export function analyzeQuorum({ replicas: N, writeQuorum: W, readQuorum: R }: QuorumConfig) {
  const isStronglyConsistent = W + R > N;
  return {
    consistency: isStronglyConsistent ? 'Strong (CP)' : 'Eventual (AP)',
    survivesNodeFailuresForWrites: N - W,
    survivesNodeFailuresForReads: N - R,
  };
}`,
    },
  },
};

export const loadBalancingLesson: Lesson = {
  id: 'load-balancing',
  moduleId: 'scaling',
  orderInModule: 1,
  title: 'Load Balancing & Health Checks',
  subtitle: 'Distributing traffic across servers without creating hotspots or routing to dead instances.',
  duration: '10 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'L4 (TCP) vs L7 (HTTP) load balancing',
    'Round Robin, Least Connections, and Consistent Hashing',
    'Active health checks and graceful draining',
  ],
  steps: [
    {
      id: 'lb-1',
      stepNumber: 1,
      shortLabel: 'Distribute',
      phase: 'SETUP',
      title: 'Spreading load across workers',
      description:
        'A single server saturates at ~10k–50k concurrent connections. A Load Balancer sits in front of a pool of stateless servers and spreads incoming requests using algorithms like Round Robin or Least Connections.',
      keyIdea: 'Least Connections outperforms Round Robin whenever request durations vary wildly (e.g., fast auth vs slow PDF export).',
      calloutBanner: 'L7 Load Balancer -> Least Connections',
      metrics: [
        { label: 'THROUGHPUT', value: '3x', tone: 'good' },
        { label: 'HOTSPOT RISK', value: 'low', tone: 'good' },
        { label: 'ADDED LATENCY', value: '< 1 ms', tone: 'good' },
      ],
      nodes: [
        { id: 'users', label: 'Clients', x: 140, y: 215, shape: 'users', tone: 'neutral', detail: '10,000 concurrent requests.' },
        { id: 'lb', label: 'Load Balancer', sublabel: 'L7 Envoy/ALB', x: 315, y: 215, shape: 'loadbalancer', tone: 'peach', detail: 'Tracks active in-flight requests per backend.' },
        { id: 's1', label: 'Server 1', sublabel: '12 active', x: 515, y: 120, shape: 'box', tone: 'green', detail: 'Healthy worker.' },
        { id: 's2', label: 'Server 2', sublabel: '11 active', x: 515, y: 215, shape: 'box', tone: 'green', detail: 'Healthy worker.' },
        { id: 's3', label: 'Server 3', sublabel: '12 active', x: 515, y: 310, shape: 'box', tone: 'green', detail: 'Healthy worker.' },
      ],
      edges: [
        { id: 'e1', from: 'users', to: 'lb', packetType: 'request' },
        { id: 'e2', from: 'lb', to: 's1', packetType: 'response' },
        { id: 'e3', from: 'lb', to: 's2', packetType: 'response' },
        { id: 'e4', from: 'lb', to: 's3', packetType: 'response' },
      ],
    },
    {
      id: 'lb-2',
      stepNumber: 2,
      shortLabel: 'Health Check',
      phase: 'PATTERN',
      title: 'Evicting unhealthy nodes automatically',
      description:
        'The Load Balancer probes `/healthz` every 5 seconds. When Server 2 stops responding, it is immediately removed from the rotation so users never see 502 errors.',
      keyIdea: 'Always separate `/livez` (is the process alive?) from `/readyz` (can it reach its DB and accept traffic?).',
      calloutBanner: 'Server 2 failed 2 probes -> removed from pool',
      metrics: [
        { label: 'HEALTHY NODES', value: '2 / 3', tone: 'warn' },
        { label: 'USER ERRORS', value: '0%', tone: 'good' },
        { label: 'FAILOVER', value: 'automatic', tone: 'good' },
      ],
      nodes: [
        { id: 'users', label: 'Clients', x: 140, y: 215, shape: 'users', tone: 'neutral', detail: 'Traffic continues uninterrupted.' },
        { id: 'lb', label: 'Load Balancer', x: 315, y: 215, shape: 'loadbalancer', tone: 'peach', detail: 'Reroutes traffic around Server 2.' },
        { id: 's1', label: 'Server 1', sublabel: '200 OK', x: 515, y: 120, shape: 'box', tone: 'green', detail: 'Absorbs extra load.' },
        { id: 's2', label: 'Server 2', sublabel: 'UNHEALTHY', x: 515, y: 215, shape: 'box', tone: 'red', highlight: true, detail: 'Drained from target group.' },
        { id: 's3', label: 'Server 3', sublabel: '200 OK', x: 515, y: 310, shape: 'box', tone: 'green', detail: 'Absorbs extra load.' },
      ],
      edges: [
        { id: 'e1', from: 'users', to: 'lb', packetType: 'request' },
        { id: 'e2', from: 'lb', to: 's1', packetType: 'response' },
        { id: 'e3', from: 'lb', to: 's2', packetType: 'failed', dashed: true },
        { id: 'e4', from: 'lb', to: 's3', packetType: 'response' },
      ],
    },
  ],
  documentation: {
    explanation:
      'A Load Balancer sits in front of a group of backend servers and distributes incoming user traffic evenly across healthy servers so no single machine gets overloaded. If one server crashes or slows down, it automatically routes requests to the remaining healthy servers.\n\nThink of a bank entrance with 5 teller counters and 1 security guard directing the line. The guard (Load Balancer) sends each customer to the least busy counter. If Teller 2 suddenly closes, the guard immediately stops sending people there.',
    coreMechanics: [
      'L4 (Transport) Load Balancing: Routes based on IP & TCP/UDP port without inspecting payload (ultra-fast, e.g., AWS NLB, IPVS).',
      'L7 (Application) Load Balancing: Inspects HTTP paths, headers, and cookies to route `/api` vs `/static` (e.g., NGINX, Envoy, AWS ALB).',
      'Connection Draining: When deploying, stop sending new requests to an instance while letting in-flight requests finish.',
    ],
    whenToUse: [
      'Always use a Load Balancer as soon as you run 2+ instances of any service for high availability.',
      'Use L7 when you need path-based routing, TLS termination, or rate limiting; use L4 for raw throughput or non-HTTP protocols.',
    ],
    whenToAvoid: [
      'Avoid storing user sessions in server local memory behind a Load Balancer — keep servers stateless or store sessions in Redis.',
    ],
    tradeoffs: [
      {
        aspect: 'L4 vs L7',
        pros: 'L4 handles millions of packets/sec with minimal CPU.',
        cons: 'L4 cannot route by URL path or inspect JWT headers.',
      },
    ],
    realWorldCase: {
      company: 'Netflix',
      system: 'Zuul & Envoy Dynamic Load Balancing',
      scaleMetrics: ['2M+ req/sec at edge', 'Multi-region AWS', 'Sub-ms routing'],
      problem:
        'Static Round Robin sent equal traffic to slow, noisy-neighbor EC2 instances, causing tail-latency spikes across millions of streams.',
      solution:
        'Netflix implemented Power-of-Two-Choices (P2C) + EWMA latency-aware load balancing: pick two random servers and route to the one with lower active latency.',
      outcome:
        'Cut p99 tail latency by 40% during peak evening streaming hours without adding extra servers.',
      codeTitle: 'least-connections-lb.ts — Weighted Least Connections Balancer',
      codeLanguage: 'typescript',
      codeSnippet: `export interface BackendNode {
  id: string;
  healthy: boolean;
  activeConnections: number;
}

export function pickBackend(nodes: BackendNode[]): BackendNode | null {
  const healthy = nodes.filter((n) => n.healthy);
  if (healthy.length === 0) return null;

  return healthy.reduce((best, curr) =>
    curr.activeConnections < best.activeConnections ? curr : best
  );
}`,
    },
  },
};

export const cachingCdnLesson: Lesson = {
  id: 'caching-cdn',
  moduleId: 'scaling',
  orderInModule: 2,
  title: 'Caching & CDN Strategies',
  subtitle: 'Serve hot reads in sub-milliseconds and shield your database from thundering herds.',
  duration: '12 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Cache-Aside vs Write-Through vs Write-Behind',
    'CDN edge caching for static and dynamic assets',
    'Preventing cache stampedes with request coalescing',
  ],
  steps: [
    {
      id: 'cc-1',
      stepNumber: 1,
      shortLabel: 'Cache-Aside',
      phase: 'PATTERN',
      title: 'Cache-Aside (Lazy Loading)',
      description:
        'The app checks Redis first. On a cache hit (95% of reads), it returns in < 1 ms. On a miss, it queries Postgres, writes the result into Redis with a TTL, and returns it.',
      keyIdea: 'Cache-Aside only caches data that is actually requested, keeping memory usage lean.',
      calloutBanner: 'Hit: 0.8 ms (Redis) · Miss: 18 ms (Postgres + Populate)',
      metrics: [
        { label: 'CACHE HIT RATIO', value: '95%', tone: 'good' },
        { label: 'READ LATENCY', value: '0.8 ms', tone: 'good' },
        { label: 'DB LOAD', value: '-90%', tone: 'good' },
      ],
      nodes: [
        { id: 'app', label: 'App Server', x: 165, y: 215, shape: 'box', tone: 'peach', detail: 'Checks Redis before touching Postgres.' },
        { id: 'redis', label: 'Redis Cache', sublabel: 'TTL 5m', x: 365, y: 130, shape: 'cache', tone: 'green', highlight: true, detail: 'In-memory key-value store.' },
        { id: 'db', label: 'Postgres DB', x: 525, y: 265, shape: 'database', tone: 'lavender', detail: 'Queried only on cache misses.' },
      ],
      edges: [
        { id: 'e1', from: 'app', to: 'redis', packetType: 'response', label: 'HIT' },
        { id: 'e2', from: 'app', to: 'db', packetType: 'request', dashed: true, label: 'MISS' },
      ],
    },
    {
      id: 'cc-2',
      stepNumber: 2,
      shortLabel: 'Stampede',
      phase: 'PROBLEM',
      title: 'Thundering Herd on cache expiry',
      description:
        'When a viral celebrity profile key expires at 12:00:00, 5,000 concurrent requests miss Redis simultaneously and slam Postgres with the exact same query.',
      keyIdea: 'Use single-flight request coalescing (or jittered TTLs) so only ONE request queries the DB per expired key.',
      calloutBanner: 'Single-flight lock: 1 DB query instead of 5,000',
      metrics: [
        { label: 'CONCURRENT MISSES', value: '5,000 -> 1', tone: 'good' },
        { label: 'DB CPU SPIKE', value: 'prevented', tone: 'good' },
        { label: 'PROTECTION', value: 'single-flight', tone: 'good' },
      ],
      nodes: [
        { id: 'app', label: '5,000 Requests', x: 145, y: 215, shape: 'users', tone: 'neutral', detail: 'All ask for user:celeb at once.' },
        { id: 'sf', label: 'Single-Flight', sublabel: 'coalescer', x: 340, y: 215, shape: 'gateway', tone: 'blue', highlight: true, detail: 'Deduplicates identical in-flight misses.' },
        { id: 'db', label: 'Postgres DB', sublabel: '1 query', x: 535, y: 215, shape: 'database', tone: 'lavender', detail: 'Stays calm under viral traffic.' },
      ],
      edges: [
        { id: 'e1', from: 'app', to: 'sf', packetType: 'request' },
        { id: 'e2', from: 'sf', to: 'db', packetType: 'response' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Caching is the technique of storing copies of frequently requested data in fast memory (such as Redis or Memcached) so the application does not have to fetch it repeatedly from a slower database. This dramatically speeds up response times and reduces database load.\n\nThink of studying at a desk: instead of walking back to the library shelf (the slow database) every time you need the same formula, you stick a note with that formula right on your desk (the fast cache). You only visit the shelf if the note is not there yet.',
    coreMechanics: [
      'Cache-Aside: Application manages cache reads/misses lazily.',
      'Write-Through: Writes update cache and DB synchronously together (consistent reads, slower writes).',
      'CDN Edge Caching: Caches images, JS bundles, and public API responses at global edge PoPs via `Cache-Control` headers.',
    ],
    whenToUse: [
      'Use caching for read-heavy workloads (10:1+ read/write ratio) where slight staleness is acceptable.',
      'Use CDNs for all static assets and cacheable public GET endpoints.',
    ],
    whenToAvoid: [
      'Avoid caching fast-changing financial balances or data with low reuse (hit ratio < 50%) — cache overhead wastes memory.',
    ],
    tradeoffs: [
      {
        aspect: 'Invalidation vs TTL',
        pros: 'Explicit invalidation on write keeps data fresh.',
        cons: 'TTL is simpler and self-healing if an invalidation event is dropped.',
      },
    ],
    realWorldCase: {
      company: 'Discord',
      system: 'Request Coalescing & Memory-Tiered Caching',
      scaleMetrics: ['Trillions of messages', 'Millions of concurrent users', 'Sub-10ms reads'],
      problem:
        'When a huge server (100k+ members) received a message or a hot channel was opened simultaneously, thousands of identical read requests hit ScyllaDB at once.',
      solution:
        'Discord placed Rust-based data services with in-flight request coalescing in front of ScyllaDB: concurrent requests for the same partition key share a single database query.',
      outcome:
        'Eliminated hot-partition cascading failures and kept p99 message fetch latency flat during massive community events.',
      codeTitle: 'single-flight-cache.ts — Cache-Aside with Stampede Protection',
      codeLanguage: 'typescript',
      codeSnippet: `export class SingleFlightCache<T> {
  private cache = new Map<string, { value: T; expiresAt: number }>();
  private inFlight = new Map<string, Promise<T>>();

  async getOrLoad(key: string, ttlMs: number, loader: () => Promise<T>): Promise<T> {
    const cached = this.cache.get(key);
    if (cached && cached.expiresAt > Date.now()) return cached.value;

    const existing = this.inFlight.get(key);
    if (existing) return existing;

    const promise = loader()
      .then((value) => {
        const jitter = Math.floor(Math.random() * ttlMs * 0.1);
        this.cache.set(key, { value, expiresAt: Date.now() + ttlMs + jitter });
        return value;
      })
      .finally(() => this.inFlight.delete(key));

    this.inFlight.set(key, promise);
    return promise;
  }
}`,
    },
  },
};

export const shardingLesson: Lesson = {
  id: 'database-sharding',
  moduleId: 'scaling',
  orderInModule: 3,
  title: 'Database Sharding',
  subtitle: 'Horizontal partitioning when a single database server hits its CPU, RAM, or disk ceiling.',
  duration: '12 min',
  difficulty: 'Advanced',
  learningObjectives: [
    'Range vs Hash vs Directory-based sharding',
    'Choosing a shard key to avoid hot partitions',
    'Cross-shard queries and resharding pain',
  ],
  steps: [
    {
      id: 'sh-1',
      stepNumber: 1,
      shortLabel: 'Hash Shard',
      phase: 'PATTERN',
      title: 'Distributing rows by Shard Key',
      description:
        'When one Postgres primary maxes out at 100k writes/sec or 10 TB, split rows horizontally across N independent database shards using `hash(tenant_id) % N`.',
      keyIdea: 'Picking the right shard key is the single most important decision — changing it later requires migrating terabytes.',
      calloutBanner: 'shard = hash(user_id) % 3',
      metrics: [
        { label: 'WRITE CAPACITY', value: '3x', tone: 'good' },
        { label: 'SHARD KEY', value: 'user_id', tone: 'good' },
        { label: 'CROSS-SHARD JOIN', value: 'avoid', tone: 'bad' },
      ],
      nodes: [
        { id: 'router', label: 'Shard Router', x: 165, y: 215, shape: 'gateway', tone: 'blue', detail: 'Computes hash(user_id) % 3.' },
        { id: 's0', label: 'Shard 0', sublabel: 'users 0,3,6...', x: 480, y: 115, shape: 'database', tone: 'lavender', detail: 'Independent primary + replicas.' },
        { id: 's1', label: 'Shard 1', sublabel: 'users 1,4,7...', x: 480, y: 215, shape: 'database', tone: 'green', detail: 'Independent primary + replicas.' },
        { id: 's2', label: 'Shard 2', sublabel: 'users 2,5,8...', x: 480, y: 315, shape: 'database', tone: 'peach', detail: 'Independent primary + replicas.' },
      ],
      edges: [
        { id: 'e1', from: 'router', to: 's0', packetType: 'request' },
        { id: 'e2', from: 'router', to: 's1', packetType: 'response' },
        { id: 'e3', from: 'router', to: 's2', packetType: 'request' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Database Sharding is the technique of splitting a large database horizontally across many independent database servers (called shards). Each server holds only a portion of the rows and operates on its own CPU and disk, allowing storage and write capacity to grow as traffic increases.\n\nIf Partitioning is dividing one cabinet into drawers inside the same room, Sharding is moving those drawers into separate buildings. Server 1 stores users A–G, Server 2 stores H–N, and so on, spreading the workload evenly.',
    coreMechanics: [
      'Hash Sharding: Uniformly distributes keys (`hash(key) % N`), preventing sequential hotspots.',
      'Consistent Hashing: Minimizes key movement when adding or removing shards.',
      'Vitess / Citus: Middleware layers that make sharded MySQL/Postgres look like a single logical database.',
    ],
    whenToUse: [
      'Use sharding ONLY after vertical scaling, indexing, caching, and read replicas are exhausted.',
    ],
    whenToAvoid: [
      'Avoid sharding early — cross-shard JOINs, distributed transactions, and schema migrations become much harder.',
    ],
    tradeoffs: [
      {
        aspect: 'Write Scaling vs Query Flexibility',
        pros: 'Linear write throughput and smaller B-tree indexes per shard.',
        cons: 'Scatter-gather queries across all shards are slow and expensive.',
      },
    ],
    realWorldCase: {
      company: 'Slack',
      system: 'Vitess Sharded MySQL by Workspace ID',
      scaleMetrics: ['Millions of workspaces', 'Billions of messages/day', 'Vitess on MySQL'],
      problem:
        'Slack’s single-cluster MySQL databases hit write bottlenecks as enterprise workspaces grew to hundreds of thousands of users.',
      solution:
        'Slack migrated to Vitess, sharding tables by `workspace_id` so all channels and messages for a workspace live on the same shard.',
      outcome:
        'Achieved near-linear write scalability while keeping intra-workspace queries fast on a single shard.',
      codeTitle: 'consistent-hash-ring.ts — Minimal Consistent Hashing Router',
      codeLanguage: 'typescript',
      codeSnippet: `export class ConsistentHashRing {
  private ring: { hash: number; shard: string }[] = [];

  constructor(shards: string[], virtualNodes = 32) {
    for (const shard of shards) {
      for (let i = 0; i < virtualNodes; i++) {
        this.ring.push({ hash: this.fnv1a(\`\${shard}#\${i}\`), shard });
      }
    }
    this.ring.sort((a, b) => a.hash - b.hash);
  }

  getShard(key: string): string {
    const h = this.fnv1a(key);
    const match = this.ring.find((node) => node.hash >= h);
    return (match ?? this.ring[0]).shard;
  }

  private fnv1a(str: string): number {
    let hash = 2166136261;
    for (let i = 0; i < str.length; i++) {
      hash = Math.imul(hash ^ str.charCodeAt(i), 16777619);
    }
    return hash >>> 0;
  }
}`,
    },
  },
};
