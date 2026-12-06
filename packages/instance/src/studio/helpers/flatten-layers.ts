import {isContainer} from '#instance/core/helpers/is-container'
import type {BlockNode} from '#instance/core/types'

export type LayerRowModel = {node: BlockNode; depth: number}

export function flattenLayers(node: BlockNode, depth = 0): LayerRowModel[] {
  return [
    {node, depth},
    ...(isContainer(node) ? node.children.flatMap((child) => flattenLayers(child, depth + 1)) : []),
  ]
}
