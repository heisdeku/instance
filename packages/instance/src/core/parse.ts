import {z} from 'zod'
import {
  BOX_TAGS,
  BREAKPOINTS,
  DESIGN_VERSION,
  SCALAR_SLOT_KINDS,
  STYLE_PROPERTIES,
  TOKEN_GROUPS,
  type BlockNode,
  type BoxNode,
  type Design,
  type StyleProperty,
} from './types'

/**
 * Raw values are written into a <style> tag, so anything that could close a declaration, a rule
 * or the tag itself is rejected. This is the security boundary for free-form styling.
 */
const UNSAFE_CSS = /[{};<>\\]|\/\*|\*\/|@import|expression\(|javascript:/i

export const rawCssValue = z
  .string()
  .trim()
  .min(1)
  .max(200)
  .refine((value) => !UNSAFE_CSS.test(value), 'Contains characters that are not allowed in a CSS value')

const styleValue = z.discriminatedUnion('kind', [
  z.object({kind: z.literal('token'), group: z.enum(TOKEN_GROUPS), token: z.string().min(1)}),
  z.object({kind: z.literal('raw'), value: rawCssValue}),
])

const styleProps = z.partialRecord(z.enum(Object.keys(STYLE_PROPERTIES) as [StyleProperty, ...StyleProperty[]]), styleValue)
const nodeStyle = z.partialRecord(z.enum(BREAKPOINTS), styleProps)

const slotName = z.string().regex(/^[a-zA-Z][a-zA-Z0-9_]*$/, 'Use letters, numbers and underscores, starting with a letter')

function binding<T extends z.ZodType>(value: T) {
  return z.discriminatedUnion('kind', [
    z.object({kind: z.literal('static'), value}),
    z.object({kind: z.literal('slot'), slot: slotName}),
  ])
}

const imageValue = z.object({
  url: z.string(),
  alt: z.string().optional(),
  width: z.number().optional(),
  height: z.number().optional(),
})
const linkValue = z.object({label: z.string(), href: z.string()})

const nodeBase = {id: z.string().regex(/^[a-zA-Z0-9]+$/, 'Node ids are letters and numbers only'), name: z.string().optional(), style: nodeStyle}
const boxTag = z.enum(BOX_TAGS)

// `z.lazy` breaks the cycle at the children arrays, so the node objects stay discriminable.
const childNodes = z.array(z.lazy(() => blockNode))

const boxNode = z.object({...nodeBase, type: z.literal('box'), tag: boxTag, children: childNodes})

const blockNode: z.ZodType<BlockNode> = z.discriminatedUnion('type', [
  boxNode,
  z.object({...nodeBase, type: z.literal('heading'), level: z.literal([1, 2, 3, 4, 5, 6]), text: binding(z.string())}),
  z.object({...nodeBase, type: z.literal('text'), text: binding(z.string())}),
  z.object({...nodeBase, type: z.literal('richText'), slot: slotName}),
  z.object({...nodeBase, type: z.literal('image'), image: binding(imageValue)}),
  z.object({...nodeBase, type: z.literal('button'), link: binding(linkValue)}),
  z.object({...nodeBase, type: z.literal('divider')}),
  z.object({...nodeBase, type: z.literal('repeater'), slot: slotName, tag: boxTag, children: childNodes}),
  z.object({
    ...nodeBase,
    type: z.literal('component'),
    component: z.string().min(1),
    props: z.array(z.object({name: z.string().min(1), value: binding(z.string())})),
  }),
])

const scalarSlot = z.object({
  name: slotName,
  title: z.string().min(1),
  required: z.boolean(),
  kind: z.enum(SCALAR_SLOT_KINDS),
})

const slot = z.discriminatedUnion('kind', [
  scalarSlot,
  z.object({
    name: slotName,
    title: z.string().min(1),
    required: z.boolean(),
    kind: z.literal('list'),
    itemSlots: z.array(scalarSlot),
  }),
])

const design = z
  .object({version: z.literal(DESIGN_VERSION), root: boxNode, slots: z.array(slot)})
  .superRefine((value, ctx) => {
    const names = new Set<string>()
    for (const s of value.slots) {
      if (names.has(s.name)) ctx.addIssue({code: 'custom', message: `Duplicate slot "${s.name}"`})
      names.add(s.name)
    }
  })

export type DesignIssue = {path: string; message: string}

export type ParseResult = {ok: true; design: Design} | {ok: false; issues: DesignIssue[]}

/** The single entry point for stored designs. Everything downstream works on a typed `Design`. */
export function parseDesign(json: string): ParseResult {
  let data: unknown
  try {
    data = JSON.parse(json)
  } catch {
    return {ok: false, issues: [{path: '', message: 'Design is not valid JSON'}]}
  }
  const result = design.safeParse(data)
  if (result.success) return {ok: true, design: result.data as Design}
  return {
    ok: false,
    issues: result.error.issues.map((issue) => ({path: issue.path.join('.'), message: issue.message})),
  }
}
