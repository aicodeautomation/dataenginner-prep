import { row } from '../../components/table/build'
import { tableVisual } from '../../components/table/tableVisual'
import type { TableFrame } from '../../components/table/types'
import type { LessonModule } from '../types'

/**
 * Python coding. Every loop in the study had a coding stage, and DE screens
 * lean on plain Python over dicts, sets and lists more than on LeetCode-hard
 * algorithms (research/matrix.md, Coding).
 */

const ACCENT = 'var(--track-python)'

// ---------------------------------------------------------------------------
// 1. Dicts, sets and Counter
// ---------------------------------------------------------------------------

const EVENTS = [
  ['e1', 'u1', 'view'],
  ['e2', 'u2', 'view'],
  ['e3', 'u1', 'click'],
  ['e4', 'u3', 'view'],
  ['e5', 'u1', 'view'],
  ['e6', 'u2', 'click'],
] as const

const events = (opts: { hlUser?: string; dim?: boolean } = {}) => ({
  id: 'events',
  title: 'events: list[dict]',
  columns: ['event_id', 'user', 'action'],
  rows: EVENTS.map(([id, user, action]) =>
    row(id, [id, user, action], { state: opts.hlUser === user ? 'hl' : opts.dim ? 'dim' : undefined }),
  ),
})

const collectionFrames: Record<string, TableFrame> = {
  list: {
    tables: [events()],
    note: { text: 'Six events. "How many views per user?" A loop over a list answers it in O(n) only with a dict.' },
  },
  scan: {
    tables: [events({ hlUser: 'u1' }), { id: 'q', title: 'list scan per user', columns: ['user', 'passes over the list'], rows: [row('u1', ['u1', 6]), row('u2', ['u2', 6]), row('u3', ['u3', 6])] }],
    arrows: ['scan again'],
    note: { text: 'One pass per user: 3 users × 6 events. At 1M users that is a timeout.', tone: 'danger' },
  },
  dict: {
    tables: [
      events({ dim: true }),
      {
        id: 'counts',
        title: 'Counter(e["user"] for e in events if e["action"] == "view")',
        columns: ['key', 'value'],
        rows: [row('u1', ['u1', 2], { state: 'new' }), row('u2', ['u2', 1], { state: 'new' }), row('u3', ['u3', 1], { state: 'new' })],
      },
    ],
    arrows: ['one pass'],
    note: { text: 'One pass, O(1) per update. A dict is a hash table keyed by user.', tone: 'accent' },
  },
  set: {
    tables: [
      { id: 'viewers', title: 'viewers: set', columns: ['user'], rows: [row('u1', ['u1']), row('u2', ['u2']), row('u3', ['u3'])] },
      { id: 'clickers', title: 'clickers: set', columns: ['user'], rows: [row('u1', ['u1']), row('u2', ['u2'])] },
      { id: 'diff', title: 'viewers - clickers', columns: ['user'], rows: [row('u3', ['u3'], { state: 'new' })] },
    ],
    arrows: ['minus'],
    note: { text: 'Viewed but never clicked: a set difference, O(len) instead of a nested loop.', tone: 'accent' },
  },
  group: {
    tables: [
      events({ dim: true }),
      {
        id: 'by_user',
        title: 'defaultdict(list)',
        columns: ['user', 'actions'],
        rows: [row('u1', ['u1', 'view, click, view'], { state: 'new' }), row('u2', ['u2', 'view, click'], { state: 'new' }), row('u3', ['u3', 'view'], { state: 'new' })],
      },
    ],
    arrows: ['group'],
    note: { text: 'Group then reduce. The order inside each list is the input order, so sort first if it matters.' },
  },
}

