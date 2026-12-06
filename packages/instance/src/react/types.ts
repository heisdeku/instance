import type {InternalTarget} from '@instance/fields/react'
import type {ComponentType} from 'react'
import type {SlotValue} from '#instance/core/types'

export type InstanceComponents = Record<string, ComponentType<Record<string, string>>>

export type RenderContext = {
  scope: string
  components: InstanceComponents
  sanity?: (path: string) => string
  pathFor: (target: InternalTarget) => string
  nodeIds: boolean
  variantPreview?: {id: string; name: string}
  targets: ReadonlySet<string>
  instance: string
  masks: Record<string, string>
  itemIndex?: number
  group?: {kind: 'tabs' | 'carousel'; count: number}
}

export type ValueScope = {values: SlotValue[]; parent: ValueScope | null; basePath: string}
