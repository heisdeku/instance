import type {Design, ScalarSlot, Slot} from '#instance/core/types'
import {buttonVariants} from '#instance/eject/button-variants'
import type {EjectInput} from '#instance/eject/types'

function scalarValue(slot: ScalarSlot, values: string): string {
  const found = `find(${values}, ${JSON.stringify(slot.name)})`
  switch (slot.kind) {
    case 'image':
      return `${found}?.image`
    case 'link':
      return `linkOf(${found})`
    case 'text':
      return `${found}?.content`
    case 'media':
      return `${found}?.media`
    case 'icon':
      return `iconOf(${found})`
    default:
      return `${found}?.value`
  }
}

function scalarEntry(slot: ScalarSlot, values: string, design: Design): string {
  const entry = `${slot.name}: ${scalarValue(slot, values)}`
  if (slot.kind !== 'link' || !buttonVariants(design, slot.name).length) return entry
  return `${entry}, ${slot.name}Variant: find(${values}, ${JSON.stringify(slot.name)})?.variant`
}

function slotValue(slot: Slot, design: Design): string {
  if (slot.kind !== 'list') return scalarEntry(slot, 'block.values', design)
  const item = slot.itemSlots.map((i) => scalarEntry(i, 'item.values', design)).join(', ')
  return `${slot.name}: find(block.values, ${JSON.stringify(slot.name)})?.items?.map((item) => ({_key: item._key, _type: ${JSON.stringify(`${slot.name}Item`)}, ${item}}))`
}

export function migrationSource({definitionId, typeName, title, design}: EjectInput): string {
  return `import {defineMigration, set} from 'sanity/migrate'

/**
 * Replaces every Instance block that uses "${title}" with the native \`${typeName}\` type, keeping
 * its content. Copy into your Studio's \`migrations/eject-${typeName}/index.ts\`, then dry-run with
 * \`sanity migration run eject-${typeName}\` and apply with \`--no-dry-run\`.
 */

const DEFINITION_ID = ${JSON.stringify(definitionId)}

type StoredValue = {
  _key: string
  value?: unknown
  content?: unknown[]
  image?: unknown
  label?: string
  link?: unknown
  variant?: string
  media?: unknown
  source?: string
  upload?: unknown
  items?: {_key: string; values?: StoredValue[]}[]
}

const find = (values: StoredValue[] | undefined, slot: string) => values?.find((value) => value._key === slot)


const iconOf = (value: StoredValue | undefined) =>
  value ? {source: value.source ?? 'set', value: value.value, upload: value.upload} : undefined

const linkOf = (value: StoredValue | undefined) =>
  value ? {_type: 'fields.labeledLink', label: value.label, link: value.link} : undefined

export default defineMigration({
  title: 'Replace the Instance block "${title}" with ${typeName}',
  migrate: {
    object(node) {
      if (node._type !== 'instance.block') return
      const definition = node.definition as {_ref?: string} | undefined
      if (definition?._ref !== DEFINITION_ID) return
      const block = {values: node.values as StoredValue[] | undefined}
      return set({
        _key: node._key,
        _type: ${JSON.stringify(typeName)},
        anchorId: node.anchorId,
        hidden: node.hidden,
        hideOnMobile: node.hideOnMobile,
        hideOnDesktop: node.hideOnDesktop,
        ${design.slots.map((slot) => slotValue(slot, design)).join(',\n        ')},
      })
    },
  },
})
`
}