const pyCollections: LessonModule = {
  id: 'py-collections',
  title: 'Dicts, sets and Counter: one pass instead of a nested loop',
  summary: 'Most DE coding screens are counting, grouping and set logic over records. Reach for a dict or a set before a second loop.',
  topicGroupId: 'python',
  level: 'basics',
  eyebrow: 'Python',
  durationMin: 4,
  accent: ACCENT,
  Visual: tableVisual(collectionFrames, 'Click events counted with a dict, compared with sets, and grouped per user'),
  metrics: [
    { id: 'passes', label: 'Passes over the data' },
    { id: 'cost', label: 'Work' },
  ],
  learn: [
    { text: 'Why a nested loop times out', stepId: 'problem' },
    { text: 'Counting with a dict or Counter', stepId: 'count' },
    { text: 'Set algebra for "in A but not B"', stepId: 'sets' },
    { text: 'Group, then reduce', stepId: 'group' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'list',
      metrics: { passes: null, cost: null },
      title: 'Before we start',
      body: 'Six click events, as a list of dicts, which is how most screens hand you data. Answer from memory.',
      quiz: [
        {
          prompt: 'What is the average cost of `key in some_dict`?',
          choices: ['O(1)', 'O(log n)', 'O(n)'],
          answer: 0,
          explain: 'A dict is a hash table: membership and update are O(1) on average. A list membership test is O(n).',
        },
      ],
      progress: 0.12,
    },
    {
      id: 'problem',
      short: 'Nested loop',
      kind: 'problem',
      scene: 'scan',
      metrics: { passes: 3, cost: 'users × events' },
      metricFocus: ['cost'],
      title: 'The nested loop: one pass per user',
      body: 'The first answer many people write loops over users, and for each user loops over every event. It is correct and it is quadratic. Interviewers watch for this, then ask what happens at a million users.',
      code: {
        language: 'python',
        title: 'Correct, but O(users × events)',
        source: `views = {}
for user in users:
    views[user] = sum(1 for e in events
                      if e["user"] == user and e["action"] == "view")`,
      },
      progress: 0.3,
    },
    {
      id: 'count',
      short: 'Counter',
      kind: 'technique',
      scene: 'dict',
      metrics: { passes: 1, cost: 'events' },
      metricFocus: ['passes', 'cost'],
      callout: { kind: 'key', text: 'One pass, one dict. `Counter` and `defaultdict(int)` are the idiomatic forms.' },
      title: 'Count in one pass with a dict',
      body: 'Walk the events once and bump a counter keyed by user. `collections.Counter` does exactly this and also gives you `most_common(k)` for the follow-up question.',
      code: {
        language: 'python',
        title: 'O(events)',
        source: `from collections import Counter

views = Counter(e["user"] for e in events if e["action"] == "view")
views.most_common(2)   # [('u1', 2), ('u2', 1)]`,
        highlight: [3],
      },
      progress: 0.5,
    },
    {
      id: 'sets',
      short: 'Sets',
      kind: 'technique',
      scene: 'set',
      metrics: { passes: 2, cost: 'events' },
      title: 'Sets answer "in A but not in B"',
      body: 'Users who viewed but never clicked is a set difference. Build each set in one pass and subtract. The same shape answers "in both" (`&`) and "in either" (`|`).',
      code: {
        language: 'python',
        title: 'Set algebra',
        source: `viewers = {e["user"] for e in events if e["action"] == "view"}
clickers = {e["user"] for e in events if e["action"] == "click"}
never_clicked = viewers - clickers     # {'u3'}`,
        highlight: [3],
      },
      progress: 0.66,
    },
    {
      id: 'group',
      short: 'Group',
      kind: 'technique',
      metrics: { passes: 1, cost: 'events' },
      callout: { kind: 'pitfall', text: 'A plain dict raises KeyError on the first append. Use defaultdict(list) or setdefault.' },
      title: 'Group, then reduce',
      body: 'Many prompts are "per user, compute X over their events". Group into a `defaultdict(list)` in one pass, then reduce each list. Say the cost out loud: O(n) to group, plus the cost of each reduce.',
      code: {
        language: 'python',
        title: 'Group then reduce',
        source: `from collections import defaultdict

by_user = defaultdict(list)
for e in events:
    by_user[e["user"]].append(e["action"])

first_action = {u: acts[0] for u, acts in by_user.items()}`,
        highlight: [3, 5],
      },
      progress: 0.82,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'group',
      metrics: { passes: 1, cost: 'events' },
      callout: { kind: 'interview', text: 'State the complexity before you code, and name the data structure that gets you there.' },
      title: 'Check yourself',
      body: 'Two quick ones in the style of a 25-minute Python screen.',
      quiz: [
        {
          prompt: '"Return the 3 users with the most events." Best first move?',
          choices: ['Sort the events by user', 'Counter(...).most_common(3)', 'A nested loop with a max'],
          answer: 1,
          explain: 'Counting is O(n); most_common(3) uses a heap, O(u log 3). Sorting all events is O(n log n) and still needs counting.',
        },
        {
          prompt: '"Users present in yesterday\'s file and today\'s." Which operation?',
          choices: ['yesterday | today', 'yesterday & today', 'yesterday - today'],
          answer: 1,
          explain: 'In both is the intersection. Union is in either; difference is only in yesterday.',
        },
      ],
      progress: 1,
    },
  ],
}

