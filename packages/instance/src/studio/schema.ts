import {BlockElementIcon} from '@sanity/icons/BlockElement'
import {ComponentIcon} from '@sanity/icons/Component'
import {defineArrayMember, defineField, defineType, type ArrayActionName, type FieldDefinition, type ValidationContext} from 'sanity'
import {emptyDesign} from '../core/tree'
import {BLOCK_TYPE, DEFINITION_TYPE} from './config'
import {DefinitionPicker} from './inputs/DefinitionPicker'
import {DesignInput} from './inputs/DesignInput'
import {ValuesInput} from './inputs/ValuesInput'

export const REVIEW_STATUSES = [
  {title: 'Draft', value: 'draft'},
  {title: 'In review', value: 'inReview'},
  {title: 'Changes requested', value: 'changesRequested'},
  {title: 'Approved', value: 'approved'},
] as const
export type ReviewStatus = (typeof REVIEW_STATUSES)[number]['value']

const definition = defineType({
  name: DEFINITION_TYPE,
  title: 'Instance block',
  type: 'document',
  icon: ComponentIcon,
  fields: [
    defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'description', type: 'text', rows: 2, description: 'Shown to editors when they pick a block.'}),
    defineField({name: 'category', type: 'string', description: 'Groups blocks in the picker, e.g. Hero, Features, CTA.'}),
    defineField({
      name: 'design',
      type: 'string',
      description: 'Edit the layout in the block builder. Changes reach pages only after approval.',
      initialValue: () => JSON.stringify(emptyDesign()),
      components: {input: DesignInput},
    }),
    defineField({
      name: 'review',
      type: 'object',
      readOnly: true,
      fields: [
        defineField({name: 'status', type: 'string', options: {list: [...REVIEW_STATUSES]}, initialValue: 'draft'}),
        defineField({name: 'note', type: 'text', rows: 3, title: 'Reviewer note'}),
        defineField({name: 'submittedBy', type: 'string'}),
        defineField({name: 'submittedAt', type: 'datetime'}),
        defineField({name: 'reviewedBy', type: 'string'}),
        defineField({name: 'reviewedAt', type: 'datetime'}),
      ],
    }),
    defineField({name: 'approvedDesign', type: 'string', readOnly: true, hidden: true}),
    defineField({name: 'approvedVersion', type: 'number', readOnly: true, title: 'Approved version'}),
  ],
  preview: {
    select: {title: 'title', status: 'review.status', version: 'approvedVersion', category: 'category'},
    prepare: ({title, status, version, category}) => ({
      title,
      subtitle: [category, REVIEW_STATUSES.find((s) => s.value === status)?.title, version && `v${version}`]
        .filter(Boolean)
        .join(' · '),
    }),
  },
})

type ValueParent = {required?: boolean}

/** Slot values carry their slot's title and required flag, refreshed by ValuesInput. */
const slotFields = [
  defineField({name: 'slot', type: 'string', readOnly: true, hidden: true}),
  defineField({name: 'slotTitle', type: 'string', readOnly: true, hidden: true}),
  defineField({name: 'required', type: 'boolean', readOnly: true, hidden: true}),
]

const requiredIfSlotIs = (value: unknown, context: ValidationContext) =>
  (context.parent as ValueParent | undefined)?.required && (value === undefined || value === '' || value === null)
    ? 'Required'
    : true

function valueType(name: string, field: FieldDefinition, preview: (v: Record<string, unknown>) => string | undefined) {
  return defineType({
    name,
    type: 'object',
    fields: [...slotFields, {...field, validation: (rule: {custom: (fn: typeof requiredIfSlotIs) => unknown}) => rule.custom(requiredIfSlotIs)} as FieldDefinition],
    preview: {
      select: {slotTitle: 'slotTitle', slot: 'slot', value: field.name, media: name === 'instance.imageValue' ? 'image' : 'slot'},
      prepare: (selection) => ({
        title: (selection.slotTitle as string | undefined) ?? (selection.slot as string),
        subtitle: preview(selection) ?? 'Empty',
        media: name === 'instance.imageValue' ? (selection.media as never) : undefined,
      }),
    },
  })
}

const plainText = (s: Record<string, unknown>) => (typeof s.value === 'string' && s.value ? s.value : undefined)

