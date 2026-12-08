import type { CSSProperties } from 'react'
import type { LessonVisualProps } from '../types'
import './Visual.css'

type Line = {
  id: string
  orderId: string
  lineNbr: string
  name: string
  segment: string
  customerId: string
  customerSk: string
  sku: string
  productSk: string
  qty: string
  amount: string
  discount: string
  orderLineSk: string
}

const LINES: Line[] = [
  {
    id: 'l1',
    orderId: '100',
    lineNbr: '1',
    name: 'Maya',
    segment: 'growth',
    customerId: 'c9',
    customerSk: '501',
    sku: 'Mug',
    productSk: '11',
    qty: '2',
    amount: '20',
    discount: '5',
    orderLineSk: '101',
  },
  {
    id: 'l2',
    orderId: '100',
    lineNbr: '2',
    name: 'Maya',
    segment: 'growth',
    customerId: 'c9',
    customerSk: '501',
    sku: 'Tray',
    productSk: '12',
    qty: '1',
    amount: '15',
    discount: '5',
    orderLineSk: '102',
  },
  {
    id: 'l3',
    orderId: '101',
    lineNbr: '1',
    name: 'Luis',
    segment: 'core',
    customerId: 'c4',
    customerSk: '502',
    sku: 'Mug',
    productSk: '11',
    qty: '4',
    amount: '40',
    discount: '0',
    orderLineSk: '103',
  },
]

const CUSTOMERS = [
  { sk: '501', name: 'Maya', segment: 'growth', customerId: 'c9' },
  { sk: '502', name: 'Luis', segment: 'core', customerId: 'c4' },
]

const PRODUCTS = [
  { sk: '11', name: 'Mug' },
  { sk: '12', name: 'Tray' },
]

type ColId =
  | 'orderId'
  | 'lineNbr'
  | 'name'
  | 'segment'
  | 'sku'
  | 'qty'
  | 'amount'
  | 'discount'
  | 'customerSk'
  | 'productSk'
  | 'orderLineSk'

const COLUMNS: Record<ColId, { header: string; value: (line: Line) => string; copy?: (line: Line) => boolean }> = {
  orderId: { header: 'order_id', value: (line) => line.orderId },
  lineNbr: { header: 'line_nbr', value: (line) => line.lineNbr },
  name: { header: 'customer_name', value: (line) => line.name, copy: (line) => line.name === 'Maya' },
  segment: { header: 'segment', value: (line) => line.segment, copy: (line) => line.segment === 'growth' },
  sku: { header: 'sku', value: (line) => line.sku },
  qty: { header: 'quantity', value: (line) => line.qty },
  amount: { header: 'amount', value: (line) => line.amount },
  discount: {
    header: 'order_discount',
    value: (line) => line.discount,
    copy: (line) => line.discount === '5',
  },
  customerSk: { header: 'customer_sk', value: (line) => line.customerSk },
  productSk: { header: 'product_sk', value: (line) => line.productSk },
  orderLineSk: { header: 'order_line_sk', value: (line) => line.orderLineSk },
}

const WIDE: ColId[] = ['orderId', 'lineNbr', 'name', 'segment', 'sku', 'qty', 'amount', 'discount']
const PEELED: ColId[] = ['orderId', 'lineNbr', 'customerSk', 'productSk', 'qty', 'amount', 'discount']
const FACT: ColId[] = ['orderLineSk', 'orderId', 'customerSk', 'productSk', 'qty', 'amount']

type Scene = {
  id: string
  kind: 'table' | 'star'
  columns: ColId[]
  copied: boolean
  grain: boolean
  measures: boolean
  dims: boolean
  blankKeys: boolean
  chips: boolean
  joins: boolean
  totals: boolean
  ghost: boolean
  lift: boolean
  doubled: boolean
}

