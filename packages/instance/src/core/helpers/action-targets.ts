import {isContainer} from '#instance/core/helpers/is-container'
import type {BlockNode} from '#instance/core/types'

export function actionTargets(node: BlockNode, found = new Set<string>()): Set<string> {
  for (const {action} of node.actions ?? []) if (action.kind !== 'openLink') found.add(action.target)
  if (isContainer(node)) for (const child of node.children) actionTargets(child, found)
  return found
}
