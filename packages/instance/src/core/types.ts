import type {HeadingTextValue, ResolvedLink, ResolvedMedia} from '@instance/fields/react'
import type {IconName} from '#instance/core/helpers/icons'

export const TOKEN_GROUPS = [
  'color',
  'space',
  'size',
  'fontFamily',
  'fontSize',
  'fontWeight',
  'lineHeight',
  'radius',
  'shadow',
] as const
export type TokenGroup = (typeof TOKEN_GROUPS)[number]

export type Token = {
  name: string
  value: string
  cssVar?: string
}

export type Tokens = Partial<Record<TokenGroup, Token[]>>

export type StyleValue =
  | {kind: 'token'; group: TokenGroup; token: string; value: string; cssVar?: string}
  | {kind: 'raw'; value: string}

export const STYLE_PROPERTIES = {
  display: null,
  flexDirection: null,
  flexWrap: null,
  alignItems: null,
  justifyContent: null,
  alignSelf: null,
  gridTemplateColumns: null,
  gap: 'space',
  flex: null,
  paddingTop: 'space',
  paddingRight: 'space',
  paddingBottom: 'space',
  paddingLeft: 'space',
  marginTop: 'space',
  marginBottom: 'space',
  width: 'size',
  maxWidth: 'size',
  minHeight: 'size',
  height: 'size',
  aspectRatio: null,
  objectFit: null,
  color: 'color',
  backgroundColor: 'color',
  fontFamily: 'fontFamily',
  fontSize: 'fontSize',
  fontWeight: 'fontWeight',
  lineHeight: 'lineHeight',
  letterSpacing: null,
  textAlign: null,
  textTransform: null,
  borderWidth: null,
  borderStyle: null,
  borderColor: 'color',
  borderRadius: 'radius',
  boxShadow: 'shadow',
  opacity: null,
  position: null,
  inset: null,
  top: null,
  right: null,
  bottom: null,
  left: null,
  zIndex: null,
  overflow: null,
  minWidth: 'size',
  backgroundImage: null,
  backgroundSize: null,
  backgroundPosition: null,
  filter: null,
  whiteSpace: null,
  textDecoration: null,
  transform: null,
  transition: null,
  cursor: null,
} as const satisfies Record<string, TokenGroup | null>

export type StyleProperty = keyof typeof STYLE_PROPERTIES

export type StyleProps = Partial<Record<StyleProperty, StyleValue>>

export const BREAKPOINTS = ['base', 'md', 'lg'] as const
export type Breakpoint = (typeof BREAKPOINTS)[number]

export type NodeStyle = Partial<Record<Breakpoint, StyleProps>>

export const STYLE_STATES = ['hover', 'active'] as const
export type StyleState = (typeof STYLE_STATES)[number]
export type StateStyle = Partial<Record<StyleState, StyleProps>>

export type ImageValue = {url: string; alt?: string; width?: number; height?: number}
export type LinkValue = {label: string; href: string}

export type Binding<T> = {kind: 'static'; value: T} | {kind: 'slot'; slot: string}

export type Motion = {opacity: number; x: number; y: number; scale: number; rotate: number; blur: number}

export type NumberRange = {min: number; max: number}
const UNBOUNDED: NumberRange = {min: -Infinity, max: Infinity}
export const MOTION_RANGES: Record<keyof Motion, NumberRange> = {
  opacity: {min: 0, max: 1},
  x: UNBOUNDED,
  y: UNBOUNDED,
  scale: {min: 0, max: 10},
  rotate: UNBOUNDED,
  blur: {min: 0, max: 100},
}
export const SECONDS_RANGE: NumberRange = {min: 0, max: 60}
export const LOOP_SECONDS_RANGE: NumberRange = {min: 0.1, max: 60}
export const TICKER_SPEED_RANGE: NumberRange = {min: 1, max: 2000}

export const EASINGS = ['ease', 'ease-in', 'ease-out', 'ease-in-out', 'linear', 'spring', 'bounce'] as const
export type Easing = (typeof EASINGS)[number]

export type Timing = {duration: number; delay: number; easing: Easing}

