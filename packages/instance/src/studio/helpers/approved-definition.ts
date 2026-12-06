import type {Design} from '#instance/core/types'

export type Thumbnail = {url: string; hotspot?: {x: number; y: number} | null}

export type ApprovedDefinition = {
  _id: string
  title: string
  description?: string
  category?: string
  approvedVersion: number
  design: Design
  thumbnail?: Thumbnail | null
}

export type DefinitionRow = {
  _id: string
  title: string
  description?: string
  category?: string
  approvedDesign: string
  approvedVersion?: number
  thumbnail?: Thumbnail | null
}

export const THUMBNAIL_PROJECTION = '"thumbnail": thumbnail{"url": asset->url, hotspot}'

export const DEFINITION_FIELDS = `_id, title, description, category, approvedDesign, approvedVersion, ${THUMBNAIL_PROJECTION}`
