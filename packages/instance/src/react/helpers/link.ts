import {type InternalTarget, type LinkAttributes, linkHref} from '@instance/fields/react'
import type {Binding, LinkValue} from '#instance/core/types'
import {lookup} from '#instance/react/helpers/lookup'
import type {ValueScope} from '#instance/react/types'

type ResolvedButton = {label: string; attributes: LinkAttributes | null; variant?: string}

export function link(
  binding: Binding<LinkValue>,
  scope: ValueScope,
  pathFor: (target: InternalTarget) => string,
): {link?: ResolvedButton; path?: string} {
  if (binding.kind === 'static') return {link: {label: binding.value.label, attributes: {href: binding.value.href}}}
  const found = lookup(scope, binding.slot)
  if (found?.value._type !== 'instance.linkValue' || !found.value.label) return {}
  return {
    link: {label: found.value.label, attributes: linkHref(found.value.link, pathFor), variant: found.value.variant},
    path: `${found.path}.label`,
  }
}
