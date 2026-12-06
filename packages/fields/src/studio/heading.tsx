import {Stack} from '@sanity/ui'
import {
  defineArrayMember,
  defineField,
  defineType,
  type FieldDefinition,
  type FieldMember,
  ObjectInputMember,
  type ObjectInputProps,
  set,
} from 'sanity'
import {headingPlainText} from '../heading-text'
import {HEADING_LEVELS, type Heading, type HeadingLevel} from '../types'
import {PillRow} from './inputs/pill-row'

const LEVEL_TITLES: Record<HeadingLevel, string> = {
  h1: 'H1 · page title',
  h2: 'H2',
  h3: 'H3',
  h4: 'H4',
  h5: 'H5',
  h6: 'H6',
  p: 'Paragraph · not a heading',
}

export const headingTextType = defineType({
  name: 'fields.headingText',
  title: 'Heading text',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [{title: 'Normal', value: 'normal'}],
      lists: [],
      marks: {decorators: [{title: 'Emphasis', value: 'em'}], annotations: []},
    }),
  ],
  validation: (rule) => rule.max(1).error('A heading is a single line.'),
})

export const headingType = defineType({
  name: 'fields.heading',
  title: 'Heading',
  type: 'object',
  options: {collapsible: true, collapsed: false},
  components: {input: HeadingInput},
  fields: [
    defineField({
      name: 'text',
      title: 'Text',
      type: 'fields.headingText',
      description: 'Select words and press ⌘I to emphasise them.',
    }),
    defineField({
      name: 'level',
      title: 'Level',
      type: 'string',
      initialValue: 'h2',
      options: {list: HEADING_LEVELS.map((value) => ({value, title: LEVEL_TITLES[value]}))},
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: {text: 'text', level: 'level'},
    prepare: ({text, level}: Pick<Heading, 'text' | 'level'>) => ({
      title: headingPlainText(text) || 'Untitled heading',
      subtitle: level?.toUpperCase(),
    }),
  },
})

const LEVEL_PILLS = HEADING_LEVELS.map((value) => ({value, title: value.toUpperCase()}))

function HeadingInput(props: ObjectInputProps) {
  const {lockedLevel} = (props.schemaType.options ?? {}) as HeadingOptions
  const value = props.value as Partial<Heading> | undefined
  const text = props.members.find((member): member is FieldMember => member.kind === 'field' && member.name === 'text')
  const render = {
    renderAnnotation: props.renderAnnotation,
    renderBlock: props.renderBlock,
    renderField: props.renderField,
    renderInlineBlock: props.renderInlineBlock,
    renderInput: props.renderInput,
    renderItem: props.renderItem,
    renderPreview: props.renderPreview,
  }
  return (
    <Stack gap={3}>
      {text ? <ObjectInputMember member={text} {...render} /> : null}
      {lockedLevel ? null : (
        <PillRow
          label="Heading Type"
          options={LEVEL_PILLS}
          value={value?.level ?? 'h2'}
          disabled={props.readOnly}
          onChange={(level) => props.onChange(set(level, ['level']))}
        />
      )}
    </Stack>
  )
}

type HeadingOptions = {lockedLevel?: HeadingLevel}

export type HeadingFieldOptions = {
  name?: string
  title?: string
  description?: string
  required?: boolean
  maxLength?: number
  level?: HeadingLevel
  lockedLevel?: HeadingLevel
  group?: string
  fieldset?: string
}

export function headingField({
  name = 'heading',
  title,
  description,
  required = false,
  maxLength,
  level = 'h2',
  lockedLevel,
  group,
  fieldset,
}: HeadingFieldOptions = {}): FieldDefinition {
  const options: HeadingOptions = {lockedLevel}
  return defineField({
    name,
    title,
    description,
    group,
    fieldset,
    type: 'fields.heading',
    initialValue: {level: lockedLevel ?? level},
    options,
    validation: (rule) =>
      rule.custom((value: Heading | undefined) => {
        const text = headingPlainText(value?.text).trim()
        if (required && !text) return 'Add a heading.'
        if (maxLength && text.length > maxLength) return `Keep the heading to ${maxLength} characters.`
        if (lockedLevel && value && value.level !== lockedLevel) {
          return {message: `This heading must be ${lockedLevel.toUpperCase()}.`, path: ['level']}
        }
        return true
      }),
  })
}
