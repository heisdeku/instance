import {defineArrayMember, defineField, defineType} from 'sanity'

export const tableType = defineType({
  name: 'fields.table',
  title: 'Table',
  type: 'object',
  options: {collapsible: true, collapsed: false},
  fields: [
    defineField({name: 'caption', title: 'Caption', type: 'string'}),
    defineField({name: 'hasHeaderRow', title: 'First row is a header', type: 'boolean', initialValue: true}),
    defineField({
      name: 'rows',
      title: 'Rows',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'row',
          type: 'object',
          fields: [defineField({name: 'cells', title: 'Cells', type: 'array', of: [{type: 'string'}]})],
          preview: {
            select: {cells: 'cells'},
            prepare: ({cells}: {cells?: string[]}) => ({title: (cells ?? []).join(' · ') || 'Empty row'}),
          },
        }),
      ],
      validation: (rule) => rule.min(1),
    }),
  ],
  preview: {
    select: {caption: 'caption', rows: 'rows'},
    prepare: ({caption, rows}: {caption?: string; rows?: unknown[]}) => ({
      title: caption || 'Table',
      subtitle: `${rows?.length ?? 0} rows`,
    }),
  },
})
