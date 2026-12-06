import {defineField} from 'sanity'

export const slotFields = [
  defineField({name: 'slot', type: 'string', readOnly: true, hidden: true}),
  defineField({name: 'slotTitle', type: 'string', readOnly: true, hidden: true}),
  defineField({name: 'required', type: 'boolean', readOnly: true, hidden: true}),
]
