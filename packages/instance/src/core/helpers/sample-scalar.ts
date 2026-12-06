import {PLACEHOLDER_IMAGE} from '#instance/core/helpers/placeholder-image'
import type {ScalarSlot, ScalarValue} from '#instance/core/types'

export function sampleScalar(slot: ScalarSlot): ScalarValue {
  const base = {_key: slot.name, slot: slot.name}
  switch (slot.kind) {
    case 'string':
      return {...base, _type: 'instance.stringValue', value: slot.title}
    case 'text':
      return {
        ...base,
        _type: 'instance.textValue',
        content: [
          {
            _key: 'p',
            _type: 'block',
            style: 'normal',
            markDefs: [],
            children: [
              {
                _key: 's',
                _type: 'span',
                text: `${slot.title}: a sentence or two of supporting copy goes here.`,
                marks: [],
              },
            ],
          },
        ],
      }
    case 'heading':
      return {
        ...base,
        _type: 'instance.headingValue',
        value: [{_key: 'h', _type: 'block', children: [{_key: 's', _type: 'span', text: slot.title}]}],
      }
    case 'richText':
      return {
        ...base,
        _type: 'instance.richTextValue',
        value: [
          {
            _key: 'p',
            _type: 'block',
            style: 'normal',
            markDefs: [],
            children: [{_key: 's', _type: 'span', marks: [], text: `${slot.title} rich text.`}],
          },
        ],
      }
    case 'image':
      return {...base, _type: 'instance.imageValue', image: PLACEHOLDER_IMAGE}
    case 'media':
      return {
        ...base,
        _type: 'instance.mediaValue',
        media: {_type: 'fields.media', type: 'image', image: PLACEHOLDER_IMAGE},
      }
    case 'link':
      return {
        ...base,
        _type: 'instance.linkValue',
        label: slot.title,
        link: {_type: 'fields.link', type: 'relative', relative: '/'},
      }
    case 'boolean':
      return {...base, _type: 'instance.booleanValue', value: true}
    case 'number':
      return {...base, _type: 'instance.numberValue', value: 3}
    case 'icon':
      return {...base, _type: 'instance.iconValue', source: 'set', value: 'sparkle'}
  }
}
