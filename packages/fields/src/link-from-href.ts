import type {Link} from './types'

export function linkFromHref(href: string): Omit<Link, 'internal'> | null | undefined {
  const value = href.trim()
  if (value === '' || value === '#') return null
  if (/^https?:\/\//i.test(value)) return {_type: 'fields.link', type: 'external', external: value}
  if (/^mailto:/i.test(value)) return {_type: 'fields.link', type: 'email', email: value.slice('mailto:'.length)}
  if (/^tel:/i.test(value)) return {_type: 'fields.link', type: 'phone', phone: value.slice('tel:'.length)}
  if (value.startsWith('#')) return {_type: 'fields.link', type: 'relative', relative: value}
  if (value.startsWith('/')) {
    const split = value.search(/[?#]/)
    if (split === -1) return {_type: 'fields.link', type: 'relative', relative: value}
    return {_type: 'fields.link', type: 'relative', relative: value.slice(0, split), params: value.slice(split)}
  }
  return undefined
}
