import {isContainer} from '#instance/core/helpers/is-container'
import {updateNode} from '#instance/core/helpers/update-node'
import type {BlockNode, Design} from '#instance/core/types'

export function insertNode(root: Design['root'], parentId: string, index: number, node: BlockNode): Design['root'] {
  return updateNode(root, parentId, (parent) => {
    if (!isContainer(parent)) throw new Error(`Node ${parentId} cannot have children`)
    const children = [...parent.children]
    children.splice(Math.min(index, children.length), 0, node)
    return {...parent, children}
  })
}
