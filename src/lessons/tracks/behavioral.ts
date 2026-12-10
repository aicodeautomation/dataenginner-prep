import { row } from '../../components/table/build'
import { tableVisual } from '../../components/table/tableVisual'
import type { TableFrame } from '../../components/table/types'
import type { LessonModule } from '../types'

/**
 * Behavioral. Ownership and production incidents were the two most named
 * behavioral themes in the study (Meta's ownership round, Netflix's culture
 * and bar-raiser rounds, Reddit's data incident questions).
 */

const ACCENT = 'var(--track-behavioral)'

const star = (filled: number, cells: string[][]) => ({
  id: 'star',
  title: 'STAR, with a data engineer’s numbers',
  columns: ['part', 'what you say', 'time'],
  rows: ['Situation', 'Task', 'Action', 'Result'].map((part, i) =>
    row(part, [part, cells[i]?.[0] ?? '…', cells[i]?.[1] ?? ''], { state: i < filled ? (i === filled - 1 ? 'new' : undefined) : 'dim' }),
  ),
})

const INCIDENT = [
  ['Revenue dashboard showed +38% overnight; finance flagged it at 9am.', '15 s'],
  ['I owned the orders pipeline, so I owned the fix and the follow-up.', '10 s'],
  ['Paused the publish, found a retried batch appended twice, re-ran the day with partition overwrite, told finance the corrected number by 11.', '60 s'],
  ['Fixed in 2 hours. Added a uniqueness check that fails the job. Zero repeats in 9 months.', '20 s'],
]

const incidentFrames: Record<string, TableFrame> = {
  blank: { tables: [star(0, INCIDENT)], note: { text: '"Tell me about a time bad data reached a stakeholder."' } },
  s: { tables: [star(2, INCIDENT)], note: { text: 'Situation and task: short, with the impact in a number.' } },
  a: {
    tables: [star(3, INCIDENT)],
    note: { text: 'Most of your time goes to Action, in the first person: what you did, in order.', tone: 'accent' },
  },
  r: {
    tables: [star(4, INCIDENT)],
    note: { text: 'Result: the measurable outcome and the change that stops it happening again.', tone: 'accent' },
  },
  bank: {
    tables: [
      {
        id: 'bank',
        title: 'your story bank: one story, several questions',
        columns: ['story', 'answers'],
        rows: [
          row('1', ['Duplicate revenue incident', 'bad data · ownership · on-call']),
          row('2', ['Pushed back on real-time', 'trade-off · saying no · cost']),
          row('3', ['Migrated 200 jobs to Airflow', 'leading a project · influence']),
          row('4', ['Missed a backfill deadline', 'failure · what you learned']),
        ],
      },
    ],
    note: { text: 'Four to six stories, each tagged to the questions it can answer.' },
  },
}

