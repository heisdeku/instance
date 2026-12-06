import {compile} from 'tailwindcss'
import tailwindTheme from 'tailwindcss/theme.css?raw'
import {type Breakpoints, DEFAULT_BREAKPOINTS} from '#instance/core/breakpoints'
import {CONTAIN_CSS, EASING_CSS, effectKeyframes, effectsCss, STILL_CSS} from '#instance/core/helpers/effects-css'
import {isContainer} from '#instance/core/helpers/is-container'
import {nodeClass} from '#instance/core/helpers/node-class'
import {OVERLAY_CSS, usesOverlays} from '#instance/core/helpers/overlay-css'
import {resolveStyleValue} from '#instance/core/helpers/resolve-style-value'
import {tailwindClass} from '#instance/core/helpers/tailwind-class'
import {
  type BlockNode,
  BREAKPOINTS,
  type Breakpoint,
  type Design,
  type NodeStyle,
  type StyleProps,
  type StyleValue,
} from '#instance/core/types'
import {kebab} from '#instance/core/utils/kebab'

const THEME_ID = 'instance:tailwind-theme'
const ACTIVE = '[open],[data-active],[aria-expanded="true"]'
const INTERACTIVE = 'details,[data-instance-trigger],[data-instance-slide]'
const UNKNOWN_UTILITY = /Cannot apply unknown utility class `([^`]+)`/

export async function compileCss(
  design: Design,
  scope: string,
  breakpoints: Breakpoints = DEFAULT_BREAKPOINTS,
): Promise<string> {
  const rejected = new Set<string>()
  for (;;) {
    try {
      return await compileOnce(design, scope, breakpoints, rejected)
    } catch (error) {
      const utility = (error instanceof Error ? UNKNOWN_UTILITY.exec(error.message)?.[1] : undefined)?.replace(
        /^@min-\[[^\]]+\]:/,
        '',
      )
      if (!utility || rejected.has(utility)) throw error
      rejected.add(utility)
    }
  }
}

async function compileOnce(
  design: Design,
  scope: string,
  breakpoints: Breakpoints,
  rejected: ReadonlySet<string>,
): Promise<string> {
  const queries: Record<Breakpoint, string | null> = {
    base: null,
    md: `${breakpoints.md}px`,
    lg: `${breakpoints.lg}px`,
  }
  const rules: string[] = []

  const ruleFor = (selector: string, style: NodeStyle, atRule?: string) => {
    const byProperty = new Map<keyof StyleProps, {bp: Breakpoint; css: string}[]>()
    for (const bp of BREAKPOINTS) {
      for (const [property, value] of Object.entries(style[bp] ?? {}) as [keyof StyleProps, StyleValue][]) {
        const entries = byProperty.get(property) ?? []
        entries.push({bp, css: resolveStyleValue(value)})
        byProperty.set(property, entries)
      }
    }

    const utilities: string[] = []
    const plain: Record<Breakpoint, string> = {base: '', md: '', lg: ''}
    for (const [property, entries] of byProperty) {
      const name = kebab(property)
      const classes = entries.map(({css}) => tailwindClass(property, css, name))
      if (classes.every((utility) => utility !== null && !rejected.has(utility))) {
        for (const [i, {bp}] of entries.entries()) {
          const query = queries[bp]
          utilities.push(query ? `@min-[${query}]:${classes[i]}` : `${classes[i]}`)
        }
        continue
      }
      for (const {bp, css} of entries) plain[bp] += `${name}:${css};`
    }

    const body = [
      plain.base,
      utilities.length ? `@apply ${utilities.join(' ')};` : '',
      plain.md ? `@container (width >= ${queries.md}){${plain.md}}` : '',
      plain.lg ? `@container (width >= ${queries.lg}){${plain.lg}}` : '',
    ].join('')
    if (body) rules.push(atRule ? `${atRule}{${selector}{${body}}}` : `${selector}{${body}}`)
  }

  const effects: string[] = []
  const visit = (node: BlockNode) => {
    const selector = `.${nodeClass(scope, node.id)}`
    ruleFor(selector, node.style)
    if (node.effects) effects.push(effectsCss(scope, node.id, selector, node.effects))
    if (node.type === 'box' && node.variants?.length) {
      const changed = new Set<string>()
      for (const variant of node.variants) {
        const inVariant = `${selector}[data-instance-variant="${variant.name}"]`
        for (const [id, style] of Object.entries(variant.overrides)) {
          changed.add(id)
          ruleFor(id === node.id ? inVariant : `${inVariant} .${nodeClass(scope, id)}`, style)
        }
      }
      if (node.variantTransition && changed.size) {
        const {duration, easing} = node.variantTransition
        const layers = [...changed].map((id) => `.${nodeClass(scope, id)}`).join(',')
        effects.push(
          `@media (prefers-reduced-motion: no-preference){:where(${layers}){transition:all ${duration}s ${EASING_CSS[easing]}}}`,
        )
      }
    }
    if (node.states?.hover) ruleFor(`${selector}:hover`, {base: node.states.hover}, '@media (hover: hover)')
    if (node.states?.active) {
      ruleFor(`${selector}:is(${ACTIVE})`, {base: node.states.active})
      ruleFor(selector, {base: node.states.active}, `@scope (${ACTIVE}) to (${INTERACTIVE})`)
    }
    if (node.type === 'button') {
      for (const variant of node.variants) ruleFor(`${selector}[data-variant="${variant.name}"]`, variant.style)
    }
    if (isContainer(node)) node.children.forEach(visit)
  }
  visit(design.root)

  const input = [
    `@import "${THEME_ID}" layer(theme) theme(reference);`,
    `.${scope}{container-type:inline-size}`,
    `:where(.${scope},.${scope} *){box-sizing:border-box}`,
    `:where(.${scope} img){display:block;max-width:100%;height:auto}`,
    `:where(.${scope} :is(h1,h2,h3,h4,h5,h6,p,ul)){margin:0}`,
    `:where(.${scope} a){color:inherit}`,
    `:where(.${scope} .instance-text-fill){display:inline-block;background-color:currentColor;mask:var(--instance-mask) center/contain no-repeat}`,
    `:where(.${scope} .instance-icon){width:1em;height:1em;flex-shrink:0}`,
    `:where(.${scope} video){display:block;max-width:100%}`,
    `:where(.${scope} [hidden]){display:none!important}`,
    `:where(.${scope} summary){list-style:none;cursor:pointer}`,
    `:where(.${scope} summary)::-webkit-details-marker{display:none}`,
    `:where(.${scope} button){font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer}`,
    `:where(.${scope} button:disabled){opacity:.35;cursor:default;pointer-events:none}`,
    `:where(.${scope} [role=tab]){cursor:pointer}`,
    `:where(.${scope} [data-instance-slides]){overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain}`,
    `:where(.${scope} [data-instance-slides])::-webkit-scrollbar{display:none}`,
    `:where(.${scope} [data-instance-slides]>*){scroll-snap-align:start;flex-shrink:0}`,
    `@media (prefers-reduced-motion: no-preference){:where(.${scope} details){interpolate-size:allow-keywords}:where(.${scope} details)::details-content{height:0;overflow:clip;transition:height .3s ease,content-visibility .3s allow-discrete}:where(.${scope} details[open])::details-content{height:auto}:where(.${scope} [data-instance-slides]){scroll-behavior:smooth}}`,
    `:where(.${scope} .instance-rating){display:inline-grid;vertical-align:middle}`,
    `:where(.${scope} .instance-rating>span){grid-area:1/1;display:flex;gap:inherit;overflow:hidden;white-space:nowrap}`,
    `:where(.${scope} .instance-rating>span:first-child){opacity:.3}`,
    ...rules,
    ...(effects.length ? [CONTAIN_CSS(scope), effectKeyframes(scope), ...effects, STILL_CSS(scope)] : []),
    ...(usesOverlays(design.root) ? [OVERLAY_CSS(scope)] : []),
  ].join('\n')

  const compiler = await compile(input, {
    loadStylesheet: async (id, base) => {
      if (id !== THEME_ID) throw new Error(`Block CSS cannot import ${id}`)
      return {path: id, base, content: tailwindTheme}
    },
  })
  return compiler.build([])
}
