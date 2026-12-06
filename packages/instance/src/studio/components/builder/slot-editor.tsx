import {Add, Trash3} from 'reicon-react'
import {newId} from '#instance/core/helpers/new-id'
import type {ScalarSlot, ScalarSlotKind, Slot, SlotKind} from '#instance/core/types'
import {Button} from '#instance/studio/components/ui/button'
import {Checkbox} from '#instance/studio/components/ui/checkbox'
import {Input} from '#instance/studio/components/ui/input'
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '#instance/studio/components/ui/select'
import {freeName} from '#instance/studio/helpers/free-name'
import {SCALAR_KINDS, SLOT_KIND_LABELS} from '#instance/studio/helpers/labels'

const NAME = /^[a-zA-Z][a-zA-Z0-9_]*$/

export function SlotEditor(props: {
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
    const base = {_key: slot._key, name: slot.name, title: slot.title, required: slot.required}
    props.onChange(
      kind === 'list' ? {...base, kind, itemSlots: slot.kind === 'list' ? slot.itemSlots : []} : {...base, kind},
    )
  }

  return (
    <div className="rounded-md border border-line p-3">
      <div className="flex flex-col gap-2">
        <div className="flex gap-2">
          <Input
            value={slot.title}
            placeholder="Label editors see"
            onChange={(event) => props.onChange({...slot, title: event.currentTarget.value})}
          />
          <Button variant="critical" size="icon" aria-label="Remove field" onClick={props.onRemove}>
            <Trash3 size={14} />
          </Button>
        </div>
        <div className="flex gap-2">
          <Input
            value={slot.name}
            placeholder="name"
            aria-invalid={nameError ? true : undefined}
            onChange={(event) => props.onChange({...slot, name: event.currentTarget.value})}
          />
          <Select
            value={slot.kind}
            items={props.kinds.map((kind) => ({value: kind, label: SLOT_KIND_LABELS[kind]}))}
            onValueChange={(kind) => {
              if (kind) changeKind(kind)
            }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {props.kinds.map((kind) => (
                <SelectItem key={kind} value={kind}>
                  {SLOT_KIND_LABELS[kind]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {nameError ? <p className="text-[11px] leading-4 text-critical">{nameError}</p> : null}
        <label className="flex items-center gap-2 text-xs text-ink">
          <Checkbox
            checked={slot.required}
            onCheckedChange={(checked) => props.onChange({...slot, required: checked})}
          />
          Required
        </label>
        {slot.kind === 'list' ? (
          <div className="flex flex-col gap-2 rounded-md p-2">
            <p className="text-xs font-semibold text-ink">Fields in each item</p>
            {slot.itemSlots.map((item, index) => (
              <SlotEditor
                key={item._key}
                slot={item}
                kinds={SCALAR_KINDS}
                taken={slot.itemSlots.filter((_, i) => i !== index).map((s) => s.name)}
                onChange={(next) =>
                  props.onChange({
                    ...slot,
                    itemSlots: slot.itemSlots.map((s, i) => (i === index ? (next as ScalarSlot) : s)),
                  })
                }
                onRemove={() => props.onChange({...slot, itemSlots: slot.itemSlots.filter((_, i) => i !== index)})}
              />
            ))}
            <Button
              variant="ghost"
              onClick={() =>
                props.onChange({
                  ...slot,
                  itemSlots: [
                    ...slot.itemSlots,
                    {
                      _key: newId(),
                      name: freeName(slot.itemSlots),
                      title: 'Item field',
                      kind: 'string' as ScalarSlotKind,
                      required: false,
                    },
                  ],
                })
              }
            >
              <Add size={14} />
              Add item field
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  )
}
