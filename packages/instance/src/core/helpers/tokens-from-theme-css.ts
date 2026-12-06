import type {Token, TokenGroup, Tokens} from '#instance/core/types'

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
      tokens[group] = [...(tokens[group] ?? []), token]
    }
  }
  return tokens
}

export type {Token, TokenGroup, Tokens} from '#instance/core/types'
