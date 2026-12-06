import type {StyleProperty} from '#instance/core/types'

const KEYWORDS: Partial<Record<StyleProperty, Record<string, string>>> = {
  display: {
    block: 'block',
    flex: 'flex',
    grid: 'grid',
    inline: 'inline',
    'inline-block': 'inline-block',
    'inline-flex': 'inline-flex',
    none: 'hidden',
  },
  flexDirection: {
    row: 'flex-row',
    column: 'flex-col',
    'row-reverse': 'flex-row-reverse',
    'column-reverse': 'flex-col-reverse',
  },
  flexWrap: {wrap: 'flex-wrap', nowrap: 'flex-nowrap', 'wrap-reverse': 'flex-wrap-reverse'},
  alignItems: {
    'flex-start': 'items-start',
    center: 'items-center',
    'flex-end': 'items-end',
    baseline: 'items-baseline',
    stretch: 'items-stretch',
  },
  justifyContent: {
    'flex-start': 'justify-start',
    center: 'justify-center',
    'flex-end': 'justify-end',
    'space-between': 'justify-between',
    'space-around': 'justify-around',
    'space-evenly': 'justify-evenly',
  },
  alignSelf: {
    auto: 'self-auto',
    'flex-start': 'self-start',
    center: 'self-center',
    'flex-end': 'self-end',
    stretch: 'self-stretch',
    baseline: 'self-baseline',
  },
  flex: {'1': 'flex-1', none: 'flex-none', auto: 'flex-auto', initial: 'flex-initial'},
  textAlign: {left: 'text-left', center: 'text-center', right: 'text-right', justify: 'text-justify'},
  textTransform: {uppercase: 'uppercase', lowercase: 'lowercase', capitalize: 'capitalize', none: 'normal-case'},
  whiteSpace: {
    normal: 'whitespace-normal',
    nowrap: 'whitespace-nowrap',
    pre: 'whitespace-pre',
    'pre-wrap': 'whitespace-pre-wrap',
    'pre-line': 'whitespace-pre-line',
  },
  textDecoration: {none: 'no-underline', underline: 'underline', 'line-through': 'line-through'},
  position: {static: 'static', relative: 'relative', absolute: 'absolute', fixed: 'fixed', sticky: 'sticky'},
  overflow: {
    visible: 'overflow-visible',
    hidden: 'overflow-hidden',
    auto: 'overflow-auto',
    scroll: 'overflow-scroll',
    clip: 'overflow-clip',
  },
  objectFit: {
    cover: 'object-cover',
    contain: 'object-contain',
    fill: 'object-fill',
    none: 'object-none',
    'scale-down': 'object-scale-down',
  },
  borderStyle: {solid: 'border-solid', dashed: 'border-dashed', dotted: 'border-dotted', double: 'border-double'},
  backgroundSize: {auto: 'bg-auto', cover: 'bg-cover', contain: 'bg-contain'},
  fontWeight: {
    '100': 'font-thin',
    '200': 'font-extralight',
    '300': 'font-light',
    '400': 'font-normal',
    '500': 'font-medium',
    '600': 'font-semibold',
    '700': 'font-bold',
    '800': 'font-extrabold',
    '900': 'font-black',
  },
}

const ARBITRARY: Partial<Record<StyleProperty, string>> = {
  gap: 'gap',
  paddingTop: 'pt',
  paddingRight: 'pr',
  paddingBottom: 'pb',
  paddingLeft: 'pl',
  marginTop: 'mt',
  marginBottom: 'mb',
  width: 'w',
  maxWidth: 'max-w',
  minWidth: 'min-w',
  height: 'h',
  minHeight: 'min-h',
  inset: 'inset',
  top: 'top',
  right: 'right',
  bottom: 'bottom',
  left: 'left',
  aspectRatio: 'aspect',
  gridTemplateColumns: 'grid-cols',
  color: 'text-[color:',
  backgroundColor: 'bg-[color:',
  borderColor: 'border-[color:',
  fontFamily: 'font-[family-name:',
  fontSize: 'text-[length:',
  lineHeight: 'leading',
  letterSpacing: 'tracking',
  borderRadius: 'rounded',
  boxShadow: 'shadow',
  opacity: 'opacity',
  zIndex: 'z',
  backgroundImage: 'bg-[image:',
  backgroundPosition: 'bg-[position:',
}

const SPACING = new Set<StyleProperty>([
  'gap',
  'paddingTop',
  'paddingRight',
  'paddingBottom',
  'paddingLeft',
  'marginTop',
  'marginBottom',
  'width',
  'maxWidth',
  'minWidth',
  'height',
  'minHeight',
  'inset',
  'top',
  'right',
  'bottom',
  'left',
])

const NAMED_SIZES: Record<string, string> = {'100%': 'full', auto: 'auto'}

function spacingStep(value: string): string | null {
  const match = /^(-?)(\d*\.?\d+)(px|rem)$/.exec(value)
  if (!match) return value === '0' ? '0' : null
  const px = Number(match[2]) * (match[3] === 'rem' ? 16 : 1)
  const step = px / 4
  if (!Number.isInteger(step * 2)) return null
  return `${match[1]}${step}`
}

const bracket = (value: string) => value.replaceAll('_', '\\_').replaceAll(' ', '_')

export function tailwindClass(property: StyleProperty, css: string, kebabProperty: string): string | null {
  if (css.includes('[') || css.includes(']')) return null

  const keyword = KEYWORDS[property]?.[css]
  if (keyword) return keyword

  const prefix = ARBITRARY[property]
  if (prefix && SPACING.has(property)) {
    const named = NAMED_SIZES[css]
    if (named) return `${prefix}-${named}`
    const step = spacingStep(css)
    if (step !== null) return step.startsWith('-') ? `-${prefix}-${step.slice(1)}` : `${prefix}-${step}`
  }
  if (prefix?.endsWith(':')) return `${prefix}${bracket(css)}]`
  if (prefix) return `${prefix}-[${bracket(css)}]`
  return `[${kebabProperty}:${bracket(css)}]`
}
