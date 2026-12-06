import type {InternalTarget} from '@instance/fields/react'

export function slugPath(target: InternalTarget): string {
  return `/${target.slug ?? ''}`
}