const behavioralIncident: LessonModule = {
  id: 'behavioral-incident',
  title: 'Ownership: the bad-data incident story',
  summary: 'The behavioral question every DE loop asks in some form. Tell it as STAR with numbers, spend most of it on what you did, and end on the guardrail you added.',
  topicGroupId: 'behavioral',
  level: 'basics',
  prereqs: ['quality-gate'],
  eyebrow: 'Behavioral',
  durationMin: 4,
  accent: ACCENT,
  Visual: tableVisual(incidentFrames, 'A STAR answer to a bad-data incident question, filled in part by part, then a story bank'),
  metrics: [{ id: 'time', label: 'Answer length' }],
  learn: [
    { text: 'Situation and task with the impact in a number', stepId: 'situation' },
    { text: 'Action in the first person, in order', stepId: 'action' },
    { text: 'Result plus the guardrail you added', stepId: 'result' },
    { text: 'A story bank that covers many questions', stepId: 'bank' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'blank',
      metrics: { time: '0 s' },
      title: 'Before we start',
      body: 'The prompt is on the stage. From the pipelines track, a fact you can use in the story:',
      quiz: [
        {
          prompt: 'What stops a duplicated batch from reaching the dashboard next time?',
          choices: ['A faster cluster', 'A uniqueness check that fails the job before publish', 'A longer retry timeout'],
          answer: 1,
          explain: 'A quality gate on the key fails the run before bad rows are published.',
        },
      ],
      progress: 0.12,
    },
    {
      id: 'situation',
      short: 'S and T',
      kind: 'technique',
      scene: 's',
      metrics: { time: '25 s' },
      title: 'Situation and task: 25 seconds, with a number',
      body: 'Say what broke, who noticed, and the size of it. Then your role: why it was yours to fix. Skip the company history.',
      progress: 0.3,
    },
    {
      id: 'action',
      short: 'Action',
      kind: 'technique',
      scene: 'a',
      metrics: { time: '85 s' },
      metricFocus: ['time'],
      callout: { kind: 'pitfall', text: '"We" hides what you did. Say "I", and credit others by name where they helped.' },
      title: 'Action: what you did, in order',
      body: 'Contain first (pause the publish), then diagnose, fix, and communicate. Interviewers listen for judgment: you stopped the bleeding before root-causing, and you told the stakeholder early.',
      progress: 0.5,
    },
    {
      id: 'result',
      short: 'Result',
      kind: 'result',
      scene: 'r',
      metrics: { time: '105 s' },
      title: 'Result: the outcome and the guardrail',
      body: 'End with numbers and with the change that prevents a repeat. That last line is what makes it an ownership story rather than a firefighting story.',
      progress: 0.7,
    },
    {
      id: 'bank',
      short: 'Story bank',
      kind: 'interview',
      metrics: { time: '≈ 2 min' },
      title: 'A story bank: four to six stories, many questions',
      body: 'Most behavioral rounds draw from the same themes: bad data, a trade-off, a conflict, a failure, leading without authority. Prepare a few stories and tag each with the questions it answers.',
      progress: 0.86,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'bank',
      metrics: { time: '≈ 2 min' },
      title: 'Check yourself',
      body: 'Pick before you look.',
      quiz: [
        {
          prompt: 'Where should most of a two-minute STAR answer go?',
          choices: ['Situation', 'Action', 'Result'],
          answer: 1,
          explain: 'Action is where your judgment shows. Keep situation short and the result crisp.',
        },
        {
          prompt: 'Which ending scores best for ownership?',
          choices: ['"Then it was fixed."', '"I added a check that fails the job, and it has not recurred in 9 months."', '"The other team should have caught it."'],
          answer: 1,
          explain: 'A measurable outcome plus a prevention step shows ownership; blame does the opposite.',
        },
      ],
      progress: 1,
    },
  ],
}

const TRADEOFF = [
  ['Marketing asked for a real-time conversion dashboard.', '15 s'],
  ['I had to decide what to build with two engineers for the quarter.', '10 s'],
  ['Asked what decisions it drives; priced streaming at $15K a month versus $1K for hourly; proposed hourly plus a 5-minute alert on checkout failures; wrote it up and got sign-off.', '60 s'],
  ['Shipped in 3 weeks instead of a quarter. Nobody asked for faster in a year.', '20 s'],
]

const tradeoffFrames: Record<string, TableFrame> = {
  blank: { tables: [star(0, TRADEOFF)], note: { text: '"Tell me about a time you disagreed with a stakeholder."' } },
  ask: {
    tables: [
      star(2, TRADEOFF),
      { id: 'q', title: 'questions you asked', columns: ['question'], rows: [row('1', ['What decision will this change?']), row('2', ['How fast does that decision happen?'])] },
    ],
    arrows: ['clarify'],
    note: { text: 'Disagreeing well starts with understanding the need behind the ask.' },
  },
  options: {
    tables: [
      star(3, TRADEOFF),
      {
        id: 'o',
        title: 'options you priced',
        columns: ['option', 'freshness', 'cost / month', 'time to build'],
        rows: [row('s', ['streaming', '1 min', '$15K', '1 quarter']), row('h', ['hourly + alert', '60 min', '$1K', '3 weeks'], { state: 'new', tag: 'chosen' })],
      },
    ],
    arrows: ['price it'],
    note: { text: 'Put the trade-off in numbers both sides can see.', tone: 'accent' },
  },
  result: {
    tables: [star(4, TRADEOFF)],
    note: { text: 'The outcome, and how the relationship ended up. Disagree and commit, or be shown right by data.', tone: 'accent' },
  },
}

