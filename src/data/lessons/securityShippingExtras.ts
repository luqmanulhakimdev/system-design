import type { Lesson } from '../../types/curriculum';

export const authorizationLesson: Lesson = {
  id: 'authorization',
  moduleId: 'security',
  orderInModule: 2,
  title: 'Authorization (RBAC & ABAC)',
  subtitle: 'Controlling what a logged-in user is allowed to see, edit, or delete.',
  duration: '9 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'Authentication (Who are you?) vs Authorization (What can you do?)',
    'RBAC (Role-Based) vs ABAC (Attribute-Based) vs ReBAC',
    'Preventing IDOR (Insecure Direct Object Reference)',
  ],
  steps: [
    {
      id: 'authz-1',
      stepNumber: 1,
      shortLabel: 'Policy Check',
      phase: 'PATTERN',
      title: 'Enforcing ownership & roles on every request',
      description:
        'Even if User #42 has a valid JWT (Authentication), they must NOT be able to `DELETE /invoices/99` belonging to User #7. Every endpoint checks both Role and Resource Ownership.',
      keyIdea: 'Never trust client-sent `user_id` or `role` fields — always check permissions on the server using the verified token.',
      calloutBanner: 'AuthN: "You are User #42" · AuthZ: "Can #42 delete Invoice #99?"',
      metrics: [
        { label: 'IDOR BLOCKED', value: '403 Forbidden', tone: 'good' },
        { label: 'MODEL', value: 'RBAC + Ownership', tone: 'good' },
        { label: 'CHECK TIME', value: '< 1 ms', tone: 'good' },
      ],
      nodes: [
        { id: 'user', label: 'User #42', x: 145, y: 215, shape: 'users', tone: 'neutral', detail: 'Valid JWT, tries to access Invoice #99.' },
        { id: 'pdp', label: 'AuthZ Guard', sublabel: 'RBAC / Policy', x: 350, y: 215, shape: 'gateway', tone: 'blue', highlight: true, detail: 'Checks invoice.ownerId === user.id || user.role === admin.' },
        { id: 'ok', label: '200 Allowed', x: 540, y: 140, shape: 'box', tone: 'green', detail: 'Owner or Admin.' },
        { id: 'deny', label: '403 Forbidden', x: 540, y: 290, shape: 'box', tone: 'red', detail: 'Blocked IDOR attempt.' },
      ],
      edges: [
        { id: 'e1', from: 'user', to: 'pdp', packetType: 'request' },
        { id: 'e2', from: 'pdp', to: 'ok', packetType: 'response', dashed: true },
        { id: 'e3', from: 'pdp', to: 'deny', packetType: 'failed' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Authorization (AuthZ) evaluates whether an authenticated principal is permitted to perform an action on a target resource. Production systems enforce RBAC (Role-Based Access Control), ABAC (Attribute-Based), or ReBAC (Relationship-Based graph checks like Google Zanzibar) on the server to prevent privilege escalation and IDOR vulnerabilities.\n\nIf Authentication is showing your ID card to enter an office building, Authorization is your keycard only opening the doors for your department — not the CEO’s office or the server room.',
    coreMechanics: [
      'RBAC (Role-Based Access Control): Users get roles (`admin`, `editor`, `viewer`), and roles have permissions.',
      'ABAC (Attribute-Based): Rules based on attributes (`user.dept === doc.dept && time < 18:00`).',
      'ReBAC (Relationship-Based / Google Zanzibar): Permissions based on graph links ("Alice is an editor of Folder X").',
    ],
    whenToUse: [
      'Start with RBAC + resource ownership checks (`WHERE id = $1 AND owner_id = $2`). Upgrade to ReBAC for complex Google-Drive-style sharing.',
    ],
    whenToAvoid: [
      'Never hide buttons only in the React frontend without enforcing the exact same check on the backend API.',
    ],
    tradeoffs: [
      {
        aspect: 'RBAC vs ReBAC',
        pros: 'RBAC is simple to understand and fast to query in SQL.',
        cons: 'RBAC struggles with per-document sharing hierarchies (use ReBAC/Zanzibar there).',
      },
    ],
    realWorldCase: {
      company: 'Google (Zanzibar)',
      system: 'Global Relationship-Based Authorization',
      scaleMetrics: ['20M+ checks/sec', '< 10 ms P95', '99.999% availability'],
      problem:
        'Products like Google Drive, YouTube, and Docs needed consistent nested folder/group sharing checks across billions of files.',
      solution:
        'Google built Zanzibar, a centralized graph-based authorization engine using Zookies (consistency tokens) to prevent stale permission leaks.',
      outcome:
        'Sub-10ms permission checks globally with zero unauthorized access after a link is revoked.',
      codeTitle: 'rbac-guard.ts — Role & Ownership Authorization Check',
      codeLanguage: 'typescript',
      codeSnippet: `export type Role = 'admin' | 'editor' | 'viewer';

export function canEditDocument(
  user: { id: string; role: Role },
  doc: { ownerId: string }
): boolean {
  if (user.role === 'admin') return true;
  return user.role === 'editor' && doc.ownerId === user.id;
}`,
    },
  },
};

export const encryptionSecretsLesson: Lesson = {
  id: 'encryption-secrets',
  moduleId: 'security',
  orderInModule: 3,
  title: 'Encryption & Secrets',
  subtitle: 'Protecting data in transit (TLS), at rest (AES-256), passwords (Argon2), and API keys (KMS/Vault).',
  duration: '10 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'In-transit (TLS) vs At-rest (AES-256) encryption',
    'Hashing passwords (Argon2/bcrypt) vs encrypting',
    'Managing API keys with KMS & Vault (never in Git)',
  ],
  steps: [
    {
      id: 'es-1',
      stepNumber: 1,
      shortLabel: '3 Layers',
      phase: 'PATTERN',
      title: 'Defense in depth: Transit, Rest, and Secrets',
      description:
        'Encrypt traffic over the wire with TLS 1.3, encrypt database disks/columns at rest with KMS-managed keys, hash passwords one-way with Argon2, and inject API secrets at runtime from a Secrets Manager.',
      keyIdea: 'Never commit `.env` files or API keys to Git — use a Secrets Manager and rotate keys automatically.',
      calloutBanner: 'TLS 1.3 (wire) + AES-256 (disk) + Argon2 (passwords) + Vault (keys)',
      metrics: [
        { label: 'IN TRANSIT', value: 'TLS 1.3', tone: 'good' },
        { label: 'AT REST', value: 'AES-256-GCM', tone: 'good' },
        { label: 'PASSWORDS', value: 'Argon2id', tone: 'good' },
      ],
      nodes: [
        { id: 'client', label: 'Client', x: 140, y: 215, shape: 'users', tone: 'neutral', detail: 'Connects over HTTPS (TLS 1.3).' },
        { id: 'app', label: 'App Server', sublabel: 'Reads Vault', x: 345, y: 215, shape: 'box', tone: 'peach', detail: 'Fetches DB & Stripe keys from Vault at boot.' },
        { id: 'vault', label: 'Vault / KMS', sublabel: 'Key Rotation', x: 345, y: 105, shape: 'gateway', tone: 'yellow', highlight: true, detail: 'Audited secret storage.' },
        { id: 'db', label: 'Encrypted DB', sublabel: 'AES-256', x: 540, y: 215, shape: 'database', tone: 'lavender', detail: 'Disk & sensitive columns encrypted.' },
      ],
      edges: [
        { id: 'e1', from: 'client', to: 'app', packetType: 'request', label: 'TLS 1.3' },
        { id: 'e2', from: 'vault', to: 'app', packetType: 'response', dashed: true, label: 'secrets' },
        { id: 'e3', from: 'app', to: 'db', packetType: 'response', label: 'AES-256' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Cryptographic defense-in-depth protects data across three states: in-transit via TLS 1.3 (asymmetric handshake + symmetric session cipher), at-rest via AES-256-GCM envelope encryption managed by KMS, and credentials via one-way memory-hard password hashing (Argon2id/bcrypt) with runtime secret injection from Vault.\n\nEncryption scrambles data so only someone with the right key can read it — like sending a letter inside a locked briefcase (TLS) and storing files in a locked safe (AES-256 at rest). Passwords are even stricter: we use one-way hashing (Argon2) so even the server itself never knows your real password.',
    coreMechanics: [
      'TLS 1.3: Prevents Wi-Fi eavesdroppers from reading tokens or passwords in transit.',
      'Envelope Encryption (KMS): A Data Encryption Key (DEK) encrypts rows, and a Master Key in KMS protects the DEK.',
      'Password Hashing: Use Argon2id or bcrypt with per-user random salts (never plain SHA-256).',
    ],
    whenToUse: [
      'Always enable HTTPS/TLS everywhere, disk encryption on all databases, and Secrets Managers in production.',
    ],
    whenToAvoid: [
      'Never roll your own cryptography algorithm, and never store plaintext secrets in Git or Dockerfiles.',
    ],
    tradeoffs: [
      {
        aspect: 'Column Encryption vs Searchability',
        pros: 'Encrypting PII columns protects data even if a SQL backup leaks.',
        cons: 'Encrypted columns cannot be searched with `LIKE "%foo%"` — use blind indexes for exact lookups.',
      },
    ],
    realWorldCase: {
      company: 'HashiCorp Vault / 1Password',
      system: 'Dynamic Short-Lived Database Credentials',
      scaleMetrics: ['Zero static DB passwords', 'Auto-rotated every 1h', 'Full audit log'],
      problem:
        'Shared static database passwords copied into dozens of servers are hard to rotate and catastrophic if leaked.',
      solution:
        'Each app pod authenticates to Vault via Kubernetes identity and receives a unique, short-lived Postgres credential that expires automatically in 1 hour.',
      outcome:
        'Leaked credentials expire rapidly and every secret access is traced to a specific service.',
      codeTitle: 'envelope-crypto.ts — Key Rotation Friendly Wrapper',
      codeLanguage: 'typescript',
      codeSnippet: `export interface EncryptedPayload {
  keyVersion: number;
  ivBase64: string;
  ciphertextBase64: string;
}

// Storing keyVersion alongside ciphertext lets you rotate keys with zero downtime
export function needsReEncryption(payload: EncryptedPayload, currentKeyVersion: number): boolean {
  return payload.keyVersion < currentKeyVersion;
}`,
    },
  },
};

export const testingLesson: Lesson = {
  id: 'testing-pyramid',
  moduleId: 'shipping',
  orderInModule: 1,
  title: 'Testing (Unit, Integration, E2E)',
  subtitle: 'Catching bugs before users do without slowing your team down with flaky 40-minute test suites.',
  duration: '9 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'The Testing Pyramid: Unit -> Integration -> E2E',
    'Contract Testing for microservices',
    'Load & Chaos Testing before big launches',
  ],
  steps: [
    {
      id: 'tst-1',
      stepNumber: 1,
      shortLabel: 'Pyramid',
      phase: 'PATTERN',
      title: 'Fast unit tests at the base, focused E2E at the top',
      description:
        'Run hundreds of millisecond Unit tests on every save, Integration tests against real Postgres/Redis containers in CI, and a few critical End-to-End (E2E) flows (Signup -> Checkout) before deploy.',
      keyIdea: 'If you invert the pyramid (mostly slow E2E UI tests), CI becomes slow and flaky, and developers stop trusting it.',
      calloutBanner: '70% Unit (ms) · 20% Integration (sec) · 10% E2E (min)',
      metrics: [
        { label: 'UNIT SPEED', value: '< 5 sec', tone: 'good' },
        { label: 'CONFIDENCE', value: 'high', tone: 'good' },
        { label: 'FLAKINESS', value: 'low', tone: 'good' },
      ],
      nodes: [
        { id: 'unit', label: 'Unit Tests (70%)', sublabel: 'Pure logic', x: 165, y: 215, shape: 'box', tone: 'green', highlight: true, detail: 'Milliseconds; zero network or DB.' },
        { id: 'int', label: 'Integration (20%)', sublabel: 'Real DB / Redis', x: 355, y: 215, shape: 'database', tone: 'lavender', detail: 'Verifies SQL queries & API routes.' },
        { id: 'e2e', label: 'E2E + Load (10%)', sublabel: 'Critical paths', x: 540, y: 215, shape: 'users', tone: 'peach', detail: 'Playwright + k6 load check.' },
      ],
      edges: [
        { id: 'e1', from: 'unit', to: 'int', packetType: 'response' },
        { id: 'e2', from: 'int', to: 'e2e', packetType: 'response' },
      ],
    },
  ],
  documentation: {
    explanation:
      'The Testing Pyramid balances fast, deterministic Unit tests (isolated pure logic), Integration tests (verifying real database queries, Redis, and API contracts via containerized dependencies), and focused End-to-End (E2E) + load tests (k6/Playwright) to maximize regression confidence while keeping CI feedback loops under a few minutes.\n\nThink of building a car: Unit tests check that each individual part (spark plug, brake pad) works on a bench. Integration tests check that the engine and transmission work together. End-to-End (E2E) tests drive the finished car around a test track.',
    coreMechanics: [
      'Unit Tests: Test business rules and edge cases in isolation (fast, deterministic).',
      'Integration Tests: Spin up ephemeral Docker DBs (Testcontainers) to verify real SQL and API contracts.',
      'Load Testing (k6 / Locust): Simulate 10x peak traffic in staging before Black Friday.',
    ],
    whenToUse: [
      'Run Unit + Lint on every Pull Request in < 2 minutes; run Integration + critical E2E before merging to `main`.',
    ],
    whenToAvoid: [
      'Avoid mocking your database in integration tests — mocked SQL hides real index, constraint, and migration bugs.',
    ],
    tradeoffs: [
      {
        aspect: 'Coverage vs Speed',
        pros: 'High test coverage prevents regressions when refactoring.',
        cons: 'Over-testing internal implementation details makes refactoring painful — test behavior, not private helpers.',
      },
    ],
    realWorldCase: {
      company: 'Stripe',
      system: 'Fast Isolated CI + Shadow Traffic Testing',
      scaleMetrics: ['Thousands of PRs/week', 'Sub-5m PR checks', 'Zero payment regressions'],
      problem:
        'A massive test suite took too long when every engineer ran every test on every small change.',
      solution:
        'Stripe uses dependency-graph test selection (running only tests affected by the diff) plus isolated sandbox environments for end-to-end payment flows.',
      outcome:
        'Engineers merge safely dozens of times per day without waiting hours on CI.',
      codeTitle: 'rate-limiter.test.ts — Fast Deterministic Unit Test',
      codeLanguage: 'typescript',
      codeSnippet: `// Deterministic time injection makes unit tests instant and 0% flaky
export function testTokenBucket(allowFn: (key: string, now: number) => boolean) {
  const t0 = 1_000_000;
  if (!allowFn('user_1', t0)) throw new Error('Expected 1st request to pass');
  if (allowFn('user_1', t0)) throw new Error('Expected burst beyond capacity=1 to block');
  if (!allowFn('user_1', t0 + 2000)) throw new Error('Expected refill after 2s');
}`,
    },
  },
};
