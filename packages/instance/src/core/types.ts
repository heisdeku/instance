/**
 * The block model. A block definition is a tree of nodes plus the slots (content fields) that
 * editors fill in when they use the block on a page. Everything here is plain JSON, stored in
 * Sanity as one string and parsed once at the boundary by `parseDesign`.
 */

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
  /** Literal CSS value, used in the Studio and as the `var()` fallback. */
  value: string
  /** CSS custom property the host site defines, e.g. `--color-primary`. */
  cssVar?: string
}

export type Tokens = Partial<Record<TokenGroup, Token[]>>

export type StyleValue = {kind: 'token'; group: TokenGroup; token: string} | {kind: 'raw'; value: string}

/** CSS properties the builder can set, mapped to the token group that supplies their values. */
export const STYLE_PROPERTIES = {
  display: null,
  flexDirection: null,
  flexWrap: null,
  alignItems: null,
  justifyContent: null,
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
} as const satisfies Record<string, TokenGroup | null>

export type StyleProperty = keyof typeof STYLE_PROPERTIES

export type StyleProps = Partial<Record<StyleProperty, StyleValue>>

export const BREAKPOINTS = ['base', 'md', 'lg'] as const
export type Breakpoint = (typeof BREAKPOINTS)[number]

/** Mobile first: `base` always applies, `md` and `lg` override from their widths up. */
export type NodeStyle = Partial<Record<Breakpoint, StyleProps>>

export type ImageValue = {url: string; alt?: string; width?: number; height?: number}
export type LinkValue = {label: string; href: string}

export type Binding<T> = {kind: 'static'; value: T} | {kind: 'slot'; slot: string}

type NodeBase = {id: string; name?: string; style: NodeStyle}

export const BOX_TAGS = ['div', 'section', 'header', 'footer', 'article', 'aside', 'nav', 'ul', 'li'] as const
export type BoxTag = (typeof BOX_TAGS)[number]

export type BoxNode = NodeBase & {type: 'box'; tag: BoxTag; children: BlockNode[]}
export type HeadingNode = NodeBase & {type: 'heading'; level: 1 | 2 | 3 | 4 | 5 | 6; text: Binding<string>}
export type TextNode = NodeBase & {type: 'text'; text: Binding<string>}
/** Rich text only comes from a slot: static rich text would duplicate the editor in the builder. */
export type RichTextNode = NodeBase & {type: 'richText'; slot: string}
export type ImageNode = NodeBase & {type: 'image'; image: Binding<ImageValue>}
export type ButtonNode = NodeBase & {type: 'button'; link: Binding<LinkValue>}
export type DividerNode = NodeBase & {type: 'divider'}
/** Renders its children once per item of a list slot. Bindings inside resolve against the item first. */
export type RepeaterNode = NodeBase & {type: 'repeater'; slot: string; tag: BoxTag; children: BlockNode[]}
/** A component the host registered with the plugin, given static or slot-bound string props. */
export type ComponentNode = NodeBase & {
  type: 'component'
  component: string
  props: {name: string; value: Binding<string>}[]
}

export type BlockNode =
  | BoxNode
  | HeadingNode
  | TextNode
  | RichTextNode
  | ImageNode
  | ButtonNode
  | DividerNode
  | RepeaterNode
  | ComponentNode

export type NodeType = BlockNode['type']
export type ContainerNode = BoxNode | RepeaterNode

export const SCALAR_SLOT_KINDS = ['string', 'text', 'richText', 'image', 'link', 'boolean', 'number'] as const
export type ScalarSlotKind = (typeof SCALAR_SLOT_KINDS)[number]

type SlotBase = {name: string; title: string; required: boolean}
export type ScalarSlot = SlotBase & {kind: ScalarSlotKind}
export type ListSlot = SlotBase & {kind: 'list'; itemSlots: ScalarSlot[]}
export type Slot = ScalarSlot | ListSlot
export type SlotKind = Slot['kind']

export const DESIGN_VERSION = 1

export type Design = {version: typeof DESIGN_VERSION; root: BoxNode; slots: Slot[]}

/** Slot values as the GROQ fragment returns them for one block instance. */
export type ScalarValue =
  | {_key: string; _type: 'instance.stringValue'; slot: string; value?: string}
  | {_key: string; _type: 'instance.textValue'; slot: string; value?: string}
  | {_key: string; _type: 'instance.richTextValue'; slot: string; value?: PortableTextBlock[]}
  | {_key: string; _type: 'instance.imageValue'; slot: string; image?: ImageValue | null}
  | {_key: string; _type: 'instance.linkValue'; slot: string; label?: string; href?: string}
  | {_key: string; _type: 'instance.booleanValue'; slot: string; value?: boolean}
  | {_key: string; _type: 'instance.numberValue'; slot: string; value?: number}

export type ListValue = {
  _key: string
  _type: 'instance.listValue'
  slot: string
  items?: {_key: string; values?: ScalarValue[]}[]
}

export type SlotValue = ScalarValue | ListValue

/** Minimal Portable Text block shape; the renderer hands it to @portabletext/react untouched. */
export type PortableTextBlock = {_key: string; _type: string; [field: string]: unknown}

export const VALUE_TYPE_BY_KIND = {
  string: 'instance.stringValue',
  text: 'instance.textValue',
  richText: 'instance.richTextValue',
  image: 'instance.imageValue',
  link: 'instance.linkValue',
  boolean: 'instance.booleanValue',
  number: 'instance.numberValue',
  list: 'instance.listValue',
} as const satisfies Record<SlotKind, SlotValue['_type']>
