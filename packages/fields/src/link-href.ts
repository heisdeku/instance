import type {InternalTarget, ResolvedLink} from './types'

export type LinkAttributes = {href: string; target?: '_blank'; rel?: 'noopener noreferrer'}

export function linkHref(
  link: ResolvedLink | undefined,
  pathFor: (target: InternalTarget) => string,
): LinkAttributes | null {
  if (!link) return null
  let base: string | undefined
  switch (link.type) {
    case 'internal':
      base = link.internal ? pathFor(link.internal) : undefined
      break
    case 'external':
      base = link.external
      break
    case 'relative':
      base = link.relative
      break
    case 'email':
      return link.email ? {href: `mailto:${link.email}`} : null
    case 'phone':
      return link.phone ? {href: `tel:${link.phone.replace(/[^\d+]/g, '')}`} : null
  }
  if (!base) return null
  const href = `${base}${link.params ?? ''}`
  return link.openInNewTab ? {href, target: '_blank', rel: 'noopener noreferrer'} : {href}
}
