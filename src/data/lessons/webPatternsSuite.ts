import type { Lesson } from '../../types/curriculum';

export const formVerificationLesson: Lesson = {
  id: 'form-verification',
  moduleId: 'security',
  orderInModule: 6,
  title: 'Form Verification & Validation',
  subtitle: 'Protecting backends with schema validation, bot checks, and email/OTP verification — never trusting client input.',
  duration: '9 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'Client-side UX validation vs Server-side Zero-Trust validation',
    'Schema validation (Zod / JSON Schema) & Mass Assignment prevention',
    'Email / OTP verification & anti-bot checks (Turnstile / Rate Limit)',
  ],
  steps: [
    {
      id: 'fv-1',
      stepNumber: 1,
      shortLabel: 'Verify Flow',
      phase: 'PATTERN',
      title: 'Validate schema, block bots, and verify ownership',
      description:
        'A user submits a signup form. Client validation gives instant red-border UX, while the Server strictly parses a Zod allowlist schema, checks anti-bot tokens, and sends a signed one-time verification link/OTP.',
      keyIdea: 'Anyone can bypass your React form with `curl` — treat all client input as untrusted and validate strictly on the server.',
      calloutBanner: 'Client UX -> Server Schema Allowlist -> Anti-Bot -> One-Time Email/OTP Token',
      metrics: [
        { label: 'SERVER CHECK', value: 'mandatory', tone: 'good' },
        { label: 'MASS ASSIGN', value: 'blocked', tone: 'good' },
        { label: 'OTP / TOKEN', value: 'hashed + TTL', tone: 'good' },
      ],
      nodes: [
        { id: 'ui', label: 'Browser Form', sublabel: 'UX hints', x: 135, y: 215, shape: 'users', tone: 'neutral', detail: 'Instant feedback, but easily bypassed.' },
        { id: 'api', label: 'API Validator', sublabel: 'Zod + Bot Check', x: 340, y: 215, shape: 'gateway', tone: 'blue', highlight: true, detail: 'Strips unknown fields & validates types.' },
        { id: 'otp', label: 'Verify Token', sublabel: '10m TTL (Redis)', x: 535, y: 215, shape: 'cache', tone: 'green', detail: 'Stores hashed OTP/magic link with max 5 tries.' },
      ],
      edges: [
        { id: 'e1', from: 'ui', to: 'api', packetType: 'request', label: 'POST' },
        { id: 'e2', from: 'api', to: 'otp', packetType: 'response', label: 'send OTP' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Form Verification combines **input schema validation** (type, format, bounds, allowlisted fields), **abuse/bot protection** (rate limits, CAPTCHA/Turnstile), and **channel ownership verification** (signed one-time email links or hashed 6-digit OTPs with short TTLs). Server-side validation is mandatory because client-side checks can be bypassed trivially.\n\nThink of Form Verification like boarding an international flight: checking your bag size at home (Client Validation) saves you hassle, but airport security still scans your luggage and checks your passport stamp at the gate (Server Validation + OTP) before letting you board.',
    coreMechanics: [
      'Allowlist Schema Parsing: Only extract explicitly allowed fields (`{ name, email }`) so attackers cannot inject `{ role: "admin" }` (Mass Assignment).',
      'Hashed One-Time Tokens: Store `SHA-256(otp)` in Redis with a 5–10 minute TTL and max 5 verification attempts.',
      'Uniform Error Responses: On password reset/login, return generic messages ("If that email exists, we sent a link") to prevent account enumeration.',
    ],
    whenToUse: [
      'Enforce server-side schema validation on every `POST`/`PUT`/`PATCH` endpoint and OTP verification on signups, email changes, and high-value transfers.',
    ],
    whenToAvoid: [
      'Avoid overly aggressive regexes on names/emails or storing plaintext OTP codes in logs or databases.',
    ],
    tradeoffs: [
      {
        aspect: 'Friction vs Security',
        pros: 'OTP/CAPTCHA stops automated spam signups and credential stuffing.',
        cons: 'Extra verification steps add friction — trigger CAPTCHA adaptively only on suspicious IPs or high velocity.',
      },
    ],
    realWorldCase: {
      company: 'Auth0 / Modern SaaS',
      system: 'Adaptive Bot Detection & Hashed OTP Verification',
      scaleMetrics: ['Blocks 99% bot signups', '10-min OTP TTL', 'Max 5 brute-force tries'],
      problem:
        'Attackers scripted thousands of fake signups using `curl`, bypassing frontend React form validation and exhausting email quotas.',
      solution:
        'Backend enforces strict schema allowlists, adaptive Turnstile challenges, IP rate limits, and hashed short-lived OTP tokens.',
      outcome:
        'Eliminated spam accounts while keeping signup smooth for real humans.',
      codeTitle: 'form-validator.ts — Allowlist Schema & OTP Attempt Guard',
      codeLanguage: 'typescript',
      codeSnippet: `export interface SignupPayload {
  email: string;
  name: string;
}

export function validateSignupInput(raw: Record<string, unknown>): SignupPayload {
  const email = typeof raw.email === 'string' ? raw.email.trim().toLowerCase() : '';
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';

  if (!email.includes('@') || email.length > 254) throw new Error('Invalid email');
  if (name.length < 2 || name.length > 80) throw new Error('Invalid name');
  // Explicitly return allowlisted fields only (prevents Mass Assignment!)
  return { email, name };
}`,
    },
  },
};

export const paginationLesson: Lesson = {
  id: 'pagination',
  moduleId: 'data-storage',
  orderInModule: 4,
  title: 'Pagination (Offset vs Cursor)',
  subtitle: 'Slicing millions of database rows without slow page-10,000 scans or duplicate items in live feeds.',
  duration: '9 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Offset Pagination (`LIMIT 20 OFFSET 10000`) & why it degrades',
    'Cursor / Keyset Pagination (`WHERE id < cursor LIMIT 20`)',
    'Handling real-time inserts without skipped or duplicate rows',
  ],
  steps: [
    {
      id: 'pg-1',
      stepNumber: 1,
      shortLabel: 'Offset vs Cursor',
      phase: 'TRADE-OFF',
      title: 'Why OFFSET 100,000 is slow — and Cursor stays 2 ms',
      description:
        '`OFFSET 100000 LIMIT 20` forces Postgres to read and throw away 100,000 rows every time! Cursor pagination (`WHERE id < last_seen_id ORDER BY id DESC LIMIT 20`) jumps straight to the next 20 rows via B-Tree index in 2 ms.',
      keyIdea: 'Use Cursor (Keyset) pagination for infinite feeds and large datasets; keep Offset only for small admin tables that need "Jump to Page 5".',
      calloutBanner: 'OFFSET 100k: scans 100,020 rows (450 ms) · Cursor: seeks 20 rows (2 ms)',
      metrics: [
        { label: 'OFFSET 100K', value: '450 ms', tone: 'bad' },
        { label: 'CURSOR 100K', value: '2 ms', tone: 'good' },
        { label: 'DUPLICATES', value: '0 (Cursor)', tone: 'good' },
      ],
      nodes: [
        { id: 'api', label: 'Feed API', sublabel: '?cursor=9840', x: 150, y: 215, shape: 'gateway', tone: 'blue', detail: 'Passes opaque base64 cursor.' },
        { id: 'idx', label: 'B-Tree Index', sublabel: 'O(log N) Seek', x: 350, y: 215, shape: 'cache', tone: 'green', highlight: true, detail: 'Jumps directly to id < 9840.' },
        { id: 'db', label: 'Postgres Table', sublabel: 'Reads 20 rows', x: 540, y: 215, shape: 'database', tone: 'lavender', detail: 'Constant speed even at page 10,000!' },
      ],
      edges: [
        { id: 'e1', from: 'api', to: 'idx', packetType: 'request', label: 'id < 9840' },
        { id: 'e2', from: 'idx', to: 'db', packetType: 'response', label: '20 rows' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Pagination splits large query results into small pages. **Offset Pagination** (`LIMIT N OFFSET M`) skips `M` rows sequentially, causing O(M) degradation on deep pages and duplicate/missing items when new rows are inserted live. **Cursor (Keyset) Pagination** uses an indexed tie-breaker (`WHERE (created_at, id) < (c_ts, c_id)`) to seek in constant O(log N) time.\n\nThink of it like reading a 1,000-page novel: **Offset** is closing the book and counting 642 pages from page 1 every single time you pick it up. **Cursor** is placing a **bookmark** at page 642 — tomorrow you open straight to your bookmark in 1 second!',
    coreMechanics: [
      'Fetch `limit + 1`: Query 21 rows when page size is 20 — if 21 come back, `hasNextPage = true` (avoids expensive `COUNT(*)`!).',
      'Opaque Cursors: Base64-encode `(created_at, id)` so clients treat the cursor as an opaque token.',
      'Composite Tie-Breaker: Always include a unique column (`id`) alongside `created_at` so rows with identical timestamps aren’t skipped.',
    ],
    whenToUse: [
      'Use Cursor Pagination for infinite scroll, social feeds, chat history, and public REST/GraphQL APIs.',
      'Use Offset Pagination only for small datasets (< 10k rows) where users genuinely need numbered page buttons (`1 2 3 ... 10`).',
    ],
    whenToAvoid: [
      'Never run `SELECT COUNT(*) FROM huge_table` on every paginated request — show "Next" or an approximate count instead.',
    ],
    tradeoffs: [
      {
        aspect: 'Speed vs Random Page Jump',
        pros: 'Cursor pagination stays sub-5ms at any depth and never duplicates items on live inserts.',
        cons: 'Cursor pagination cannot jump directly from Page 1 to Page 47.',
      },
    ],
    realWorldCase: {
      company: 'Slack / Twitter / Stripe API',
      system: 'Opaque Cursor-Based API Pagination',
      scaleMetrics: ['Billions of messages', 'Constant < 5ms seek', 'Zero feed duplicates'],
      problem:
        'Users scrolling fast through active channels saw duplicate messages whenever new messages arrived under Offset pagination.',
      solution:
        'APIs switched to Keyset/Cursor pagination (`starting_after=evt_123`) using indexed IDs and `limit + 1` lookahead.',
      outcome:
        'Consistent, duplicate-free scrolling at constant database cost.',
      codeTitle: 'cursor-pagination.ts — Keyset Pagination Helper',
      codeLanguage: 'typescript',
      codeSnippet: `export function buildCursorPage<T extends { id: string }>(rows: T[], limit: number) {
  const hasMore = rows.length > limit;
  const items = hasMore ? rows.slice(0, limit) : rows;
  const nextCursor = hasMore ? items[items.length - 1].id : null;
  return { items, nextCursor, hasMore };
}`,
    },
  },
};

export const notificationSystemLesson: Lesson = {
  id: 'notification-system',
  moduleId: 'whole-systems',
  orderInModule: 3,
  title: 'Notification System (Push, Email, SMS)',
  subtitle: 'Delivering millions of reliable alerts across Push, Email, SMS, and In-App without spamming users.',
  duration: '12 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Priority queues: Critical (OTP) vs Bulk (Marketing)',
    'Multi-channel adapters (FCM/APNs, SES/SendGrid, Twilio)',
    'User preferences, deduplication & rate limiting',
  ],
  steps: [
    {
      id: 'ns-1',
      stepNumber: 1,
      shortLabel: 'Multi-Channel',
      phase: 'PATTERN',
      title: 'Priority queues + channel adapters + user preferences',
      description:
        'Events hit the Notification Service, which checks User Preferences ("SMS muted, Push ON") and Rate Limits, then routes urgent OTPs to a High-Priority Queue and promos to a Bulk Queue.',
      keyIdea: 'Always isolate critical OTP/security notifications from bulk marketing blasts in separate queues so a 1M promo email never delays a login OTP!',
      calloutBanner: 'Notify Service -> Check Prefs -> High Queue (OTP) / Bulk Queue (Promo) -> Push / Email / SMS',
      metrics: [
        { label: 'OTP LATENCY', value: '< 2 sec', tone: 'good' },
        { label: 'QUEUE ISOLATION', value: 'priority tiers', tone: 'good' },
        { label: 'DEDUPLICATION', value: 'idempotent', tone: 'good' },
      ],
      nodes: [
        { id: 'svc', label: 'Notification Svc', sublabel: 'Prefs + Template', x: 145, y: 215, shape: 'gateway', tone: 'blue', highlight: true, detail: 'Checks opt-out, quiet hours & frequency cap.' },
        { id: 'hq', label: 'High-Priority Q', sublabel: 'OTPs / Alerts', x: 345, y: 140, shape: 'queue', tone: 'red', detail: 'Dedicated workers for sub-2s delivery.' },
        { id: 'bq', label: 'Bulk Queue', sublabel: 'Promos / Digest', x: 345, y: 290, shape: 'queue', tone: 'yellow', detail: 'Rate-throttled to protect sender reputation.' },
        { id: 'push', label: 'FCM / APNs', sublabel: 'Mobile Push', x: 540, y: 120, shape: 'box', tone: 'green', detail: 'iOS & Android push.' },
        { id: 'email', label: 'SES / SendGrid', sublabel: 'Email', x: 540, y: 215, shape: 'box', tone: 'peach', detail: 'Transactional & digest emails.' },
        { id: 'sms', label: 'Twilio / Telco', sublabel: 'SMS Fallback', x: 540, y: 310, shape: 'box', tone: 'lavender', detail: 'Used when push fails or for OTP.' },
      ],
      edges: [
        { id: 'e1', from: 'svc', to: 'hq', packetType: 'request', label: 'OTP' },
        { id: 'e2', from: 'svc', to: 'bq', packetType: 'response', label: 'promo' },
        { id: 'e3', from: 'hq', to: 'push', packetType: 'response' },
        { id: 'e4', from: 'hq', to: 'sms', packetType: 'response' },
        { id: 'e5', from: 'bq', to: 'email', packetType: 'response' },
      ],
    },
  ],
  documentation: {
    explanation:
      'A Notification System reliably fans out messages across multiple channels (Mobile Push via FCM/APNs, Email via SES/SendGrid, SMS via Twilio, and In-App WebSockets) using preference checks, template rendering, priority-tiered message queues, deduplication, and provider failover.\n\nThink of a Notification System like a smart post office with express couriers and regular mail: urgent passports (Login OTPs) go on a dedicated express motorcycle so they arrive in seconds, while monthly magazines (Marketing promos) go on regular trucks — and if a customer put a "No Junk Mail" sticker on their mailbox (User Preferences), the post office skips them automatically.',
    coreMechanics: [
      'Priority Queue Isolation: Separate `critical` (OTP, fraud alert) from `bulk` (newsletters) so marketing never starves OTPs.',
      'Preference & Frequency Cap: Respect user opt-outs, quiet hours, and max-N-notifications-per-hour rules.',
      'Provider Failover & DLQ: If SMS Provider A returns 503, automatically fail over to Provider B; route permanent bounces to DLQ.',
    ],
    whenToUse: [
      'Centralize notifications once you have 2+ channels (e.g., Email + Push) or need user-level opt-out and delivery tracking.',
    ],
    whenToAvoid: [
      'Never send notifications synchronously inside a checkout SQL transaction — always enqueue asynchronously.',
    ],
    tradeoffs: [
      {
        aspect: 'SMS Cost vs Push Cost',
        pros: 'Mobile Push (FCM/APNs) is virtually free and rich; SMS works even without internet.',
        cons: 'SMS costs money per message and can be abused by OTP-pumping bots without strict rate limiting.',
      },
    ],
    realWorldCase: {
      company: 'Airbnb / Grab',
      system: 'Multi-Channel Priority Notification Platform',
      scaleMetrics: ['Millions of alerts/day', '< 2s OTP delivery', 'Auto SMS fallback'],
      problem:
        'Promotional campaign blasts clogged shared email/SMS queues, delaying urgent driver arrival and login OTP alerts.',
      solution:
        'Airbnb & Grab separated transactional queues from marketing queues, enforced frequency caps, and added multi-vendor SMS failover.',
      outcome:
        'Sub-2-second critical alerts even during massive holiday promo campaigns.',
      codeTitle: 'notification-router.ts — Priority & Channel Preference Router',
      codeLanguage: 'typescript',
      codeSnippet: `export type Channel = 'PUSH' | 'EMAIL' | 'SMS';

export function pickChannels(
  priority: 'CRITICAL' | 'MARKETING',
  prefs: { pushEnabled: boolean; marketingEmail: boolean }
): Channel[] {
  if (priority === 'CRITICAL') return ['PUSH', 'SMS'];
  const channels: Channel[] = [];
  if (prefs.pushEnabled) channels.push('PUSH');
  if (prefs.marketingEmail) channels.push('EMAIL');
  return channels;
}`,
    },
  },
};
