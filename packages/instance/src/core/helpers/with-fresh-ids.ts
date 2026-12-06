import {isContainer} from '#instance/core/helpers/is-container'
import {newId} from '#instance/core/helpers/new-id'
import type {BlockNode} from '#instance/core/types'

export function withFreshIds(node: BlockNode): BlockNode {
  const copy = {...node, id: newId()}
  if (isContainer(copy)) copy.children = copy.children.map(withFreshIds)
  return copy
}
