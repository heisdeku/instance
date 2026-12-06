import {mapTree} from '#instance/core/helpers/map-tree'
import type {BlockNode, Design} from '#instance/core/types'

export function updateNode(root: Design['root'], id: string, fn: (node: BlockNode) => BlockNode): Design['root'] {
  return mapTree(root, id, fn) as Design['root']
}
