import {anchorIdField, type HeadingTextValue, headingPlainText, visibilityFields} from '@instance/fields'
import {BlockElementIcon} from '@sanity/icons/BlockElement'
import {ComponentIcon} from '@sanity/icons/Component'
import {type ArrayActionName, defineArrayMember, defineField, defineType} from 'sanity'
import {emptyDesign} from '#instance/core/helpers/empty-design'
import {HEADING_TAGS} from '#instance/core/types'
import {BlockItem} from '#instance/studio/components/inputs/block-item'
import {ButtonValueInput} from '#instance/studio/components/inputs/button-value-input'
import {DefinitionPicker} from '#instance/studio/components/inputs/definition-picker'
import {DesignInput} from '#instance/studio/components/inputs/design-input'
import {HeadingValueInput} from '#instance/studio/components/inputs/heading-value-input'
import {TextValueInput} from '#instance/studio/components/inputs/text-value-input'
import {ValuesInput} from '#instance/studio/components/inputs/values-input'
import {ICON_OPTIONS} from '#instance/studio/helpers/labels'
import {plainText} from '#instance/studio/schema/plain-text'
import {requiredIfSlotIs} from '#instance/studio/schema/required-if-slot-is'
import {slotFields} from '#instance/studio/schema/slot-fields'
import {valueType} from '#instance/studio/schema/value-type'
import {BLOCK_TYPE, DEFINITION_TYPE} from '#instance/studio/schema-names'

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
    defineField({
      name: 'category',
      type: 'string',
      description: 'Groups blocks in the picker, e.g. Hero, Features, CTA.',
    }),
    defineField({
      name: 'thumbnail',
      title: 'Thumbnail or banner',
      type: 'image',
      options: {hotspot: true},
      description:
        'Shown in the block library and when editors pick a block. Leave empty to show a live preview of the design.',
    }),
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
    select: {
      title: 'title',
      status: 'review.status',
      version: 'approvedVersion',
      category: 'category',
      media: 'thumbnail',
    },
    prepare: ({title, status, version, category, media}) => ({
      title,
      media,
      subtitle: [category, REVIEW_STATUSES.find((s) => s.value === status)?.title, version && `v${version}`]
        .filter(Boolean)
        .join(' · '),
    }),
  },
})

const headingOverrideFields = [
  defineField({name: 'level', title: 'Heading Type', type: 'string', options: {list: [...HEADING_TAGS]}}),
  defineField({
    name: 'size',
    title: 'Font Size',
    type: 'object',
    fields: [defineField({name: 'name', type: 'string'}), defineField({name: 'css', type: 'string'})],
  }),
]

const stringValue = defineType({
  name: 'instance.stringValue',
  title: 'Short text',
  type: 'object',
  components: {input: HeadingValueInput},
  fields: [
    ...slotFields,
    defineField({name: 'value', title: 'Text', type: 'string', validation: (rule) => rule.custom(requiredIfSlotIs)}),
    ...headingOverrideFields,
  ],
  preview: {
    select: {slotTitle: 'slotTitle', slot: 'slot', value: 'value'},
    prepare: ({slotTitle, slot, value}) => ({title: slotTitle ?? slot, subtitle: plainText({value}) ?? 'Empty'}),
  },
})
const textValue = defineType({
  name: 'instance.textValue',
  title: 'Long text',
  type: 'object',
  components: {input: TextValueInput},
  fields: [
    ...slotFields,
    defineField({
      name: 'content',
      title: 'Text',
      type: 'fields.richText',
      validation: (rule) => rule.custom(requiredIfSlotIs),
    }),
  ],
  preview: {
    select: {slotTitle: 'slotTitle', slot: 'slot', content: 'content'},
    prepare: ({slotTitle, slot, content}) => ({
      title: slotTitle ?? slot,
      subtitle: plainText({content}) ?? 'Empty',
    }),
  },
})
const headingValue = defineType({
  name: 'instance.headingValue',
  title: 'Heading',
  type: 'object',
  components: {input: HeadingValueInput},
  fields: [
    ...slotFields,
    defineField({
      name: 'value',
      title: 'Text',
      type: 'fields.headingText',
      validation: (rule) => rule.custom(requiredIfSlotIs),
    }),
    ...headingOverrideFields,
  ],
  preview: {
    select: {slotTitle: 'slotTitle', slot: 'slot', value: 'value'},
    prepare: ({slotTitle, slot, value}) => ({
      title: slotTitle ?? slot,
      subtitle: headingPlainText(value as HeadingTextValue | undefined) || 'Empty',
    }),
  },
})
const richTextValue = valueType(
  'instance.richTextValue',
  'Rich text',
  {name: 'value', title: 'Value', type: 'fields.richText'},
  (s) => (Array.isArray(s.value) && s.value.length ? 'Rich text' : undefined),
)
const imageValue = valueType(
  'instance.imageValue',
  'Image',
  {name: 'image', type: 'fields.image', title: 'Image'},
  (s) => (s.value ? 'Image' : undefined),
)
const booleanValue = valueType(
  'instance.booleanValue',
  'Yes / no',
  {name: 'value', type: 'boolean', title: 'Value'},
  (s) => (typeof s.value === 'boolean' ? (s.value ? 'Yes' : 'No') : undefined),
)
const numberValue = valueType('instance.numberValue', 'Number', {name: 'value', type: 'number', title: 'Value'}, (s) =>
  typeof s.value === 'number' ? `${s.value}` : undefined,
)
const mediaValue = valueType(
  'instance.mediaValue',
  'Image or video',
  {name: 'media', type: 'fields.media', title: 'Image or video'},
  (s) => (s.value ? 'Media' : undefined),
)