// ---------------------------------------------------------------------------
// 2. Parse, clean and aggregate
// ---------------------------------------------------------------------------

const RAW = [
  ['l1', '2026-03-01T10:02Z u1 purchase 19.99'],
  ['l2', '2026-03-01T10:05Z u2 purchase 5'],
  ['l3', 'garbage line'],
  ['l4', '2026-03-01T10:05Z u2 purchase 5'],
  ['l5', '2026-03-02T09:00Z u1 purchase 7.50'],
] as const

const rawTable = (marks: Record<string, 'drop' | 'dim' | 'hl' | undefined> = {}, tags: Record<string, string> = {}) => ({
  id: 'raw',
  title: 'raw log lines',
  columns: ['line'],
  rows: RAW.map(([k, text]) => row(k, [text], { state: marks[k], tag: tags[k] })),
})

const parseFrames: Record<string, TableFrame> = {
  raw: { tables: [rawTable()], note: { text: 'Five lines. One is junk, one is a duplicate. The screen asks for revenue per user per day.' } },
  parsed: {
    tables: [
      rawTable({ l3: 'drop' }, { l3: 'skip' }),
      {
        id: 'recs',
        title: 'parsed records',
        columns: ['day', 'user', 'amount'],
        rows: [
          row('l1', ['2026-03-01', 'u1', 19.99], { state: 'new' }),
          row('l2', ['2026-03-01', 'u2', 5.0], { state: 'new' }),
          row('l4', ['2026-03-01', 'u2', 5.0], { state: 'new' }),
          row('l5', ['2026-03-02', 'u1', 7.5], { state: 'new' }),
        ],
      },
    ],
    arrows: ['parse'],
    note: { text: 'Split, convert types, and skip what does not parse. Count what you skipped.', tone: 'accent' },
  },
  dedupe: {
    tables: [
      {
        id: 'recs',
        title: 'parsed records',
        columns: ['day', 'user', 'amount'],
        rows: [
          row('l1', ['2026-03-01', 'u1', 19.99]),
          row('l2', ['2026-03-01', 'u2', 5.0]),
          row('l4', ['2026-03-01', 'u2', 5.0], { state: 'drop', tag: 'dup' }),
          row('l5', ['2026-03-02', 'u1', 7.5]),
        ],
      },
    ],
    note: { text: 'The same line twice is a retry, not a second purchase. Dedupe on the full key you trust.', tone: 'danger' },
  },
  agg: {
    tables: [
      {
        id: 'out',
        title: 'revenue[(day, user)]',
        columns: ['day', 'user', 'revenue'],
        rows: [row('a', ['2026-03-01', 'u1', 19.99], { state: 'new' }), row('b', ['2026-03-01', 'u2', 5.0], { state: 'new' }), row('c', ['2026-03-02', 'u1', 7.5], { state: 'new' })],
      },
    ],
    note: { text: 'A dict keyed by a (day, user) tuple. Sorted output makes the test deterministic.', tone: 'accent' },
  },
  ffill: {
    tables: [
      { id: 'in', title: 'readings', columns: ['t', 'value'], rows: [row('1', [1, 10]), row('2', [2, null], { state: 'hl' }), row('3', [3, null], { state: 'hl' }), row('4', [4, 12])] },
      { id: 'filled', title: 'forward-filled', columns: ['t', 'value'], rows: [row('1', [1, 10]), row('2', [2, 10], { state: 'new' }), row('3', [3, 10], { state: 'new' }), row('4', [4, 12])] },
    ],
    arrows: ['carry last'],
    note: { text: 'Fill each gap with the last seen value: one variable, one pass.' },
  },
}

