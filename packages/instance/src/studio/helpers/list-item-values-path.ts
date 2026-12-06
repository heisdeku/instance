import type {Path} from 'sanity'

export function listItemValuesPath(path: Path): {blockPath: Path; listSlot: string} | null {
  const valuesField = path.at(-5)
  const listKey = path.at(-4)
  const itemsField = path.at(-3)
  const itemKey = path.at(-2)
  const itemValuesField = path.at(-1)
  if (valuesField !== 'values' || itemsField !== 'items' || itemValuesField !== 'values') return null
  if (!listKey || typeof listKey !== 'object' || !('_key' in listKey) || typeof listKey._key !== 'string') return null
  if (!itemKey || typeof itemKey !== 'object' || !('_key' in itemKey)) return null
  return {blockPath: path.slice(0, -5), listSlot: listKey._key}
}
