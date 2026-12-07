import type { LessonStep } from '../types'

export const FLOW_TITLES = {
  shuffle: 'Shuffle join',
  broadcast: 'Broadcast join',
} as const

export type FlowId = keyof typeof FLOW_TITLES

export function flowTitle(flowId: string | undefined): string | undefined {
  if (!flowId || !(flowId in FLOW_TITLES)) return undefined
  return FLOW_TITLES[flowId as FlowId]
}

export const SHUFFLE_STEPS: LessonStep[] = [
  {
    id: 'local',
    flowId: 'shuffle',
    title: 'Matching keys sit on different executors',
    body: 'Orders and customers are already partitioned, and the partitions do not agree. The key-42 orders are on P0. cust 42 is on P1. A join inside one executor misses the pair.',
    progress: 0.12,
  },
  {
    id: 'hash',
    flowId: 'shuffle',
    title: 'Both sides hash the join key',
    body: 'The destination comes from the key alone. Key 7 is tagged R0. Key 42 is tagged R1. Nothing has moved. The tags are the agreement a later exchange uses.',
    progress: 0.24,
  },
  {
    id: 'exchange',
    flowId: 'shuffle',
    title: 'Shuffle sends both sides across the network',
    body: 'Orders and customers both leave their executors. Rows that share a key arrive on one reducer. That exchange is the cost.',
    progress: 0.36,
    code: {
      language: 'python',
      title: 'A plain join shuffles on the key',
      source: `orders.join(customers, "customer_id")`,
    },
  },
  {
    id: 'reduce',
    flowId: 'shuffle',
    title: 'Co-located keys join locally',
    body: 'R0 emits the key-7 pair. R1 emits the two key-42 pairs. The match is local. The network work is already done.',
    progress: 0.48,
  },
  {
    id: 'small',
    flowId: 'broadcast',
    title: 'Customers is the small side',
    body: 'Same orders, same keys, back on P0 and P1. Customers is two rows, drawn as one table. This plan does not retarget the orders.',
    progress: 0.6,
  },
  {
    id: 'copy',
    flowId: 'broadcast',
    title: 'Copy the small table onto every order partition',
    body: 'P0 and P1 each receive all of customers. The order rows stay where they are. This is an inner join, so a copied customer with no local order is not an output row.',
    progress: 0.72,
    code: {
      language: 'python',
      title: 'Broadcast the small side and leave the orders put',
      source: `from pyspark.sql.functions import broadcast

orders.join(broadcast(customers), "customer_id")`,
    },
  },
  {
    id: 'local-join',
    flowId: 'broadcast',
    title: 'Each order partition joins in place',
    body: 'P0 already held the key-42 orders, and the copy brought cust 42 to them. P1 matches its key-7 order the same way. cust 7 on P0 and cust 42 on P1 match nothing and drop out.',
    progress: 0.86,
  },
  {
    id: 'same-output',
    flowId: 'broadcast',
    title: 'Same pairs, and the orders never moved',
    body: 'Three pairs, the same three the shuffle emitted. The network carried two copies of the customer table.',
    progress: 1,
  },
]
