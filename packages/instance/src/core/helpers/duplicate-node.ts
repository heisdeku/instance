import {findNode} from '#instance/core/helpers/find-node'
import {insertNode} from '#instance/core/helpers/insert-node'
import {locate} from '#instance/core/helpers/locate'
import {withFreshIds} from '#instance/core/helpers/with-fresh-ids'
import type {Design} from '#instance/core/types'

export function duplicateNode(root: Design['root'], id: string): Design['root'] {
  const location = locate(root, id)
  const node = findNode(root, id)
  if (!location || !node) return root
  return insertNode(root, location.parent.id, location.index + 1, withFreshIds(node))
}
