import type {Slot} from '#instance/core/types'

export function uniqueSlotName(base: string, slots: Slot[]): string {
  const clean = base
    .replace(/[^a-zA-Z0-9]+(.)?/g, (_, c: string | undefined) => (c ? c.toUpperCase() : ''))
    .replace(/^[^a-zA-Z]+/, '')
  const stem = clean ? clean[0]!.toLowerCase() + clean.slice(1) : 'field'
  let name = stem
  for (let n = 2; slots.some((slot) => slot.name === name); n++) name = `${stem}${n}`
  return name
}
