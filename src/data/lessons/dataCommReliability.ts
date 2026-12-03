import type { Lesson } from '../../types/curriculum';

export const urlShortenerLesson: Lesson = {
  id: 'url-shortener',
  moduleId: 'whole-systems',
  orderInModule: 1,
  title: 'Design a URL Shortener',
  subtitle: 'End-to-end architecture for 100M daily redirects with Base62 encoding and Redis caching.',
  duration: '15 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Read-heavy capacity estimation (100:1)',
    'Collision-free Base62 ID generation',
    '301 vs 302 redirects & analytics',
  ],
  steps: [
    {
      id: 'url-1',
      stepNumber: 1,
      shortLabel: 'Write Path',
      phase: 'SETUP',
      title: 'Shortening a URL with Base62',
      description:
        'A user submits a long URL. An ID generator (Snowflake / Redis counter) issues a unique 64-bit integer, encodes it into 7 Base62 characters (`a-zA-Z0-9`), and stores it in Postgres/DynamoDB.',
      keyIdea: '62⁷ = 3.5 trillion unique short codes — enough for 100 years at 1,000 URLs/sec.',
      calloutBanner: 'ID 125,000,000 -> Base62 "8M0kX"',
      metrics: [
        { label: 'WRITE QPS', value: '1,150/s', tone: 'default' },
        { label: 'KEYSPACE', value: '3.5T URLs', tone: 'good' },
        { label: 'COLLISIONS', value: '0', tone: 'good' },
      ],
      nodes: [
        { id: 'user', label: 'User', x: 145, y: 215, shape: 'users', tone: 'neutral', detail: 'POST /shorten { longUrl }' },
        { id: 'api', label: 'Shortener API', sublabel: 'Base62', x: 345, y: 215, shape: 'box', tone: 'peach', detail: 'Generates unique 7-char code.' },
        { id: 'db', label: 'URL Store', sublabel: 'DynamoDB / PG', x: 540, y: 215, shape: 'database', tone: 'lavender', detail: 'Stores { code, longUrl, createdAt }.' },
      ],
      edges: [
        { id: 'e1', from: 'user', to: 'api', packetType: 'request' },
        { id: 'e2', from: 'api', to: 'db', packetType: 'response' },
      ],
    },
    {
      id: 'url-2',
      stepNumber: 2,
      shortLabel: 'Read Path',
      phase: 'PATTERN',
      title: '100k/s redirects via Redis + Async Analytics',
      description:
        'Redirects are 100x more frequent than writes. Redis serves hot short codes in < 1 ms and returns `302 Found` (so click analytics still fire), while publishing click events asynchronously to Kafka.',
      keyIdea: 'Use 302 (Temporary) if you need click analytics; use 301 (Permanent) if you want browsers to cache and skip your servers.',
      calloutBanner: 'GET /8M0kX -> Redis (0.8 ms) -> 302 Redirect',
      metrics: [
        { label: 'READ QPS', value: '115,000/s', tone: 'warn' },
        { label: 'CACHE HIT', value: '98%', tone: 'good' },
        { label: 'REDIRECT P99', value: '< 5 ms', tone: 'good' },
      ],
      nodes: [
        { id: 'user', label: '100k Visitors', x: 135, y: 215, shape: 'users', tone: 'neutral', detail: 'GET /8M0kX' },
        { id: 'api', label: 'Redirect Edge', x: 300, y: 215, shape: 'gateway', tone: 'blue', detail: 'Returns 302 Location header.' },
        { id: 'redis', label: 'Redis Cluster', x: 495, y: 135, shape: 'cache', tone: 'green', highlight: true, detail: 'Holds top 20% hot URLs.' },
        { id: 'kafka', label: 'Analytics Bus', x: 495, y: 295, shape: 'queue', tone: 'yellow', detail: 'Logs clicks without slowing redirect.' },
      ],
      edges: [
        { id: 'e1', from: 'user', to: 'api', packetType: 'request' },
        { id: 'e2', from: 'api', to: 'redis', packetType: 'response' },
        { id: 'e3', from: 'api', to: 'kafka', packetType: 'request', dashed: true },
      ],
    },
  ],
  documentation: {
    explanation:
      'A URL Shortener maps long web links to compact short codes (such as 7 characters) and redirects visitors to the original URL when clicked. Because people click links far more often than they create them, it relies on fast in-memory caching (Redis) to redirect in just a few milliseconds.\n\nThink of a 7-letter short code like a brief locker number representing a long warehouse address: when millions of people click the link, the system matches it directly in fast memory without hitting the main database.',
    coreMechanics: [
      'Base62 Encoding: Converts a unique auto-incrementing or Snowflake ID into `[0-9a-zA-Z]`.',
      'Read-Heavy Caching: 80/20 rule applies strongly — caching top links in Redis absorbs >95% of DB reads.',
      'Async Click Tracking: Never write click counts synchronously to the DB during a redirect.',
    ],
    whenToUse: [
      'Great blueprint for any read-heavy, key-lookup system (pastebin, image hosting, QR redirects).',
    ],
    whenToAvoid: [
      'Avoid sequential exposed IDs without obfuscation if competitors can scrape your daily link volume — add a bit-shuffle or random salt.',
    ],
    tradeoffs: [
      {
        aspect: '301 vs 302 Redirect',
        pros: '301 cuts server load because browsers cache it.',
        cons: '301 blinds your analytics; 302 keeps analytics accurate.',
      },
    ],
    realWorldCase: {
      company: 'Bitly',
      system: 'High-Throughput Link Redirection & Analytics',
      scaleMetrics: ['Billions of clicks/month', '< 10 ms redirect', 'Global edge'],
      problem:
        'Viral links shared on TV or social media can generate 50,000+ clicks/sec on a single short code.',
      solution:
        'Bitly combines distributed edge caching, consistent-hashed KV stores, and asynchronous Kafka click pipelines.',
      outcome:
        'Sub-10ms global redirects with real-time click dashboards.',
      codeTitle: 'base62.ts — Collision-Free Base62 Encoder',
      codeLanguage: 'typescript',
      codeSnippet: `const ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function encodeBase62(id: number): string {
  if (id === 0) return ALPHABET[0];
  let n = id;
  let result = '';
  while (n > 0) {
    result = ALPHABET[n % 62] + result;
    n = Math.floor(n / 62);
  }
  return result.padStart(7, '0');
}`,
    },
  },
};

