import type { Lesson } from '../../types/curriculum';

export const cookiesLesson: Lesson = {
  id: 'http-cookies',
  moduleId: 'security',
  orderInModule: 1,
  title: 'HTTP Cookies & SameSite',
  subtitle: 'How browsers automatically attach small stateful tokens on requests — and how HttpOnly, Secure & SameSite stop XSS and CSRF.',
  duration: '9 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'Set-Cookie lifecycle & automatic browser attachment',
    'HttpOnly (blocks JS/XSS), Secure (HTTPS-only), SameSite (blocks CSRF)',
    '4 KB size limit & why cookies should stay tiny',
  ],
  steps: [
    {
      id: 'ck-1',
      stepNumber: 1,
      shortLabel: 'Set-Cookie',
      phase: 'PATTERN',
      title: 'Hardened HttpOnly + Secure + SameSite cookies',
      description:
        'After login, the server responds with `Set-Cookie: sid=xyz; HttpOnly; Secure; SameSite=Lax`. The browser stores it safely (hidden from `document.cookie` JS) and attaches it automatically on future same-site HTTPS requests.',
      keyIdea: 'Always set `HttpOnly; Secure; SameSite=Lax` on session cookies — this blocks XSS token theft and mitigates CSRF.',
      calloutBanner: 'Set-Cookie: sid=...; HttpOnly; Secure; SameSite=Lax (Max 4 KB)',
      metrics: [
        { label: 'MAX SIZE', value: '4 KB / cookie', tone: 'default' },
        { label: 'JS ACCESS', value: 'blocked (HttpOnly)', tone: 'good' },
        { label: 'CSRF SHIELD', value: 'SameSite=Lax', tone: 'good' },
      ],
      nodes: [
        { id: 'srv', label: 'Auth Server', sublabel: 'Set-Cookie', x: 150, y: 215, shape: 'box', tone: 'peach', detail: 'Issues HttpOnly, Secure, SameSite cookie on login.' },
        { id: 'br', label: 'Browser Jar', sublabel: 'JS Hidden', x: 350, y: 215, shape: 'cache', tone: 'green', highlight: true, detail: 'Blocks document.cookie access; auto-sends on HTTPS.' },
        { id: 'api', label: 'Backend API', sublabel: 'Reads Cookie', x: 540, y: 215, shape: 'gateway', tone: 'blue', detail: 'Verifies sid without exposing token to frontend JS.' },
      ],
      edges: [
        { id: 'e1', from: 'srv', to: 'br', packetType: 'response', label: 'Set-Cookie' },
        { id: 'e2', from: 'br', to: 'api', packetType: 'request', label: 'Cookie: sid' },
      ],
    },
  ],
  documentation: {
    explanation:
      'HTTP Cookies are small key-value pairs (capped at ~4 KB each) set by the server via the `Set-Cookie` response header and automatically attached by the browser on matching subsequent HTTP requests. Security flags (`HttpOnly`, `Secure`, `SameSite=Lax/Strict`, `Path`, `Max-Age`) control whether JavaScript can read them, whether HTTPS is required, and whether cross-origin requests include them.\n\nThink of an HTTP Cookie like a VIP stamp on your hand at a concert: once the gatekeeper stamps your hand (`Set-Cookie`), you don’t have to show your ticket again at every food stall — the browser automatically shows the stamp on every trip, and with `HttpOnly`, nobody else can copy it off your hand.',
    coreMechanics: [
      '`HttpOnly`: Prevents `document.cookie` JavaScript access, protecting session tokens even if an XSS bug exists.',
      '`Secure`: Ensures the cookie is only transmitted over encrypted HTTPS connections.',
      '`SameSite=Lax` / `Strict`: Blocks third-party sites from forging cross-site POST requests with your cookies (CSRF defense).',
    ],
    whenToUse: [
      'Use `HttpOnly; Secure; SameSite=Lax` cookies for web authentication sessions and CSRF-safe state.',
    ],
    whenToAvoid: [
      'Never store large JSON objects (> 4 KB) in cookies — every cookie is uploaded on *every* HTTP request, bloating bandwidth.',
    ],
    tradeoffs: [
      {
        aspect: 'Automatic Sending vs Bandwidth & CSRF',
        pros: 'Zero frontend token-management code and immune to XSS theft when `HttpOnly` is set.',
        cons: 'Sent automatically on every matching request (needs `SameSite` or CSRF tokens for state-changing endpoints).',
      },
    ],
    realWorldCase: {
      company: 'GitHub / Modern Web Apps',
      system: '__Host- Prefix Hardened Session Cookies',
      scaleMetrics: ['Zero JS token access', 'CSRF protected', 'HTTPS-pinned'],
      problem:
        'Subdomain takeovers or insecure HTTP redirects could overwrite or leak authentication cookies.',
      solution:
        'Using the `__Host-` cookie prefix forces `Secure`, `Path=/`, and no `Domain` attribute, pinning the cookie strictly to the exact origin.',
      outcome:
        'Strongest browser-enforced session cookie isolation.',
      codeTitle: 'cookie-header.ts — Hardened Set-Cookie Builder',
      codeLanguage: 'typescript',
      codeSnippet: `export function buildSessionCookieHeader(sessionId: string, maxAgeSec = 86_400): string {
  return [
    \`__Host-sid=\${sessionId}\`,
    'HttpOnly',
    'Secure',
    'SameSite=Lax',
    'Path=/',
    \`Max-Age=\${maxAgeSec}\`,
  ].join('; ');
}`,
    },
  },
};

