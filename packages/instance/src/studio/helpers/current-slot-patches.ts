import {type FormPatch, insert, set, setIfMissing, unset} from 'sanity'
import {type Slot, VALUE_TYPE_BY_KIND} from '#instance/core/types'

export type StoredValue = {_key: string; _type: string; slotTitle?: string; required?: boolean}

export function currentSlotPatches(slots: Slot[], current: StoredValue[]): FormPatch[] {
  const patches: FormPatch[] = []
  const missing: Record<string, unknown>[] = []
  for (const slot of slots) {
    const type = VALUE_TYPE_BY_KIND[slot.kind]
    const existing = current.find((item) => item._key === slot.name)
    if (existing && existing._type !== type) patches.push(unset([{_key: slot.name}]))
    if (!existing || existing._type !== type) {
      missing.push({_key: slot.name, _type: type, slot: slot.name, slotTitle: slot.title, required: slot.required})
      continue
    }
    if (existing.slotTitle !== slot.title) patches.push(set(slot.title, [{_key: slot.name}, 'slotTitle']))
    if (existing.required !== slot.required) patches.push(set(slot.required, [{_key: slot.name}, 'required']))
  }
  if (!missing.length) return patches
  return [setIfMissing([]), ...patches, insert(missing, 'after', [-1])]
}
