import {locate} from '#instance/core/helpers/locate'
import type {BoxNode, Slot} from '#instance/core/types'

export function slotsInScope(root: BoxNode, nodeId: string, slots: Slot[]): Slot[] {
  const scoped: Slot[] = []
  let id = nodeId
  for (let location = locate(root, id); location; location = locate(root, id)) {
    if (location.parent.type === 'repeater') {
      const list = slots.find((slot) => slot.name === (location.parent as {slot: string}).slot)
      if (list?.kind === 'list') scoped.push(...list.itemSlots)
    }
    id = location.parent.id
  }
  return [...scoped, ...slots]
}