export const localStorageLesson: Lesson = {
  id: 'browser-local-storage',
  moduleId: 'security',
  orderInModule: 2,
  title: 'Browser Storage (LocalStorage & IndexedDB)',
  subtitle: 'Client-side persistence for UI state and offline data — and why secrets must NEVER live in localStorage.',
  duration: '8 min',
  difficulty: 'Beginner',
  learningObjectives: [
    'localStorage vs sessionStorage vs IndexedDB',
    '5 MB quota & synchronous main-thread blocking',
    'Why XSS makes localStorage unsafe for JWTs & secrets',
  ],
  steps: [
    {
      id: 'ls-1',
      stepNumber: 1,
      shortLabel: 'Client Storage',
      phase: 'TRADE-OFF',
      title: 'UI preferences in localStorage; secrets in HttpOnly Cookies',
      description:
        '`localStorage` persists ~5 MB of string data per origin across browser restarts (great for theme, language, draft text). However, ANY JavaScript (including injected XSS scripts) can read `localStorage`, so never store auth tokens there!',
      keyIdea: 'Use `localStorage` for non-sensitive UI state (`theme`, `lang`); use `IndexedDB` for large offline datasets; never store secrets in JS-accessible storage.',
      calloutBanner: 'localStorage: 5 MB, persists, JS-readable (NO JWTs!) · IndexedDB: large async blobs',
      metrics: [
        { label: 'QUOTA', value: '~5 MB', tone: 'default' },
        { label: 'XSS RISK', value: 'high (JS-readable)', tone: 'bad' },
        { label: 'BEST FOR', value: 'UI prefs / drafts', tone: 'good' },
      ],
      nodes: [
        { id: 'js', label: 'Frontend JS', sublabel: 'React App', x: 145, y: 215, shape: 'box', tone: 'peach', detail: 'Reads/writes UI state synchronously.' },
        { id: 'ls', label: 'localStorage', sublabel: '5 MB (Theme/Lang)', x: 465, y: 135, shape: 'cache', tone: 'green', highlight: true, detail: 'Persists across tab closes; same-origin only.' },
        { id: 'idb', label: 'IndexedDB', sublabel: '100+ MB Async', x: 465, y: 295, shape: 'database', tone: 'lavender', detail: 'Async structured store for offline PWAs & Figma-like apps.' },
      ],
      edges: [
        { id: 'e1', from: 'js', to: 'ls', packetType: 'response', label: 'sync KV' },
        { id: 'e2', from: 'js', to: 'idb', packetType: 'request', label: 'async' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Browser Storage APIs persist data locally on the user’s device scoped by Same-Origin Policy (`protocol + domain + port`). `localStorage` offers a synchronous ~5 MB string key-value store across restarts; `sessionStorage` is isolated per browser tab; `IndexedDB` provides an asynchronous transactional NoSQL store for large offline datasets.\n\nThink of `localStorage` like a sticky note taped to your desk monitor: it’s super handy for remembering your preferred dark mode or language (`EN`/`ID`) even after turning off the computer, but anyone who walks up to your desk (any third-party JS script or XSS bug) can read it — so never write your bank PIN or auth token on it!',
    coreMechanics: [
      '`localStorage`: Synchronous string KV (~5 MB), survives browser restarts, shared across tabs of the same origin.',
      '`sessionStorage`: Cleared when the tab closes; ideal for multi-step checkout wizard state per tab.',
      '`IndexedDB`: Asynchronous, indexed, supports hundreds of MBs for offline-first PWAs.',
    ],
    whenToUse: [
      'Use `localStorage` for theme (`dark`/`light`), language (`en`/`id`), sidebar collapse state, and unsaved form drafts.',
    ],
    whenToAvoid: [
      'NEVER store JWT access tokens, refresh tokens, or API keys in `localStorage` — a single compromised npm package or XSS script can steal them.',
    ],
    tradeoffs: [
      {
        aspect: 'Synchronous Simplicity vs Security & Blocking',
        pros: 'Zero-setup `getItem`/`setItem` API and zero network overhead.',
        cons: 'Synchronous reads/writes block the main UI thread on large JSON strings, and full exposure to XSS.',
      },
    ],
    realWorldCase: {
      company: 'Figma / Notion',
      system: 'IndexedDB Offline Document Cache + localStorage UI Prefs',
      scaleMetrics: ['100+ MB offline cache', 'Instant tab restore', 'HttpOnly auth cookies'],
      problem:
        'Storing large design files or note trees in `localStorage` hit the 5 MB ceiling and froze the UI thread on `JSON.parse()`.',
      solution:
        'They store large offline document snapshots asynchronously in `IndexedDB`, keep lightweight UI preferences in `localStorage`, and keep auth tokens in `HttpOnly` cookies.',
      outcome:
        'Instant offline-capable loads without freezing the browser or exposing credentials.',
      codeTitle: 'safe-storage.ts — Typed Wrapper with Quota & SSR Guard',
      codeLanguage: 'typescript',
      codeSnippet: `export function saveUiPref(key: string, value: string): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Handle Safari private mode or QuotaExceededError gracefully
  }
}`,
    },
  },
};

export const sessionLesson: Lesson = {
  id: 'user-sessions',
  moduleId: 'security',
  orderInModule: 3,
  title: 'Session Management (Redis vs JWT)',
  subtitle: 'Tracking logged-in users across stateless servers — and supporting instant "Log out all devices".',
  duration: '10 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Stateful Server Sessions (Opaque ID in Redis) vs Stateless JWTs',
    'Instant session revocation & "Log out everywhere"',
    'Session rotation on login to prevent Session Fixation',
  ],
  steps: [
    {
      id: 'ses-1',
      stepNumber: 1,
      shortLabel: 'Redis Session',
      phase: 'PATTERN',
      title: 'Opaque Session ID in Cookie -> Fast Redis lookup',
      description:
        'On login, the backend creates a random 256-bit `session_id`, stores `{ userId, roles, ip }` in Redis with TTL, and sets an `HttpOnly` cookie. Deleting that Redis key logs the user out instantaneously!',
      keyIdea: 'Stateful Redis sessions give you instant revocation ("Log out all devices") with < 1 ms lookup latency.',
      calloutBanner: 'Cookie (sid=rand_256bit) -> App Server -> Redis Session Store (< 1 ms)',
      metrics: [
        { label: 'LOOKUP', value: '< 1 ms (Redis)', tone: 'good' },
        { label: 'INSTANT REVOKE', value: 'yes (DEL key)', tone: 'good' },
        { label: 'COOKIE PAYLOAD', value: '32 bytes', tone: 'good' },
      ],
      nodes: [
        { id: 'user', label: 'Browser', sublabel: 'HttpOnly sid', x: 140, y: 215, shape: 'users', tone: 'neutral', detail: 'Holds only an opaque random ID.' },
        { id: 'app', label: 'App Fleet', sublabel: 'Stateless', x: 345, y: 215, shape: 'box', tone: 'peach', detail: 'Validates session against Redis.' },
        { id: 'redis', label: 'Redis Session', sublabel: 'TTL + Revoke', x: 540, y: 215, shape: 'cache', tone: 'green', highlight: true, detail: 'Supports sliding expiration & instant logout.' },
      ],
      edges: [
        { id: 'e1', from: 'user', to: 'app', packetType: 'request', label: 'sid' },
        { id: 'e2', from: 'app', to: 'redis', packetType: 'response', label: 'GET sid' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Session Management maintains authenticated user state across stateless HTTP requests. In **Stateful Sessions**, the client holds only an opaque cryptographically random Session ID (`HttpOnly` cookie) while session data lives in Redis; in **Stateless Sessions**, signed claims live inside a short-lived JWT. Regenerating the Session ID upon privilege change prevents Session Fixation.\n\nThink of a Stateful Redis Session like a coat-check ticket at a theater: the ticket itself (`sid=8f2a`) contains zero personal info, and the attendant (Redis) holds your actual coat. If your ticket is stolen, the attendant simply crosses off `8f2a` on their list (instant revocation!) and the thief gets nothing.',
    coreMechanics: [
      'Opaque Session ID: Generate 128–256 bits of CSPRNG randomness so attackers cannot guess valid IDs.',
      'Sliding Expiration: Extend Redis TTL whenever an active user makes a request, while enforcing an absolute max lifetime (e.g., 30 days).',
      'Session Fixation Defense: Always issue a brand-new `session_id` after login or password change.',
    ],
    whenToUse: [
      'Use Redis-backed Stateful Sessions for consumer web apps, admin panels, and banking apps where instant logout/revocation is critical.',
    ],
    whenToAvoid: [
      'Avoid storing megabytes of cart/UI data inside the session object — keep sessions lean (`userId`, `role`, `tenantId`).',
    ],
    tradeoffs: [
      {
        aspect: 'Stateful Redis Session vs Stateless JWT',
        pros: 'Instant revocation, tiny cookie size, and zero PII exposed to the client.',
        cons: 'Requires a fast Redis lookup (~0.5 ms) on authenticated requests.',
      },
    ],
    realWorldCase: {
      company: 'Shopify / GitHub',
      system: 'Redis-Backed Rotating Sessions with Device Management',
      scaleMetrics: ['Millions of active sessions', 'Sub-ms Redis lookup', 'Instant device revoke'],
      problem:
        'Pure stateless JWTs could not be invalidated immediately when a user clicked "Log out of all other devices" after losing a laptop.',
      solution:
        'Sessions are tracked in Redis keyed by `user_id -> [session_ids]`, allowing 1-click revocation of any single device or all sessions.',
      outcome:
        'Full account takeover control with sub-millisecond verification speed.',
      codeTitle: 'session-store.ts — Sliding Expiration & Instant Revoke',
      codeLanguage: 'typescript',
      codeSnippet: `export interface SessionData {
  userId: string;
  role: string;
  expiresAt: number;
}

export class InMemorySessionStore {
  private sessions = new Map<string, SessionData>();

  create(userId: string, role: string, ttlMs = 3_600_000): string {
    const sid = crypto.randomUUID();
    this.sessions.set(sid, { userId, role, expiresAt: Date.now() + ttlMs });
    return sid;
  }

  revoke(sid: string): void {
    this.sessions.delete(sid); // Instant logout!
  }
}`,
    },
  },
};
