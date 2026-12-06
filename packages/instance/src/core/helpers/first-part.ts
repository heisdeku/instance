import {isContainer} from '#instance/core/helpers/is-container'
import type {BlockNode, RepeaterNode} from '#instance/core/types'

export function firstPart(node: BlockNode): RepeaterNode | undefined {
  if (node.type === 'repeater' && node.part) return node
  if (!isContainer(node)) return undefined
  for (const child of node.children) {
    const found = firstPart(child)
    if (found) return found
  }
  return undefined
}