export const apiGatewayAuthLesson: Lesson = {
  id: 'api-gateway-jwt',
  moduleId: 'security',
  orderInModule: 1,
  title: 'API Gateway & JWT Auth',
  subtitle: 'Centralizing authentication, TLS, and routing at the perimeter.',
  duration: '10 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Stateless JWT verification at the gateway',
    'Short-lived access tokens + refresh rotation',
    'Defense-in-depth between internal services',
  ],
  steps: [
    {
      id: 'ag-1',
      stepNumber: 1,
      shortLabel: 'Verify & Route',
      phase: 'PATTERN',
      title: 'Centralized perimeter verification',
      description:
        'Instead of every microservice validating JWT signatures and CORS, the API Gateway verifies the token once, injects `X-User-Id` into internal headers, and forwards the request.',
      keyIdea: 'Keep JWTs short-lived (5–15 min) because stateless tokens cannot be easily revoked before expiry.',
      calloutBanner: 'Verify JWT once at Gateway -> Internal mTLS',
      metrics: [
        { label: 'AUTH OVERHEAD', value: '0.3 ms', tone: 'good' },
        { label: 'TOKEN TTL', value: '15 min', tone: 'good' },
        { label: 'INTERNAL TRUST', value: 'mTLS', tone: 'good' },
      ],
      nodes: [
        { id: 'client', label: 'Mobile / Web', x: 145, y: 215, shape: 'users', tone: 'neutral', detail: 'Sends Authorization: Bearer <JWT>.' },
        { id: 'gw', label: 'API Gateway', sublabel: 'JWT Verify', x: 345, y: 215, shape: 'gateway', tone: 'blue', highlight: true, detail: 'Validates RS256 signature & rate limits.' },
        { id: 'svc', label: 'Orders Svc', x: 540, y: 215, shape: 'box', tone: 'green', detail: 'Reads trusted X-User-Id header.' },
      ],
      edges: [
        { id: 'e1', from: 'client', to: 'gw', packetType: 'request' },
        { id: 'e2', from: 'gw', to: 'svc', packetType: 'response' },
      ],
    },
  ],
  documentation: {
    explanation:
      'An API Gateway is the single front door for all incoming client requests, sitting in front of backend services. It handles shared tasks like verifying login tokens (Authentication), limiting request rates, and routing each request to the right internal service.\n\nThink of passport control at an airport: an officer checks your digital passport once at the front gate and stamps your pass so every counter inside the airport trusts your identity without rechecking.',
    coreMechanics: [
      'Asymmetric JWTs (RS256/EdDSA): Auth service signs with private key; Gateway verifies with cached public JWKS.',
      'Refresh Token Rotation: Long-lived opaque refresh tokens stored in DB allow instant session revocation.',
    ],
    whenToUse: [
      'Use an API Gateway whenever you expose multiple backend services to web/mobile clients.',
    ],
    whenToAvoid: [
      'Avoid putting heavy business logic inside the API Gateway — keep it thin and fast.',
    ],
    tradeoffs: [
      {
        aspect: 'Stateless JWT vs Session DB',
        pros: 'JWTs eliminate DB lookups on every request.',
        cons: 'Revoking a stolen JWT requires a short TTL or a Redis denylist.',
      },
    ],
    realWorldCase: {
      company: 'Auth0 / Okta',
      system: 'Edge JWKS Verification',
      scaleMetrics: ['Billions of logins/month', 'Sub-ms signature verify', 'Zero-trust mTLS'],
      problem:
        'Calling a central Auth server on every single API request creates a massive bottleneck and single point of failure.',
      solution:
        'Services cache public JWKS keys locally and verify JWT signatures in-memory with zero network calls.',
      outcome:
        'Auth remains available even if the identity provider restarts.',
      codeTitle: 'jwt-guard.ts — Gateway Header Extraction',
      codeLanguage: 'typescript',
      codeSnippet: `export interface AuthContext {
  userId: string;
  roles: string[];
}

export function extractTrustedContext(headers: Record<string, string | undefined>): AuthContext | null {
  const userId = headers['x-user-id'];
  if (!userId) return null;
  const roles = (headers['x-user-roles'] ?? '').split(',').filter(Boolean);
  return { userId, roles };
}`,
    },
  },
};

