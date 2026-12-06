import {defineField, defineType, type FieldDefinition} from 'sanity'
import {LINK_TYPES, type Link, type LinkType} from '../types'
import {LinkInput} from './inputs/link-input'
import {LinkTypeInput} from './inputs/link-type-input'

const TYPE_TITLES: Record<LinkType, string> = {
  internal: 'Page on this site',
  external: 'Another website',
  relative: 'Path or #section',
  email: 'Email',
  phone: 'Phone',
}

const hiddenUnless =
  (type: LinkType) =>
  ({parent}: {parent?: Partial<Link>}) =>
    parent?.type !== type

const hiddenForContactLinks = ({parent}: {parent?: Partial<Link>}) =>
  parent?.type === 'email' || parent?.type === 'phone'

export function linkType(linkableTypes: string[]) {
  const types = linkableTypes.length > 0 ? LINK_TYPES : LINK_TYPES.filter((type) => type !== 'internal')
  return defineType({
    name: 'fields.link',
    title: 'Link',
    type: 'object',
    fieldsets: [{name: 'advanced', title: 'Advanced (Optional)', options: {collapsible: true, collapsed: true}}],
    components: {input: LinkInput},
    fields: [
      defineField({
        name: 'type',
        title: 'Links to',
        type: 'string',
        initialValue: types[0],
        options: {list: types.map((value) => ({value, title: TYPE_TITLES[value]}))},
        components: {input: LinkTypeInput},
        validation: (rule) => rule.required(),
      }),
      ...(linkableTypes.length > 0
        ? [
            defineField({
              name: 'internal',
              title: 'Page',
              type: 'reference',
              to: linkableTypes.map((type) => ({type})),
              weak: false,
              hidden: hiddenUnless('internal'),
            }),
          ]
        : []),
      defineField({
        name: 'external',
        title: 'URL',
        type: 'url',
        hidden: hiddenUnless('external'),
        validation: (rule) => rule.uri({scheme: ['http', 'https']}),
      }),
      defineField({
        name: 'relative',
        title: 'Path',
        type: 'string',
        description: 'A path on this site, like /contact, or #section to jump within the page.',
        hidden: hiddenUnless('relative'),
        validation: (rule) =>
          rule.custom(
            (value: string | undefined) =>
              !value || /^[/#]/.test(value) || 'Start with / for a path or # for a section.',
          ),
      }),
      defineField({
        name: 'email',
        title: 'Email address',
        type: 'string',
        hidden: hiddenUnless('email'),
        validation: (rule) => rule.email(),
      }),
      defineField({
        name: 'phone',
        title: 'Phone number',
        type: 'string',
        hidden: hiddenUnless('phone'),
        validation: (rule) =>
          rule.custom(
            (value: string | undefined) =>
              !value || /^\+?[\d\s().-]{5,}$/.test(value) || 'Use digits, spaces and an optional leading +.',
          ),
      }),
      defineField({
        name: 'openInNewTab',
        title: 'Open in a new tab',
        type: 'boolean',
        initialValue: false,
        fieldset: 'advanced',
        hidden: hiddenForContactLinks,
      }),
      defineField({
        name: 'params',
        title: 'Anchor or query',
        type: 'string',
        description: 'Added to the end of the link, like #pricing or ?ref=footer.',
        fieldset: 'advanced',
        hidden: hiddenForContactLinks,
        validation: (rule) =>
          rule.custom((value: string | undefined) => !value || /^[#?]\S+$/.test(value) || 'Start with # or ?.'),
      }),
    ],
    validation: (rule) =>
      rule
        .custom((value: Link | undefined) => {
          if (!value?.type || value[value.type]) return true
          return {message: `Add the ${TYPE_TITLES[value.type].toLowerCase()} this links to.`, path: [value.type]}
        })
        .warning(),
    preview: {
      select: {
        type: 'type',
        internalTitle: 'internal.title',
        internalRef: 'internal._ref',
        external: 'external',
        relative: 'relative',
        email: 'email',
        phone: 'phone',
      },
      prepare: ({type, internalTitle, internalRef, ...rest}: LinkPreview) => {
        const destination =
          type === 'internal' ? (internalTitle ?? (internalRef ? 'Linked page' : undefined)) : type && rest[type]
        return {title: destination || 'No destination', subtitle: type && TYPE_TITLES[type]}
      },
    },
  })
}

export const DEFAULT_CTA_VARIANTS = [
  {title: 'Primary', value: 'primary'},
  {title: 'Secondary', value: 'secondary'},
  {title: 'Text', value: 'text'},
]

export function ctaType(variants: {title: string; value: string}[]) {
  return defineType({
    name: 'fields.cta',
    title: 'Button',
    type: 'object',
    options: {collapsible: true, collapsed: false},
    fields: [
      defineField({name: 'label', title: 'Label', type: 'string', validation: (rule) => rule.required()}),
      defineField({name: 'link', title: 'Link', type: 'fields.link', validation: (rule) => rule.required()}),
      defineField({
        name: 'variant',
        title: 'Style',
        type: 'string',
        initialValue: variants[0]?.value,
        options: {list: variants, layout: 'radio', direction: 'horizontal'},
      }),
    ],
    preview: {
      select: {label: 'label', variant: 'variant'},
      prepare: ({label, variant}: {label?: string; variant?: string}) => ({
        title: label || 'Button',
        subtitle: variants.find((option) => option.value === variant)?.title,
      }),
    },
  })
}

export const labeledLinkType = defineType({
  name: 'fields.labeledLink',
  title: 'Link',
  type: 'object',
  options: {collapsible: true, collapsed: false},
  fields: [
    defineField({name: 'label', title: 'Label', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'link', title: 'Link', type: 'fields.link', validation: (rule) => rule.required()}),
  ],
  preview: {select: {title: 'label'}},
})

export function ctaField({name = 'cta', title = 'Button', group, fieldset}: FieldPlacement = {}): FieldDefinition {
  return defineField({name, title, type: 'fields.cta', group, fieldset})
}

export function ctasField({
  name = 'ctas',
  title = 'Buttons',
  max = 2,
  group,
  fieldset,
}: FieldPlacement & {max?: number} = {}): FieldDefinition {
  return defineField({
    name,
    title,
    group,
    fieldset,
    type: 'array',
    of: [{type: 'fields.cta'}],
    validation: (rule) => rule.max(max),
  })
}

type LinkPreview = {
  type?: LinkType
  internalTitle?: string
  internalRef?: string
} & Partial<Record<Exclude<LinkType, 'internal'>, string>>

export type FieldPlacement = {name?: string; title?: string; group?: string; fieldset?: string}
