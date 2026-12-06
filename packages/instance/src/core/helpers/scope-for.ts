import {shortHash} from '#instance/core/utils/short-hash'

export function scopeFor(definitionId: string, version: string): string {
  return `ib${shortHash(`${definitionId}:${version}`)}`
}
