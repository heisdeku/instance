import {type ZodType, z} from 'zod'
import {binding, slotName} from '#instance/core/helpers/binding'
import {ICON_NAMES} from '#instance/core/helpers/icons'
import {rawCssValue} from '#instance/core/helpers/raw-css-value'
import {
  type BlockNode,
  BOX_TAGS,
  BREAKPOINTS,
  DESIGN_VERSION,
  type Design,
  DRAWER_SIDES,
  EASINGS,
  LOOP_SECONDS_RANGE,
  LOOPS,
  MOTION_RANGES,
  type NumberRange,
  REPEATER_PARTS,
  SCALAR_SLOT_KINDS,
  SCROLL_RANGES,
  SECONDS_RANGE,
  STYLE_PROPERTIES,
  STYLE_STATES,
  type StyleProperty,
  TICKER_SPEED_RANGE,
  TOKEN_GROUPS,
  TRIGGERS,
} from '#instance/core/types'

const rowKey = z.string().min(1)

const styleValue = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('token'),
    group: z.enum(TOKEN_GROUPS),
    token: z.string().min(1),
    value: rawCssValue,
    cssVar: z
      .string()
      .regex(/^--[a-zA-Z0-9_-]+$/, 'Not a CSS custom property name')
      .optional(),
  }),
  z.object({kind: z.literal('raw'), value: rawCssValue}),
])

const styleProps = z.partialRecord(
  z.enum(Object.keys(STYLE_PROPERTIES) as [StyleProperty, ...StyleProperty[]]),
  styleValue,
)
const nodeStyle = z.partialRecord(z.enum(BREAKPOINTS), styleProps)
const stateStyle = z.partialRecord(z.enum(STYLE_STATES), styleProps)

const imageValue = z.object({
  url: z.string(),
  alt: z.string().optional(),
  width: z.number().optional(),
  height: z.number().optional(),
})
const linkValue = z.object({label: z.string(), href: z.string()})
const iconRef = z.discriminatedUnion('kind', [
  z.object({kind: z.literal('set'), name: z.enum(ICON_NAMES)}),
  z.object({kind: z.literal('upload'), url: z.string().min(1)}),
])

const ranged = ({min, max}: NumberRange) => z.number().min(min).max(max)
const motion = z.object({
  opacity: ranged(MOTION_RANGES.opacity),
  x: ranged(MOTION_RANGES.x),
  y: ranged(MOTION_RANGES.y),
  scale: ranged(MOTION_RANGES.scale),
  rotate: ranged(MOTION_RANGES.rotate),
  blur: ranged(MOTION_RANGES.blur),
})
const seconds = ranged(SECONDS_RANGE)
const timing = {duration: seconds, delay: seconds, easing: z.enum(EASINGS)}
const effects = z.object({
  appear: z
    .object({...timing, trigger: z.enum(['load', 'inView']), from: motion, stagger: seconds, once: z.boolean()})
    .optional(),
  hover: z.object({...timing, to: motion}).optional(),
  press: z.object({...timing, to: motion}).optional(),
  loop: z.object({kind: z.enum(LOOPS), duration: ranged(LOOP_SECONDS_RANGE), delay: seconds}).optional(),
  scroll: z.object({from: motion, to: motion, range: z.enum(SCROLL_RANGES)}).optional(),
  ticker: z
    .object({speed: ranged(TICKER_SPEED_RANGE), direction: z.enum(['left', 'right']), pauseOnHover: z.boolean()})
    .optional(),
})

const layerId = z.string().regex(/^[a-zA-Z0-9]+$/, 'Node ids are letters and numbers only')
const variantName = z
  .string()
  .regex(/^[a-z][a-z0-9-]*$/, 'Lowercase letters, numbers and hyphens')
  .refine((name) => name !== 'default', '"default" is the box’s own look')
export const SAFE_HREF = /^(\/|#|\?|https?:\/\/\S|mailto:\S|tel:\S)/i
const safeHref = z.string().regex(SAFE_HREF, 'Use a path, #anchor, https, mailto or tel link')
const action = z.discriminatedUnion('kind', [
  z.object({kind: z.literal('setVariant'), target: layerId, variant: variantName.nullable()}),
  z.object({kind: z.literal('toggleVariant'), target: layerId, variant: variantName}),
  z.object({kind: z.literal('nextVariant'), target: layerId}),
  z.object({kind: z.literal('scrollTo'), target: layerId}),
  z.object({kind: z.literal('toggleVideo'), target: layerId}),
  z.object({kind: z.literal('openLink'), href: safeHref, newTab: z.boolean()}),
  z.object({kind: z.literal('openOverlay'), target: layerId}),
  z.object({kind: z.literal('closeOverlay'), target: layerId}),
  z.object({kind: z.literal('openLightbox'), target: layerId}),
])
const nodeActions = z.array(z.object({_key: rowKey, trigger: z.enum(TRIGGERS), action}))

const nodeBase = {
  id: z.string().regex(/^[a-zA-Z0-9]+$/, 'Node ids are letters and numbers only'),
  name: z.string().optional(),
  style: nodeStyle,
  states: stateStyle.optional(),
  effects: effects.optional(),
  actions: nodeActions.optional(),
}
const boxTag = z.enum(BOX_TAGS)

const childNodes = z.array(z.lazy(() => blockNode))

const interaction = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('disclosure'),
    exclusive: z.boolean(),
    openOnHover: z.boolean(),
    openFirst: z.literal(true).optional(),
    popup: z.literal(true).optional(),
  }),
  z.object({kind: z.literal('tabs'), activateOn: z.enum(['click', 'hover'])}),
  z.object({kind: z.literal('carousel'), loop: z.boolean(), autoplay: z.number().min(0).max(60)}),
])

