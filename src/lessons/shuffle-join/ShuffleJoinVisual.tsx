import type { ReactNode } from 'react'
import { FLOW_TITLES } from '../flowTitles'
import type { LessonVisualProps } from '../types'
import './ShuffleJoinVisual.css'

type Partition = 'P0' | 'P1'
type Reducer = 'R0' | 'R1'

type Packet = {
  id: string
  key: '7' | '42'
  label: string
  side: 'order' | 'customer'
  start: Partition
  reducer: Reducer
}

const PACKETS: Packet[] = [
  { id: 'o42', key: '42', label: 'order 42', side: 'order', start: 'P0', reducer: 'R1' },
  { id: 'o42b', key: '42', label: 'order 42b', side: 'order', start: 'P0', reducer: 'R1' },
  { id: 'o7', key: '7', label: 'order 7', side: 'order', start: 'P1', reducer: 'R0' },
  { id: 'c7', key: '7', label: 'cust 7', side: 'customer', start: 'P0', reducer: 'R0' },
  { id: 'c42', key: '42', label: 'cust 42', side: 'customer', start: 'P1', reducer: 'R1' },
]

type Pair = {
  id: string
  label: string
  reducer: Reducer
  partition: Partition
}

const PAIRS: Pair[] = [
  { id: 'p7', label: 'order 7 ⋈ cust 7', reducer: 'R0', partition: 'P1' },
  { id: 'p42', label: 'order 42 ⋈ cust 42', reducer: 'R1', partition: 'P0' },
  { id: 'p42b', label: 'order 42b ⋈ cust 42', reducer: 'R1', partition: 'P0' },
]

type Motion = 'none' | 'pulse-tags' | 'travel' | 'duplicate'

type SceneBase = {
  id: string
  beams: 'none' | 'dotted' | 'solid' | 'from-card'
  motion: Motion
  caption?: string
  footer?: string
}

type ShuffleScene = SceneBase & {
  flowId: 'shuffle'
  hold: 'split' | 'tagged' | 'reducers' | 'pairs'
}

type BroadcastScene = SceneBase & {
  flowId: 'broadcast'
  hold: 'orders' | 'copied' | 'local-pairs' | 'broadcast-pairs'
}

type Scene = ShuffleScene | BroadcastScene

const SCENES: Record<string, Scene> = {
  local: {
    id: 'local',
    flowId: 'shuffle',
    hold: 'split',
    beams: 'none',
    motion: 'none',
    caption: 'key 42 is split across P0 and P1',
  },
  hash: {
    id: 'hash',
    flowId: 'shuffle',
    hold: 'tagged',
    beams: 'dotted',
    motion: 'pulse-tags',
  },
  exchange: {
    id: 'exchange',
    flowId: 'shuffle',
    hold: 'reducers',
    beams: 'solid',
    motion: 'travel',
  },
  reduce: {
    id: 'reduce',
    flowId: 'shuffle',
    hold: 'pairs',
    beams: 'solid',
    motion: 'none',
  },
  small: {
    id: 'small',
    flowId: 'broadcast',
    hold: 'orders',
    beams: 'none',
    motion: 'none',
  },
  copy: {
    id: 'copy',
    flowId: 'broadcast',
    hold: 'copied',
    beams: 'from-card',
    motion: 'duplicate',
  },
  'local-join': {
    id: 'local-join',
    flowId: 'broadcast',
    hold: 'local-pairs',
    beams: 'none',
    motion: 'none',
  },
  'same-output': {
    id: 'same-output',
    flowId: 'broadcast',
    hold: 'broadcast-pairs',
    beams: 'none',
    motion: 'none',
    footer: 'Orders stayed on P0 and P1',
  },
}

function sceneFor(stepId: string | undefined, flowId: string | undefined): Scene {
  const named = stepId ? SCENES[stepId] : undefined
  if (named && (flowId === undefined || named.flowId === flowId)) return named
  const fallback = Object.values(SCENES).find((scene) => scene.flowId === flowId)
  return fallback ?? SCENES.local
}

function PacketView({
  packet,
  tags,
  copied = false,
}: {
  packet: Packet
  tags: boolean
  copied?: boolean
}) {
  return (
    <div className={`packet key-${packet.key}${copied ? ' copied-packet' : ''}`}>
      <span>{packet.label}</span>
      {tags ? <span className="packet-tag">{packet.reducer}</span> : null}
    </div>
  )
}

function Lane({
  label,
  filled,
  packets,
  tags,
  copied = false,
}: {
  label: string
  filled: boolean
  packets: Packet[]
  tags: boolean
  copied?: boolean
}) {
  return (
    <div className={filled ? 'lane' : 'lane shell'}>
      <span className="lane-label">{label}</span>
      {filled
        ? packets.map((packet) => (
            <PacketView key={`${label}-${packet.id}`} packet={packet} tags={tags} copied={copied} />
          ))
        : null}
    </div>
  )
}

