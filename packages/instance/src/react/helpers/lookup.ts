import type {SlotValue} from '#instance/core/types'
import type {ValueScope} from '#instance/react/types'

export function lookup(scope: ValueScope, slot: string): {value: SlotValue; path: string} | undefined {
  const value = scope.values.find((v) => v.slot === slot)
  if (value) return {value, path: `${scope.basePath}[_key=="${value._key}"]`}
  return scope.parent ? lookup(scope.parent, slot) : undefined
}
