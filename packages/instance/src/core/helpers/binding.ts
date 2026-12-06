import {z} from 'zod'

export const slotName = z
  .string()
  .regex(/^[a-zA-Z][a-zA-Z0-9_]*$/, 'Use letters, numbers and underscores, starting with a letter')

export function binding<T extends z.ZodType>(value: T) {
  return z.discriminatedUnion('kind', [
    z.object({kind: z.literal('static'), value}),
    z.object({kind: z.literal('slot'), slot: slotName}),
  ])
}
