import {Card, Spinner, Text} from '@sanity/ui'
import {useEffect} from 'react'
import {insert, set, setIfMissing, unset, useFormValue, type ArrayOfObjectsInputProps, type FormPatch, type Path} from 'sanity'
import {VALUE_TYPE_BY_KIND, type Slot} from '../../core/types'
import {useApprovedDefinition} from '../useDefinition'

type StoredValue = {_key: string; _type: string; slotTitle?: string; required?: boolean}

/**
 * Keeps the `values` array of a block (or of one list item) in step with the block's slots: one
 * value per slot, keyed by the slot name. Editors only fill values in; the design owns the shape.
 * Values for slots that were removed stay in the document but are ignored by the renderer.
 */
export function ValuesInput(props: ArrayOfObjectsInputProps) {
  const {path, onChange, readOnly} = props
  const value = props.value as StoredValue[] | undefined

  const parent = useFormValue(path.slice(0, -1)) as {_type?: string} | undefined
  // Inside a list item the path is <block>.values[list].items[item].values.
  const inListItem = parent?._type === 'instance.listItem'
  const blockPath: Path = inListItem ? path.slice(0, -5) : path.slice(0, -1)
  const listSlot = inListItem ? (path[path.length - 4] as {_key: string})._key : null

  const definitionId = useFormValue([...blockPath, 'definition', '_ref']) as string | undefined
  const definition = useApprovedDefinition(definitionId)

  let slots: Slot[] | null = null
  if (definition.state === 'ready' && definition.value) {
    const all = definition.value.design.slots
    if (listSlot === null) {
      slots = all
    } else {
      const list = all.find((slot) => slot.name === listSlot)
      slots = list?.kind === 'list' ? list.itemSlots : []
    }
  }

  useEffect(() => {
    if (!slots || readOnly) return
    const patches = syncPatches(slots, value ?? [])
    if (patches.length) onChange(patches)
  }, [slots, value, readOnly, onChange])

  if (definition.state === 'loading') return <Spinner muted />
  if (definition.state === 'error') {
    return (
      <Card tone="critical" padding={3} radius={2}>
        <Text size={1}>Could not load this block: {definition.error.message}</Text>
      </Card>
    )
  }
  if (!definition.value) {
    return (
      <Card tone="caution" padding={3} radius={2}>
        <Text size={1}>The selected block is not approved, so its fields cannot be shown.</Text>
      </Card>
    )
  }
  return props.renderDefault(props)
}

function syncPatches(slots: Slot[], current: StoredValue[]): FormPatch[] {
  const patches: FormPatch[] = []
  const missing: Record<string, unknown>[] = []
  for (const slot of slots) {
    const type = VALUE_TYPE_BY_KIND[slot.kind]
    const existing = current.find((item) => item._key === slot.name)
    if (existing && existing._type !== type) {
      // The slot changed kind, so the old value no longer fits.
      patches.push(unset([{_key: slot.name}]))
    }
    if (!existing || existing._type !== type) {
      missing.push({_key: slot.name, _type: type, slot: slot.name, slotTitle: slot.title, required: slot.required})
      continue
    }
    if (existing.slotTitle !== slot.title) patches.push(set(slot.title, [{_key: slot.name}, 'slotTitle']))
    if (existing.required !== slot.required) patches.push(set(slot.required, [{_key: slot.name}, 'required']))
  }
  if (!missing.length) return patches
  return [setIfMissing([]), ...patches, insert(missing, 'after', [-1])]
}
