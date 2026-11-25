import {AddIcon} from '@sanity/icons/Add'
import {TrashIcon} from '@sanity/icons/Trash'
import {Button, Card, Checkbox, Flex, Select, Stack, Text, TextInput} from '@sanity/ui'
import type {Dispatch} from 'react'
import type {ScalarSlot, ScalarSlotKind, Slot, SlotKind} from '../../core/types'
import {SCALAR_KINDS, SLOT_KIND_LABELS} from './labels'
import type {EditorAction} from './state'

const NAME = /^[a-zA-Z][a-zA-Z0-9_]*$/

/** Editor-facing fields of the block. Each becomes one input when the block is used on a page. */
export function SlotsPanel({slots, dispatch}: {slots: Slot[]; dispatch: Dispatch<EditorAction>}) {
  const setSlots = (next: Slot[]) => dispatch({type: 'slots', slots: next})

  return (
    <Stack gap={3}>
      <Text size={1} muted>
        Fields are what editors fill in when they use this block. Bind them to layers in the Layer tab.
      </Text>
      {slots.map((slot, index) => (
        <SlotEditor
          key={index}
          slot={slot}
          kinds={[...SCALAR_KINDS, 'list']}
          taken={slots.filter((_, i) => i !== index).map((s) => s.name)}
          onChange={(next) => setSlots(slots.map((s, i) => (i === index ? next : s)))}
          onRemove={() => setSlots(slots.filter((_, i) => i !== index))}
        />
      ))}
      <Button
        icon={AddIcon}
        mode="ghost"
        text="Add field"
        onClick={() => setSlots([...slots, {name: freeName(slots), title: 'New field', kind: 'string', required: false}])}
      />
    </Stack>
  )
}

function freeName(slots: {name: string}[]): string {
  let n = slots.length + 1
  while (slots.some((slot) => slot.name === `field${n}`)) n++
  return `field${n}`
}

function SlotEditor(props: {
  slot: Slot
  kinds: SlotKind[]
  taken: string[]
  onChange: (slot: Slot) => void
  onRemove: () => void
}) {
  const {slot} = props
  const nameError = !NAME.test(slot.name)
    ? 'Letters, numbers and underscores, starting with a letter'
    : props.taken.includes(slot.name)
      ? 'Another field already uses this name'
      : null

  const changeKind = (kind: SlotKind) => {
    const base = {name: slot.name, title: slot.title, required: slot.required}
    props.onChange(kind === 'list' ? {...base, kind, itemSlots: slot.kind === 'list' ? slot.itemSlots : []} : {...base, kind})
  }

  return (
    <Card border radius={2} padding={3}>
      <Stack gap={2}>
        <Flex gap={2}>
          <TextInput fontSize={1} padding={2} value={slot.title} placeholder="Label editors see"
            onChange={(e) => props.onChange({...slot, title: e.currentTarget.value})} />
          <Button mode="bleed" icon={TrashIcon} tone="critical" aria-label="Remove field" onClick={props.onRemove} />
        </Flex>
        <Flex gap={2}>
          <TextInput fontSize={1} padding={2} value={slot.name} placeholder="name"
            customValidity={nameError ?? undefined}
            onChange={(e) => props.onChange({...slot, name: e.currentTarget.value})} />
          <Select fontSize={1} padding={2} value={slot.kind} onChange={(e) => changeKind(e.currentTarget.value as SlotKind)}>
            {props.kinds.map((kind) => <option key={kind} value={kind}>{SLOT_KIND_LABELS[kind]}</option>)}
          </Select>
        </Flex>
        {nameError ? <Text size={0} style={{color: '#c33'}}>{nameError}</Text> : null}
        <Flex as="label" gap={2} align="center">
          <Checkbox checked={slot.required} onChange={(e) => props.onChange({...slot, required: e.currentTarget.checked})} />
          <Text size={1}>Required</Text>
        </Flex>
        {slot.kind === 'list' ? (
          <Card tone="transparent" padding={2} radius={2}>
            <Stack gap={2}>
              <Text size={1} weight="semibold">Fields in each item</Text>
              {slot.itemSlots.map((item, index) => (
                <SlotEditor
                  key={index}
                  slot={item}
                  kinds={SCALAR_KINDS}
                  taken={slot.itemSlots.filter((_, i) => i !== index).map((s) => s.name)}
                  onChange={(next) => props.onChange({...slot, itemSlots: slot.itemSlots.map((s, i) => (i === index ? (next as ScalarSlot) : s))})}
                  onRemove={() => props.onChange({...slot, itemSlots: slot.itemSlots.filter((_, i) => i !== index)})}
                />
              ))}
              <Button
                icon={AddIcon}
                mode="bleed"
                text="Add item field"
                onClick={() =>
                  props.onChange({
                    ...slot,
                    itemSlots: [...slot.itemSlots, {name: freeName(slot.itemSlots), title: 'Item field', kind: 'string' as ScalarSlotKind, required: false}],
                  })
                }
              />
            </Stack>
          </Card>
        ) : null}
      </Stack>
    </Card>
  )
}
