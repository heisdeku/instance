import type {Token, TokenGroup, Tokens} from './types'

/** Tailwind v4 namespaces mapped to builder token groups. */
const THEME_NAMESPACES: [prefix: string, group: TokenGroup][] = [
  ['--color-', 'color'],
  ['--spacing-', 'space'],
  ['--container-', 'size'],
  ['--font-weight-', 'fontWeight'],
  ['--font-', 'fontFamily'],
  ['--text-', 'fontSize'],
  ['--leading-', 'lineHeight'],
  ['--radius-', 'radius'],
  ['--shadow-', 'shadow'],
]

/**
 * Builds a token manifest from the `@theme` blocks of a Tailwind v4 stylesheet, so a host with a
 * design system gets token pickers by pointing the plugin at its CSS. Declarations outside
 * `@theme`, `--text-*--line-height` style modifiers and values that reference other variables
 * without a literal fallback are skipped, since the Studio needs a literal to preview.
 */
export function tokensFromThemeCss(css: string): Tokens {
  const tokens: Tokens = {}
  for (const block of css.matchAll(/@theme[^{]*\{([^}]*)\}/g)) {
    for (const [, name, rawValue] of block[1]!.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
      if (name!.includes('--', 2)) continue
      const namespace = THEME_NAMESPACES.find(([prefix]) => name!.startsWith(prefix))
      if (!namespace) continue
      const [prefix, group] = namespace
      const value = rawValue!.trim()
      if (value.startsWith('var(') && !value.includes(',')) continue
      const token: Token = {name: name!.slice(prefix.length), value, cssVar: name}
      ;(tokens[group] ??= []).push(token)
    }
  }
  return tokens
}
