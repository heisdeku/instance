import {renderToStaticMarkup} from 'react-dom/server'
import {createSchema, defineType} from 'sanity'
import {describe, expect, it} from 'vitest'
import {Heading, RichText} from '../src/react'
import {
  anchorIdField,
  ctasField,
  fieldTypes,
  type HeadingTextValue,
  headingField,
  imageField,
  linkFromHref,
  linkHref,
  mediaField,
  type ResolvedLink,
  richTextField,
  sectionHeaderFields,
  seoField,
  slugField,
  visibilityFields,
} from '../src/studio'

const text: HeadingTextValue = [
  {
    _key: 'b',
    _type: 'block',
    children: [
      {_key: 's1', _type: 'span', text: 'Build pages '},
      {_key: 's2', _type: 'span', text: 'faster', marks: ['em']},
    ],
  },
]
const pathFor = (target: {_type: string; slug?: string}) => `/${target.slug}`

describe('schema', () => {
  it('compiles with every type and helper and reports no problems', () => {
    const schema = createSchema({
      name: 'test',
      types: [
        ...fieldTypes({linkableTypes: ['page']}),
        defineType({
          name: 'page',
          type: 'document',
          fields: [
            {name: 'title', type: 'string'},
            slugField(),
            ...sectionHeaderFields({heading: {lockedLevel: 'h1', required: true}, ctas: 2}),
            headingField({name: 'subheading', level: 'h3', maxLength: 80}),
            richTextField({preset: 'full'}),
            imageField({required: true}),
            mediaField(),
            ctasField({name: 'footerButtons'}),
            seoField(),
            anchorIdField(),
            ...visibilityFields(),
          ],
        }),
      ],
    })
    const problems = schema._validation?.flatMap((group) => group.problems.filter((p) => p.severity === 'error'))
    expect(problems).toEqual([])
  })

  it('leaves out internal links when no document types are linkable', () => {
    const schema = createSchema({name: 'test', types: fieldTypes({linkableTypes: []})})
    const link = schema.get('fields.link') as {fields: {name: string}[]}
    expect(link.fields.map((field) => field.name)).not.toContain('internal')
    expect(schema._validation?.flatMap((group) => group.problems.filter((p) => p.severity === 'error'))).toEqual([])
  })
})

describe('heading', () => {
  it('renders at its level with emphasis', () => {
    const html = renderToStaticMarkup(<Heading value={{_type: 'fields.heading', level: 'h1', text}} />)
    expect(html).toBe('<h1>Build pages <em>faster</em></h1>')
  })

  it('renders nothing for an empty heading', () => {
    expect(renderToStaticMarkup(<Heading value={{_type: 'fields.heading', level: 'h2', text: []}} />)).toBe('')
  })
})

describe('linkHref', () => {
  const link = (fields: Partial<ResolvedLink>): ResolvedLink => ({_type: 'fields.link', type: 'external', ...fields})

  it('resolves each destination type', () => {
    expect(linkHref(link({type: 'internal', internal: {_id: 'p', _type: 'page', slug: 'about'}}), pathFor)).toEqual({
      href: '/about',
    })
    expect(linkHref(link({external: 'https://sanity.io'}), pathFor)).toEqual({href: 'https://sanity.io'})
    expect(linkHref(link({type: 'relative', relative: '/contact', params: '#form'}), pathFor)).toEqual({
      href: '/contact#form',
    })
    expect(linkHref(link({type: 'email', email: 'hi@example.com'}), pathFor)).toEqual({href: 'mailto:hi@example.com'})
    expect(linkHref(link({type: 'phone', phone: '+1 (555) 010-2000'}), pathFor)).toEqual({href: 'tel:+15550102000'})
  })

  it('opens in a new tab safely', () => {
    expect(linkHref(link({external: 'https://sanity.io', openInNewTab: true}), pathFor)).toEqual({
      href: 'https://sanity.io',
      target: '_blank',
      rel: 'noopener noreferrer',
    })
  })

  it('returns null without a destination, including a deleted internal page', () => {
    expect(linkHref(undefined, pathFor)).toBeNull()
    expect(linkHref(link({external: undefined}), pathFor)).toBeNull()
    expect(linkHref(link({type: 'internal', internal: null}), pathFor)).toBeNull()
  })
})

describe('linkFromHref', () => {
  it('maps each kind of old href', () => {
    expect(linkFromHref('https://sanity.io/docs?x=1')).toEqual({
      _type: 'fields.link',
      type: 'external',
      external: 'https://sanity.io/docs?x=1',
    })
    expect(linkFromHref('/contact')).toEqual({_type: 'fields.link', type: 'relative', relative: '/contact'})
    expect(linkFromHref('/pricing?plan=pro#faq')).toEqual({
      _type: 'fields.link',
      type: 'relative',
      relative: '/pricing',
      params: '?plan=pro#faq',
    })
    expect(linkFromHref('#team')).toEqual({_type: 'fields.link', type: 'relative', relative: '#team'})
    expect(linkFromHref('mailto:hi@example.com')).toEqual({
      _type: 'fields.link',
      type: 'email',
      email: 'hi@example.com',
    })
    expect(linkFromHref('tel:+15550102000')).toEqual({_type: 'fields.link', type: 'phone', phone: '+15550102000'})
  })

  it('treats placeholders as no link and leaves unreadable values alone', () => {
    expect(linkFromHref('#')).toBeNull()
    expect(linkFromHref('  ')).toBeNull()
    expect(linkFromHref('www.example.com')).toBeUndefined()
  })
})

describe('RichText', () => {
  it('renders link annotations and drops dead links to plain text', () => {
    const html = renderToStaticMarkup(
      <RichText
        pathFor={pathFor}
        value={[
          {
            _key: 'b',
            _type: 'block',
            style: 'normal',
            markDefs: [
              {_key: 'l1', _type: 'link', type: 'internal', internal: {_id: 'p', _type: 'page', slug: 'pricing'}},
              {_key: 'l2', _type: 'link', type: 'internal', internal: null},
            ],
            children: [
              {_key: 'a', _type: 'span', text: 'See ', marks: []},
              {_key: 'c', _type: 'span', text: 'pricing', marks: ['l1']},
              {_key: 'd', _type: 'span', text: ' or ', marks: []},
              {_key: 'e', _type: 'span', text: 'gone', marks: ['l2']},
            ],
          },
        ]}
      />,
    )
    expect(html).toBe('<p>See <a href="/pricing">pricing</a> or gone</p>')
  })
})
