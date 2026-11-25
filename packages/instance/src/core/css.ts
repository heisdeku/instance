import type {BlockNode, Breakpoint, Design, StyleProps, StyleValue, Tokens} from './types'

export type Breakpoints = {md: number; lg: number}

export const DEFAULT_BREAKPOINTS: Breakpoints = {md: 768, lg: 1024}

/**
 * Breakpoints are container queries on the block's root wrapper rather than media queries, so a
 * block responds to the width it is given. On a site that is the page width; in the builder canvas
 * it is the preview frame, which lets the Studio preview phone and tablet without an iframe.
 */
export function compileCss(
  design: Design,
  scope: string,
  tokens: Tokens,
  breakpoints: Breakpoints = DEFAULT_BREAKPOINTS,
): string {
  const rules: Record<Breakpoint, string[]> = {base: [], md: [], lg: []}

  const visit = (node: BlockNode) => {
    for (const bp of ['base', 'md', 'lg'] as const) {
      const props = node.style[bp]
      if (!props) continue
      const declarations = declarationsFor(props, tokens)
      if (declarations) rules[bp].push(`.${nodeClass(scope, node.id)}{${declarations}}`)
    }
    if (node.type === 'box' || node.type === 'repeater') node.children.forEach(visit)
  }
  visit(design.root)

  return [
    `.${scope}{container-type:inline-size}`,
    `.${scope},.${scope} *{box-sizing:border-box}`,
    `.${scope} img{display:block;max-width:100%;height:auto}`,
    `.${scope} :where(h1,h2,h3,h4,h5,h6,p,ul){margin:0}`,
    `.${scope} :where(a){color:inherit}`,
    ...rules.base,
    rules.md.length ? `@container (min-width:${breakpoints.md}px){${rules.md.join('')}}` : '',
    rules.lg.length ? `@container (min-width:${breakpoints.lg}px){${rules.lg.join('')}}` : '',
  ].join('')
}

export function nodeClass(scope: string, nodeId: string): string {
  return `${scope}-${nodeId}`
}

function declarationsFor(props: StyleProps, tokens: Tokens): string {
  let out = ''
  for (const [property, value] of Object.entries(props) as [keyof StyleProps, StyleValue][]) {
    const css = resolveStyleValue(value, tokens)
    if (css === null) continue
    out += `${kebab(property)}:${css};`
  }
  return out
}

/** Returns null when a token is no longer in the host's manifest; the builder flags those. */
export function resolveStyleValue(value: StyleValue, tokens: Tokens): string | null {
  if (value.kind === 'raw') return value.value
  const token = tokens[value.group]?.find((t) => t.name === value.token)
  if (!token) return null
  return token.cssVar ? `var(${token.cssVar},${token.value})` : token.value
}

function kebab(property: string): string {
  return property.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
}

/** Short, stable, CSS-safe scope for one version of a definition (FNV-1a). */
export function scopeFor(definitionId: string, version: string): string {
  let hash = 0x811c9dc5
  for (const char of `${definitionId}:${version}`) {
    hash ^= char.charCodeAt(0)
    hash = Math.imul(hash, 0x01000193)
  }
  return `ib${(hash >>> 0).toString(36)}`
}
