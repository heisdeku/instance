import type {FieldsConfig} from '@instance/fields'
import type {Breakpoints} from '#instance/core/breakpoints'
import type {Tokens} from '#instance/core/types'
import type {InstanceComponents} from '#instance/react/types'
import type {ReviewStatus} from '#instance/studio/schema/schema'

export type InstanceConfig = {
  tokens?: Tokens
  components?: InstanceComponents
  allowRawValues?: boolean
  approverRoles?: string[]
  breakpoints?: Breakpoints
  stylesheets?: string[]
  previewUrl?: string
  fields?: FieldsConfig
}

export type ResolvedConfig = {
  tokens: Tokens
  components: InstanceComponents
  allowRawValues: boolean
  approverRoles: string[]
  breakpoints?: Breakpoints
  stylesheets: string[]
  previewUrl?: string
}

export type Loadable<T> = {state: 'loading'} | {state: 'error'; error: Error} | {state: 'ready'; value: T}

export type DefinitionDoc = {
  design?: string
  approvedVersion?: number
  review?: {status?: ReviewStatus; note?: string}
}

export type StoredImage = {asset?: {_ref: string}; hotspot?: {x: number; y: number}}

export type EditorDocument = {
  title?: string
  design?: string
  thumbnail?: StoredImage
  review?: {status?: ReviewStatus; note?: string}
}
