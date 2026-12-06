import {defineField, defineType, type FieldDefinition} from 'sanity'
import type {FieldPlacement} from './link'

export const seoType = defineType({
  name: 'fields.seo',
  title: 'SEO',
  type: 'object',
  options: {collapsible: true, collapsed: true},
  fields: [
    defineField({
      name: 'metaTitle',
      title: 'Title',
      type: 'string',
      description: 'Shown in search results and browser tabs. Falls back to the page title.',
      validation: (rule) => rule.max(60).warning('Search engines cut titles after about 60 characters.'),
    }),
    defineField({
      name: 'metaDescription',
      title: 'Description',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(160).warning('Search engines cut descriptions after about 160 characters.'),
    }),
    defineField({
      name: 'ogImage',
      title: 'Social sharing image',
      type: 'fields.image',
      description: '1200 × 630 works everywhere.',
    }),
    defineField({
      name: 'canonicalUrl',
      title: 'Canonical URL',
      type: 'url',
      description: 'Only set this when the same content lives at another address.',
      validation: (rule) => rule.uri({scheme: ['https']}),
    }),
    defineField({name: 'noIndex', title: 'Hide from search engines', type: 'boolean', initialValue: false}),
    defineField({
      name: 'noFollow',
      title: 'Ask search engines not to follow links',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'structuredData',
      title: 'Structured data (JSON-LD)',
      type: 'text',
      rows: 8,
      validation: (rule) =>
        rule.custom((value: string | undefined) => {
          if (!value?.trim()) return true
          try {
            JSON.parse(value)
            return true
          } catch {
            return 'This is not valid JSON.'
          }
        }),
    }),
  ],
})

export function seoField({name = 'seo', title = 'SEO', group, fieldset}: FieldPlacement = {}): FieldDefinition {
  return defineField({name, title, group, fieldset, type: 'fields.seo'})
}