const SCENES: Scene[] = [
  {
    id: 'wide',
    kind: 'table',
    columns: WIDE,
    copied: true,
    grain: false,
    measures: false,
    dims: false,
    blankKeys: false,
    chips: false,
    joins: false,
    totals: false,
    ghost: false,
    lift: false,
    doubled: false,
  },
  {
    id: 'grain',
    kind: 'table',
    columns: WIDE,
    copied: true,
    grain: true,
    measures: true,
    dims: false,
    blankKeys: false,
    chips: false,
    joins: false,
    totals: false,
    ghost: false,
    lift: false,
    doubled: false,
  },
  {
    id: 'peel',
    kind: 'table',
    columns: PEELED,
    copied: true,
    grain: false,
    measures: false,
    dims: true,
    blankKeys: true,
    chips: false,
    joins: false,
    totals: false,
    ghost: false,
    lift: true,
    doubled: false,
  },
  {
    id: 'fact',
    kind: 'star',
    columns: FACT,
    copied: false,
    grain: false,
    measures: false,
    dims: true,
    blankKeys: false,
    chips: true,
    joins: false,
    totals: false,
    ghost: false,
    lift: false,
    doubled: false,
  },
  {
    id: 'join',
    kind: 'star',
    columns: FACT,
    copied: false,
    grain: false,
    measures: false,
    dims: true,
    blankKeys: false,
    chips: true,
    joins: true,
    totals: true,
    ghost: false,
    lift: false,
    doubled: false,
  },
  {
    id: 'trap',
    kind: 'star',
    columns: [...FACT, 'discount'],
    copied: true,
    grain: false,
    measures: false,
    dims: true,
    blankKeys: false,
    chips: true,
    joins: true,
    totals: true,
    ghost: true,
    lift: false,
    doubled: true,
  },
]

function sceneFor(stepIndex: number, stepId: string | undefined): Scene {
  if (stepId) {
    const match = SCENES.find((scene) => scene.id === stepId)
    if (match) return match
  }
  return SCENES[stepIndex] ?? SCENES[0]
}

function gridStyle(count: number): CSSProperties {
  return { gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }
}

function HeaderText({ header }: { header: string }) {
  const parts = header.split('_')
  return parts.map((part, index) => (
    <span key={`${part}-${index}`}>
      {part}
      {index < parts.length - 1 ? (
        <>
          _<wbr />
        </>
      ) : null}
    </span>
  ))
}

function shownValue(scene: Scene, col: ColId, line: Line): string {
  if (scene.blankKeys && (col === 'customerSk' || col === 'productSk')) return ''
  return COLUMNS[col].value(line)
}

function headerNote(scene: Scene, col: ColId): string | null {
  if (scene.grain && (col === 'orderId' || col === 'lineNbr')) return 'grain'
  if (scene.measures && (col === 'qty' || col === 'amount')) return 'line measure'
  if (scene.ghost && col === 'discount') return 'copied'
  return null
}

function orderIds(): string[] {
  const ids: string[] = []
  for (const line of LINES) {
    if (!ids.includes(line.orderId)) ids.push(line.orderId)
  }
  return ids
}

function orderDiscount(orderId: string): string {
  return LINES.find((line) => line.orderId === orderId)?.discount ?? ''
}

function summedDiscount(orderId: string): number {
  return LINES.filter((line) => line.orderId === orderId).reduce((sum, line) => sum + Number(line.discount), 0)
}

function segmentRevenue(segment: string): number {
  return LINES.filter((line) => line.segment === segment).reduce((sum, line) => sum + Number(line.amount), 0)
}