const stringValue = valueType('instance.stringValue', {name: 'value', type: 'string', title: 'Value'}, plainText)
const textValue = valueType('instance.textValue', {name: 'value', type: 'text', rows: 3, title: 'Value'}, plainText)
const richTextValue = valueType(
  'instance.richTextValue',
  {name: 'value', type: 'array', title: 'Value', of: [defineArrayMember({type: 'block'})]},
  (s) => (Array.isArray(s.value) && s.value.length ? 'Rich text' : undefined),
)
const imageValue = valueType(
  'instance.imageValue',
  {
    name: 'image',
    type: 'image',
    title: 'Image',
    options: {hotspot: true},
    fields: [defineField({name: 'alt', type: 'string', title: 'Alternative text'})],
  },
  (s) => (s.value ? 'Image' : undefined),
)
const booleanValue = valueType('instance.booleanValue', {name: 'value', type: 'boolean', title: 'Value'}, (s) =>
  typeof s.value === 'boolean' ? (s.value ? 'Yes' : 'No') : undefined,
)
const numberValue = valueType('instance.numberValue', {name: 'value', type: 'number', title: 'Value'}, (s) =>
  typeof s.value === 'number' ? `${s.value}` : undefined,
)

const linkValue = defineType({
  name: 'instance.linkValue',
  type: 'object',
  fields: [
    ...slotFields,
    defineField({name: 'label', type: 'string', validation: (rule) => rule.custom(requiredIfSlotIs)}),
    defineField({
      name: 'href',
      title: 'Link',
      type: 'string',
      description: 'A path like /contact or a full URL.',
      validation: (rule) =>
        rule.custom((value: string | undefined) => !value || /^(\/|#|https?:\/\/|mailto:|tel:)/.test(value) || 'Use a path, #anchor or full URL'),
    }),
  ],
  preview: {
    select: {slotTitle: 'slotTitle', slot: 'slot', label: 'label', href: 'href'},
    prepare: ({slotTitle, slot, label, href}) => ({title: slotTitle ?? slot, subtitle: label ? `${label} → ${href ?? ''}` : 'Empty'}),
  },
})

const scalarValueMembers = [
  'instance.stringValue',
  'instance.textValue',
  'instance.richTextValue',
  'instance.imageValue',
  'instance.linkValue',
  'instance.booleanValue',
  'instance.numberValue',
].map((type) => defineArrayMember({type}))

/** Values are created and kept in sync with the block's slots, so editors never add or remove them. */
const fixedArrayOptions: {disableActions: ArrayActionName[]} = {disableActions: ['add', 'addBefore', 'addAfter', 'duplicate', 'copy', 'remove']}

const listItem = defineType({
  name: 'instance.listItem',
  type: 'object',
  fields: [
    defineField({name: 'values', type: 'array', of: scalarValueMembers, options: fixedArrayOptions, components: {input: ValuesInput}}),
  ],
  preview: {
    select: {first: 'values.0.value', label: 'values.0.label'},
    prepare: ({first, label}) => ({title: (typeof first === 'string' && first) || label || 'Item'}),
  },
})

const listValue = defineType({
  name: 'instance.listValue',
  type: 'object',
  fields: [...slotFields, defineField({name: 'items', type: 'array', of: [defineArrayMember({type: 'instance.listItem'})]})],
  preview: {
    select: {slotTitle: 'slotTitle', slot: 'slot', items: 'items'},
    prepare: ({slotTitle, slot, items}) => ({
      title: slotTitle ?? slot,
      subtitle: `${Array.isArray(items) ? items.length : 0} items`,
    }),
  },
})

const block = defineType({
  name: BLOCK_TYPE,
  title: 'Instance block',
  type: 'object',
  icon: BlockElementIcon,
  fields: [
    defineField({
      name: 'definition',
      title: 'Block',
      type: 'reference',
      to: [{type: DEFINITION_TYPE}],
      options: {filter: 'defined(approvedDesign)', disableNew: true},
      validation: (rule) => rule.required(),
      components: {input: DefinitionPicker},
    }),
    defineField({
      name: 'values',
      title: 'Content',
      type: 'array',
      of: [...scalarValueMembers, defineArrayMember({type: 'instance.listValue'})],
      options: fixedArrayOptions,
      components: {input: ValuesInput},
      hidden: ({parent}) => !(parent as {definition?: unknown} | undefined)?.definition,
    }),
  ],
  preview: {
    select: {title: 'definition.title', category: 'definition.category'},
    prepare: ({title, category}) => ({title: title ?? 'Choose a block', subtitle: category ? `Instance · ${category}` : 'Instance'}),
  },
})

export const schemaTypes = [
  definition,
  block,
  stringValue,
  textValue,
  richTextValue,
  imageValue,
  linkValue,
  booleanValue,
  numberValue,
  listItem,
  listValue,
]
