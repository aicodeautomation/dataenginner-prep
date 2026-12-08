import type { LessonVisualProps } from '../types'
import './SqlWindowsVisual.css'

type RankCol = 'rn' | 'rank' | 'dense'

type Row = {
  id: string
  region: 'West' | 'East'
  amount: number
  rn: string
  rank: string
  dense: string
}

const ROWS: Row[] = [
  { id: 'w2', region: 'West', amount: 55, rn: '1', rank: '1', dense: '1' },
  { id: 'w3', region: 'West', amount: 55, rn: '2', rank: '1', dense: '1' },
  { id: 'w1', region: 'West', amount: 40, rn: '3', rank: '3', dense: '2' },
  { id: 'e2', region: 'East', amount: 70, rn: '1', rank: '1', dense: '1' },
  { id: 'e1', region: 'East', amount: 30, rn: '2', rank: '2', dense: '2' },
]

const RANK_COLS: RankCol[] = ['rn', 'rank', 'dense']
const BLANK = '—'

type Scene = {
  id: string
  ranks: boolean
  filled: RankCol[]
  underline: RankCol | null
  tieNote: boolean
  marks: Partial<Record<string, Partial<Record<RankCol, string>>>>
  eastCaption: string | null
  bands: boolean
}

const SCENES: Scene[] = [
  {
    id: 'scan',
    ranks: false,
    filled: [],
    underline: null,
    tieNote: false,
    marks: {},
    eastCaption: null,
    bands: false,
  },
  {
    id: 'partition',
    ranks: true,
    filled: [],
    underline: null,
    tieNote: false,
    marks: {},
    eastCaption: null,
    bands: true,
  },
  {
    id: 'row-number',
    ranks: true,
    filled: ['rn'],
    underline: 'rn',
    tieNote: true,
    marks: {},
    eastCaption: null,
    bands: true,
  },
  {
    id: 'rank',
    ranks: true,
    filled: ['rn', 'rank'],
    underline: 'rank',
    tieNote: false,
    marks: {
      w3: { rank: 'differs' },
      w1: { rank: 'skipped' },
    },
    eastCaption: null,
    bands: true,
  },
  {
    id: 'dense',
    ranks: true,
    filled: ['rn', 'rank', 'dense'],
    underline: 'dense',
    tieNote: false,
    marks: {
      w3: { rn: 'differs' },
      w1: { dense: 'differs' },
    },
    eastCaption: 'no tie, the three columns match',
    bands: true,
  },
]

function sceneFor(stepIndex: number, stepId: string | undefined): Scene {
  if (stepId) {
    const match = SCENES.find((scene) => scene.id === stepId)
    if (match) return match
  }
  return SCENES[stepIndex] ?? SCENES[0]
}

function DataRow({ row, scene }: { row: Row; scene: Scene }) {
  return (
    <div className="sql-row" role="row">
      <span role="cell">{row.id}</span>
      <span role="cell">{row.region}</span>
      <span className="amount" role="cell">
        {row.amount}
      </span>
      {scene.ranks
        ? RANK_COLS.map((col) => {
            const filled = scene.filled.includes(col)
            const mark = filled ? scene.marks[row.id]?.[col] : undefined
            return (
              <span key={col} className="rank-cell" role="cell" data-row={row.id} data-col={col}>
                <span className={filled ? 'digit filled' : 'digit empty'}>{filled ? row[col] : BLANK}</span>
                {mark ? <span className="cell-mark">{mark}</span> : null}
              </span>
            )
          })
        : null}
    </div>
  )
}

function RegionBlock({ region, scene }: { region: Row['region']; scene: Scene }) {
  const rows = ROWS.filter((row) => row.region === region)
  const tieIds = region === 'West' ? ['w2', 'w3'] : []
  const tieRows = rows.filter((row) => tieIds.includes(row.id))
  const rest = rows.filter((row) => !tieIds.includes(row.id))

  return (
    <div className={scene.bands ? `region-block band ${region.toLowerCase()}` : 'region-block'}>
      {scene.bands ? <p className="band-label">{region}</p> : null}
      {tieRows.length > 0 ? (
        <div className="tie-group">
          <p className="tie-caption">
            <span className="tie-label">tie</span>
            {scene.tieNote ? <span className="tie-note">id breaks the tie</span> : null}
          </p>
          {tieRows.map((row) => (
            <DataRow key={row.id} row={row} scene={scene} />
          ))}
        </div>
      ) : null}
      {rest.map((row) => (
        <DataRow key={row.id} row={row} scene={scene} />
      ))}
      {region === 'East' && scene.eastCaption ? <p className="east-caption">{scene.eastCaption}</p> : null}
    </div>
  )
}

export function SqlWindowsVisual({ stepIndex, stepId, playing }: LessonVisualProps) {
  const scene = sceneFor(stepIndex, stepId)
  const pulse = Boolean(playing && scene.underline)

  return (
    <div className={pulse ? 'sql-visual motion-pulse' : 'sql-visual'} data-scene={scene.id}>
      {scene.ranks ? <p className="rank-legend">ROW_NUMBER · RANK · DENSE_RANK</p> : null}
      <div className="sql-scroll">
        <div className={scene.ranks ? 'sql-table ranks' : 'sql-table'} role="table" aria-label="Orders ranked inside each region">
          <div className="sql-head" role="row">
            <span role="columnheader">id</span>
            <span role="columnheader">region</span>
            <span role="columnheader">amount</span>
            {scene.ranks
              ? RANK_COLS.map((col) => (
                  <span
                    key={col}
                    role="columnheader"
                    className={scene.underline === col ? 'rank-head underline' : 'rank-head'}
                  >
                    {col}
                  </span>
                ))
              : null}
          </div>
          <RegionBlock region="West" scene={scene} />
          <RegionBlock region="East" scene={scene} />
        </div>
      </div>
    </div>
  )
}

SqlWindowsVisual.scenes = SCENES.map((scene) => scene.id)