function LineTable({ scene }: { scene: Scene }) {
  const style = gridStyle(scene.columns.length)
  return (
    <div className="line-scroll">
      <div
        className="line-table"
        role="table"
        aria-label={scene.kind === 'star' ? 'fact_order_line' : 'order_lines_wide'}
      >
        <div className="line-row head" role="row" style={style}>
          {scene.columns.map((col) => {
            const note = headerNote(scene, col)
            const grain = scene.grain && (col === 'orderId' || col === 'lineNbr')
            const ghost = scene.ghost && col === 'discount'
            return (
              <span
                key={col}
                role="columnheader"
                data-header={col}
                className={['head-cell', grain ? 'in-grain' : '', ghost ? 'ghost' : ''].filter(Boolean).join(' ')}
              >
                <HeaderText header={COLUMNS[col].header} />
                {note ? <span className="col-note">{note}</span> : null}
              </span>
            )
          })}
        </div>
        {LINES.map((line) => (
          <div key={line.id} className="line-row" role="row" style={style}>
            {scene.columns.map((col) => {
              const shown = shownValue(scene, col, line)
              const copied = scene.copied && Boolean(COLUMNS[col].copy?.(line)) && shown !== ''
              const ghost = scene.ghost && col === 'discount'
              return (
                <span
                  key={col}
                  role="cell"
                  data-line={line.id}
                  data-col={col}
                  data-value={shown}
                  className={['cell', copied ? 'is-copied' : '', ghost ? 'ghost' : '', shown === '' ? 'key-slot' : '']
                    .filter(Boolean)
                    .join(' ')}
                >
                  <span>{shown}</span>
                  {copied ? <span className="copy-note">copied</span> : null}
                  {scene.joins && col === 'customerSk' ? <span className="seg-label">{line.segment}</span> : null}
                </span>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}

function CustomerCard() {
  return (
    <article className="dim-card customer">
      <h3>dim_customer</h3>
      {CUSTOMERS.map((customer) => (
        <p key={customer.sk}>
          <strong>sk {customer.sk}</strong> {customer.name}, {customer.segment}, {customer.customerId}
        </p>
      ))}
    </article>
  )
}

function ProductCard() {
  return (
    <article className="dim-card product">
      <h3>dim_product</h3>
      {PRODUCTS.map((product) => (
        <p key={product.sk}>
          <strong>sk {product.sk}</strong> {product.name}
        </p>
      ))}
    </article>
  )
}

function DiscountChips() {
  return (
    <div className="discount-chips">
      {orderIds().map((orderId) => (
        <p key={orderId} className="chip">
          order {orderId} · {orderDiscount(orderId)}
        </p>
      ))}
    </div>
  )
}

function JoinList() {
  const links = [
    ...CUSTOMERS.map((customer) => `${customer.sk} to ${customer.name}`),
    ...PRODUCTS.map((product) => `${product.sk} to ${product.name}`),
  ]
  return (
    <ul className="join-list">
      {links.map((link) => (
        <li key={link}>{link}</li>
      ))}
    </ul>
  )
}

export function StarGrainVisual({ stepIndex, stepId, playing }: LessonVisualProps) {
  const scene = sceneFor(stepIndex, stepId)
  const lifting = Boolean(playing && scene.lift)

  return (
    <div className={lifting ? 'star-visual motion-lift' : 'star-visual'} data-scene={scene.id}>
      {scene.kind === 'table' ? (
        <div className="table-layout">
          {scene.dims ? (
            <div className="dim-row">
              <CustomerCard />
              <ProductCard />
            </div>
          ) : null}
          <LineTable scene={scene} />
        </div>
      ) : (
        <div className="star-layout">
          <div className="dim-row">
            <CustomerCard />
            <ProductCard />
          </div>
          <div className="fact-col">
            <LineTable scene={scene} />
            {scene.joins ? <JoinList /> : null}
            {scene.totals ? (
              <p className="segment-totals">
                growth {segmentRevenue('growth')} · core {segmentRevenue('core')}
              </p>
            ) : null}
            {scene.joins ? (
              <p className="line-count">
                {LINES.length} lines in, {LINES.length} lines out
              </p>
            ) : null}
          </div>
          {scene.chips ? <DiscountChips /> : null}
          {scene.doubled ? (
            <p className="trap-status" role="status">
              SUM(order_discount) for order 100 is {summedDiscount('100')}. The order discount is {orderDiscount('100')}.
            </p>
          ) : null}
        </div>
      )}
    </div>
  )
}

StarGrainVisual.scenes = SCENES.map((scene) => scene.id)
