import {z} from 'zod'

const UNSAFE_CSS = /[{};<>\\]|\/\*|\*\/|@import|expression\(|javascript:/i

export const rawCssValue = z
  .string()
  .trim()
  .min(1)
  .max(200)
  .refine((value) => !UNSAFE_CSS.test(value), 'Contains characters that are not allowed in a CSS value')
