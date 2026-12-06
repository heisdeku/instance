import type {StyleValue} from '#instance/core/types'

export function resolveStyleValue(value: StyleValue): string {
  if (value.kind === 'raw' || !value.cssVar) return value.value
  return `var(${value.cssVar},${value.value})`
}
