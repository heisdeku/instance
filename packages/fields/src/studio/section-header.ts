import {defineField, type FieldDefinition} from 'sanity'
import {type HeadingFieldOptions, headingField} from './heading'
import {ctasField} from './link'
import {type RICH_TEXT_PRESETS, richTextField} from './rich-text'

export function sectionHeaderFields({
  heading,
  eyebrow = true,
  description = 'inline',
  ctas = 0,
  group,
}: {
  heading?: HeadingFieldOptions
  eyebrow?: boolean
  description?: keyof typeof RICH_TEXT_PRESETS | false
  ctas?: number
  group?: string
} = {}): FieldDefinition[] {
  const fields: FieldDefinition[] = []

  if (eyebrow) fields.push(defineField({name: 'eyebrow', title: 'Eyebrow', type: 'string', group}))

  fields.push(headingField({group, ...heading}))

  if (description) fields.push(richTextField({name: 'description', title: 'Description', preset: description, group}))
  if (ctas > 0) fields.push(ctasField({max: ctas, group}))

  return fields
}