const pyParse: LessonModule = {
  id: 'py-parse-aggregate',
  title: 'Parse, clean and aggregate records in plain Python',
  summary: 'The ETL-style coding round: parse messy lines, skip and count bad ones, dedupe retries, aggregate by a composite key, and fill gaps.',
  topicGroupId: 'python',
  level: 'mechanics',
  prereqs: ['py-collections'],
  eyebrow: 'Python',
  durationMin: 5,
  accent: ACCENT,
  Visual: tableVisual(parseFrames, 'Log lines parsed into records, deduplicated, aggregated per day and user, and a series forward-filled'),
  metrics: [
    { id: 'in', label: 'Lines in' },
    { id: 'good', label: 'Usable records' },
    { id: 'out', label: 'Rows out' },
  ],
  learn: [
    { text: 'Parse defensively and count what you skip', stepId: 'parse' },
    { text: 'Dedupe retries before you sum', stepId: 'dedupe' },
    { text: 'Aggregate on a tuple key', stepId: 'agg' },
    { text: 'Forward-fill missing values', stepId: 'ffill' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'raw',
      metrics: { in: 5, good: null, out: null },
      title: 'Before we start',
      body: 'Five raw log lines. From the last lesson: what structure counts revenue per user in one pass?',
      quiz: [
        {
          prompt: 'Revenue per user in one pass over records?',
          choices: ['A list you sort and scan', 'A dict keyed by user, adding amounts', 'A set of users'],
          answer: 1,
          explain: 'A dict (or defaultdict(float)) keyed by user, adding each amount, is one pass and O(1) per record.',
        },
      ],
      progress: 0.1,
    },
    {
      id: 'parse',
      short: 'Parse',
      kind: 'technique',
      scene: 'parsed',
      metrics: { in: 5, good: 4, out: null },
      metricFocus: ['good'],
      callout: { kind: 'interview', text: 'Ask what to do with a bad line: skip, count, or fail the job. Then do it explicitly.' },
      title: 'Parse defensively: split, convert, skip and count',
      body: 'Split on whitespace, check the field count, convert the amount with float, and take the date from the timestamp. Wrap the conversion so one bad line does not crash the job, and count the skips so the caller can alert on them.',
      code: {
        language: 'python',
        title: 'parse_line returns a record or None',
        source: `def parse_line(line: str):
    parts = line.split()
    if len(parts) != 4:
        return None
    ts, user, action, amount = parts
    try:
        return {"day": ts[:10], "user": user, "action": action, "amount": float(amount)}
    except ValueError:
        return None`,
        highlight: [3, 4, 8, 9],
      },
      progress: 0.3,
    },
    {
      id: 'dedupe',
      short: 'Dedupe',
      kind: 'pitfall',
      metrics: { in: 5, good: 3, out: null },
      metricFocus: ['good'],
      title: 'A retried line is not a second purchase',
      body: 'Lines 2 and 4 are identical: a producer retry. Summing both double counts u2. Keep a set of keys you have seen. Here the whole line is the key; with real events use the event id.',
      code: {
        language: 'python',
        title: 'Seen-set dedupe',
        source: `seen = set()
for line in lines:
    if line in seen:
        continue
    seen.add(line)
    ...`,
        highlight: [3, 5],
      },
      progress: 0.5,
    },
    {
      id: 'agg',
      short: 'Aggregate',
      kind: 'technique',
      metrics: { in: 5, good: 3, out: 3 },
      metricFocus: ['out'],
      title: 'Aggregate on a tuple key, return sorted rows',
      body: 'A dict keyed by `(day, user)` sums revenue in one pass. Round money at the end, not on every add. Return a sorted list so the output, and the test, is deterministic.',
      code: {
        language: 'python',
        title: 'revenue per day and user',
        source: `from collections import defaultdict

revenue = defaultdict(float)
for r in records:
    revenue[(r["day"], r["user"])] += r["amount"]

rows = [(d, u, round(v, 2)) for (d, u), v in sorted(revenue.items())]`,
        highlight: [5, 7],
      },
      progress: 0.7,
    },
    {
      id: 'ffill',
      short: 'Forward-fill',
      kind: 'technique',
      metrics: { in: 4, good: 4, out: 4 },
      title: 'Fill missing values with the previous one',
      body: 'A common short screen task: replace each None with the last non-null value. Keep one variable for the last value seen. Leading Nones have nothing to carry, so ask whether to keep them or drop them.',
      code: {
        language: 'python',
        title: 'forward_fill',
        source: `def forward_fill(values):
    last, out = None, []
    for v in values:
        if v is not None:
            last = v
        out.append(last)
    return out`,
      },
      progress: 0.85,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'agg',
      metrics: { in: 5, good: 3, out: 3 },
      callout: { kind: 'interview', text: 'Name your edge cases before you run it: empty input, bad lines, duplicates, ties, time zones.' },
      title: 'Check yourself',
      body: 'Pick before you look.',
      quiz: [
        {
          prompt: 'A line fails to parse in a nightly job. The safest default?',
          choices: ['Crash the whole job', 'Skip it silently', 'Skip it, count it, and fail if the count passes a threshold'],
          answer: 2,
          explain: 'Silent skips hide upstream breakage; crashing on one bad line is brittle. Count and alert or fail past a threshold.',
        },
        {
          prompt: 'Why sort before returning the aggregated rows?',
          choices: ['It is faster', 'Dict order follows insertion, so sorting makes output deterministic for tests and diffs', 'Python requires it'],
          answer: 1,
          explain: 'Dicts keep insertion order, which depends on input order. Sorting gives one canonical output.',
        },
      ],
      progress: 1,
    },
  ],
}

