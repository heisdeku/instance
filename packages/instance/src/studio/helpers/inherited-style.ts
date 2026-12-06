import {type BlockNode, BREAKPOINTS, type Breakpoint, type StyleProperty, type StyleValue} from '#instance/core/types'

export function inheritedStyle(
  node: BlockNode,
  breakpoint: Breakpoint,
  property: StyleProperty,
): StyleValue | undefined {
  const index = BREAKPOINTS.indexOf(breakpoint)
  for (let i = index - 1; i >= 0; i--) {
    const value = node.style[BREAKPOINTS[i]!]?.[property]
    if (value) return value
  }
  return undefined
}
