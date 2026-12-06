import type {BlockNode} from '#instance/core/types'

export function nodeTitle(node: BlockNode): string {
  if (node.name) return node.name
  return node.type === 'heading' ? 'Heading' : 'Text'
}