function SplitBoard() {
  return (
    <div className="split-board">
      {(['order', 'customer'] as const).map((side) => (
        <section key={side} className="lane-col">
          <h3>{side === 'order' ? 'Orders' : 'Customers'}</h3>
          <div className="lanes">
            {(['P0', 'P1'] as const).map((partition) => (
              <Lane
                key={partition}
                label={partition}
                filled
                tags={false}
                packets={PACKETS.filter((packet) => packet.side === side && packet.start === partition)}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

function ShuffleBoard({ scene }: { scene: ShuffleScene }) {
  const atStart = scene.hold === 'tagged'
  const atReducers = scene.hold === 'reducers'
  return (
    <div className="shuffle-board">
      <section className="lane-col">
        <h3>Start partitions</h3>
        {(['order', 'customer'] as const).map((side) => (
          <div key={side} className="start-group">
            <h4>{side === 'order' ? 'Orders' : 'Customers'}</h4>
            <div className="lanes">
              {(['P0', 'P1'] as const).map((partition) => (
                <Lane
                  key={partition}
                  label={partition}
                  filled={atStart}
                  tags={atStart}
                  packets={PACKETS.filter((packet) => packet.side === side && packet.start === partition)}
                />
              ))}
            </div>
          </div>
        ))}
      </section>
      <div className="shuffle-mid" aria-hidden="true">
        <div className="beam beam-a" />
        <div className="beam beam-b" />
        <div className="beam beam-c" />
      </div>
      <section className="lane-col reducers">
        <h3>{scene.hold === 'pairs' ? 'Joined output' : 'Reducers'}</h3>
        <div className="lanes">
          {scene.hold === 'pairs'
            ? (['R0', 'R1'] as const).map((reducer) => (
                <div key={reducer} className="lane result">
                  <span className="lane-label">{reducer === 'R0' ? 'key 7' : 'key 42'}</span>
                  {PAIRS.filter((pair) => pair.reducer === reducer).map((pair) => (
                    <div key={pair.id} className="packet joined">
                      {pair.label}
                    </div>
                  ))}
                </div>
              ))
            : (['R0', 'R1'] as const).map((reducer) => (
                <Lane
                  key={reducer}
                  label={reducer}
                  filled={atReducers}
                  tags={atReducers}
                  packets={PACKETS.filter((packet) => packet.reducer === reducer)}
                />
              ))}
        </div>
      </section>
    </div>
  )
}

function OrderPartition({ partition, scene }: { partition: Partition; scene: BroadcastScene }) {
  const orders = PACKETS.filter((packet) => packet.side === 'order' && packet.start === partition)
  const customers = PACKETS.filter((packet) => packet.side === 'customer')
  const orderKeys = new Set(orders.map((packet) => packet.key))
  const unused = customers.filter((packet) => !orderKeys.has(packet.key))
  const pairs = PAIRS.filter((pair) => pair.partition === partition)
  const showOrders = scene.hold === 'orders' || scene.hold === 'copied'

  return (
    <div className="lane">
      <span className="lane-label">{partition}</span>
      {showOrders
        ? orders.map((packet) => <PacketView key={packet.id} packet={packet} tags={false} />)
        : null}
      {scene.hold === 'copied'
        ? customers.map((packet) => (
            <PacketView key={packet.id} packet={packet} tags={false} copied />
          ))
        : null}
      {scene.hold === 'local-pairs' || scene.hold === 'broadcast-pairs'
        ? pairs.map((pair) => (
            <div key={pair.id} className="packet joined">
              {pair.label}
            </div>
          ))
        : null}
      {scene.hold === 'local-pairs'
        ? unused.map((packet) => (
            <div key={packet.id} className={`packet unused key-${packet.key}`}>
              <span>{packet.label}</span>
              <span className="unused-note">no local order</span>
            </div>
          ))
        : null}
    </div>
  )
}

function BroadcastBoard({ scene }: { scene: BroadcastScene }) {
  const showBeams = scene.beams === 'from-card'
  return (
    <div className={showBeams ? 'broadcast-board has-beams' : 'broadcast-board'}>
      <article className={scene.hold === 'orders' || scene.hold === 'copied' ? 'customer-card' : 'customer-card spent'}>
        <h3>customers · 2 rows</h3>
        {PACKETS.filter((packet) => packet.side === 'customer').map((packet) => (
          <PacketView key={packet.id} packet={packet} tags={false} />
        ))}
      </article>
      {showBeams ? (
        <div className="shuffle-mid" aria-hidden="true">
          <div className="beam beam-a" />
          <div className="beam beam-b" />
        </div>
      ) : null}
      <section className="lane-col">
        <h3>Order partitions</h3>
        <div className="lanes">
          {(['P0', 'P1'] as const).map((partition) => (
            <OrderPartition key={partition} partition={partition} scene={scene} />
          ))}
        </div>
      </section>
    </div>
  )
}

export function ShuffleJoinVisual({ stepId, flowId, playing }: LessonVisualProps) {
  const scene = sceneFor(stepId, flowId)
  const motion = playing ? scene.motion : 'none'
  const title = FLOW_TITLES[scene.flowId]
  let board: ReactNode
  if (scene.flowId === 'broadcast') board = <BroadcastBoard scene={scene} />
  else if (scene.hold === 'split') board = <SplitBoard />
  else board = <ShuffleBoard scene={scene} />

  return (
    <div
      key={scene.flowId}
      className={`shuffle-visual layout-${scene.flowId} hold-${scene.hold} motion-${motion} beams-${scene.beams}`}
      data-scene={scene.id}
      data-flow={scene.flowId}
    >
      <p className="stage-heading">{title}</p>
      {board}
      {scene.caption ? <p className="stage-caption">{scene.caption}</p> : null}
      {scene.footer ? <p className="stage-footer">{scene.footer}</p> : null}
    </div>
  )
}
