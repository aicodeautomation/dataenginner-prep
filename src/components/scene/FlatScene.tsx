import { HUE } from './hue'
import { SceneBars } from './SceneBars'
import { SceneLegend } from './SceneLegend'
import type { SceneFrame } from './types'
import { FLOOR_D, FLOOR_W, TOKEN_D, TOKEN_W } from './types'
import './FlatScene.css'

const S = 8

function tagWidth(text: string | undefined) {
  return Math.max(30, (text?.length ?? 0) * 6.8 + 14)
}

function noteWidth(text: string) {
  return text.length * 6.6 + 22
}

/** Top-down renderer: floor units map straight to pixels. */
export function FlatScene({ frame, label }: { frame: SceneFrame; label: string }) {
  const th = TOKEN_D * S

  return (
    <div className="scene flat-scene">
      <svg viewBox={`0 0 ${FLOOR_W * S} ${FLOOR_D * S}`} role="img" aria-label={label}>
        <defs>
          <filter id="flat-shadow" x="-10%" y="-10%" width="120%" height="140%">
            <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#142226" floodOpacity="0.12" />
          </filter>
        </defs>

        {frame.boxes.map((box) => (
          <g
            key={box.id}
            className={`fs-box tone-${box.tone ?? 'default'} ${box.visible ? 'is-on' : 'is-off'}`}
          >
            <rect
              className="fs-box-bg"
              x={box.x * S}
              y={box.y * S}
              width={box.w * S}
              height={box.h * S}
              rx={14}
              filter="url(#flat-shadow)"
            />
            <text x={box.x * S + 14} y={box.y * S + 22} className="fs-box-label">
              {box.label}
            </text>
            {box.meter !== undefined ? (
              <g className="fs-meter">
                <rect
                  x={box.x * S + 12}
                  y={(box.y + box.h) * S - 16}
                  width={box.w * S - 24}
                  height={6}
                  rx={3}
                  className="fs-meter-track"
                />
                <rect
                  x={box.x * S + 12}
                  y={(box.y + box.h) * S - 16}
                  width={(box.w * S - 24) * Math.max(0, Math.min(1, box.meter))}
                  height={6}
                  rx={3}
                  className={box.meter >= 0.99 ? 'fs-meter-fill is-full' : 'fs-meter-fill'}
                />
              </g>
            ) : null}
            {box.sub ? (
              <text x={(box.x + box.w) * S - 14} y={box.y * S + 22} className="fs-box-sub" textAnchor="end">
                {box.sub}
              </text>
            ) : null}
          </g>
        ))}

        {frame.links.map((link) => {
          const [x1, y1] = [link.from[0] * S, link.from[1] * S]
          const [x2, y2] = [link.to[0] * S, link.to[1] * S]
          const mx = (x1 + x2) / 2
          const d = `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`
          return (
            <g key={link.id} className={`fs-link link-${link.style}`}>
              <path d={d} />
              {link.style === 'broken' ? (
                <text x={mx} y={(y1 + y2) / 2 + 5} textAnchor="middle" className="fs-break">
                  ✕
                </text>
              ) : null}
              {link.label ? (
                <text x={mx} y={(y1 + y2) / 2 - 8} textAnchor="middle" className="fs-link-label">
                  {link.label}
                </text>
              ) : null}
            </g>
          )
        })}

        {frame.tokens.map((token) => {
          const hue = HUE[token.hue]
          const filled = token.shape === 'filled'
          const tw = (token.w ?? TOKEN_W) * S
          return (
            <g
              key={token.id}
              className={`fs-token ${token.visible ? 'is-on' : 'is-off'} ${token.dim ? 'is-dim' : ''}`}
              style={{
                transform: `translate(${token.x * S - tw / 2}px, ${token.y * S - th / 2}px)`,
                transitionDelay: `${(token.order ?? 0) * 90}ms`,
              }}
            >
              <rect
                width={tw}
                height={th}
                rx={th / 2}
                fill={filled ? hue.base : '#ffffff'}
                stroke={filled ? hue.dark : hue.base}
                strokeWidth={filled ? 1 : 2}
              />
              <text
                x={tw / 2}
                y={th / 2 + 4.5}
                textAnchor="middle"
                className="fs-token-label"
                fill={filled ? '#ffffff' : hue.ink}
              >
                {token.label}
              </text>
              <g className={`fs-tag ${token.tag ? 'is-on' : 'is-off'}`}>
                <rect
                  x={tw - 1 - tagWidth(token.tag) / 2}
                  y={-11}
                  width={tagWidth(token.tag)}
                  height={18}
                  rx={9}
                  fill={hue.ink}
                />
                <text x={tw - 1} y={2} textAnchor="middle">
                  {token.tag ?? ''}
                </text>
              </g>
            </g>
          )
        })}

        {frame.joins.map((join) => (
          <g
            key={join.id}
            className="fs-join"
            style={{ transform: `translate(${join.x * S}px, ${join.y * S}px)` }}
          >
            <circle r={10} />
            <text y={4.5} textAnchor="middle">
              ⋈
            </text>
          </g>
        ))}

        {frame.notes.map((note) => {
          const w = noteWidth(note.text)
          const x = note.x * S - w / 2
          const y = note.y * S - 14
          return (
            <g key={note.id} className={`fs-note tone-${note.tone ?? 'default'}`}>
              {note.pointTo ? (
                <line x1={note.x * S} y1={note.y * S} x2={note.pointTo[0] * S} y2={note.pointTo[1] * S} />
              ) : null}
              <rect x={x} y={y} width={w} height={28} rx={14} />
              <text x={note.x * S} y={y + 18.5} textAnchor="middle">
                {note.text}
              </text>
            </g>
          )
        })}
      </svg>
      {frame.bars ? <SceneBars {...frame.bars} /> : null}
      {frame.legend ? <SceneLegend items={frame.legend} /> : null}
    </div>
  )
}
