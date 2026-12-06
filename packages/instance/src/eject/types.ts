import type {Design} from '#instance/core/types'

export type EjectInput = {
  definitionId: string
  title: string
  design: Design
  typeName: string
}

export type EjectFile = {path: string; contents: string}
