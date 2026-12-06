import {isContainer} from '#instance/core/helpers/is-container'
import type {ContainerNode} from '#instance/core/types'

export type NodeLocation = {parent: ContainerNode; index: number}

export function locate(root: ContainerNode, id: string): NodeLocation | undefined {
  const index = root.children.findIndex((child) => child.id === id)
  if (index !== -1) return {parent: root, index}
  for (const child of root.children) {
    if (!isContainer(child)) continue
    const found = locate(child, id)
    if (found) return found
  }
  return undefined
}