// ---------------------------------------------------------------------------
// 3. Heaps and intervals
// ---------------------------------------------------------------------------

const heapFrames: Record<string, TableFrame> = {
  counts: {
    tables: [
      {
        id: 'c',
        title: 'counts per song',
        columns: ['song', 'plays'],
        rows: [row('a', ['a', 50]), row('b', ['b', 12]), row('c', ['c', 31]), row('d', ['d', 7]), row('e', ['e', 44])],
      },
    ],
    note: { text: '"Top 2 songs by plays." n songs, k = 2.' },
  },
  heap: {
    tables: [
      {
        id: 'c',
        title: 'counts per song',
        columns: ['song', 'plays'],
        rows: [row('a', ['a', 50], { state: 'hl' }), row('b', ['b', 12], { state: 'dim' }), row('c', ['c', 31], { state: 'dim' }), row('d', ['d', 7], { state: 'dim' }), row('e', ['e', 44], { state: 'hl' })],
      },
      { id: 'h', title: 'min-heap of size k = 2', columns: ['plays', 'song'], rows: [row('e', [44, 'e'], { state: 'new', tag: 'root' }), row('a', [50, 'a'], { state: 'new' })] },
    ],
    arrows: ['push, pop the smallest'],
    note: { text: 'Keep only k items; the root is the weakest of the top k. O(n log k).', tone: 'accent' },
  },
  intervals: {
    tables: [
      {
        id: 'iv',
        title: 'sessions (start, end)',
        columns: ['start', 'end'],
        rows: [row('1', [1, 3]), row('2', [2, 6]), row('3', [8, 10]), row('4', [9, 12]), row('5', [15, 18])],
      },
    ],
    note: { text: 'Overlapping sessions. Merge them into busy periods.' },
  },
  merged: {
    tables: [
      {
        id: 'iv',
        title: 'sorted by start',
        columns: ['start', 'end'],
        rows: [row('1', [1, 3], { group: 'A' }), row('2', [2, 6], { group: 'A' }), row('3', [8, 10], { group: 'B' }), row('4', [9, 12], { group: 'B' }), row('5', [15, 18], { group: 'C' })],
        groups: { A: 'overlap', B: 'overlap', C: 'alone' },
      },
      { id: 'out', title: 'merged', columns: ['start', 'end'], rows: [row('m1', [1, 6], { state: 'new' }), row('m2', [8, 12], { state: 'new' }), row('m3', [15, 18], { state: 'new' })] },
    ],
    arrows: ['sweep'],
    note: { text: 'Sort by start, then extend the last interval while the next one starts before it ends. O(n log n).', tone: 'accent' },
  },
  concurrent: {
    tables: [
      {
        id: 'ev',
        title: 'events sorted by time (end before start on ties)',
        columns: ['t', 'delta', 'running'],
        rows: [row('1', [1, '+1', 1]), row('2', [2, '+1', 2], { state: 'hl' }), row('3', [3, '-1', 1]), row('4', [6, '-1', 0]), row('5', [8, '+1', 1]), row('6', [9, '+1', 2], { state: 'hl' })],
      },
    ],
    note: { text: 'Max concurrent sessions = max of the running sum: 2.' },
  },
}

