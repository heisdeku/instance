export function camelName(title: string): string {
  const words = title.match(/[a-zA-Z0-9]+/g) ?? []
  const joined = words
    .map((word, i) => (i === 0 ? word.toLowerCase() : word[0]!.toUpperCase() + word.slice(1).toLowerCase()))
    .join('')
  return /^[a-z]/.test(joined) ? joined : `block${joined}`
}

export function pascalName(name: string): string {
  return name[0]!.toUpperCase() + name.slice(1)
}
