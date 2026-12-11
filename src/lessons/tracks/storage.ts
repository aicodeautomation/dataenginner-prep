import { row } from '../../components/table/build'
import { tableVisual } from '../../components/table/tableVisual'
import type { SceneTable, TableFrame, TableRow } from '../../components/table/types'
import type { LessonModule } from '../types'

const ACCENT = 'var(--track-storage-alt)'

/* ------------------------------------------------------------------ */
/* Lake, warehouse, lakehouse                                           */
/* ------------------------------------------------------------------ */

const lakeFiles = (opts: { writing?: boolean; meta?: boolean } = {}): SceneTable => ({
  id: 'bucket',
  title: 's3://acme-lake/orders/',
  sub: 'object storage',
  columns: ['path', 'size'],
  rows: [
    ...(opts.meta
      ? [
          row('m1', ['_delta_log/000.json', '2 KB'], { state: 'new', tag: 'v0' }),
          row('m2', ['_delta_log/001.json', '2 KB'], { state: 'new', tag: 'v1' }),
        ]
      : []),
    row('p0', [opts.meta ? 'part-000.parquet' : 'part-000.json', '210 MB']),
    row('p1', [opts.meta ? 'part-001.parquet' : 'part-001.csv', '190 MB']),
    row('p2', [opts.meta ? 'part-002.parquet' : 'part-002.json', opts.writing ? '40 MB…' : '205 MB'], {
      state: opts.writing ? 'danger' : undefined,
      tag: opts.writing ? 'still writing' : undefined,
    }),
  ],
})

const lakeFrames: Record<string, TableFrame> = {
  lake: { tables: [lakeFiles()], note: { text: 'a lake is files in cheap object storage, in any format, read by any engine' } },
  swamp: {
    tables: [
      lakeFiles({ writing: true }),
      { id: 'reader', title: 'a reader lists the folder', columns: ['sees', 'problem'], rows: [
        row('a', ['half of part-002', 'partial results'], { state: 'danger' }),
        row('b', ['JSON and CSV mixed', 'no enforced schema'], { state: 'danger' }),
        row('c', ['no UPDATE or DELETE', 'rewrite files by hand'], { state: 'danger' }),
      ] },
    ],
    arrows: ['meanwhile'],
    note: { text: 'files alone have no transactions: the "data swamp"', tone: 'danger' },
  },
  warehouse: {
    tables: [
      { id: 'wh', title: 'warehouse', sub: 'storage + compute, one vendor', columns: ['table', 'rows', 'schema'], rows: [
        row('o', ['orders', '2.1 B', 'enforced'], { state: 'new' }),
        row('c', ['customers', '4 M', 'enforced'], { state: 'new' }),
      ] },
      { id: 'gets', title: 'you get', columns: ['feature'], rows: [row('1', ['ACID transactions']), row('2', ['fast SQL, governance']), row('3', ['proprietary storage'], { state: 'danger' })] },
    ],
    arrows: [''],
    note: { text: 'reliable tables, but data is locked in one engine and ML jobs must export it', tone: 'accent' },
  },
  lakehouse: {
    tables: [
      lakeFiles({ meta: true }),
      { id: 'engines', title: 'engines reading one table', columns: ['engine', 'use'], rows: [
        row('s', ['Spark', 'ETL'], { state: 'new' }),
        row('t', ['Trino / Snowflake', 'SQL'], { state: 'new' }),
        row('d', ['DuckDB / Python', 'ML, notebooks'], { state: 'new' }),
      ] },
    ],
    arrows: ['open format'],
    note: { text: 'lakehouse: open Parquet files plus a metadata log that makes them a transactional table', tone: 'accent' },
  },
  compare: {
    tables: [
      { id: 'cmp', title: 'three architectures', columns: ['', 'lake', 'warehouse', 'lakehouse'], rows: [
        row('st', ['storage', 'object store', 'managed', 'object store']),
        row('fmt', ['format', 'any files', 'proprietary', 'Parquet + table format']),
        row('acid', ['ACID', 'no', 'yes', 'yes'], { mark: { 1: 'danger', 3: 'hl' } }),
        row('eng', ['engines', 'many', 'one', 'many'], { mark: { 2: 'danger', 3: 'hl' } }),
        row('data', ['data types', 'anything', 'tables', 'tables + files']),
      ] },
    ],
    note: { text: 'warehouses now read open tables too, so the lines keep blurring' },
  },
}

