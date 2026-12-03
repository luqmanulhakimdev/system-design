import type { Lesson } from '../../types/curriculum';

export const scalabilityLesson: Lesson = {
  id: 'scalability',
  moduleId: 'scaling',
  orderInModule: 0,
  title: 'Scalability: Vertical vs Horizontal',
  subtitle: 'Growing from 100 users to 10 million: when to buy a bigger machine vs adding more machines.',
  duration: '10 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'Vertical scaling (Scale Up) limits & hardware ceilings',
    'Horizontal scaling (Scale Out) with stateless services',
    'Auto-scaling triggers (CPU, RPS, queue depth)',
  ],
  steps: [
    {
      id: 'sc-1',
      stepNumber: 1,
      shortLabel: 'Scale Up',
      phase: 'SETUP',
      title: 'Vertical Scaling (Scale Up)',
      description:
        'Start simple: upgrade your single server from 2 vCPU / 4 GB RAM to 64 vCPU / 256 GB RAM. Zero code changes needed, but you hit a hard hardware ceiling and a single point of failure (SPOF).',
      keyIdea: 'Vertical scaling buys you months of simplicity early on, but cannot scale infinitely.',
      calloutBanner: '2 vCPU -> 64 vCPU (no code changes, 1 SPOF)',
      metrics: [
        { label: 'CODE CHANGES', value: '0', tone: 'good' },
        { label: 'SPOF RISK', value: 'high', tone: 'bad' },
        { label: 'MAX CEILING', value: 'hardware limit', tone: 'warn' },
      ],
      nodes: [
        { id: 'users', label: 'Growing Traffic', x: 150, y: 215, shape: 'users', tone: 'neutral', detail: '50,000 daily active users.' },
        { id: 'big', label: 'Mega Server', sublabel: '64 vCPU · 256GB', x: 450, y: 215, shape: 'box', tone: 'peach', highlight: true, detail: 'Expensive single machine; downtime during upgrades.' },
      ],
      edges: [{ id: 'e1', from: 'users', to: 'big', packetType: 'request' }],
    },
    {
      id: 'sc-2',
      stepNumber: 2,
      shortLabel: 'Scale Out',
      phase: 'PATTERN',
      title: 'Horizontal Scaling (Scale Out)',
      description:
        'Run N small, stateless commodity servers behind a Load Balancer. When traffic spikes, auto-scalers spin up extra instances in seconds; if one crashes, others take over seamlessly.',
      keyIdea: 'Horizontal scaling requires keeping app servers stateless (move sessions to Redis, files to S3).',
      calloutBanner: 'Stateless Fleet: Auto-scale N=2 -> N=20',
      metrics: [
        { label: 'CAPACITY', value: 'elastic (N)', tone: 'good' },
        { label: 'SPOF RISK', value: 'none', tone: 'good' },
        { label: 'COST MODEL', value: 'pay-per-use', tone: 'good' },
      ],
      nodes: [
        { id: 'users', label: 'Traffic Spike', x: 135, y: 215, shape: 'users', tone: 'neutral', detail: '500,000 concurrent users.' },
        { id: 'lb', label: 'Load Balancer', x: 300, y: 215, shape: 'loadbalancer', tone: 'blue', detail: 'Spreads load across auto-scaled instances.' },
        { id: 's1', label: 'Node 1', x: 485, y: 120, shape: 'box', tone: 'green', detail: 'Stateless worker.' },
        { id: 's2', label: 'Node 2', x: 485, y: 215, shape: 'box', tone: 'green', detail: 'Stateless worker.' },
        { id: 's3', label: 'Node N', x: 485, y: 310, shape: 'box', tone: 'green', detail: 'Added automatically on CPU > 70%.' },
      ],
      edges: [
        { id: 'e1', from: 'users', to: 'lb', packetType: 'request' },
        { id: 'e2', from: 'lb', to: 's1', packetType: 'response' },
        { id: 'e3', from: 'lb', to: 's2', packetType: 'response' },
        { id: 'e4', from: 'lb', to: 's3', packetType: 'response' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Scalability is a system’s ability to handle growing numbers of users or requests without slowing down or crashing. Vertical Scaling upgrades a single machine with more CPU and RAM, while Horizontal Scaling adds more machines working together behind a load balancer.\n\nThink of a catering business getting busier: Vertical Scaling is buying one giant stove — easy at first, but there is a physical size limit. Horizontal Scaling is adding 10 standard stoves and 10 cooks — you can keep adding capacity as orders grow, and if one stove breaks, the others keep cooking.',
    coreMechanics: [
      'Stateless Compute: Store sessions in Redis and uploads in Object Storage (S3) so any server can handle any request.',
      'Predictive & Reactive Auto-Scaling: Scale out when CPU, p99 latency, or queue depth crosses a threshold.',
    ],
    whenToUse: [
      'Scale Vertically for relational databases early on (fewer distributed headaches).',
      'Scale Horizontally for web/API servers, background workers, and caches.',
    ],
    whenToAvoid: [
      'Avoid horizontal auto-scaling without connection pooling (PgBouncer) — 100 new app pods can exhaust Postgres connections.',
    ],
    tradeoffs: [
      {
        aspect: 'Vertical vs Horizontal',
        pros: 'Vertical: zero architectural complexity. Horizontal: fault tolerance and virtually unlimited scale.',
        cons: 'Vertical: expensive non-linear hardware costs and single point of failure.',
      },
    ],
    realWorldCase: {
      company: 'Airbnb',
      system: 'Kubernetes Horizontal Pod Autoscaling',
      scaleMetrics: ['Millions of listings', '10x seasonal spikes', 'Zero-downtime scale-out'],
      problem:
        'Travel booking traffic surges unpredictably during holidays and major events.',
      solution:
        'Airbnb runs stateless microservices on Kubernetes with HPA scaling pods based on CPU and request queue metrics, backed by PgBouncer connection pooling.',
      outcome:
        'Handles seasonal 10x traffic bursts automatically while scaling down overnight to save cloud spend.',
      codeTitle: 'autoscaler-policy.ts — Target-Tracking Auto-Scaler Logic',
      codeLanguage: 'typescript',
      codeSnippet: `export function computeDesiredReplicas(
  currentReplicas: number,
  currentCpuPct: number,
  targetCpuPct = 65,
  minReplicas = 2,
  maxReplicas = 50
): number {
  const raw = Math.ceil(currentReplicas * (currentCpuPct / targetCpuPct));
  return Math.max(minReplicas, Math.min(maxReplicas, raw));
}`,
    },
  },
};

export const cdnLesson: Lesson = {
  id: 'cdn',
  moduleId: 'scaling',
  orderInModule: 4,
  title: 'CDN (Content Delivery Network)',
  subtitle: 'Serving images, videos, and edge-cached APIs from 300+ global Points of Presence.',
  duration: '9 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'Push vs Pull CDN caching',
    'Cache-Control headers & cache busting',
    'Origin Shield & Edge Compute',
  ],
  steps: [
    {
      id: 'cdn-1',
      stepNumber: 1,
      shortLabel: 'Edge Hit',
      phase: 'PATTERN',
      title: 'Serving users from the nearest city',
      description:
        'A user in Jakarta requests `hero.webp`. Instead of traveling 15,000 km to a US-East origin (220 ms), the request hits the Jakarta CDN PoP in 12 ms and returns immediately.',
      keyIdea: 'CDNs cut latency by obeying the speed of light — move bytes closer to users.',
      calloutBanner: 'Jakarta User -> Jakarta Edge PoP (12 ms) vs US Origin (220 ms)',
      metrics: [
        { label: 'EDGE LATENCY', value: '12 ms', tone: 'good' },
        { label: 'ORIGIN OFFLOAD', value: '96%', tone: 'good' },
        { label: 'BANDWIDTH SAVED', value: 'terabytes', tone: 'good' },
      ],
      nodes: [
        { id: 'user', label: 'User (Jakarta)', x: 145, y: 215, shape: 'users', tone: 'neutral', detail: 'Requests static & media assets.' },
        { id: 'pop', label: 'CDN Edge PoP', sublabel: 'Cache HIT', x: 350, y: 215, shape: 'cache', tone: 'green', highlight: true, detail: 'Serves cached asset in 12 ms.' },
        { id: 'origin', label: 'Origin (US-East)', sublabel: 'S3 / App', x: 545, y: 215, shape: 'database', tone: 'lavender', dimmed: true, detail: 'Only touched on cold cache misses.' },
      ],
      edges: [
        { id: 'e1', from: 'user', to: 'pop', packetType: 'response', label: '12 ms' },
        { id: 'e2', from: 'pop', to: 'origin', packetType: 'request', dashed: true, label: 'miss only' },
      ],
    },
  ],
  documentation: {
    explanation:
      'A Content Delivery Network (CDN) is a global network of edge servers that store copies of static files (such as images, videos, and web assets) close to where users live. This keeps users from having to download files from a distant central server, making pages load much faster.\n\nThink of a factory located in the US with customers in Tokyo: shipping every package from the US takes too long. A CDN places small local warehouses (Edge PoPs) in Tokyo and hundreds of other cities so local shoppers receive their files in milliseconds.',
    coreMechanics: [
      'Pull CDN: Edge fetches from Origin on first miss and caches according to `Cache-Control: public, max-age=31536000, immutable`.',
      'Cache Busting: Append content hashes to filenames (`app.8f3a1c.js`) so assets can be cached for 1 year safely.',
      'Origin Shield: A regional mid-tier cache that collapses misses from 100 edge PoPs into 1 origin fetch.',
    ],
    whenToUse: [
      'Use a CDN for every web app serving JS/CSS bundles, images, fonts, video segments (HLS/DASH), and public read APIs.',
    ],
    whenToAvoid: [
      'Never cache private, user-specific responses (`Authorization` / cookies) on a shared CDN without `Vary` or `private` headers.',
    ],
    tradeoffs: [
      {
        aspect: 'Long TTL vs Freshness',
        pros: 'Long TTL maximizes cache hit rate and minimizes origin egress bills.',
        cons: 'Updating un-hashed files requires explicit cache purge API calls.',
      },
    ],
    realWorldCase: {
      company: 'Netflix',
      system: 'Open Connect Custom CDN Appliances',
      scaleMetrics: ['15%+ of global internet traffic', 'ISP-embedded servers', '4K streaming'],
      problem:
        'Streaming 4K video to 250M+ subscribers across public internet transit would cause severe buffering and massive transit costs.',
      solution:
        'Netflix places custom Open Connect caching appliances directly inside local ISP data centers, pre-populating popular titles overnight.',
      outcome:
        '95%+ of video bytes are served from inside the user’s own ISP network with near-zero buffering.',
      codeTitle: 'cache-headers.ts — Safe CDN Cache-Control Helper',
      codeLanguage: 'typescript',
      codeSnippet: `export function buildCacheHeader(isHashedAsset: boolean, ttlSeconds = 300): string {
  if (isHashedAsset) {
    // Immutable for 1 year because filename changes on every build
    return 'public, max-age=31536000, immutable';
  }
  // Serve stale for 60s while revalidating in background
  return \`public, s-maxage=\${ttlSeconds}, stale-while-revalidate=60\`;
}`,
    },
  },
};

export const faultToleranceLesson: Lesson = {
  id: 'fault-tolerance',
  moduleId: 'reliability',
  orderInModule: 3,
  title: 'Fault Tolerance & Failover',
  subtitle: 'Designing systems that keep running even when servers, racks, or entire Availability Zones fail.',
  duration: '11 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Active-Active vs Active-Passive failover',
    'Heartbeats, Split-Brain prevention & Fencing',
    'Graceful degradation & Bulkheads',
  ],
  steps: [
    {
      id: 'ft-1',
      stepNumber: 1,
      shortLabel: 'Multi-AZ',
      phase: 'PATTERN',
      title: 'Surviving an Availability Zone outage',
      description:
        'Deploy stateless replicas and database standbys across 3 isolated Availability Zones (AZs). When AZ-1 loses power, the Load Balancer and DB orchestrator promote AZ-2 in seconds.',
      keyIdea: 'Everything fails eventually — design so no single server, rack, or datacenter outage takes down users.',
      calloutBanner: 'AZ-1 down -> AZ-2 promoted automatically',
      metrics: [
        { label: 'RTO (RECOVERY)', value: '< 15 sec', tone: 'good' },
        { label: 'REDUNDANCY', value: '3 AZs', tone: 'good' },
        { label: 'AVAILABILITY', value: '99.99%', tone: 'good' },
      ],
      nodes: [
        { id: 'lb', label: 'Global Router', x: 150, y: 215, shape: 'loadbalancer', tone: 'blue', detail: 'Detects AZ-1 health failure.' },
        { id: 'az1', label: 'AZ-1 (Down)', sublabel: 'power loss', x: 455, y: 120, shape: 'box', tone: 'red', dimmed: true, detail: 'Isolated power/network failure.' },
        { id: 'az2', label: 'AZ-2 (Active)', sublabel: 'promoted', x: 455, y: 225, shape: 'box', tone: 'green', highlight: true, detail: 'Handles live traffic.' },
        { id: 'az3', label: 'AZ-3 (Active)', sublabel: 'healthy', x: 455, y: 325, shape: 'box', tone: 'green', detail: 'Handles live traffic.' },
      ],
      edges: [
        { id: 'e1', from: 'lb', to: 'az1', packetType: 'failed', dashed: true },
        { id: 'e2', from: 'lb', to: 'az2', packetType: 'response' },
        { id: 'e3', from: 'lb', to: 'az3', packetType: 'response' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Fault Tolerance (Redundancy & Failover) is designing a system so it keeps running normally even if a server, disk, or entire data center suddenly fails. It works by keeping backup copies in separate locations ready to take over automatically.\n\nThink of a twin-engine airplane: if one engine fails mid-flight, the second engine keeps the plane flying safely. In backend systems, we run copies of our app and database across multiple separate zones so if one building loses power, traffic shifts to another in seconds.',
    coreMechanics: [
      'Active-Active: Multiple zones serve live traffic simultaneously; if one dies, remaining zones absorb load.',
      'Active-Passive: A hot standby stays synced via replication and takes over via heartbeat timeout.',
      'Bulkhead Isolation: Partition thread/connection pools per downstream dependency so one slow service cannot sink the whole ship.',
    ],
    whenToUse: [
      'Use Multi-AZ deployment for all production databases, queues, and stateless APIs.',
    ],
    whenToAvoid: [
      'Avoid Multi-Region Active-Active writes unless you genuinely need <50ms global write latency — cross-region consensus is complex.',
    ],
    tradeoffs: [
      {
        aspect: 'Redundancy Cost',
        pros: 'Eliminates single points of failure and enables zero-downtime maintenance.',
        cons: 'Running N+1 or multi-AZ capacity increases infrastructure and cross-AZ data transfer costs.',
      },
    ],
    realWorldCase: {
      company: 'AWS / Netflix Chaos Monkey',
      system: 'Automated Fault Injection & Multi-AZ Resilience',
      scaleMetrics: ['3+ AWS Regions', 'Random instance kills', 'Zero customer impact'],
      problem:
        'Teams often assume failover works until a real outage reveals broken health checks or hardcoded single-AZ dependencies.',
      solution:
        'Netflix runs Chaos Monkey in production during business hours to randomly terminate instances, forcing every service to be stateless and fault-tolerant.',
      outcome:
        'Survived major AWS region/AZ incidents with minimal disruption to streaming.',
      codeTitle: 'heartbeat-monitor.ts — Failover Heartbeat Detector',
      codeLanguage: 'typescript',
      codeSnippet: `export class HeartbeatMonitor {
  private lastSeen = new Map<string, number>();

  beat(nodeId: string): void {
    this.lastSeen.set(nodeId, Date.now());
  }

  getDeadNodes(timeoutMs = 10_000): string[] {
    const now = Date.now();
    const dead: string[] = [];
    for (const [id, ts] of this.lastSeen.entries()) {
      if (now - ts > timeoutMs) dead.push(id);
    }
    return dead;
  }
}`,
    },
  },
};
