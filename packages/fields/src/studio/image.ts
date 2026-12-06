import {defineField, defineType, type FieldDefinition} from 'sanity'
import type {FieldPlacement} from './link'

type ImageParent = {asset?: {_ref: string}; decorative?: boolean}

export const imageType = defineType({
  name: 'fields.image',
  title: 'Image',
  type: 'image',
  options: {hotspot: true},
  fields: [
    defineField({
      name: 'decorative',
      title: 'Decorative',
      type: 'boolean',
      description: 'Turn on when the image adds nothing a screen reader user would miss.',
      initialValue: false,
    }),
    defineField({
      name: 'alt',
      title: 'Alternative text',
      type: 'string',
      description: 'What the image shows, for people who cannot see it.',
      hidden: ({parent}: {parent?: ImageParent}) => parent?.decorative === true,
      validation: (rule) => [
        rule.max(300),
        rule
          .custom((alt: string | undefined, context) => {
            const parent = context.parent as ImageParent | undefined
            if (!parent?.asset || parent.decorative || alt?.trim()) return true
            return 'Describe the image for screen readers, or mark it decorative.'
          })
          .warning(),
      ],
    }),
    defineField({name: 'caption', title: 'Caption', type: 'string'}),
    defineField({name: 'credit', title: 'Credit', type: 'string'}),
  ],
})

export function imageField({
  name = 'image',
  title = 'Image',
  required = false,
  group,
  fieldset,
}: FieldPlacement & {required?: boolean} = {}): FieldDefinition {
  return defineField({
    name,
    title,
    group,
    fieldset,
    type: 'fields.image',
    validation: (rule) => (required ? rule.required().assetRequired() : rule),
  })
}
