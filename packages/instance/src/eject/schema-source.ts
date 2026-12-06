import {ICON_NAMES} from '#instance/core/helpers/icons'
import type {Design, ScalarSlot, Slot} from '#instance/core/types'
import {buttonVariants} from '#instance/eject/button-variants'
import type {EjectInput} from '#instance/eject/types'

function field(slot: Slot, indent: string, design: Design): string {
  const required = slot.required ? ', validation: (rule) => rule.required()' : ''
  const head = `name: ${JSON.stringify(slot.name)}, title: ${JSON.stringify(slot.title)}`
  switch (slot.kind) {
    case 'string':
    case 'boolean':
    case 'number':
      return `defineField({${head}, type: '${slot.kind}'${required}})`
    case 'icon':
      return `defineField({
${indent}  ${head},
${indent}  type: 'object',
${indent}  fields: [
${indent}    defineField({name: 'source', title: 'Source', type: 'string', initialValue: 'set', options: {list: [{title: 'Icon set', value: 'set'}, {title: 'Upload', value: 'upload'}], layout: 'radio', direction: 'horizontal'}}),
${indent}    defineField({name: 'value', title: 'Icon', type: 'string', options: {list: ${JSON.stringify(ICON_NAMES)}}, hidden: ({parent}) => parent?.source === 'upload'}),
${indent}    defineField({name: 'upload', title: 'SVG', type: 'image', options: {accept: 'image/svg+xml'}, hidden: ({parent}) => parent?.source !== 'upload'}),
${indent}  ],${required}
${indent}})`
    case 'media':
      return `defineField({${head}, type: 'fields.media'${required}})`
    case 'heading':
      return `defineField({${head}, type: 'fields.headingText'${required}})`
    case 'image':
      return `defineField({${head}, type: 'fields.image'${required}})`
    case 'link': {
      const link = `defineField({${head}, type: 'fields.labeledLink'${required}})`
      const variants = buttonVariants(design, slot.name)
      if (!variants.length) return link
      const list = JSON.stringify(variants.map((variant) => ({title: variant.title, value: variant.name})))
      return `${link},\n${indent}defineField({name: ${JSON.stringify(`${slot.name}Variant`)}, title: ${JSON.stringify(`${slot.title} style`)}, type: 'string', options: {list: ${list}}})`
    }
    case 'text':
    case 'richText':
      return `defineField({${head}, type: 'fields.richText'${required}})`
    case 'list':
      return `defineField({
${indent}  ${head},
${indent}  type: 'array',
${indent}  of: [
${indent}    defineArrayMember({
${indent}      name: ${JSON.stringify(`${slot.name}Item`)},
${indent}      type: 'object',
${indent}      fields: [
${slot.itemSlots.map((item) => `${indent}        ${field(item, `${indent}        `, design)},`).join('\n')}
${indent}      ],
${indent}    }),
${indent}  ],
${indent}})`
  }
}

function previewSlot(slots: Slot[]): ScalarSlot | undefined {
  return slots.find((slot): slot is ScalarSlot => slot.kind === 'string' || slot.kind === 'heading')
}

export function schemaSource({typeName, title, design}: EjectInput): string {
  const usesHeading = design.slots.some((slot) => slot.kind === 'heading')
  const preview = previewSlot(design.slots)
  const fieldsImport = ['anchorIdField', usesHeading ? 'headingPlainText' : null, 'visibilityFields'].filter(Boolean)
  const sanityImport = design.slots.some((slot) => slot.kind === 'list')
    ? 'defineArrayMember, defineField, defineType'
    : 'defineField, defineType'
  let prepare = `prepare: () => ({title: ${JSON.stringify(title)}})`
  if (preview) {
    const text = preview.kind === 'heading' ? 'headingPlainText(title)' : 'title'
    prepare = `prepare: ({title}) => ({title: ${text} || ${JSON.stringify(title)}, subtitle: ${JSON.stringify(title)}})`
  }

  return `import {${fieldsImport.join(', ')}} from '@instance/fields'
import {${sanityImport}} from 'sanity'

/** Ejected from the Instance block "${title}". Register it in the schema and add it to your page builder. */
export const ${typeName} = defineType({
  name: ${JSON.stringify(typeName)},
  title: ${JSON.stringify(title)},
  type: 'object',
  groups: [
    {name: 'content', title: 'Content', default: true},
    {name: 'options', title: 'Options'},
  ],
  fields: [
${design.slots.map((slot) => `    ${field(slot, '    ', design)},`).join('\n')}
    anchorIdField({group: 'options'}),
    ...visibilityFields({group: 'options'}),
  ],
  preview: {
    select: {${preview ? `title: ${JSON.stringify(preview.name)}` : ''}},
    ${prepare},
  },
})
`
}
