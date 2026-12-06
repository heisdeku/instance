import {defineField, type FieldDefinition, type SlugOptions} from 'sanity'
import type {FieldPlacement} from './link'

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function slugField({
  name = 'slug',
  title = 'Slug',
  source = 'title',
  maxLength = 96,
  isUnique,
  group,
  fieldset,
}: FieldPlacement & {source?: string; maxLength?: number; isUnique?: SlugOptions['isUnique']} = {}): FieldDefinition {
  return defineField({
    name,
    title,
    group,
    fieldset,
    type: 'slug',
    options: {source, maxLength, isUnique},
    validation: (rule) =>
      rule.required().custom((value: {current?: string} | undefined) => {
        if (!value?.current) return true
        return SLUG.test(value.current) || 'Use lowercase letters, numbers and single hyphens.'
      }),
  })
}

export function anchorIdField({
  name = 'anchorId',
  title = 'Anchor',
  group,
  fieldset,
}: FieldPlacement = {}): FieldDefinition {
  return defineField({
    name,
    title,
    group,
    fieldset,
    type: 'string',
    description: 'Lets links jump to this section with #anchor. Lowercase words joined by hyphens.',
    validation: (rule) =>
      rule.custom(
        (value: string | undefined) => !value || SLUG.test(value) || 'Use lowercase words joined by hyphens.',
      ),
  })
}

export function visibilityFields({group, fieldset}: Omit<FieldPlacement, 'name' | 'title'> = {}): FieldDefinition[] {
  return [
    defineField({
      name: 'hidden',
      title: 'Hidden',
      type: 'boolean',
      description: 'Keep it in the page but show it nowhere.',
      initialValue: false,
      group,
      fieldset,
    }),
    defineField({
      name: 'hideOnDesktop',
      title: 'Hide on desktop',
      type: 'boolean',
      description: 'Hide from 1024px up.',
      initialValue: false,
      group,
      fieldset,
    }),
    defineField({
      name: 'hideOnMobile',
      title: 'Hide on mobile',
      type: 'boolean',
      description: 'Hide below 1024px.',
      initialValue: false,
      group,
      fieldset,
    }),
  ]
}
