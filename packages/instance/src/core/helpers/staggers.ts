import {isContainer} from '#instance/core/helpers/is-container'
import type {BlockNode} from '#instance/core/types'

export function staggers(node: BlockNode): boolean {
  if (node.effects?.appear?.stagger) return true
  return isContainer(node) && node.children.some(staggers)
}
