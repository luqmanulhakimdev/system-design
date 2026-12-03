import type { Lesson } from '../../types/curriculum';

export const databaseIndexingLesson: Lesson = {
  id: 'database-indexing',
  moduleId: 'data-storage',
  orderInModule: 3,
  title: 'Database Indexing',
  subtitle: 'Turning 4-second full table scans into 2-millisecond B-Tree lookups without ruining write speed.',
  duration: '10 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'B-Tree vs Hash vs Inverted Indexes',
    'Composite index column ordering (leftmost prefix)',
    'Write amplification & index bloat trade-offs',
  ],
  steps: [
    {
      id: 'idx-1',
      stepNumber: 1,
      shortLabel: 'Full Scan vs B-Tree',
      phase: 'PATTERN',
      title: 'O(N) scan vs O(log N) B-Tree lookup',
      description:
        'Without an index, `WHERE email = "ada@io"` scans 10 million rows sequentially (~3.5s). A B-Tree index traverses 3–4 balanced tree levels and jumps straight to the disk page in 2 ms.',
      keyIdea: 'An index is a sorted, separate data structure that speeds up reads at the cost of extra disk space and slower writes.',
      calloutBanner: '10M rows: 3,500 ms (Seq Scan) -> 2 ms (B-Tree Index)',
      metrics: [
        { label: 'READ SPEEDUP', value: '1,750x', tone: 'good' },
        { label: 'TREE DEPTH', value: '3–4 hops', tone: 'good' },
        { label: 'WRITE TAX', value: '+15% slower', tone: 'warn' },
      ],
      nodes: [
        { id: 'query', label: 'SQL Query', sublabel: 'WHERE email=?', x: 145, y: 215, shape: 'users', tone: 'neutral', detail: 'Planner chooses Index Scan.' },
        { id: 'btree', label: 'B-Tree Index', sublabel: 'O(log N)', x: 350, y: 145, shape: 'cache', tone: 'green', highlight: true, detail: '3 balanced pointer hops to page #4821.' },
        { id: 'heap', label: 'Table Heap', sublabel: '10M rows', x: 535, y: 235, shape: 'database', tone: 'lavender', detail: 'Reads exact 8KB disk page.' },
      ],
      edges: [
        { id: 'e1', from: 'query', to: 'btree', packetType: 'request' },
        { id: 'e2', from: 'btree', to: 'heap', packetType: 'response' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Database Indexing is the technique of creating an extra data structure (such as a B-Tree) on one or more table columns so queries can locate matching rows far faster without scanning every row in the table one by one.\n\nThink of it like the index at the back of a thick book that points straight to exact page numbers, so you do not have to flip through pages 1 to 1,000 one by one.',
    coreMechanics: [
      'B+Tree Index: Supports `=`, `<`, `>`, `BETWEEN`, and `ORDER BY` range queries.',
      'Composite Index `(tenant_id, created_at)`: Works for queries filtering `tenant_id` alone or both, but NOT `created_at` alone (leftmost prefix rule).',
      'Covering Index (`INCLUDE`): Stores extra columns in the index leaf so Postgres never touches the main table heap.',
    ],
    whenToUse: [
      'Index foreign keys, high-cardinality filter columns (`email`, `user_id`), and `ORDER BY` columns on hot queries.',
    ],
    whenToAvoid: [
      'Avoid indexing low-cardinality booleans (`is_active`) or adding 10+ indexes on write-heavy append tables.',
    ],
    tradeoffs: [
      {
        aspect: 'Read Speed vs Write Speed',
        pros: 'Orders-of-magnitude faster `SELECT`, `JOIN`, and `UPDATE ... WHERE` lookups.',
        cons: 'Every `INSERT`/`UPDATE`/`DELETE` must update all affected indexes.',
      },
    ],
    realWorldCase: {
      company: 'Instagram',
      system: 'PostgreSQL Partial & Composite Indexing',
      scaleMetrics: ['Billions of media rows', 'Sub-5ms feed queries', 'Partial indexes'],
      problem:
        'Indexing all rows in massive tables consumed hundreds of gigabytes of RAM just to support queries on recent or un-deleted items.',
      solution:
        'Instagram used PostgreSQL Partial Indexes (`WHERE deleted_at IS NULL`) and composite `(user_id, created_at DESC)` indexes to keep hot indexes fitting inside RAM.',
      outcome:
        'Dramatically reduced index memory footprint and kept feed queries in memory.',
      codeTitle: 'index-planner.sql — Composite & Partial Index Pattern',
      codeLanguage: 'sql',
      codeSnippet: `-- Composite index following leftmost-prefix rule (equality first, range second)
CREATE INDEX CONCURRENTLY idx_orders_user_created
  ON orders (user_id, created_at DESC)
  WHERE status != 'cancelled';`,
    },
  },
};

export const dataPartitioningLesson: Lesson = {
  id: 'data-partitioning',
  moduleId: 'data-storage',
  orderInModule: 4,
  title: 'Data Partitioning',
  subtitle: 'Splitting huge tables into manageable chunks (horizontal, vertical, and functional) on one or more nodes.',
  duration: '9 min',
  difficulty: 'Intermediate',
  learningObjectives: [
    'Horizontal (range/list/hash) vs Vertical partitioning',
    'Partition pruning for fast time-series queries',
    'Partitioning vs Sharding distinction',
  ],
  steps: [
    {
      id: 'dp-1',
      stepNumber: 1,
      shortLabel: 'Time Partitions',
      phase: 'PATTERN',
      title: 'Partition pruning on huge tables',
      description:
        'A 2-billion-row `events` table slows down vacuums and indexes. Partition it by month (`events_2026_11`, `events_2026_12`). Queries with `WHERE created_at >= "2026-12-01"` skip all old partitions.',
      keyIdea: 'Partitioning keeps indexes small and makes dropping old data an instant `DROP TABLE` instead of a slow `DELETE`.',
      calloutBanner: 'Query touches 1 monthly partition instead of 24',
      metrics: [
        { label: 'INDEX SIZE', value: '1/24th', tone: 'good' },
        { label: 'OLD DATA DROP', value: 'instant', tone: 'good' },
        { label: 'PRUNING', value: 'automatic', tone: 'good' },
      ],
      nodes: [
        { id: 'parent', label: 'events (Logical)', x: 165, y: 215, shape: 'gateway', tone: 'blue', detail: 'Routes queries via partition key.' },
        { id: 'p1', label: '2026_10', sublabel: 'archived', x: 485, y: 115, shape: 'database', tone: 'neutral', dimmed: true, detail: 'Pruned by query planner.' },
        { id: 'p2', label: '2026_11', sublabel: 'warm', x: 485, y: 215, shape: 'database', tone: 'lavender', dimmed: true, detail: 'Pruned by query planner.' },
        { id: 'p3', label: '2026_12', sublabel: 'HOT', x: 485, y: 315, shape: 'database', tone: 'green', highlight: true, detail: 'Only this partition is scanned!' },
      ],
      edges: [
        { id: 'e1', from: 'parent', to: 'p3', packetType: 'response', label: 'pruned' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Data Partitioning is the technique of splitting one very large database table into smaller physical segments (for example, by month or region) inside the same database server. This lets queries scan only the relevant segment and makes deleting old data almost instant.\n\nThink of storing 5 years of store receipts in one giant box: finding this month’s receipt takes forever. Partitioning separates them into monthly folders so you only open one folder when searching this month.',
    coreMechanics: [
      'Horizontal Partitioning: Split rows by date range, region, or hash.',
      'Vertical Partitioning: Split wide tables by column (move rarely accessed 50KB `bio_blob` into a separate table).',
      'Partition Pruning: Query optimizer skips partitions that cannot match the `WHERE` clause.',
    ],
    whenToUse: [
      'Use range partitioning for time-series logs, audit trails, and analytics tables exceeding 50M+ rows.',
    ],
    whenToAvoid: [
      'Avoid partitioning small tables (< 10M rows) — partition routing adds slight planning overhead.',
    ],
    tradeoffs: [
      {
        aspect: 'Manageability vs Cross-Partition Queries',
        pros: 'Instant archival (`DROP PARTITION`) and smaller active B-Trees.',
        cons: 'Queries without the partition key must scan every partition.',
      },
    ],
    realWorldCase: {
      company: 'Datadog / Timescale',
      system: 'Time-Chunked Telemetry Partitioning',
      scaleMetrics: ['Trillions of metrics/day', 'Instant retention drop', 'Fast recent queries'],
      problem:
        'Running `DELETE FROM metrics WHERE ts < NOW() - 30 days` on a multi-terabyte table caused massive I/O stalls and vacuum bloat.',
      solution:
        'Metrics are partitioned into daily/hourly chunks; expiring old data simply detaches and drops the expired chunk file in milliseconds.',
      outcome:
        'Zero-downtime retention enforcement and consistently fast dashboards on recent data.',
      codeTitle: 'partition-router.ts — Monthly Partition Name Resolver',
      codeLanguage: 'typescript',
      codeSnippet: `export function getMonthlyPartitionName(table: string, date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  return \`\${table}_\${year}_\${month}\`;
}`,
    },
  },
};

export const eventualConsistencyLesson: Lesson = {
  id: 'eventual-consistency',
  moduleId: 'data-storage',
  orderInModule: 5,
  title: 'Eventual Consistency',
  subtitle: 'How distributed replicas converge without global locks using Gossip, Vector Clocks, and CRDTs.',
  duration: '11 min',
  difficulty: 'Advanced',
  learningObjectives: [
    'Convergence & anti-entropy (Merkle trees)',
    'Read-repair and hinted handoff',
    'Conflict resolution: LWW vs CRDTs',
  ],
  steps: [
    {
      id: 'ec-1',
      stepNumber: 1,
      shortLabel: 'Converge',
      phase: 'PATTERN',
      title: 'Asynchronous gossip & read-repair',
      description:
        'A write hits Replica A and immediately returns `200 OK`. Replica A asynchronously gossips the update to Replicas B and C. If a client reads a stale value from C, Read-Repair patches C in the background.',
      keyIdea: 'Eventual consistency guarantees that if no new writes occur, all replicas will eventually converge to the exact same value.',
      calloutBanner: 'Write A (2ms) -> Async Gossip -> B & C converge',
      metrics: [
        { label: 'WRITE LATENCY', value: '2 ms', tone: 'good' },
        { label: 'CONVERGENCE', value: '50–200 ms', tone: 'warn' },
        { label: 'GLOBAL LOCKS', value: '0', tone: 'good' },
      ],
      nodes: [
        { id: 'client', label: 'Client', x: 140, y: 215, shape: 'users', tone: 'neutral', detail: 'Gets fast local write acknowledgment.' },
        { id: 'ra', label: 'Replica A', sublabel: 'v2 (latest)', x: 345, y: 125, shape: 'database', tone: 'green', highlight: true, detail: 'Gossips v2 asynchronously.' },
        { id: 'rb', label: 'Replica B', sublabel: 'v2 (synced)', x: 525, y: 215, shape: 'database', tone: 'green', detail: 'Received gossip update.' },
        { id: 'rc', label: 'Replica C', sublabel: 'v1 -> v2', x: 345, y: 305, shape: 'database', tone: 'yellow', detail: 'Converges via gossip or read-repair.' },
      ],
      edges: [
        { id: 'e1', from: 'client', to: 'ra', packetType: 'request' },
        { id: 'e2', from: 'ra', to: 'rb', packetType: 'response', dashed: true, label: 'gossip' },
        { id: 'e3', from: 'ra', to: 'rc', packetType: 'response', dashed: true, label: 'gossip' },
      ],
    },
  ],
  documentation: {
    explanation:
      'Eventual Consistency is a consistency model in distributed systems where data updates spread to replica servers gradually in the background rather than all at the exact same instant. As long as no new writes arrive, all replicas eventually converge to the exact same value.\n\nThink of a match scoreboard tracked by 3 scorekeepers on different sides of a field. When a goal happens, scorekeeper A writes it down and tells B and C a few seconds later. For a few moments the boards may differ slightly, but soon every board shows the same score.',
    coreMechanics: [
      'Gossip Protocol: Nodes periodically exchange state summaries with random peers.',
      'Read-Repair: When a read quorum detects one replica has an older version, it asynchronously updates that stale replica.',
      'CRDTs (Conflict-Free Replicated Data Types): Data structures (like G-Counters or OR-Sets) that merge mathematically without conflicts.',
    ],
    whenToUse: [
      'Use for view counts, likes, DNS propagation, shopping carts, and multi-region user profiles.',
    ],
    whenToAvoid: [
      'Avoid for bank account balances, unique username registration, or ticket seat booking.',
    ],
    tradeoffs: [
      {
        aspect: 'Latency vs Staleness',
        pros: 'Ultra-low write latency and high availability across regions.',
        cons: 'Readers may briefly observe stale or out-of-order state.',
      },
    ],
    realWorldCase: {
      company: 'Figma / Redis Enterprise',
      system: 'CRDTs for Conflict-Free Multi-User Sync',
      scaleMetrics: ['Real-time collaboration', 'Offline edits merge', 'Zero lock contention'],
      problem:
        'Multiple users editing the same design property or counter offline would overwrite each other under naive Last-Write-Wins.',
      solution:
        'CRDTs (like LWW-Element-Set and PN-Counters) ensure concurrent updates from any replica merge deterministically into the exact same final state.',
      outcome:
        'Seamless multi-region and offline-first convergence without central locking.',
      codeTitle: 'pn-counter-crdt.ts — Conflict-Free Replicated Counter',
      codeLanguage: 'typescript',
      codeSnippet: `// Positive-Negative Counter CRDT: merges safely in any order
export class PNCounter {
  constructor(
    public p: Record<string, number> = {},
    public n: Record<string, number> = {}
  ) {}

  increment(nodeId: string, amount = 1): void {
    this.p[nodeId] = (this.p[nodeId] ?? 0) + amount;
  }

  value(): number {
    const sum = (m: Record<string, number>) => Object.values(m).reduce((a, b) => a + b, 0);
    return sum(this.p) - sum(this.n);
  }

  merge(other: PNCounter): PNCounter {
    const mergedP = { ...this.p };
    for (const [k, v] of Object.entries(other.p)) {
      mergedP[k] = Math.max(mergedP[k] ?? 0, v);
    }
    const mergedN = { ...this.n };
    for (const [k, v] of Object.entries(other.n)) {
      mergedN[k] = Math.max(mergedN[k] ?? 0, v);
    }
    return new PNCounter(mergedP, mergedN);
  }
}`,
    },
  },
};
