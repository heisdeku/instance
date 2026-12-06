import {locate} from '#instance/core/helpers/locate'
import {updateNode} from '#instance/core/helpers/update-node'
import type {ContainerNode, Design} from '#instance/core/types'

export function removeNode(root: Design['root'], id: string): Design['root'] {
  const location = locate(root, id)
  if (!location) return root
  return updateNode(root, location.parent.id, (parent) => ({
    ...(parent as ContainerNode),
    children: (parent as ContainerNode).children.filter((child) => child.id !== id),
  }))
}
