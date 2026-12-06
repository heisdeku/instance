import {defineArrayMember, defineField, defineType, type FieldDefinition} from 'sanity'
import {RulePreview} from './inputs/rule-preview'
import type {FieldPlacement} from './link'

const STYLE_TITLES = {
  normal: 'Normal',
  h2: 'Heading 2',
  h3: 'Heading 3',
  h4: 'Heading 4',
  h5: 'Heading 5',
  h6: 'Heading 6',
  blockquote: 'Quote',
  hr: 'Horizontal rule',
}
const DECORATOR_TITLES = {
  strong: 'Bold',
  em: 'Italic',
  underline: 'Underline',
  'strike-through': 'Strikethrough',
  code: 'Code',
}
const LIST_TITLES = {bullet: 'Bulleted list', number: 'Numbered list'}
const BLOCK_TYPES = {
  image: 'fields.image',
  media: 'fields.media',
  embed: 'fields.embed',
  button: 'fields.cta',
  table: 'fields.table',
}

export type RichTextStyle = keyof typeof STYLE_TITLES
export type RichTextDecorator = keyof typeof DECORATOR_TITLES
export type RichTextList = keyof typeof LIST_TITLES
export type RichTextBlock = keyof typeof BLOCK_TYPES

type RichTextShape = {
  styles: RichTextStyle[]
  lists: RichTextList[]
  decorators: RichTextDecorator[]
  blocks: RichTextBlock[]
}

export const RICH_TEXT_PRESETS = {
  inline: {styles: ['normal'], lists: [], decorators: ['strong', 'em'], blocks: []},
  simple: {styles: ['normal'], lists: ['bullet', 'number'], decorators: ['strong', 'em', 'underline'], blocks: []},
  base: {
    styles: ['normal', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'hr'],
    lists: ['bullet', 'number'],
    decorators: ['strong', 'em', 'code', 'underline', 'strike-through'],
    blocks: ['media', 'embed'],
  },
  full: {
    styles: ['normal', 'h2', 'h3', 'h4', 'blockquote'],
    lists: ['bullet', 'number'],
    decorators: ['strong', 'em', 'underline', 'strike-through', 'code'],
    blocks: ['image', 'embed', 'button', 'table'],
  },
} satisfies Record<string, RichTextShape>

export type RichTextFieldOptions = FieldPlacement &
  Partial<RichTextShape> & {
    preset?: keyof typeof RICH_TEXT_PRESETS
    required?: boolean
    description?: string
  }

export function richTextField({
  name = 'body',
  title = 'Text',
  description,
  group,
  fieldset,
  preset = 'simple',
  required = false,
  ...overrides
}: RichTextFieldOptions = {}): FieldDefinition {
  const shape: RichTextShape = {...RICH_TEXT_PRESETS[preset], ...overrides}
  return defineField({
    name,
    title,
    description,
    group,
    fieldset,
    type: 'array',
    of: richTextMembers(shape),
    validation: (rule) => (required ? rule.required() : rule),
  })
}

function richTextMembers(shape: RichTextShape) {
  return [
    defineArrayMember({
      type: 'block',
      styles: shape.styles.map((value) =>
        value === 'hr'
          ? {value, title: STYLE_TITLES[value], component: RulePreview}
          : {value, title: STYLE_TITLES[value]},
      ),
      lists: shape.lists.map((value) => ({value, title: LIST_TITLES[value]})),
      marks: {
        decorators: shape.decorators.map((value) => ({value, title: DECORATOR_TITLES[value]})),
        annotations: [
          defineArrayMember({name: 'link', title: 'Link', type: 'fields.link', options: {modal: {type: 'popover'}}}),
        ],
      },
    }),
    ...shape.blocks.map((block) => defineArrayMember({type: BLOCK_TYPES[block]})),
  ]
}

export const richTextType = defineType({
  name: 'fields.richText',
  title: 'Rich text',
  type: 'array',
  of: richTextMembers(RICH_TEXT_PRESETS.base),
})