const behavioralTradeoffs: LessonModule = {
  id: 'behavioral-tradeoffs',
  title: 'Trade-offs and disagreement: saying no with data',
  summary: 'Conflict and trade-off questions: clarify the need behind the ask, price the options in numbers, decide, and show the outcome and the relationship afterwards.',
  topicGroupId: 'behavioral',
  level: 'mechanics',
  prereqs: ['behavioral-incident'],
  eyebrow: 'Behavioral',
  durationMin: 4,
  accent: ACCENT,
  Visual: tableVisual(tradeoffFrames, 'A STAR answer to a disagreement question, with the questions asked and the options priced'),
  metrics: [{ id: 'time', label: 'Answer length' }],
  learn: [
    { text: 'Clarify the need behind the ask', stepId: 'ask' },
    { text: 'Price the options in numbers', stepId: 'options' },
    { text: 'Close with the outcome and the relationship', stepId: 'result' },
  ],
  steps: [
    {
      id: 'recall',
      short: 'Warm up',
      kind: 'recall',
      scene: 'blank',
      metrics: { time: '0 s' },
      title: 'Before we start',
      body: 'A conflict question. From the last lesson:',
      quiz: [
        {
          prompt: 'Which part of STAR should carry most of the answer?',
          choices: ['Situation', 'Action', 'Result'],
          answer: 1,
          explain: 'Action: what you did and why, in the first person.',
        },
      ],
      progress: 0.15,
    },
    {
      id: 'ask',
      short: 'Clarify',
      kind: 'technique',
      metrics: { time: '25 s' },
      title: 'Clarify the need before you push back',
      body: 'Strong answers show you asked what decision the request serves, before saying no. Often the real need is narrower than the ask: here, catching checkout failures fast.',
      progress: 0.4,
    },
    {
      id: 'options',
      short: 'Options',
      kind: 'technique',
      metrics: { time: '85 s' },
      metricFocus: ['time'],
      callout: { kind: 'interview', text: '"I priced both options and shared them, so the choice was about the business, not about me."' },
      title: 'Price the options, then decide together',
      body: 'Cost, freshness and time to build, side by side. A cheaper option that meets the real need, plus a narrow alert for the part that truly is urgent, turns a no into a yes-and.',
      progress: 0.65,
    },
    {
      id: 'result',
      short: 'Result',
      kind: 'result',
      metrics: { time: '105 s' },
      title: 'Result: the outcome and the relationship',
      body: 'Say what shipped, the numbers, and how the stakeholder felt afterwards. If you were overruled, say how you committed and what the data later showed.',
      progress: 0.85,
    },
    {
      id: 'check',
      short: 'Check',
      kind: 'check',
      scene: 'options',
      metrics: { time: '≈ 2 min' },
      title: 'Check yourself',
      body: 'Pick before you look.',
      quiz: [
        {
          prompt: 'A senior stakeholder insists on a design you think is wrong. Best story arc?',
          choices: ['You escalated until they backed down', 'You clarified the goal, showed options with data, and committed to the decision', 'You built it their way without comment'],
          answer: 1,
          explain: 'Interviewers look for curiosity, data, and the ability to disagree and commit.',
        },
      ],
      progress: 1,
    },
  ],
}

export const behavioralLessons: LessonModule[] = [behavioralIncident, behavioralTradeoffs]
