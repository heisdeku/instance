import type {ScalarSlot, ScalarValue, Slot, SlotValue} from './types'

const PLACEHOLDER_IMAGE = {url: 'https://placehold.co/1200x800/e5e7eb/9ca3af/png?text=Image', alt: '', width: 1200, height: 800}

/** Placeholder values so a block can be previewed before anyone has filled it in. */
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

function sampleScalar(slot: ScalarSlot): ScalarValue {
  const base = {_key: slot.name, slot: slot.name}
  switch (slot.kind) {
    case 'string':
      return {...base, _type: 'instance.stringValue', value: slot.title}
    case 'text':
      return {...base, _type: 'instance.textValue', value: `${slot.title}: a sentence or two of supporting copy goes here.`}
    case 'richText':
      return {
        ...base,
        _type: 'instance.richTextValue',
        value: [{_key: 'p', _type: 'block', style: 'normal', markDefs: [], children: [{_key: 's', _type: 'span', marks: [], text: `${slot.title} rich text.`}]}],
      }
    case 'image':
      return {...base, _type: 'instance.imageValue', image: PLACEHOLDER_IMAGE}
    case 'link':
      return {...base, _type: 'instance.linkValue', label: slot.title, href: '#'}
    case 'boolean':
      return {...base, _type: 'instance.booleanValue', value: true}
    case 'number':
      return {...base, _type: 'instance.numberValue', value: 3}
  }
}
