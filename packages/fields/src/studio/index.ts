import {definePlugin} from 'sanity'
import {embedType} from './embed'
import {headingTextType, headingType} from './heading'
import {imageType} from './image'
import {ctaType, DEFAULT_CTA_VARIANTS, labeledLinkType, linkType} from './link'
import {mediaType, videoType} from './media'
import {richTextType} from './rich-text'
import {seoType} from './seo'
import {tableType} from './table'

export type FieldsConfig = {
  linkableTypes: string[]
  ctaVariants?: {title: string; value: string}[]
}

export function fieldTypes({linkableTypes, ctaVariants = DEFAULT_CTA_VARIANTS}: FieldsConfig) {
  return [
    headingTextType,
    headingType,
    linkType(linkableTypes),
    ctaType(ctaVariants),
    labeledLinkType,
    imageType,
    videoType,
    mediaType,
    embedType,
    tableType,
    richTextType,
    seoType,
  ]
}

export const fields = definePlugin<FieldsConfig>((config) => ({
  name: '@instance/fields',
  schema: {types: fieldTypes(config)},
}))

export {headingPlainText} from '../heading-text'
export {linkFromHref} from '../link-from-href'
export {type LinkAttributes, linkHref} from '../link-href'
export {ctaProjection, linkProjection, richTextProjection} from '../projections'
export * from '../types'
export {type HeadingFieldOptions, headingField} from './heading'
export {imageField} from './image'
export {LinkInput} from './inputs/link-input'
export {LinkTypeInput} from './inputs/link-type-input'
export {PillRow} from './inputs/pill-row'
export {ctaField, ctasField, DEFAULT_CTA_VARIANTS, type FieldPlacement} from './link'
export {mediaField} from './media'
export {anchorIdField, slugField, visibilityFields} from './page-fields'
export {RICH_TEXT_PRESETS, type RichTextFieldOptions, richTextField, richTextType} from './rich-text'
export {sectionHeaderFields} from './section-header'
export {seoField} from './seo'
