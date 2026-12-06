import {isContainer} from '#instance/core/helpers/is-container'
import type {BlockNode} from '#instance/core/types'

export function mapTree(node: BlockNode, id: string, fn: (node: BlockNode) => BlockNode): BlockNode {
  if (node.id === id) return fn(node)
  if (!isContainer(node)) return node
  let changed = false
  const children = node.children.map((child) => {
    const next = mapTree(child, id, fn)
    if (next !== child) changed = true
    return next
  })
  return changed ? {...node, children} : node
}