const pyHeaps: LessonModule = {
  id: 'py-heaps-intervals',
  title: 'Top k with a heap, and merging intervals',
  summary: 'The two algorithm shapes DE loops ask most: top k elements and overlapping intervals. Both are a sort or a heap plus one sweep.',
  topicGroupId: 'python',
  level: 'mechanics',
  prereqs: ['py-collections'],
  eyebrow: 'Python',
  durationMin: 5,
  accent: ACCENT,
  Visual: tableVisual(heapFrames, 'Songs ranked with a size-k heap, then sessions merged and counted by a sweep'),
  metrics: [
    { id: 'n', label: 'Items' },
    { id: 'cost', label: 'Cost' },
  ],
  learn: [
    { text: 'Top k with heapq in O(n log k)', stepId: 'heap' },
    { text: 'Merge intervals with sort and sweep', stepId: 'merge' },
    { text: 'Max concurrency with a running sum', stepId: 'concurrent' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'counts',
      metrics: { n: 5, cost: null },
      title: 'Before we start',
      body: 'Plays per song, already counted. Recall the shortcut from the first lesson.',
      quiz: [
        {
          prompt: 'Which call returns the 2 most common keys of a Counter?',
          choices: ['counter.top(2)', 'counter.most_common(2)', 'sorted(counter)[:2]'],
          answer: 1,
          explain: 'most_common(k) returns the k highest counts; under the hood it uses heapq.nlargest.',
        },
      ],
      progress: 0.12,
    },
    {
      id: 'heap',
      short: 'Heap',
      kind: 'technique',
      metrics: { n: 5, cost: 'n log k' },
      metricFocus: ['cost'],
      callout: { kind: 'key', text: 'A min-heap of size k: push each item, pop when it grows past k. The heap holds the top k.' },
      title: 'Top k: a min-heap of size k',
      body: 'Sorting everything is O(n log n). A heap of size k is O(n log k), and it streams: you never hold more than k items. `heapq.nlargest(k, items, key=...)` is the one-liner; be ready to write the loop.',
      code: {
        language: 'python',
        title: 'Top k by hand',
        source: `import heapq

heap = []
for song, plays in counts.items():
    heapq.heappush(heap, (plays, song))
    if len(heap) > k:
        heapq.heappop(heap)          # drop the smallest
top = sorted(heap, reverse=True)`,
        highlight: [5, 6, 7],
      },
      progress: 0.32,
    },
    {
      id: 'intervals',
      short: 'Intervals',
      kind: 'problem',
      metrics: { n: 5, cost: null },
      title: 'Intervals: sessions that overlap',
      body: 'Session start and end times, unsorted. Typical asks: merge overlaps into busy periods, or find the most sessions at once. Clarify whether touching intervals, an end equal to the next start, count as overlapping.',
      progress: 0.5,
    },
    {
      id: 'merge',
      short: 'Merge',
      kind: 'technique',
      scene: 'merged',
      metrics: { n: 5, cost: 'n log n' },
      metricFocus: ['cost'],
      title: 'Sort by start, then sweep',
      body: 'After sorting by start, an interval either overlaps the last merged one, so extend its end with max, or starts a new one. The sort dominates: O(n log n).',
      code: {
        language: 'python',
        title: 'merge_intervals',
        source: `def merge_intervals(intervals):
    out = []
    for start, end in sorted(intervals):
        if out and start <= out[-1][1]:
            out[-1][1] = max(out[-1][1], end)
        else:
            out.append([start, end])
    return [tuple(i) for i in out]`,
        highlight: [4, 5],
      },
      progress: 0.68,
    },
    {
      id: 'concurrent',
      short: 'Concurrency',
      kind: 'technique',
      metrics: { n: 5, cost: 'n log n' },
      callout: { kind: 'pitfall', text: 'On equal times, process ends before starts, or [1,3] and [3,5] count as overlapping.' },
      title: 'Most sessions at once: a running sum of +1 and -1',
      body: 'Turn each interval into two events, +1 at start and -1 at end. Sort, sweep, and track the running total. The answer is the max. The same idea answers "peak concurrent users" in SQL with a window SUM.',
      code: {
        language: 'python',
        title: 'max_concurrent',
        source: `def max_concurrent(intervals):
    events = [(s, 1) for s, _ in intervals] + [(e, -1) for _, e in intervals]
    running = best = 0
    for _, delta in sorted(events):       # (-1) sorts before (+1) on ties
        running += delta
        best = max(best, running)
    return best`,
        highlight: [2, 4],
      },
      progress: 0.85,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'merged',
      metrics: { n: 5, cost: 'n log n' },
      callout: { kind: 'interview', text: 'Say the brute force first, its cost, then the improvement. Interviewers score the reasoning.' },
      title: 'Check yourself',
      body: 'Pick before you look.',
      quiz: [
        {
          prompt: 'Top 10 of 1 billion streamed values, with little memory. Approach?',
          choices: ['Sort and take 10', 'A min-heap of size 10', 'A dict of all values'],
          answer: 1,
          explain: 'A size-10 heap holds 10 items at any time and costs O(n log 10).',
        },
        {
          prompt: 'Merging intervals: what must happen first?',
          choices: ['Sort by end', 'Sort by start', 'Nothing, one pass is enough'],
          answer: 1,
          explain: 'Sort by start so any overlap is with the last merged interval.',
        },
      ],
      progress: 1,
    },
  ],
}

export const pythonLessons: LessonModule[] = [pyCollections, pyParse, pyHeaps]
