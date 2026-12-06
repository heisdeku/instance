import type {ValidationContext} from 'sanity'

type ValueParent = {required?: boolean; slotTitle?: string}

export function requiredIfSlotIs(value: unknown, context: ValidationContext) {
  const parent = context.parent as ValueParent | undefined
  const empty = value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0)
  if (!parent?.required || !empty) return true
  return `${parent.slotTitle ?? 'This field'} is required by the block’s design`
}
