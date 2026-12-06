import {z} from 'zod'
import {designSchema} from '#instance/core/helpers/parse-design'
import {BREAKPOINTS, type Breakpoint, type Design} from '#instance/core/types'

export type EditorState = {
  past: Design[]
  design: Design
  synced: Design
  future: Design[]
  selectedId: string
  breakpoint: Breakpoint
  variantTarget: string | null
  stateTarget: {box: string; variant: string} | null
}

export const editorStateSchema: z.ZodType<EditorState> = z.object({
  past: z.array(designSchema),
  design: designSchema,
  synced: designSchema,
  future: z.array(designSchema),
  selectedId: z.string(),
  breakpoint: z.enum(BREAKPOINTS),
  variantTarget: z.string().nullable(),
  stateTarget: z.object({box: z.string(), variant: z.string()}).nullable(),
})
