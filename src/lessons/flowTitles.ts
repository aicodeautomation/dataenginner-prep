export const FLOW_TITLES = {
  shuffle: 'Shuffle join',
  broadcast: 'Broadcast join',
} as const

export type FlowId = keyof typeof FLOW_TITLES

export function flowTitle(flowId: string | undefined): string | undefined {
  if (!flowId || !(flowId in FLOW_TITLES)) return undefined
  return FLOW_TITLES[flowId as FlowId]
}
