import {isIconName} from '#instance/core/helpers/icons'
import type {Binding, IconRef} from '#instance/core/types'
import {lookup} from '#instance/react/helpers/lookup'
import type {ValueScope} from '#instance/react/types'

export function numberValue(binding: Binding<number>, scope: ValueScope): {value?: number; path?: string} {
  if (binding.kind === 'static') return {value: binding.value}
  const found = lookup(scope, binding.slot)
  if (found?.value._type !== 'instance.numberValue' || found.value.value === undefined) return {}
  return {value: found.value.value, path: `${found.path}.value`}
}

export function iconValue(binding: Binding<IconRef>, scope: ValueScope): {icon?: IconRef; path?: string} {
  if (binding.kind === 'static') return {icon: binding.value}
  const found = lookup(scope, binding.slot)
  if (found?.value._type !== 'instance.iconValue') return {}
  const {source, value, upload} = found.value
  if (source === 'upload') return upload ? {icon: {kind: 'upload', url: upload}, path: `${found.path}.upload`} : {}
  if (!value || !isIconName(value)) return {}
  return {icon: {kind: 'set', name: value}, path: `${found.path}.value`}
}
