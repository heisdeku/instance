import {defineField, defineType} from 'sanity'

export const embedType = defineType({
  name: 'fields.embed',
  title: 'Embed',
  type: 'object',
  options: {collapsible: true, collapsed: false},
  fields: [
    defineField({
      name: 'url',
      title: 'URL',
      type: 'url',
      description: 'A YouTube, Vimeo, Figma, CodePen or other embeddable page.',
      validation: (rule) => rule.required().uri({scheme: ['https']}),
    }),
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      description: 'Read out by screen readers, so describe what the embed shows.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'aspect',
      title: 'Aspect ratio',
      type: 'string',
      initialValue: '16/9',
      options: {list: ['16/9', '4/3', '1/1', '9/16']},
    }),
  ],
  preview: {select: {title: 'title', subtitle: 'url'}},
})