export const LOOPS = ['pulse', 'float', 'rotate', 'bounce', 'wiggle', 'fade'] as const
export type LoopKind = (typeof LOOPS)[number]

export const SCROLL_RANGES = ['entering', 'crossing', 'leaving'] as const
export type ScrollRange = (typeof SCROLL_RANGES)[number]

export type Effects = {
  appear?: Timing & {trigger: 'load' | 'inView'; from: Motion; stagger: number; once: boolean}
  hover?: Timing & {to: Motion}
  press?: Timing & {to: Motion}
  loop?: {kind: LoopKind; duration: number; delay: number}
  scroll?: {from: Motion; to: Motion; range: ScrollRange}
  ticker?: {speed: number; direction: 'left' | 'right'; pauseOnHover: boolean}
}
export type EffectKind = keyof Effects

export const TRIGGERS = ['tap', 'hoverStart', 'hoverEnd', 'inView', 'load'] as const
export type Trigger = (typeof TRIGGERS)[number]

export type Action =
  | {kind: 'setVariant'; target: string; variant: string | null}
  | {kind: 'toggleVariant'; target: string; variant: string}
  | {kind: 'nextVariant'; target: string}
  | {kind: 'scrollTo'; target: string}
  | {kind: 'toggleVideo'; target: string}
  | {kind: 'openLink'; href: string; newTab: boolean}
  | {kind: 'openOverlay'; target: string}
  | {kind: 'closeOverlay'; target: string}
  | {kind: 'openLightbox'; target: string}
export type ActionKind = Action['kind']

export type NodeAction = {_key: string; trigger: Trigger; action: Action}

type NodeBase = {
  id: string
  name?: string
  style: NodeStyle
  states?: StateStyle
  effects?: Effects
  actions?: NodeAction[]
}

export const HEADING_TAGS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p'] as const
export type HeadingTag = (typeof HEADING_TAGS)[number]

export const BOX_TAGS = [
  'div',
  'section',
  'header',
  'footer',
  'article',
  'aside',
  'nav',
  'ul',
  'li',
  'details',
  'summary',
] as const
export type BoxTag = (typeof BOX_TAGS)[number]

export type Interaction =
  | {kind: 'disclosure'; exclusive: boolean; openOnHover: boolean; openFirst?: true; popup?: true}
  | {kind: 'tabs'; activateOn: 'click' | 'hover'}
  | {kind: 'carousel'; loop: boolean; autoplay: number}
export type InteractionKind = Interaction['kind']

export type BoxVariant = {_key: string; name: string; title: string; overrides: Record<string, NodeStyle>}

export const DRAWER_SIDES = ['left', 'right', 'top', 'bottom'] as const
export type DrawerSide = (typeof DRAWER_SIDES)[number]

export type Overlay = {kind: 'modal'} | {kind: 'drawer'; side: DrawerSide} | {kind: 'popover'}

export type BoxNode = NodeBase & {
  type: 'box'
  tag: BoxTag
  overlay?: Overlay
  interaction?: Interaction
  variants?: BoxVariant[]
  variantTransition?: {duration: number; easing: Easing}
  children: BlockNode[]
}
export type HeadingNode = NodeBase & {type: 'heading'; level: 1 | 2 | 3 | 4 | 5 | 6; text: Binding<string>}
export type TextNode = NodeBase & {type: 'text'; text: Binding<string>}
export type RichTextNode = NodeBase & {type: 'richText'; slot: string}
export type ImageNode = NodeBase & {type: 'image'; image: Binding<ImageValue>; fillWithTextColor?: true}

export type IconRef = {kind: 'set'; name: IconName} | {kind: 'upload'; url: string}
export type ButtonVariant = {_key: string; name: string; title: string; style: NodeStyle}

export type ButtonNode = NodeBase & {
  type: 'button'
  link: Binding<LinkValue>
  icon?: IconRef
  srOnlyLabel?: true
  variants: ButtonVariant[]
}
export type IconNode = NodeBase & {type: 'icon'; icon: Binding<IconRef>}
export type RatingNode = NodeBase & {type: 'rating'; value: Binding<number>; max: number}
export type DividerNode = NodeBase & {type: 'divider'}
export const REPEATER_PARTS = ['triggers', 'panels', 'slides'] as const
export type RepeaterPart = (typeof REPEATER_PARTS)[number]