export const blueGreenCanaryLesson: Lesson = {
  id: 'blue-green-canary',
  moduleId: 'shipping',
  orderInModule: 1,
  title: 'Blue-Green & Canary Deploys',
  subtitle: 'Shipping code to production with zero downtime and instant rollback.',
  duration: '8 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'Blue-Green instant cutover',
    'Canary progressive traffic shifting',
    'Automated error-budget rollbacks',
  ],
  steps: [
    {
      id: 'bg-1',
      stepNumber: 1,
      shortLabel: 'Canary 5%',
      phase: 'PATTERN',
      title: 'Testing in production on 5% of traffic',
      description:
        'Deploy `v2` alongside `v1` and route 5% of users to `v2`. Monitor p99 latency and 5xx errors for 10 minutes before ramping to 25% -> 100%.',
      keyIdea: 'Always make database migrations backward-compatible (expand-and-contract) so `v1` and `v2` can run side-by-side.',
      calloutBanner: '95% v1 (stable) · 5% v2 (canary)',
      metrics: [
        { label: 'BLAST RADIUS', value: '5% users', tone: 'good' },
        { label: 'ROLLBACK', value: '< 5 sec', tone: 'good' },
        { label: 'DOWNTIME', value: '0 min', tone: 'good' },
      ],
      nodes: [
        { id: 'lb', label: 'Ingress Router', x: 165, y: 215, shape: 'loadbalancer', tone: 'blue', detail: 'Splits traffic 95% / 5%.' },
        { id: 'v1', label: 'Blue (v1)', sublabel: '95% traffic', x: 480, y: 135, shape: 'box', tone: 'green', detail: 'Current stable fleet.' },
        { id: 'v2', label: 'Canary (v2)', sublabel: '5% traffic', x: 480, y: 295, shape: 'box', tone: 'yellow', highlight: true, detail: 'New release under observation.' },
      ],
      edges: [
        { id: 'e1', from: 'lb', to: 'v1', packetType: 'response' },
        { id: 'e2', from: 'lb', to: 'v2', packetType: 'request' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Blue-Green and Canary deployments are two ways to release new software versions to production with zero downtime. Blue-Green switches all traffic at once to an identical new environment, while Canary sends a small slice of users (like 5%) to the new version first before rolling out to 100%.\n\nThink of changing a tire without stopping the car: with Blue-Green, you prepare an identical second car and move passengers over at once. With Canary, you test the new version on 5% of passengers first — if everything looks safe, roll out to 100%; if errors appear, roll back immediately.',
    coreMechanics: [
      'Blue-Green: Two identical environments; switch router from Blue to Green all at once.',
      'Canary: Shift 1% -> 5% -> 25% -> 100% while watching automated SLO metrics.',
    ],
    whenToUse: [
      'Use Canary for high-traffic consumer services; use Blue-Green when you need clean environment parity.',
    ],
    whenToAvoid: [
      'Avoid simultaneous destructive DB column drops during a canary — always use expand-and-contract migrations.',
    ],
    tradeoffs: [
      {
        aspect: 'Infra Cost',
        pros: 'Instant rollback by shifting traffic weight back to 0%.',
        cons: 'Blue-Green temporarily requires 2x compute capacity during rollout.',
      },
    ],
    realWorldCase: {
      company: 'Facebook / Meta',
      system: 'Automated Canary & Push-Blocking',
      scaleMetrics: ['Thousands of deploys/day', '2B+ users', 'Auto-rollback'],
      problem:
        'Manual QA could never catch every edge case across billions of devices and network conditions.',
      solution:
        'Meta ships code first to internal employees, then 1% of external traffic with automated anomaly detection that halts and rolls back regressions.',
      outcome:
        'High deployment velocity with minimal user-visible incidents.',
      codeTitle: 'canary-weight.ts — Deterministic Canary Traffic Splitter',
      codeLanguage: 'typescript',
      codeSnippet: `export function routeCanary(userId: string, canaryPercent: number): 'v2' | 'v1' {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = (hash * 31 + userId.charCodeAt(i)) % 100;
  }
  return Math.abs(hash) < canaryPercent ? 'v2' : 'v1';
}`,
    },
  },
};
