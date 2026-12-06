import type {BlockNode} from '#instance/core/types'
import {NODE_LABELS} from '#instance/studio/helpers/labels'

export function nodeLabel(node: BlockNode): string {
  if (node.name) return node.name
  if ((node.type === 'heading' || node.type === 'text') && node.text.kind === 'static')
    return node.text.value.slice(0, 32) || NODE_LABELS[node.type]
  return NODE_LABELS[node.type]
}
