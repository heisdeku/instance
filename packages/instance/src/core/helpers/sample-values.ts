import {sampleScalar} from '#instance/core/helpers/sample-scalar'
import type {Slot, SlotValue} from '#instance/core/types'

export function sampleValues(slots: Slot[]): SlotValue[] {
  return slots.map((slot) => {
    if (slot.kind !== 'list') return sampleScalar(slot)
    return {
      _key: slot.name,
      _type: 'instance.listValue',
      slot: slot.name,
      items: [1, 2, 3].map((n) => ({_key: `sample${n}`, values: slot.itemSlots.map(sampleScalar)})),
    }
  })
}