type IconParent = {source?: 'set' | 'upload'}

const iconValue = defineType({
  name: 'instance.iconValue',
  title: 'Icon',
  type: 'object',
  fields: [
    ...slotFields,
    defineField({
      name: 'source',
      title: 'Source',
      type: 'string',
      initialValue: 'set',
      options: {
        list: [
          {title: 'Icon set', value: 'set'},
          {title: 'Upload an SVG', value: 'upload'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
    }),
    defineField({
      name: 'value',
      title: 'Icon',
      type: 'string',
      options: {list: ICON_OPTIONS},
      hidden: ({parent}: {parent?: IconParent}) => parent?.source === 'upload',
      validation: (rule) =>
        rule.custom((value, context) =>
          (context.parent as IconParent | undefined)?.source === 'upload' ? true : requiredIfSlotIs(value, context),
        ),
    }),
    defineField({
      name: 'upload',
      title: 'SVG',
      description: 'A single-colour SVG. It is drawn in the text colour the design gives it.',
      type: 'image',
      options: {accept: 'image/svg+xml'},
      hidden: ({parent}: {parent?: IconParent}) => parent?.source !== 'upload',
    }),
  ],
  preview: {
    select: {slotTitle: 'slotTitle', slot: 'slot', source: 'source', value: 'value'},
    prepare: ({slotTitle, slot, source, value}) => ({
      title: slotTitle ?? slot,
      subtitle: source === 'upload' ? 'Uploaded SVG' : value || 'Empty',
    }),
  },
})

const linkValue = defineType({
  name: 'instance.linkValue',
  title: 'Link',
  type: 'object',
  fields: [
    ...slotFields,
    defineField({name: 'label', title: 'Label', type: 'string', validation: (rule) => rule.custom(requiredIfSlotIs)}),
    defineField({
      name: 'link',
      title: 'Link',
      type: 'fields.link',
      validation: (rule) => rule.custom(requiredIfSlotIs),
    }),
    defineField({name: 'variant', title: 'Button Variant', type: 'string'}),
  ],
  components: {input: ButtonValueInput},
  preview: {
    select: {slotTitle: 'slotTitle', slot: 'slot', label: 'label'},
    prepare: ({slotTitle, slot, label}) => ({title: slotTitle ?? slot, subtitle: label || 'Empty'}),
  },
})

const scalarValueMembers = [
  'instance.stringValue',
  'instance.textValue',
  'instance.headingValue',
  'instance.richTextValue',
  'instance.imageValue',
  'instance.mediaValue',
  'instance.linkValue',
  'instance.booleanValue',
  'instance.numberValue',
  'instance.iconValue',
].map((type) => defineArrayMember({type}))

const fixedArrayOptions: {disableActions: ArrayActionName[]} = {
  disableActions: ['add', 'addBefore', 'addAfter', 'duplicate', 'copy', 'remove'],
}

const listItem = defineType({
  name: 'instance.listItem',
  title: 'Item',
  type: 'object',
  fields: [
    defineField({
      name: 'values',
      title: 'Fields',
      type: 'array',
      of: scalarValueMembers,
      options: fixedArrayOptions,
      components: {input: ValuesInput},
    }),
  ],
  preview: {
    select: {
      first: 'values.0.value',
      label: 'values.0.label',
      image: 'values.0.image',
      slotTitle: 'values.0.slotTitle',
    },
    prepare: ({first, label, image, slotTitle}) => ({
      title: (typeof first === 'string' && first) || label || slotTitle || 'Item',
      media: image,
    }),
  },
})

const listValue = defineType({
  name: 'instance.listValue',
  title: 'List',
  type: 'object',
  fields: [
    ...slotFields,
    defineField({name: 'items', type: 'array', of: [defineArrayMember({type: 'instance.listItem'})]}),
  ],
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
  components: {item: BlockItem},
  groups: [
    {name: 'content', title: 'Content', default: true},
    {name: 'options', title: 'Options'},
  ],
  fieldsets: [{name: 'visibility', title: 'Visibility', options: {collapsible: true, collapsed: false}}],
  fields: [
    defineField({
      name: 'definition',
      group: 'content',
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
      group: 'content',
      type: 'array',
      of: [...scalarValueMembers, defineArrayMember({type: 'instance.listValue'})],
      options: fixedArrayOptions,
      components: {input: ValuesInput},
      hidden: ({parent}) => !(parent as {definition?: unknown} | undefined)?.definition,
    }),
    anchorIdField({group: 'options'}),
    ...visibilityFields({group: 'options', fieldset: 'visibility'}),
  ],
  preview: {
    select: {title: 'definition.title', category: 'definition.category', media: 'definition.thumbnail'},
    prepare: ({title, category, media}) => ({
      title: title ?? 'Choose a block',
      media: media ?? BlockElementIcon,
      subtitle: category ? `Instance · ${category}` : 'Instance',
    }),
  },
})

export const schemaTypes = [
  definition,
  block,
  stringValue,
  textValue,
  headingValue,
  richTextValue,
  imageValue,
  mediaValue,
  linkValue,
  booleanValue,
  numberValue,
  iconValue,
  listItem,
  listValue,
]
