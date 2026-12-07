import type { LessonVisualProps } from '../types'
import './Visual.css'

type Packet = {
  id: string
  lane: number
  label: string
  hot: boolean
}

const CAPTIONS = [
  'Key A is most of the rows',
  'The shuffle parks every A on one task',
  'Salt splits A across the lanes',
  'Join on the key plus the salt',
]

function packetsFor(stepIndex: number): Packet[] {
  if (stepIndex <= 0) {
    return [
      { id: 'a1', lane: 0, label: 'A', hot: true },
      { id: 'a2', lane: 1, label: 'A', hot: true },
      { id: 'b1', lane: 1, label: 'B', hot: false },
      { id: 'a3', lane: 2, label: 'A', hot: true },
      { id: 'a4', lane: 3, label: 'A', hot: true },
    ]
  }
  if (stepIndex === 1) {
    return [
      { id: 'a1', lane: 0, label: 'A', hot: true },
      { id: 'a2', lane: 0, label: 'A', hot: true },
      { id: 'a3', lane: 0, label: 'A', hot: true },
      { id: 'a4', lane: 0, label: 'A', hot: true },
      { id: 'b1', lane: 2, label: 'B', hot: false },
    ]
  }
  const joined = stepIndex >= 3
  return [
    { id: 'a1', lane: 0, label: joined ? 'A#0 joined' : 'A#0', hot: true },
    { id: 'a2', lane: 1, label: joined ? 'A#1 joined' : 'A#1', hot: true },
    { id: 'a3', lane: 2, label: joined ? 'A#2 joined' : 'A#2', hot: true },
    { id: 'b1', lane: 2, label: joined ? 'B joined' : 'B', hot: false },
    { id: 'a4', lane: 3, label: joined ? 'A#3 joined' : 'A#3', hot: true },
  ]
}

export function SkewSaltVisual({ stepIndex, playing }: LessonVisualProps) {
  const packets = packetsFor(stepIndex)

  return (
    <div className={`skew-visual phase-${stepIndex} ${playing ? 'playing' : ''}`}>
      <p className="skew-caption">{CAPTIONS[stepIndex] ?? CAPTIONS[0]}</p>
      <div className="skew-lanes">
        {[0, 1, 2, 3].map((lane) => {
          const lanePackets = packets.filter((packet) => packet.lane === lane)
          const hotLane = stepIndex === 1 && lane === 0
          return (
            <div key={lane} className={`skew-lane ${hotLane ? 'hot' : ''}`}>
              <span className="lane-label">
                P{lane}
                {hotLane ? <em>skew</em> : null}
              </span>
              {lanePackets.map((packet) => (
                <span key={packet.id} className={`skew-packet ${packet.hot ? 'hot' : 'cold'}`}>
                  {packet.label}
                </span>
              ))}
            </div>
          )
        })}
      </div>
      {stepIndex >= 3 ? <p className="skew-note">Drop salt after the match. Downstream rows look unsalted.</p> : null}
    </div>
  )
}
