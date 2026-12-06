import {findNode} from '#instance/core/helpers/find-node'
import {insertNode} from '#instance/core/helpers/insert-node'
import {locate} from '#instance/core/helpers/locate'
import {removeNode} from '#instance/core/helpers/remove-node'
import type {Design} from '#instance/core/types'

export function moveNode(root: Design['root'], id: string, parentId: string, index: number): Design['root'] {
  const node = findNode(root, id)
  if (!node || id === root.id) return root
  if (findNode(node, parentId)) return root
  const from = locate(root, id)
  if (!from) return root
  const adjusted = from.parent.id === parentId && from.index < index ? index - 1 : index
  return insertNode(removeNode(root, id), parentId, adjusted, node)
}
