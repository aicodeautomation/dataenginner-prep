import { HUE } from './hue'
import { SceneBars } from './SceneBars'
import { SceneLegend } from './SceneLegend'
import type { SceneFrame } from './types'
import { FLOOR_D, FLOOR_W, TOKEN_D, TOKEN_W } from './types'
import './IsoScene.css'

const S = 5.4
const C = Math.cos(Math.PI / 6)
const SLAB = 12
const BLOCK = 10

/** Floor units to screen pixels, isometric. */
function iso(x: number, y: number): [number, number] {
  return [(x - y) * C * S, (x + y) * 0.5 * S]
}

function pts(points: [number, number][]) {
  return points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
}

const MIN_X = -FLOOR_D * C * S - 30
const WIDTH = (FLOOR_W + FLOOR_D) * C * S + 200
const MIN_Y = -70
const HEIGHT = (FLOOR_W + FLOOR_D) * 0.5 * S + 110

function pillWidth(text: string, size = 6.4) {
  return text.length * size + 20
}

/** Isometric renderer: boxes become slabs on a grid floor, rows become blocks. */
export function IsoScene({ frame, label }: { frame: SceneFrame; label: string }) {
  const hw = TOKEN_W / 2
  const hd = TOKEN_D / 2
  const top: [number, number][] = [iso(-hw, -hd), iso(hw, -hd), iso(hw, hd), iso(-hw, hd)].map(
    ([x, y]) => [x, y - BLOCK],
  )
  const down = (p: [number, number]): [number, number] => [p[0], p[1] + BLOCK]
  const faceLong = pts([top[3], top[2], down(top[2]), down(top[3])])
  const faceShort = pts([top[1], top[2], down(top[2]), down(top[1])])

  const grid: string[] = []
  for (let x = 0; x <= FLOOR_W; x += 4) {
    const [a, b] = [iso(x, 0), iso(x, FLOOR_D)]
    grid.push(`M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`)
  }
  for (let y = 0; y <= FLOOR_D; y += 4) {
    const [a, b] = [iso(0, y), iso(FLOOR_W, y)]
    grid.push(`M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`)
  }

  const boxes = [...frame.boxes].sort((a, b) => a.x + a.y - (b.x + b.y))
  const tokens = [...frame.tokens].sort((a, b) => a.x + a.y - (b.x + b.y))

  return (
    <div className="scene iso-scene">
      <svg viewBox={`${MIN_X} ${MIN_Y} ${WIDTH} ${HEIGHT}`} role="img" aria-label={label}>
        <defs>
          <radialGradient id="iso-fade" cx="50%" cy="50%" r="60%">
            <stop offset="55%" stopColor="#fff" stopOpacity="1" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="iso-grid-mask">
            <rect x={MIN_X} y={MIN_Y} width={WIDTH} height={HEIGHT} fill="url(#iso-fade)" />
          </mask>
        </defs>

        <path className="iso-grid" d={grid.join('')} mask="url(#iso-grid-mask)" />

        {boxes.map((box) => {
          const corners: [number, number][] = [
            iso(box.x, box.y),
            iso(box.x + box.w, box.y),
            iso(box.x + box.w, box.y + box.h),
            iso(box.x, box.y + box.h),
          ]
          const [, b, c, d] = corners
          const sideLong = pts([d, c, [c[0], c[1] + SLAB], [d[0], d[1] + SLAB]])
          const sideShort = pts([b, c, [c[0], c[1] + SLAB], [b[0], b[1] + SLAB]])
          const shadow = pts(corners.map(([x, y]) => [x + 10, y + SLAB + 10]))
          const text = box.sub ? `${box.label} · ${box.sub}` : box.label
          const [lx, ly] = iso(box.x + box.w, box.y)
          const lw = pillWidth(text, 6.6)
          return (
            <g
              key={box.id}
              className={`iso-box tone-${box.tone ?? 'default'} ${box.visible ? 'is-on' : 'is-off'}`}
            >
              <polygon className="iso-box-shadow" points={shadow} />
              <polygon className="iso-box-side-long" points={sideLong} />
              <polygon className="iso-box-side-short" points={sideShort} />
              <polygon className="iso-box-top" points={pts(corners)} />
              <g className="iso-box-label" transform={`translate(${lx + lw / 2 + 14}, ${ly + 4})`}>
                <line x1={-lw / 2} y1={0} x2={-lw / 2 - 12} y2={-2} />
                <rect x={-lw / 2} y={-12} width={lw} height={26} rx={13} />
                <text y={5} textAnchor="middle">
                  {text}
                </text>
              </g>
            </g>
          )
        })}

        {frame.links.map((link) => {
          const [x1, y1] = iso(...link.from)
          const [x2, y2] = iso(...link.to)
          const mx = (x1 + x2) / 2
          const my = Math.min(y1, y2) - 46
          return (
            <g key={link.id} className={`iso-link link-${link.style}`}>
              <path d={`M ${x1} ${y1 - 4} Q ${mx} ${my} ${x2} ${y2 - 4}`} />
              {link.style === 'broken' ? (
                <text x={mx} y={(y1 + y2) / 2 - 14} textAnchor="middle" className="iso-break">
                  ✕
                </text>
              ) : null}
              {link.label ? (
                <text x={mx} y={my + 10} textAnchor="middle" className="iso-link-label">
                  {link.label}
                </text>
              ) : null}
            </g>
          )
        })}

        {tokens.map((token) => {
          const hue = HUE[token.hue]
          const filled = token.shape === 'filled'
          const [sx, sy] = iso(token.x, token.y)
          // Lay the label flat on the block's top face.
          const [tx, ty] = [0, -BLOCK]
          const tagW = 34
          return (
            <g
              key={token.id}
              className={`iso-token ${token.visible ? 'is-on' : 'is-off'} ${token.dim ? 'is-dim' : ''}`}
              style={{
                transform: `translate(${sx}px, ${sy}px)`,
                transitionDelay: `${(token.order ?? 0) * 90}ms`,
              }}
            >
              <polygon points={faceLong} fill={filled ? hue.dark : '#dfe7ea'} />
              <polygon points={faceShort} fill={filled ? hue.ink : '#c7d3d8'} />
              <polygon
                points={pts(top)}
                fill={filled ? hue.base : '#ffffff'}
                stroke={filled ? hue.dark : hue.base}
                strokeWidth={filled ? 0.8 : 2}
                strokeLinejoin="round"
              />
              <text
                className="iso-token-label"
                transform={`matrix(${C} 0.5 ${-C} 0.5 ${tx} ${ty})`}
                x={0}
                y={3.4}
                textAnchor="middle"
                fill={filled ? '#ffffff' : hue.ink}
              >
                {token.label}
              </text>
              <g
                className={`iso-tag ${token.tag ? 'is-on' : 'is-off'}`}
                transform={`translate(${iso(hw, -hd)[0]}, ${iso(hw, -hd)[1] - BLOCK - 12})`}
              >
                <rect x={-tagW / 2} y={-9} width={tagW} height={18} rx={9} fill={hue.ink} />
                <text y={4} textAnchor="middle">
                  {token.tag ?? ''}
                </text>
              </g>
            </g>
          )
        })}

        {frame.joins.map((join) => {
          const [x, y] = iso(join.x, join.y)
          return (
            <g key={join.id} className="iso-join" style={{ transform: `translate(${x}px, ${y - BLOCK - 4}px)` }}>
              <circle r={10} />
              <text y={4.5} textAnchor="middle">
                ⋈
              </text>
            </g>
          )
        })}

        {frame.notes.map((note) => {
          const [x, y] = iso(note.x, note.y)
          const w = pillWidth(note.text)
          const lift = 34
          return (
            <g key={note.id} className={`iso-note tone-${note.tone ?? 'default'}`}>
              {note.pointTo ? (
                <line x1={x} y1={y - lift} x2={iso(...note.pointTo)[0]} y2={iso(...note.pointTo)[1] - 6} />
              ) : (
                <line x1={x} y1={y - lift + 12} x2={x} y2={y} />
              )}
              <rect x={x - w / 2} y={y - lift - 14} width={w} height={28} rx={14} />
              <text x={x} y={y - lift + 4.5} textAnchor="middle">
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
