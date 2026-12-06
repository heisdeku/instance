import {isContainer} from '#instance/core/helpers/is-container'
import type {BlockNode, ButtonVariant, Design} from '#instance/core/types'

export function buttonVariants(design: Design, slot: string): ButtonVariant[] {
  const found = new Map<string, ButtonVariant>()
  const visit = (node: BlockNode) => {
    if (node.type === 'button' && node.link.kind === 'slot' && node.link.slot === slot)
      for (const variant of node.variants) if (!found.has(variant.name)) found.set(variant.name, variant)
    if (isContainer(node)) node.children.forEach(visit)
  }
  visit(design.root)
  return [...found.values()]
}