const lakeWarehouse: LessonModule = {
  id: 'storage-lake-warehouse',
  title: 'Data lake, warehouse and lakehouse',
  summary: 'A lake is cheap open files, a warehouse is managed reliable tables, and a lakehouse adds table guarantees to the open files.',
  topicGroupId: 'storage',
  level: 'basics',
  eyebrow: 'Storage',
  durationMin: 4,
  accent: ACCENT,
  Visual: tableVisual(lakeFrames, 'Files in a lake, tables in a warehouse, and a lakehouse table with a metadata log'),
  metrics: [
    { id: 'acid', label: 'Transactions' },
    { id: 'engines', label: 'Engines that can read it' },
  ],
  learn: [
    { text: 'What a data lake is', stepId: 'lake' },
    { text: 'Why plain files are not enough', stepId: 'swamp' },
    { text: 'What a warehouse gives and costs', stepId: 'warehouse' },
    { text: 'What makes a lakehouse', stepId: 'lakehouse' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'lake',
      title: 'Before we start',
      body: 'A bucket of order files. Answer from what you already know.',
      quiz: [
        {
          prompt: 'Two jobs write to the same folder of files at once. What stops a reader from seeing half of each?',
          choices: ['Object storage locks the folder', 'Nothing, unless something tracks which files are committed', 'The file format'],
          answer: 1,
          explain: 'Object stores have atomic single-object writes, not multi-file transactions. That gap is what this lesson is about.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'lake',
      short: 'Lake',
      kind: 'concept',
      metrics: { acid: 'no', engines: 'any' },
      callout: { kind: 'key', text: 'Data lake: raw and processed files on S3, GCS or ADLS. Cheap, unlimited, open to every engine.' },
      title: 'A data lake is files in object storage',
      body: 'Land anything: JSON events, CSV exports, images, Parquet. Storage costs about $20 per TB per month and Spark, Trino or Python can read it directly.',
      progress: 0.2,
    },
    {
      id: 'swamp',
      short: 'Swamp',
      kind: 'problem',
      metrics: { acid: 'no', engines: 'any' },
      metricFocus: ['acid'],
      callout: { kind: 'pitfall', text: 'No atomic commits, no schema enforcement, no row-level updates. Lakes became swamps.' },
      title: 'Files alone are not a table',
      body: 'A reader that lists the folder mid-write sees a half-written file. Nothing stops a CSV landing next to JSON with different columns. Deleting one customer for GDPR means rewriting files by hand.',
      progress: 0.36,
    },
    {
      id: 'warehouse',
      short: 'Warehouse',
      kind: 'concept',
      metrics: { acid: 'yes', engines: 'one' },
      metricFocus: ['acid', 'engines'],
      callout: { kind: 'key', text: 'Warehouse: the vendor owns storage format and engine, so it can guarantee transactions and speed.' },
      title: 'A warehouse manages the tables for you',
      body: 'Snowflake, BigQuery and Redshift give ACID tables, fast SQL and access control. The cost is that data sits in their format, and every read, including ML training, goes through their compute.',
      progress: 0.52,
    },
    {
      id: 'lakehouse',
      short: 'Lakehouse',
      kind: 'technique',
      metrics: { acid: 'yes', engines: 'many' },
      metricFocus: ['engines'],
      callout: { kind: 'key', text: 'Lakehouse = open files + an open table format (Delta, Iceberg, Hudi) that adds commits, schema and history.' },
      title: 'A lakehouse puts a table format on the lake',
      body: 'The data stays as Parquet in your bucket. A metadata log lists which files make up each version of the table. Writers commit by adding a log entry, so readers always see a whole version, and any engine that speaks the format can read it.',
      progress: 0.7,
    },
    {
      id: 'compare',
      short: 'Compare',
      kind: 'interview',
      metrics: { acid: 'yes', engines: 'many' },
      callout: {
        kind: 'notice',
        text: 'Now: Snowflake and BigQuery read and write Iceberg tables, and Databricks reads Iceberg through UniForm. Open formats are the meeting point.',
      },
      title: 'Compare on four questions',
      body: 'Where is the data stored, in what format, does it have transactions, and how many engines can use it? Most companies now run a lakehouse for big raw data and a warehouse or warehouse engine for serving SQL.',
      progress: 0.86,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'compare',
      metrics: { acid: 'yes', engines: 'many' },
      callout: { kind: 'interview', text: '"Lakehouse: Parquet on object storage with Iceberg or Delta for ACID, so Spark, Trino and the warehouse share one copy."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'What turns a folder of Parquet files into a lakehouse table?',
          choices: ['Converting it to CSV', 'A table format with a transaction log', 'Moving it into a warehouse'],
          answer: 1,
          explain: 'The log records which files make up each committed version.',
        },
        {
          prompt: 'Main drawback of a classic warehouse for ML teams?',
          choices: ['No SQL', 'Data is in a proprietary format, read only through its compute', 'No transactions'],
          answer: 1,
          explain: 'Training jobs want files. Exporting from the warehouse adds cost and copies.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Row versus columnar                                                  */
/* ------------------------------------------------------------------ */

const ORD = [
  [1, 'West', 40, 'gift wrap'],
  [2, 'West', 25, ''],
  [3, 'East', 70, 'leave at door'],
  [4, 'East', 10, ''],
] as const

const logical: SceneTable = {
  id: 'logical',
  title: 'orders',
  columns: ['id', 'region', 'amount', 'note'],
  rows: ORD.map((r) => row(`r${r[0]}`, [...r])),
}

const rowLayout = (read: boolean): SceneTable => ({
  id: 'rowfile',
  title: 'row layout on disk',
  sub: 'one record after another',
  columns: ['block', 'bytes'],
  rows: ORD.map((r) =>
    row(`b${r[0]}`, [r[0], `${r[0]} | ${r[1]} | ${r[2]} | ${r[3] || '…'}`], { state: read ? 'danger' : undefined, mark: read ? { 1: 'danger' } : undefined }),
  ),
})

const colLayout = (opts: { read?: boolean; rle?: boolean } = {}): SceneTable => ({
  id: 'colfile',
  title: 'column layout on disk',
  sub: 'one column after another',
  columns: ['column', 'bytes'],
  rows: [
    row('id', ['id', '1 2 3 4'], { state: opts.read ? 'dim' : undefined }),
    row('region', ['region', opts.rle ? 'West×2 East×2' : 'West West East East'], {
      state: opts.read ? 'dim' : opts.rle ? 'new' : undefined,
      mark: opts.rle ? { 1: 'new' } : undefined,
    }),
    row('amount', ['amount', '40 25 70 10'], { state: opts.read ? 'hl' : undefined }),
    row('note', ['note', 'gift wrap, …, leave at door, …'], { state: opts.read ? 'dim' : undefined }),
  ],
})

const colFrames: Record<string, TableFrame> = {
  logical: { tables: [logical], note: { text: 'a table is a grid, but disk is one long line of bytes' } },
  row: { tables: [logical, rowLayout(false)], arrows: ['row by row'], note: { text: 'row layout: each record stored together, as in Postgres or MySQL' } },
  scan: {
    tables: [rowLayout(true)],
    note: { text: 'SUM(amount) still reads every byte of every row, notes included', tone: 'danger' },
  },
  column: { tables: [logical, colLayout()], arrows: ['column by column'], note: { text: 'columnar layout: all values of one column stored together', tone: 'accent' } },
  prune: { tables: [colLayout({ read: true })], note: { text: 'SUM(amount) reads one column out of four', tone: 'accent' } },
  compress: { tables: [colLayout({ rle: true })], note: { text: 'similar values sit next to each other, so they compress 5 to 10 times better', tone: 'accent' } },
  parquet: {
    tables: [
      { id: 'pq', title: 'orders.parquet', columns: ['part', 'holds'], rows: [
        row('rg1', ['row group 1', 'column chunks for rows 1 to 1M'], { group: 'rg' }),
        row('rg2', ['row group 2', 'column chunks for rows 1M to 2M'], { group: 'rg' }),
        row('ft', ['footer', 'schema + min/max per column chunk'], { state: 'new' }),
      ], groups: { rg: 'data' } },
    ],
    note: { text: 'Parquet: columnar inside row groups, with statistics in the footer so readers can skip chunks', tone: 'accent' },
  },
}

const rowColumnar: LessonModule = {
  id: 'storage-row-columnar',
  title: 'Row versus columnar storage: why Parquet',
  summary: 'Row stores keep each record together for fast writes and lookups. Column stores keep each column together, so analytics reads less and compresses more.',
  topicGroupId: 'storage',
  level: 'basics',
  prereqs: ['storage-lake-warehouse'],
  eyebrow: 'Storage',
  durationMin: 4,
  accent: ACCENT,
  Visual: tableVisual(colFrames, 'Four orders laid out on disk row by row, then column by column'),
  metrics: [
    { id: 'read', label: 'Bytes read for SUM(amount)' },
    { id: 'ratio', label: 'Compression' },
  ],
  learn: [
    { text: 'How a row store lays out data', stepId: 'row' },
    { text: 'Why analytics wastes reads on it', stepId: 'scan' },
    { text: 'Column pruning', stepId: 'prune' },
    { text: 'How a Parquet file is organized', stepId: 'parquet' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'logical',
      title: 'Before we start',
      body: 'This lesson builds on OLTP versus OLAP. Answer from memory.',
      quiz: [
        {
          prompt: 'An analytic query typically reads…',
          choices: ['A few whole rows', 'A few columns of very many rows', 'One row by primary key'],
          answer: 1,
          explain: 'SUM(amount) by region needs two columns, but of every row. Storage layout should follow that.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'row',
      short: 'Row layout',
      kind: 'concept',
      metrics: { read: null, ratio: null },
      callout: { kind: 'key', text: 'Row store: a record\'s fields sit next to each other. Reading or writing one order is one small I/O.' },
      title: 'A row store writes records one after another',
      body: 'Order 1 is stored as id, region, amount, note, then order 2, and so on. Inserting or fetching a single order touches one place, which is ideal for an app.',
      progress: 0.2,
    },
    {
      id: 'scan',
      short: 'Wasted reads',
      kind: 'problem',
      metrics: { read: '100%', ratio: null },
      metricFocus: ['read'],
      callout: { kind: 'pitfall', text: 'To sum one column, a row store reads all columns, because they are interleaved.' },
      title: 'Summing one column reads them all',
      body: 'SUM(amount) only needs 40, 25, 70, 10. But the amounts are scattered between ids, regions and long notes, so the disk reads everything. With 200 columns that is 200 times the work.',
      progress: 0.34,
    },
    {
      id: 'column',
      short: 'Column layout',
      kind: 'concept',
      metrics: { read: null, ratio: null },
      callout: { kind: 'key', text: 'Column store: every value of a column sits together. Parquet, ORC, and every cloud warehouse work this way.' },
      title: 'A column store writes each column together',
      body: 'All ids, then all regions, then all amounts, then all notes. Same data, different order on disk.',
      progress: 0.48,
    },
    {
      id: 'prune',
      short: 'Column pruning',
      kind: 'technique',
      metrics: { read: '~15%', ratio: null },
      metricFocus: ['read'],
      callout: { kind: 'key', text: 'Column pruning: read only the columns the query names. Avoid SELECT * on wide tables.' },
      title: 'Read only the columns you need',
      body: 'SUM(amount) jumps to the amount column and reads it straight through. The notes, often the biggest column, are never touched.',
      progress: 0.6,
    },
    {
      id: 'compress',
      short: 'Compression',
      kind: 'technique',
      metrics: { read: '~5%', ratio: '5–10×' },
      metricFocus: ['ratio'],
      callout: { kind: 'notice', text: 'Run-length and dictionary encoding work because a column holds one type and repeats a lot.' },
      title: 'Columns compress far better',
      body: 'A region column is "West West East East" for millions of rows. Stored as West×2, East×2, or as small dictionary codes, it shrinks dramatically. Less to read means faster queries and cheaper scans.',
      progress: 0.72,
    },
    {
      id: 'parquet',
      short: 'Parquet',
      kind: 'technique',
      metrics: { read: '~5%', ratio: '5–10×' },
      callout: {
        kind: 'interview',
        text: '"Parquet is columnar within row groups, compressed per column, with min/max stats in the footer for skipping. Bad for single-row updates."',
      },
      title: 'Inside a Parquet file',
      body: 'Rows are cut into row groups of roughly 128 MB. Inside each group, every column is a separate chunk. The footer stores the schema and min/max values per chunk, so a reader can skip chunks that cannot match a filter.',
      progress: 0.86,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'prune',
      metrics: { read: '~15%', ratio: '5–10×' },
      callout: { kind: 'interview', text: '"Row stores for transactions, columnar for analytics: fewer bytes read and better compression."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Which query benefits least from columnar storage?',
          choices: ['AVG(price) over all rows', 'SELECT * WHERE order_id = 42', 'COUNT(*) GROUP BY region'],
          answer: 1,
          explain: 'Fetching a whole single row means stitching every column back together. That is the row store\'s strength.',
        },
        {
          prompt: 'Why does a column compress better than a row?',
          choices: ['Columns are shorter', 'Neighboring values share a type and often repeat', 'Parquet uses a different disk'],
          answer: 1,
          explain: 'Similar values next to each other are what run-length and dictionary encoding need.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* File formats                                                         */
/* ------------------------------------------------------------------ */

const fmtRow = (k: string, cells: (string | number)[], focus: string, key: string): TableRow =>
  row(k, cells, { state: k === key ? 'hl' : k === focus ? 'new' : undefined })

const FMT = [
  ['csv', 'CSV', 'row, text', 'none', 'spreadsheets, quick exports'],
  ['json', 'JSON', 'row, text', 'in every record', 'APIs, nested events'],
  ['avro', 'Avro', 'row, binary', 'in the header', 'Kafka, streaming writes'],
  ['parquet', 'Parquet', 'columnar, binary', 'in the footer', 'lake and lakehouse tables'],
  ['orc', 'ORC', 'columnar, binary', 'in the footer', 'Hive-era lakes'],
] as const

const fmtTable = (upto: number, focus: string): SceneTable => ({
  id: 'fmt',
  title: 'formats so far',
  columns: ['format', 'layout', 'schema', 'best for'],
  rows: FMT.slice(0, upto).map(([k, ...cells]) => fmtRow(k, cells, focus, '')),
})

const sample = (title: string, lines: string[], danger: number[] = [], sub?: string): SceneTable => ({
  id: 'sample',
  title,
  sub,
  columns: ['bytes'],
  rows: lines.map((l, i) => row(`l${i}`, [l], { state: danger.includes(i) ? 'danger' : undefined })),
})

const fmtFrames: Record<string, TableFrame> = {
  csv: {
    tables: [sample('orders.csv', ['id,name,zip,amount', '1,Maya,02139,40', '2,"Lee, Jo",007,25'], [2]), fmtTable(1, 'csv')],
    arrows: [''],
    note: { text: 'no types: zip 007 becomes 7, and a comma in a name needs quoting', tone: 'danger' },
  },
  json: {
    tables: [sample('orders.json', ['{"id":1,"name":"Maya","items":[{"sku":"A"}]}', '{"id":2,"name":"Jo","amount":"25"}'], [1]), fmtTable(2, 'json')],
    arrows: [''],
    note: { text: 'nested and self-describing, but key names repeat on every row and types drift' },
  },
  avro: {
    tables: [sample('orders.avro', ['header: schema {id: long, name: string, amount: double}', 'binary record 1', 'binary record 2'], [], 'row-based'), fmtTable(3, 'avro')],
    arrows: [''],
    note: { text: 'compact rows with one schema up front: cheap to append one record at a time', tone: 'accent' },
  },
  parquet: {
    tables: [sample('orders.parquet', ['row group: id chunk | name chunk | amount chunk', 'footer: schema + min/max stats'], [], 'columnar'), fmtTable(4, 'parquet')],
    arrows: [''],
    note: { text: 'columnar and typed: slow to append one row, fast to scan a few columns', tone: 'accent' },
  },
  choose: {
    tables: [fmtTable(5, 'orc')],
    note: { text: 'write-heavy and row-at-a-time: Avro. Read-heavy analytics: Parquet' },
  },
}

const fileFormats: LessonModule = {
  id: 'storage-file-formats',
  title: 'File formats: CSV, JSON, Avro, Parquet, ORC',
  summary: 'Text formats are easy to read and costly to query. Avro suits streams of rows. Parquet and ORC suit analytics.',
  topicGroupId: 'storage',
  level: 'basics',
  prereqs: ['storage-row-columnar'],
  eyebrow: 'Storage',
  durationMin: 4,
  accent: ACCENT,
  Visual: tableVisual(fmtFrames, 'The same orders written as CSV, JSON, Avro and Parquet, with a comparison table that grows'),
  metrics: [
    { id: 'types', label: 'Typed?' },
    { id: 'layout', label: 'Layout' },
  ],
  learn: [
    { text: 'Why CSV and JSON are risky for pipelines', stepId: 'csv' },
    { text: 'When Avro is the right choice', stepId: 'avro' },
    { text: 'Choosing a format by workload', stepId: 'choose' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'csv',
      title: 'Before we start',
      body: 'This lesson builds on Row versus columnar storage. Answer from memory.',
      quiz: [
        {
          prompt: 'Parquet lays data out…',
          choices: ['Row by row', 'Column by column inside row groups', 'As one JSON document'],
          answer: 1,
          explain: 'Keep that in mind: layout decides which workload each format is good at.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'csv',
      short: 'CSV',
      kind: 'concept',
      metrics: { types: 'no', layout: 'row' },
      callout: { kind: 'pitfall', text: 'CSV has no types, no schema, no nesting, and quoting rules that differ by tool.' },
      title: 'CSV: readable, untyped, fragile',
      body: 'Everyone can open it, which is why it is still how partners send files. But leading zeros vanish, commas in values need quoting, and every reader guesses types. Treat it as a landing format only.',
      progress: 0.2,
    },
    {
      id: 'json',
      short: 'JSON',
      kind: 'concept',
      metrics: { types: 'loose', layout: 'row' },
      callout: { kind: 'notice', text: 'Newline-delimited JSON (one object per line) is splittable; a single big JSON array is not.' },
      title: 'JSON: nested, but verbose and loose',
      body: 'JSON handles nested items and optional fields, so APIs and event trackers emit it. Each record repeats every key, and amount can be 25 in one row and "25" in the next.',
      progress: 0.36,
    },
    {
      id: 'avro',
      short: 'Avro',
      kind: 'technique',
      metrics: { types: 'yes', layout: 'row' },
      metricFocus: ['types'],
      callout: { kind: 'key', text: 'Avro: binary rows plus a schema with defaults. The usual format for Kafka messages and schema evolution.' },
      title: 'Avro: typed rows for writing streams',
      body: 'The schema is written once, then compact binary records follow. Appending one record is cheap, and a field with a default can be added without breaking old readers. Schema registries are built around it.',
      progress: 0.52,
    },
    {
      id: 'parquet',
      short: 'Parquet',
      kind: 'technique',
      metrics: { types: 'yes', layout: 'columnar' },
      metricFocus: ['layout'],
      callout: { kind: 'key', text: 'Parquet: typed columnar files with stats and nested types. The default for lakes, Iceberg and Delta.' },
      title: 'Parquet and ORC: typed columns for reading',
      body: 'Columnar layout, compression per column, min/max stats for skipping. ORC is the same idea from the Hive world. Writing one row at a time is awkward, so they are written in batches.',
      progress: 0.7,
    },
    {
      id: 'choose',
      short: 'Choose',
      kind: 'interview',
      metrics: { types: 'yes', layout: 'columnar' },
      callout: {
        kind: 'interview',
        text: '"Events arrive as JSON or Avro on Kafka, land in bronze as is, and are written as Parquet in an Iceberg or Delta table for analytics."',
      },
      title: 'Pick the format for the workload',
      body: 'Ask: is it written row by row or in batches, and is it read whole or a few columns at a time? Streams and messages: Avro. Analytics tables: Parquet. Hand-offs to people: CSV.',
      progress: 0.86,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'choose',
      metrics: { types: 'yes', layout: 'columnar' },
      callout: { kind: 'interview', text: '"Avro for row-at-a-time writes and schema evolution, Parquet for scans."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Messages on a Kafka topic with an evolving schema. Best format?',
          choices: ['CSV', 'Avro', 'Parquet'],
          answer: 1,
          explain: 'Each message is one row, and Avro\'s schema with defaults handles evolution.',
        },
        {
          prompt: 'A partner sends zip codes in CSV. What is the classic bug?',
          choices: ['Leading zeros are lost when read as numbers', 'The file is too big', 'CSV cannot hold text'],
          answer: 0,
          explain: 'With no types, 02139 becomes 2139. Read it as a string and cast on purpose.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Partitioning and pruning                                             */
/* ------------------------------------------------------------------ */

const DAYS = ['2025-03-01', '2025-03-02', '2025-03-03']

const flatFolder = (scanAll: boolean): SceneTable => ({
  id: 'folder',
  title: 'orders/',
  sub: 'no partitions',
  columns: ['file', 'days inside'],
  rows: [0, 1, 2, 3].map((i) =>
    row(`f${i}`, [`part-00${i}.parquet`, 'mixed'], { state: scanAll ? 'danger' : undefined, tag: scanAll ? 'read' : undefined }),
  ),
})

const partFolder = (mode: 'plain' | 'prune' | 'miss'): SceneTable => ({
  id: 'folder',
  title: 'orders/',
  sub: 'PARTITIONED BY (order_date)',
  columns: ['folder', 'files'],
  rows: DAYS.map((d) =>
    row(d, [`order_date=${d}/`, 2], {
      state: mode === 'plain' ? 'new' : mode === 'miss' ? 'danger' : d === DAYS[1] ? 'hl' : 'dim',
      tag: mode === 'prune' ? (d === DAYS[1] ? 'read' : 'skipped') : mode === 'miss' ? 'read' : undefined,
    }),
  ),
})

const partFrames: Record<string, TableFrame> = {
  flat: { tables: [flatFolder(true)], note: { text: 'WHERE order_date = \'2025-03-02\' must open every file', tone: 'danger' } },
  layout: { tables: [partFolder('plain')], note: { text: 'one folder per value of the partition column', tone: 'accent' } },
  prune: { tables: [partFolder('prune')], note: { text: 'the planner reads the folder names and skips two thirds of the data', tone: 'accent' } },
  miss: { tables: [partFolder('miss')], note: { text: 'WHERE customer_id = 9 is not the partition column: every folder is read', tone: 'danger' } },
  wrap: {
    tables: [
      partFolder('miss'),
      { id: 'q', title: 'filters', columns: ['WHERE', 'prunes?'], rows: [
        row('a', ["order_date = '2025-03-02'", 'yes'], { state: 'new' }),
        row('b', ["order_date >= '2025-03-02'", 'yes'], { state: 'new' }),
        row('c', ["CAST(order_date AS STRING) LIKE '2025-03%'", 'often no'], { state: 'danger' }),
        row('d', ['order_ts::date = …  (ts not partitioned)', 'no'], { state: 'danger' }),
      ] },
    ],
    arrows: ['depends on'],
    note: { text: 'filter the partition column directly, with a plain comparison', tone: 'danger' },
  },
  choose: {
    tables: [
      { id: 'pick', title: 'choosing the partition column', columns: ['candidate', 'values', 'verdict'], rows: [
        row('d', ['order_date', '~365 a year', 'good'], { state: 'new' }),
        row('r', ['region', '5', 'good if filtered'], { state: 'new' }),
        row('c', ['customer_id', '4 million', 'too many'], { state: 'danger' }),
        row('t', ['order_ts', 'every second', 'too many'], { state: 'danger' }),
      ] },
    ],
    note: { text: 'partition on a low-cardinality column that most queries filter on' },
  },
}

const partitioning: LessonModule = {
  id: 'storage-partitioning',
  title: 'Partitioning and pruning',
  summary: 'Split a table into folders by a column, and queries that filter on it skip the folders they do not need.',
  topicGroupId: 'storage',
  level: 'basics',
  prereqs: ['storage-row-columnar'],
  eyebrow: 'Storage',
  durationMin: 4,
  accent: ACCENT,
  Visual: tableVisual(partFrames, 'An orders table as one folder, then one folder per day, with skipped folders dimmed'),
  metrics: [
    { id: 'read', label: 'Folders read' },
    { id: 'files', label: 'Files opened' },
  ],
  learn: [
    { text: 'What a partition is on disk', stepId: 'layout' },
    { text: 'Partition pruning', stepId: 'prune' },
    { text: 'Filters that defeat pruning', stepId: 'wrap' },
    { text: 'Picking the partition column', stepId: 'choose' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'flat',
      title: 'Before we start',
      body: 'This lesson builds on Row versus columnar storage. Answer from memory.',
      quiz: [
        {
          prompt: 'Columnar storage lets a query skip…',
          choices: ['Columns it does not name', 'Rows it does not want', 'Both, always'],
          answer: 0,
          explain: 'Columns, yes. Skipping rows needs something else: partitions and file statistics.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'flat',
      short: 'One folder',
      kind: 'problem',
      metrics: { read: '1 of 1', files: 4 },
      callout: { kind: 'interview', text: '"Daily dashboards scan the whole orders table to show one day." Classic setup question.' },
      title: 'Without partitions, every file is opened',
      body: 'Files are written as data arrives, so each holds a mix of days. To find March 2, the engine must open all of them, or at least their footers.',
      progress: 0.2,
    },
    {
      id: 'layout',
      short: 'Folders',
      kind: 'concept',
      metrics: { read: null, files: null },
      callout: { kind: 'key', text: 'A partition is a folder (or metadata entry) per value: order_date=2025-03-02/. Every row inside has that value.' },
      title: 'Partitioning writes one folder per value',
      body: 'PARTITIONED BY (order_date) makes the writer group rows by day. The value lives in the path, so the engine knows what is in a folder without opening it.',
      progress: 0.34,
      code: { language: 'sql', title: 'A partitioned table', source: `CREATE TABLE orders (
  order_id BIGINT, customer_id BIGINT, amount DECIMAL(12,2), order_date DATE
)
PARTITIONED BY (order_date);` , highlight: [4] },
    },
    {
      id: 'prune',
      short: 'Pruning',
      kind: 'technique',
      metrics: { read: '1 of 3', files: 2 },
      metricFocus: ['read', 'files'],
      callout: { kind: 'key', text: 'Partition pruning: the planner drops folders whose value cannot match the WHERE clause, before reading data.' },
      title: 'A filter on the partition column skips folders',
      body: 'WHERE order_date = \'2025-03-02\' reads one folder. Over a year that is 1 of 365. The saving happens at planning time, so it is nearly free.',
      progress: 0.48,
    },
    {
      id: 'miss',
      short: 'Other filters',
      kind: 'pitfall',
      metrics: { read: '3 of 3', files: 6 },
      metricFocus: ['read'],
      callout: { kind: 'pitfall', text: 'Partitions only help filters on the partition column.' },
      title: 'Filters on other columns read everything',
      body: 'WHERE customer_id = 9 says nothing about days, so all folders are read. Inside them, Parquet min/max stats or clustering can still skip some row groups.',
      progress: 0.62,
    },
    {
      id: 'wrap',
      short: 'Wrapped filters',
      kind: 'pitfall',
      metrics: { read: '3 of 3', files: 6 },
      callout: { kind: 'notice', text: 'Iceberg hidden partitioning stores day(order_ts) as the partition, so a filter on order_ts itself still prunes.' },
      title: 'Wrapping the column can defeat pruning',
      body: 'Casting the partition column to text, or filtering on a timestamp when the table is partitioned on a separate date column, often hides the match from the planner. Compare the partition column directly.',
      progress: 0.76,
    },
    {
      id: 'choose',
      short: 'Choose the column',
      kind: 'interview',
      metrics: { read: '1 of 365', files: 2 },
      callout: { kind: 'interview', text: '"Partition by date because every query filters on it. Not by customer_id: millions of tiny folders."' },
      title: 'Choose a column most queries filter on',
      body: 'Good partition columns are filtered on in most queries and have few distinct values: date, maybe region. Customer id or timestamp would create millions of folders, which is the next lesson\'s problem.',
      progress: 0.88,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'prune',
      metrics: { read: '1 of 3', files: 2 },
      callout: { kind: 'interview', text: '"Partition on the common filter, keep cardinality low, and check the plan shows partition filters."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'Table partitioned by order_date. Which query prunes?',
          choices: ["WHERE order_date >= '2025-03-01'", 'WHERE customer_id = 9', 'WHERE amount > 100'],
          answer: 0,
          explain: 'Only filters on the partition column can skip folders.',
        },
        {
          prompt: 'Why not partition by user_id?',
          choices: ['It is a string', 'Millions of values make millions of tiny folders and files', 'Users change'],
          answer: 1,
          explain: 'High cardinality turns one big table into countless small files.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Small files                                                          */
/* ------------------------------------------------------------------ */

const smallFrames: Record<string, TableFrame> = {
  good: {
    tables: [
      { id: 'layout', title: 'PARTITIONED BY (order_date)', columns: ['folder', 'files', 'file size'], rows: DAYS.map((d) => row(d, [`order_date=${d}/`, 2, '256 MB'], { state: 'new' })) },
    ],
    note: { text: '3 days, 6 files, each a healthy size' },
  },
  over: {
    tables: [
      { id: 'layout', title: 'PARTITIONED BY (order_date, customer_id)', columns: ['folder', 'files', 'file size'], rows: [
        row('a', ['order_date=…01/customer_id=1/', 1, '4 KB'], { state: 'danger' }),
        row('b', ['order_date=…01/customer_id=2/', 1, '6 KB'], { state: 'danger' }),
        row('c', ['order_date=…01/customer_id=3/', 1, '3 KB'], { state: 'danger' }),
        row('d', ['… 4 million more per day', '…', 'KB'], { state: 'danger' }),
      ] },
    ],
    note: { text: 'same data, now millions of folders with one tiny file each', tone: 'danger' },
  },
  cost: {
    tables: [
      { id: 'per', title: 'cost per file, paid before any data', columns: ['step', 'time'], rows: [
        row('l', ['LIST the folder', '~50 ms'], { state: 'danger' }),
        row('o', ['open + read footer', '~20 ms'], { state: 'danger' }),
        row('t', ['schedule a task', '~10 ms'], { state: 'danger' }),
        row('d', ['read 4 KB of data', '<1 ms'], { state: 'dim' }),
      ] },
    ],
    note: { text: 'overhead dominates: a job spends minutes listing and opening, seconds reading', tone: 'danger' },
  },
  stream: {
    tables: [
      { id: 'commits', title: 'streaming job, one commit a minute', columns: ['minute', 'new files'], rows: [
        row('1', ['10:00', '8 × 2 MB'], { state: 'hl' }),
        row('2', ['10:01', '8 × 2 MB'], { state: 'hl' }),
        row('3', ['10:02', '8 × 2 MB'], { state: 'hl' }),
        row('4', ['per day', '11,520 files'], { state: 'danger' }),
      ] },
    ],
    note: { text: 'small files also come from frequent appends, not only from bad partitioning', tone: 'danger' },
  },
  compact: {
    tables: [
      { id: 'before', title: 'before', columns: ['files', 'avg size'], rows: [row('b', ['11,520', '2 MB'], { state: 'dim' })] },
      { id: 'after', title: 'after compaction', columns: ['files', 'avg size'], rows: [row('a', ['~90', '256 MB'], { state: 'new' })] },
    ],
    arrows: ['OPTIMIZE / rewrite_data_files'],
    note: { text: 'compaction rewrites small files into large ones as a new snapshot, without blocking readers', tone: 'accent' },
  },
  cluster: {
    tables: [
      { id: 'layout', title: 'PARTITIONED BY (day) + CLUSTER BY (customer_id)', columns: ['folder', 'files', 'file size'], rows: DAYS.map((d) => row(d, [`order_date=${d}/`, 2, '256 MB'], { state: 'new', tag: 'sorted by customer' })) },
    ],
    note: { text: 'coarse partitions plus clustering: big files, and min/max stats still skip by customer', tone: 'accent' },
  },
}

const smallFiles: LessonModule = {
  id: 'storage-small-files',
  title: 'Over-partitioning and the small-files problem',
  summary: 'Too many partitions or too many small appends create millions of tiny files, and the per-file overhead swamps the job.',
  topicGroupId: 'storage',
  level: 'optimize',
  prereqs: ['storage-partitioning'],
  eyebrow: 'Storage',
  durationMin: 5,
  accent: ACCENT,
  Visual: tableVisual(smallFrames, 'An orders table split into healthy files, then into millions of tiny ones, then compacted'),
  metrics: [
    { id: 'files', label: 'Files per day' },
    { id: 'size', label: 'Average file' },
  ],
  learn: [
    { text: 'How over-partitioning makes tiny files', stepId: 'over' },
    { text: 'Why each file costs time', stepId: 'cost' },
    { text: 'Small files from streaming', stepId: 'stream' },
    { text: 'Compaction and clustering', stepId: 'compact' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'good',
      title: 'Before we start',
      body: 'This lesson builds on Partitioning and pruning. Answer from memory.',
      quiz: [
        {
          prompt: 'A good partition column has…',
          choices: ['As many values as possible', 'Few values, and appears in most filters', 'Unique values per row'],
          answer: 1,
          explain: 'This lesson shows what happens when that rule is broken.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'good',
      short: 'Healthy',
      kind: 'concept',
      metrics: { files: 2, size: '256 MB' },
      callout: { kind: 'key', text: 'Aim for files of roughly 128 MB to 1 GB. Big enough to amortize overhead, small enough to parallelize.' },
      title: 'Healthy partitions hold a few large files',
      body: 'Partitioned by day, each folder holds two 256 MB files. A query for one day opens two files and spends its time reading data.',
      progress: 0.2,
    },
    {
      id: 'over',
      short: 'Over-partitioned',
      kind: 'problem',
      metrics: { files: '4 million', size: '4 KB' },
      metricFocus: ['files', 'size'],
      callout: { kind: 'pitfall', text: 'Partitioning on a high-cardinality column multiplies folders and divides file size.' },
      title: 'Adding customer_id to the partition explodes the file count',
      body: 'Someone adds customer_id so per-customer lookups prune. Each day now has a folder per customer, each with one tiny file. The data size did not change, the file count grew a million times.',
      progress: 0.34,
    },
    {
      id: 'cost',
      short: 'Per-file cost',
      kind: 'concept',
      metrics: { files: '4 million', size: '4 KB' },
      callout: { kind: 'notice', text: 'Object stores charge and throttle per request too, so small files cost money as well as time.' },
      title: 'Every file has a fixed cost',
      body: 'Listing, opening, reading the footer and scheduling a task take tens of milliseconds whatever the file size. With 4 KB files that overhead is nearly all of the job. Metadata and the driver can run out of memory just tracking the file list.',
      progress: 0.48,
    },
    {
      id: 'stream',
      short: 'Streaming appends',
      kind: 'pitfall',
      metrics: { files: 11520, size: '2 MB' },
      metricFocus: ['files'],
      callout: { kind: 'pitfall', text: 'Each micro-batch commit writes a file per task. Frequent small commits mean many small files.' },
      title: 'Frequent appends make small files too',
      body: 'A streaming job that commits every minute with 8 tasks writes 11,520 files a day, even with sensible partitions. Many small INSERTs and MERGEs do the same.',
      progress: 0.62,
    },
    {
      id: 'compact',
      short: 'Compaction',
      kind: 'technique',
      metrics: { files: '~90', size: '256 MB' },
      metricFocus: ['files', 'size'],
      callout: { kind: 'key', text: 'Compaction: rewrite small files into large ones. Delta OPTIMIZE, Iceberg rewrite_data_files, often scheduled or automatic.' },
      title: 'Compact small files into large ones',
      body: 'A background job reads the small files and writes a few large ones as a new table version. Readers keep using the old version until the commit, then switch. Then expire old snapshots so the small files can be deleted.',
      progress: 0.76,
      code: { language: 'sql', title: 'Compaction', source: `-- Delta Lake
OPTIMIZE orders WHERE order_date >= current_date() - 7;

-- Iceberg (Spark procedure)
CALL catalog.system.rewrite_data_files(table => 'db.orders');` },
    },
    {
      id: 'cluster',
      short: 'Cluster instead',
      kind: 'technique',
      metrics: { files: 2, size: '256 MB' },
      callout: {
        kind: 'interview',
        text: '"Partition coarsely by date, cluster by customer_id (Z-order, liquid clustering, or an Iceberg sort order), and compact regularly."',
      },
      title: 'Cluster instead of partitioning finely',
      body: 'To speed up customer lookups, keep day partitions and sort or cluster rows by customer_id within them. Files stay large, and their min/max stats on customer_id let the engine skip most of them.',
      progress: 0.88,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'compact',
      metrics: { files: '~90', size: '256 MB' },
      callout: { kind: 'interview', text: '"Small files: fix the cause (partitioning, commit size), compact, and expire old snapshots."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'A job reads 10 GB in 50,000 files and is slow. First fix?',
          choices: ['Add more partitions', 'Compact into fewer, larger files', 'Switch to CSV'],
          answer: 1,
          explain: '10 GB is about 80 files of 128 MB. Per-file overhead is the bottleneck.',
        },
        {
          prompt: 'You need fast lookups by customer_id on a huge table. Best layout?',
          choices: ['Partition by customer_id', 'Partition by date, cluster by customer_id'],
          answer: 1,
          explain: 'Clustering keeps files large while still letting stats skip files by customer.',
        },
      ],
      progress: 1,
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Table formats: snapshots and ACID                                    */
/* ------------------------------------------------------------------ */

const dataFiles = (files: { k: string; state?: TableRow['state']; tag?: string }[]): SceneTable => ({
  id: 'data',
  title: 'data files',
  columns: ['file', 'rows'],
  rows: files.map((f) => row(f.k, [`${f.k}.parquet`, f.k === 'f3' ? '1,000 (fixed)' : '1,000'], { state: f.state, tag: f.tag })),
})

const snapshots = (rows: TableRow[]): SceneTable => ({ id: 'log', title: 'table metadata', columns: ['snapshot', 'files'], rows })

const tfFrames: Record<string, TableFrame> = {
  files: {
    tables: [dataFiles([{ k: 'f1' }, { k: 'f2' }])],
    note: { text: 'a plain Parquet table: the table is whatever files are in the folder' },
  },
  problem: {
    tables: [
      dataFiles([{ k: 'f1' }, { k: 'f2', state: 'danger', tag: 'deleting' }, { k: 'f3', state: 'danger', tag: 'half written' }]),
      { id: 'reader', title: 'a reader lists now', columns: ['sees'], rows: [row('a', ['f1 + f2 + part of f3'], { state: 'danger' }), row('b', ['or f1 only'], { state: 'danger' })] },
    ],
    arrows: ['meanwhile'],
    note: { text: 'updating means delete + write several files; there is no moment when the folder is consistent', tone: 'danger' },
  },
  log: {
    tables: [dataFiles([{ k: 'f1' }, { k: 'f2' }]), snapshots([row('s1', ['v1', 'f1, f2'], { state: 'new', tag: 'current' })])],
    arrows: ['listed in'],
    note: { text: 'a table format keeps a list of exactly which files make up each version', tone: 'accent' },
  },
  write: {
    tables: [
      dataFiles([{ k: 'f1' }, { k: 'f2' }, { k: 'f3', state: 'new', tag: 'invisible' }]),
      snapshots([row('s1', ['v1', 'f1, f2'], { tag: 'current' })]),
    ],
    arrows: ['not listed yet'],
    note: { text: 'step 1: write new files. No reader looks at f3 because no snapshot lists it', tone: 'accent' },
  },
  commit: {
    tables: [
      dataFiles([{ k: 'f1' }, { k: 'f2', state: 'dim' }, { k: 'f3', state: 'new' }]),
      snapshots([row('s1', ['v1', 'f1, f2'], { state: 'dim' }), row('s2', ['v2', 'f1, f3'], { state: 'new', tag: 'current' })]),
    ],
    arrows: ['listed in'],
    note: { text: 'step 2: one atomic swap of the current pointer. Readers see v1 or v2, never a mix', tone: 'accent' },
  },
  conflict: {
    tables: [
      { id: 'w', title: 'two writers', columns: ['writer', 'based on', 'tries to commit', 'result'], rows: [
        row('a', ['job A', 'v2', 'v3', 'wins'], { state: 'new' }),
        row('b', ['job B', 'v2', 'v3', 'conflict, retry on v3'], { state: 'danger' }),
      ] },
    ],
    note: { text: 'optimistic concurrency: the first commit wins, the other re-checks and retries' },
  },
  travel: {
    tables: [
      snapshots([row('s1', ['v1', 'f1, f2'], { state: 'hl', tag: 'AS OF v1' }), row('s2', ['v2', 'f1, f3'], { tag: 'current' })]),
      { id: 'adds', title: 'also from the metadata', columns: ['feature'], rows: [
        row('t', ['time travel and rollback'], { state: 'new' }),
        row('s', ['schema enforcement and evolution'], { state: 'new' }),
        row('p', ['file stats for skipping'], { state: 'new' }),
      ] },
    ],
    arrows: [''],
    note: { text: 'old snapshots keep old files alive until you expire or vacuum them' },
  },
}

const tableFormats: LessonModule = {
  id: 'storage-table-formats',
  title: 'What a table format adds: snapshots and ACID on object storage',
  summary: 'Iceberg, Delta and Hudi keep a log of which files form each table version, so writes commit atomically and readers see a consistent snapshot.',
  topicGroupId: 'storage',
  level: 'mechanics',
  prereqs: ['storage-lake-warehouse', 'storage-small-files'],
  eyebrow: 'Storage',
  durationMin: 5,
  accent: ACCENT,
  Visual: tableVisual(tfFrames, 'Data files and a metadata log, with a writer committing a new snapshot'),
  metrics: [
    { id: 'current', label: 'Current version' },
    { id: 'visible', label: 'Files readers see' },
  ],
  learn: [
    { text: 'Why a folder of files cannot be updated safely', stepId: 'problem' },
    { text: 'Snapshots: the list of files per version', stepId: 'log' },
    { text: 'Write, then commit atomically', stepId: 'commit' },
    { text: 'Concurrent writers and time travel', stepId: 'conflict' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'files',
      title: 'Before we start',
      body: 'This lesson builds on Data lake, warehouse and lakehouse. Answer from memory.',
      quiz: [
        {
          prompt: 'What does a lakehouse add on top of Parquet files?',
          choices: ['A faster disk', 'A table format with a transaction log', 'A different file format'],
          answer: 1,
          explain: 'This lesson opens that log up and shows how a commit works.',
        },
      ],
      progress: 0.08,
    },
    {
      id: 'files',
      short: 'Folder = table',
      kind: 'concept',
      metrics: { current: null, visible: 'f1, f2' },
      callout: { kind: 'key', text: 'Hive-style tables define the table as "all files under this path". That is the root of the problem.' },
      title: 'A plain table is just a folder',
      body: 'Two Parquet files hold 2,000 rows. Any engine lists the folder and reads what it finds.',
      progress: 0.18,
    },
    {
      id: 'problem',
      short: 'Unsafe update',
      kind: 'problem',
      metrics: { current: null, visible: '?' },
      metricFocus: ['visible'],
      callout: { kind: 'pitfall', text: 'Object storage has no multi-file transaction and no atomic folder rename.' },
      title: 'Updating rows means swapping files',
      body: 'To fix rows in f2, a job writes f3 and deletes f2. Parquet files are immutable, so this is the only way. A reader that lists in between sees duplicates, missing rows or a half-written file.',
      progress: 0.32,
    },
    {
      id: 'log',
      short: 'Snapshots',
      kind: 'concept',
      metrics: { current: 'v1', visible: 'f1, f2' },
      callout: { kind: 'key', text: 'A snapshot is a list of data files. The table\'s state is "the current snapshot", not "the folder".' },
      title: 'The table format lists the files per version',
      body: 'Iceberg keeps metadata and manifest files; Delta keeps a _delta_log of JSON commits. Either way, version 1 says: the table is exactly f1 and f2. Readers ask the metadata, not the folder.',
      progress: 0.46,
    },
    {
      id: 'write',
      short: 'Write files',
      kind: 'technique',
      metrics: { current: 'v1', visible: 'f1, f2' },
      callout: { kind: 'notice', text: 'Stray files are harmless: a failed job leaves orphans that no snapshot lists, and cleanup removes them later.' },
      title: 'Step 1: write the new files on the side',
      body: 'The writer creates f3 with the fixed rows. It sits in the bucket, but no snapshot lists it, so every reader still sees version 1.',
      progress: 0.58,
    },
    {
      id: 'commit',
      short: 'Commit',
      kind: 'technique',
      metrics: { current: 'v2', visible: 'f1, f3' },
      metricFocus: ['current', 'visible'],
      callout: { kind: 'key', text: 'The commit is one atomic operation: a conditional put of the next log entry, or a catalog pointer swap.' },
      title: 'Step 2: commit a new snapshot atomically',
      body: 'Version 2 lists f1 and f3. Publishing it is a single atomic write, so a reader gets version 1 or version 2, never a mix. That is atomicity and snapshot isolation on plain object storage.',
      progress: 0.7,
    },
    {
      id: 'conflict',
      short: 'Two writers',
      kind: 'technique',
      metrics: { current: 'v3', visible: 'f1, f3, …' },
      callout: { kind: 'interview', text: '"Concurrent MERGEs into the same partition fail with a conflict. Partition the work or serialize the writers."' },
      title: 'Concurrent writers: first commit wins',
      body: 'Both jobs read version 2 and try to create version 3. Only one succeeds. The other checks whether the winner touched the same files: if not it retries on top, if so it fails with a conflict.',
      progress: 0.82,
    },
    {
      id: 'travel',
      short: 'Time travel',
      kind: 'technique',
      metrics: { current: 'v2', visible: 'f1, f2 as of v1' },
      callout: {
        kind: 'notice',
        text: 'Because old snapshots are kept, you can query or roll back to them, until snapshot expiry or VACUUM removes their files.',
      },
      title: 'Old snapshots give time travel',
      body: 'SELECT … VERSION AS OF 1 reads f1 and f2 again. The same metadata also enforces the schema and stores per-file stats used for skipping.',
      progress: 0.92,
      code: { language: 'sql', title: 'Time travel', source: `-- Delta
SELECT * FROM orders VERSION AS OF 1;
-- Iceberg
SELECT * FROM orders FOR VERSION AS OF 1234567890;` },
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'commit',
      metrics: { current: 'v2', visible: 'f1, f3' },
      callout: { kind: 'interview', text: '"Write new immutable files, then atomically commit a snapshot that lists them. Readers pin a snapshot."' },
      title: 'Check yourself',
      body: 'Two questions. Pick before you look.',
      quiz: [
        {
          prompt: 'A writer crashes after writing f3 but before committing. What do readers see?',
          choices: ['f3\'s rows', 'The previous snapshot, unchanged', 'An error'],
          answer: 1,
          explain: 'No snapshot lists f3, so it is invisible. It becomes an orphan file for cleanup.',
        },
        {
          prompt: 'Why can you not just VACUUM every old file right away?',
          choices: ['It is slow', 'Time travel and running readers still use old snapshots', 'Parquet forbids it'],
          answer: 1,
          explain: 'Retention keeps old snapshots readable for a while; expiry removes them when no one needs them.',
        },
      ],
      progress: 1,
    },
  ],
}

export const storageLessons: LessonModule[] = [lakeWarehouse, rowColumnar, fileFormats, partitioning, smallFiles, tableFormats]