const overlay = z.discriminatedUnion('kind', [
  z.object({kind: z.literal('modal')}),
  z.object({kind: z.literal('drawer'), side: z.enum(DRAWER_SIDES)}),
  z.object({kind: z.literal('popover')}),
])

const boxNode = z.object({
  ...nodeBase,
  type: z.literal('box'),
  tag: boxTag,
  overlay: overlay.optional(),
  interaction: interaction.optional(),
  variants: z
    .array(
      z.object({_key: rowKey, name: variantName, title: z.string().min(1), overrides: z.record(layerId, nodeStyle)}),
    )
    .optional(),
  variantTransition: z.object({duration: seconds, easing: z.enum(EASINGS)}).optional(),
  children: childNodes,
})

const blockNode: z.ZodType<BlockNode> = z.discriminatedUnion('type', [
  boxNode,
  z.object({...nodeBase, type: z.literal('heading'), level: z.literal([1, 2, 3, 4, 5, 6]), text: binding(z.string())}),
  z.object({...nodeBase, type: z.literal('text'), text: binding(z.string())}),
  z.object({...nodeBase, type: z.literal('richText'), slot: slotName}),
  z.object({
    ...nodeBase,
    type: z.literal('image'),
    image: binding(imageValue),
    fillWithTextColor: z.literal(true).optional(),
  }),
  z.object({
    ...nodeBase,
    type: z.literal('button'),
    link: binding(linkValue),
    icon: iconRef.optional(),
    srOnlyLabel: z.literal(true).optional(),
    variants: z.array(
      z.object({
        _key: rowKey,
        name: z.string().regex(/^[a-z][a-z0-9-]*$/, 'Lowercase letters, numbers and hyphens'),
        title: z.string().min(1),
        style: nodeStyle,
      }),
    ),
  }),
  z.object({...nodeBase, type: z.literal('icon'), icon: binding(iconRef)}),
  z.object({
    ...nodeBase,
    type: z.literal('rating'),
    value: binding(z.number().min(0)),
    max: z.number().int().min(1).max(10),
  }),
  z.object({...nodeBase, type: z.literal('divider')}),
  z.object({
    ...nodeBase,
    type: z.literal('repeater'),
    slot: slotName,
    tag: boxTag,
    part: z.enum(REPEATER_PARTS).optional(),
    children: childNodes,
  }),
  z.object({
    ...nodeBase,
    type: z.literal('control'),
    action: z.enum(['previous', 'next']),
    label: z.string().min(1),
    children: childNodes,
  }),
  z.object({...nodeBase, type: z.literal('counter')}),
  z.object({
    ...nodeBase,
    type: z.literal('component'),
    component: z.string().min(1),
    props: z.array(z.object({_key: rowKey, name: z.string().min(1), value: binding(z.string())})),
  }),
])

const scalarSlot = z.object({
  _key: rowKey,
  name: slotName,
  title: z.string().min(1),
  required: z.boolean(),
  kind: z.enum(SCALAR_SLOT_KINDS),
})

const slot = z.discriminatedUnion('kind', [
  scalarSlot,
  z.object({
    _key: rowKey,
    name: slotName,
    title: z.string().min(1),
    required: z.boolean(),
    kind: z.literal('list'),
    itemSlots: z.array(scalarSlot),
  }),
])

export const designSchema: ZodType<Design> = z
  .object({
    version: z.literal(DESIGN_VERSION),
    root: boxNode,
    slots: z.array(slot),
  })
  .superRefine((value, ctx) => {
    const names = new Set<string>()
    for (const s of value.slots) {
      if (names.has(s.name)) ctx.addIssue({code: 'custom', message: `Duplicate slot "${s.name}"`})
      names.add(s.name)
    }
  })

export type DesignIssue = {path: string; message: string}

export type ParseResult = {ok: true; design: Design} | {ok: false; issues: DesignIssue[]}

const STEGA = /[\u200B-\u200D\u2060-\u2063\uFEFF\u{1D173}-\u{1D17A}]{4,}/gu

export function parseDesign(json: string): ParseResult {
  let data: unknown
  try {
    data = JSON.parse(json.replace(STEGA, ''))
  } catch {
    return {ok: false, issues: [{path: '', message: 'Design is not valid JSON'}]}
  }
  const result = designSchema.safeParse(data)
  if (result.success) return {ok: true, design: result.data}
  return {
    ok: false,
    issues: result.error.issues.map((issue) => ({path: issue.path.join('.'), message: issue.message})),
  }
}
