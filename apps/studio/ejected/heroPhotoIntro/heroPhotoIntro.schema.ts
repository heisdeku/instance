import {anchorIdField, visibilityFields} from '@instance/fields'
import {defineField, defineType} from 'sanity'

/** Ejected from the Instance block "Hero · Photo with intro and buttons". Register it in the schema and add it to your page builder. */
export const heroPhotoIntro = defineType({
  name: 'heroPhotoIntro',
  title: 'Hero · Photo with intro and buttons',
  type: 'object',
  groups: [
    {name: 'content', title: 'Content', default: true},
    {name: 'options', title: 'Options'},
  ],
  fields: [
    defineField({name: 'eyebrow', title: 'Eyebrow', type: 'string'}),
    defineField({name: 'heading', title: 'Heading', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'intro', title: 'Intro', type: 'fields.richText'}),
    defineField({name: 'primaryCta', title: 'Primary button', type: 'fields.labeledLink'}),
    defineField({
      name: 'primaryCtaVariant',
      title: 'Primary button style',
      type: 'string',
      options: {list: [{title: 'Outline', value: 'outline'}]},
    }),
    defineField({name: 'secondaryCta', title: 'Secondary button', type: 'fields.labeledLink'}),
    defineField({name: 'image', title: 'Image', type: 'fields.image'}),
    anchorIdField({group: 'options'}),
    ...visibilityFields({group: 'options'}),
  ],
  preview: {
    select: {title: 'eyebrow'},
    prepare: ({title}) => ({
      title: title || 'Hero · Photo with intro and buttons',
      subtitle: 'Hero · Photo with intro and buttons',
    }),
  },
})