export type RepeaterNode = NodeBase & {
  type: 'repeater'
  slot: string
  tag: BoxTag
  part?: RepeaterPart
  children: BlockNode[]
}
export type ControlNode = NodeBase & {
  type: 'control'
  action: 'previous' | 'next'
  label: string
  children: BlockNode[]
}
export type CounterNode = NodeBase & {type: 'counter'}
export type ComponentNode = NodeBase & {
  type: 'component'
  component: string
  props: {_key: string; name: string; value: Binding<string>}[]
}

export type BlockNode =
  | BoxNode
  | HeadingNode
  | TextNode
  | RichTextNode
  | ImageNode
  | ButtonNode
  | IconNode
  | RatingNode
  | DividerNode
  | RepeaterNode
  | ControlNode
  | CounterNode
  | ComponentNode

export type NodeType = BlockNode['type']
export type ContainerNode = BoxNode | RepeaterNode | ControlNode

export const SCALAR_SLOT_KINDS = [
  'string',
  'text',
  'heading',
  'richText',
  'image',
  'media',
  'link',
  'boolean',
  'number',
  'icon',
] as const
export type ScalarSlotKind = (typeof SCALAR_SLOT_KINDS)[number]

type SlotBase = {_key: string; name: string; title: string; required: boolean}
export type ScalarSlot = SlotBase & {kind: ScalarSlotKind}
export type ListSlot = SlotBase & {kind: 'list'; itemSlots: ScalarSlot[]}
export type Slot = ScalarSlot | ListSlot
export type SlotKind = Slot['kind']

export const DESIGN_VERSION = 1

export type Design = {version: typeof DESIGN_VERSION; root: BoxNode; slots: Slot[]}

export type ScalarValue =
  | {
      _key: string
      _type: 'instance.stringValue'
      slot: string
      value?: string
      level?: HeadingTag
      size?: {name: string; css: string}
    }
  | {
      _key: string
      _type: 'instance.textValue'
      slot: string
      content?: PortableTextBlock[]
    }
  | {
      _key: string
      _type: 'instance.headingValue'
      slot: string
      value?: HeadingTextValue
      level?: HeadingTag
      size?: {name: string; css: string}
    }
  | {_key: string; _type: 'instance.richTextValue'; slot: string; value?: PortableTextBlock[]}
  | {_key: string; _type: 'instance.imageValue'; slot: string; image?: ImageValue | null}
  | {_key: string; _type: 'instance.mediaValue'; slot: string; media?: ResolvedMedia | null}
  | {
      _key: string
      _type: 'instance.linkValue'
      slot: string
      label?: string
      link?: ResolvedLink
      variant?: string
    }
  | {_key: string; _type: 'instance.booleanValue'; slot: string; value?: boolean}
  | {_key: string; _type: 'instance.numberValue'; slot: string; value?: number}
  | {
      _key: string
      _type: 'instance.iconValue'
      slot: string
      source?: 'set' | 'upload'
      value?: string
      upload?: string | null
    }

export type ListValue = {
  _key: string
  _type: 'instance.listValue'
  slot: string
  items?: {_key: string; values?: ScalarValue[]}[]
}

export type SlotValue = ScalarValue | ListValue

export type PortableTextBlock = {_key: string; _type: string; [field: string]: unknown}

export const VALUE_TYPE_BY_KIND = {
  string: 'instance.stringValue',
  text: 'instance.textValue',
  heading: 'instance.headingValue',
  richText: 'instance.richTextValue',
  image: 'instance.imageValue',
  media: 'instance.mediaValue',
  link: 'instance.linkValue',
  boolean: 'instance.booleanValue',
  number: 'instance.numberValue',
  icon: 'instance.iconValue',
  list: 'instance.listValue',
} as const satisfies Record<SlotKind, SlotValue['_type']>
