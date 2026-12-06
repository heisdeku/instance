import {isContainer} from '#instance/core/helpers/is-container'
import type {BlockNode} from '#instance/core/types'

export function findNode(root: BlockNode, id: string): BlockNode | undefined {
  if (root.id === id) return root
  if (!isContainer(root)) return undefined
  for (const child of root.children) {
    const found = findNode(child, id)
    if (found) return found
  }
  return undefined
}
