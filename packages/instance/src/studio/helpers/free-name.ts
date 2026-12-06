export function freeName(slots: {name: string}[]): string {
  let n = slots.length + 1
  while (slots.some((slot) => slot.name === `field${n}`)) n++
  return `field${n}`
}
