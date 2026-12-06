import type {Easing, Effects, LoopKind, Motion, ScrollRange} from '#instance/core/types'

export const EASING_CSS: Record<Easing, string> = {
  ease: 'ease',
  'ease-in': 'ease-in',
  'ease-out': 'ease-out',
  'ease-in-out': 'ease-in-out',
  linear: 'linear',
  spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  bounce: 'cubic-bezier(0.68, -0.6, 0.32, 1.6)',
}

export const REST: Motion = {opacity: 1, x: 0, y: 0, scale: 1, rotate: 0, blur: 0}

export function pose(motion: Motion): string {
  const out: string[] = []
  if (motion.opacity !== REST.opacity) out.push(`opacity:${motion.opacity}`)
  if (motion.x !== 0 || motion.y !== 0) out.push(`translate:${motion.x}px ${motion.y}px`)
  if (motion.scale !== 1) out.push(`scale:${motion.scale}`)
  if (motion.rotate !== 0) out.push(`rotate:${motion.rotate}deg`)
  if (motion.blur !== 0) out.push(`filter:blur(${motion.blur}px)`)
  return out.join(';')
}

const LOOP_FRAMES: Record<LoopKind, string> = {
  pulse: '50%{scale:1.05}',
  float: '50%{translate:0 -8px}',
  rotate: 'to{rotate:360deg}',
  bounce: '50%{translate:0 -12px}',
  wiggle: '25%{rotate:-4deg}75%{rotate:4deg}',
  fade: '50%{opacity:.5}',
}

const SCROLL_RANGE_CSS: Record<ScrollRange, string> = {
  entering: 'entry 0% entry 100%',
  crossing: 'cover 0% cover 100%',
  leaving: 'exit 0% exit 100%',
}

type Animation = {value: string; timeline: string; range: string}

const animationRule = (selector: string, animations: Animation[]) =>
  animations.length
    ? `${selector}{animation:${animations.map((a) => a.value).join(',')};animation-timeline:${animations.map((a) => a.timeline).join(',')};animation-range:${animations.map((a) => a.range).join(',')}}`
    : ''

export function effectKeyframes(scope: string): string {
  return [
    ...Object.entries(LOOP_FRAMES).map(([kind, frames]) => `@keyframes ${scope}-loop-${kind}{${frames}}`),
    `@keyframes ${scope}-ticker{to{translate:-50% 0}}`,
  ].join('\n')
}

export function effectsCss(scope: string, nodeId: string, selector: string, effects: Effects): string {
  const rules: string[] = []
  const motionOnly: string[] = []
  const base: Animation[] = []

  if (effects.loop) {
    const {kind, duration, delay} = effects.loop
    const easing = kind === 'rotate' ? 'linear' : 'ease-in-out'
    base.push({
      value: `${scope}-loop-${kind} ${duration}s ${easing} ${delay}s infinite`,
      timeline: 'auto',
      range: 'normal',
    })
  }
  if (effects.scroll) {
    const name = `${scope}-${nodeId}-scroll`
    rules.push(`@keyframes ${name}{from{${pose(effects.scroll.from)}}to{${pose(effects.scroll.to)}}}`)
    rules.push(`:has(> ${selector}){overflow:clip}`)
    base.push({value: `${name} 1ms linear both`, timeline: 'view()', range: SCROLL_RANGE_CSS[effects.scroll.range]})
  }

  const appear = effects.appear
  if (appear) {
    const name = `${scope}-${nodeId}-appear`
    rules.push(`@keyframes ${name}{from{${pose(appear.from)}}}`)
    const delay = appear.stagger
      ? `calc(${appear.delay}s + var(--instance-i, 0) * ${appear.stagger}s)`
      : `${appear.delay}s`
    const animation = {
      value: `${name} ${appear.duration}s ${EASING_CSS[appear.easing]} ${delay} 1 backwards`,
      timeline: 'auto',
      range: 'normal',
    }
    if (appear.trigger === 'load') motionOnly.push(animationRule(selector, [animation, ...base]))
    else {
      motionOnly.push(animationRule(selector, base))
      motionOnly.push(
        `.${scope}:not([data-instance-still]) ${selector}:not([data-instance-appeared]){${pose(appear.from)}}`,
      )
      motionOnly.push(animationRule(`${selector}[data-instance-appeared]`, [animation, ...base]))
    }
  } else motionOnly.push(animationRule(selector, base))

  const transition = effects.hover ?? effects.press
  if (transition) {
    motionOnly.push(
      `${selector}{transition:all ${transition.duration}s ${EASING_CSS[transition.easing]} ${transition.delay}s}`,
    )
  }
  if (effects.hover) motionOnly.push(`@media (hover: hover){${selector}:hover{${pose(effects.hover.to)}}}`)
  if (effects.press) motionOnly.push(`${selector}:active{${pose(effects.press.to)}}`)

  if (effects.ticker) {
    const {direction, pauseOnHover} = effects.ticker
    rules.push(`${selector}{display:flex;width:max-content;flex-wrap:nowrap}`)
    rules.push(`:has(> ${selector}){overflow:clip}`)
    motionOnly.push(
      `${selector}[data-instance-ticker-ready]{animation:${scope}-ticker var(--instance-ticker-duration) linear infinite${direction === 'right' ? ' reverse' : ''}}`,
    )
    if (pauseOnHover) motionOnly.push(`${selector}:hover{animation-play-state:paused}`)
  }

  const motion = motionOnly.filter(Boolean).join('')
  return [...rules, motion ? `@media (prefers-reduced-motion: no-preference){${motion}}` : '']
    .filter(Boolean)
    .join('\n')
}

export const CONTAIN_CSS = (scope: string) => `.${scope}{overflow-x:clip}`

export const STILL_CSS = (scope: string) =>
  `.${scope}[data-instance-still] *{animation:none!important;transition:none!important}`

export const NO_SCRIPT_APPEAR =
  '[data-instance-appear]{opacity:1!important;translate:none!important;scale:none!important;rotate:none!important;filter:none!important}'
export const NO_SCRIPT_CSS = (scope: string) => `.${scope} ${NO_SCRIPT_APPEAR}`
