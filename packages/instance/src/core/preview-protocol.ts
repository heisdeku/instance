import type {SlotValue} from '#instance/core/types'

export type PreviewRenderMessage = {
  source: 'instance'
  type: 'render'
  designJson: string
  values: SlotValue[]
  scope: string
}

export type PreviewChildMessage =
  | {source: 'instance'; type: 'ready'}
  | {source: 'instance'; type: 'height'; height: number}
