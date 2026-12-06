import {createContext, useContext} from 'react'
import {isContainer} from '#instance/core/helpers/is-container'
import type {BlockNode, ButtonNode, Design, HeadingNode} from '#instance/core/types'
import type {ApprovedDefinition} from '#instance/studio/helpers/approved-definition'

export const DefinitionContext = createContext<ApprovedDefinition | null>(null)

export function useDefinition() {
  return useContext(DefinitionContext)
}

function find<T extends BlockNode>(node: BlockNode, match: (node: BlockNode) => node is T): T | undefined {
  if (match(node)) return node
  if (!isContainer(node)) return undefined
  for (const child of node.children) {
    const found = find(child, match)
    if (found) return found
  }
  return undefined
}

export const headingBoundTo = (design: Design, slot: string) =>
  find(
    design.root,
    (node): node is HeadingNode => node.type === 'heading' && node.text.kind === 'slot' && node.text.slot === slot,
  )

export const buttonBoundTo = (design: Design, slot: string) =>
  find(
    design.root,
    (node): node is ButtonNode => node.type === 'button' && node.link.kind === 'slot' && node.link.slot === slot,
  )
