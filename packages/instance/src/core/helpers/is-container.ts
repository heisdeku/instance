import type {BlockNode, ContainerNode} from '#instance/core/types'

export function isContainer(node: BlockNode): node is ContainerNode {
  return node.type === 'box' || node.type === 'repeater' || node.type === 'control'
}
