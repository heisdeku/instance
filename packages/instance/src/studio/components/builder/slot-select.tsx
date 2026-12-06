import type {Slot, SlotKind} from '#instance/core/types'
import {Button} from '#instance/studio/components/ui/button'
import {Field} from '#instance/studio/components/ui/field'
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '#instance/studio/components/ui/select'
import {SLOT_KIND_LABELS} from '#instance/studio/helpers/labels'

export function SlotSelect(props: {
  label: string
  kinds: SlotKind[]
  slots: Slot[]
  value: string
  onChange: (slot: string) => void
  onCreate?: () => void
  createLabel?: string
  hint?: string
}) {
  const options = props.slots.filter((slot) => props.kinds.includes(slot.kind))
  const items = [
    {value: null, label: 'Choose a field…'},
    ...options.map((slot) => ({value: slot.name, label: `${slot.title} (${SLOT_KIND_LABELS[slot.kind]})`})),
  ]
  return (
    <div className="flex flex-col gap-1.5">
      <Field label={props.label} hint={props.hint}>
        <Select value={props.value || null} items={items} onValueChange={(slot) => props.onChange(slot ?? '')}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={null}>Choose a field…</SelectItem>
            {options.map((slot) => (
              <SelectItem key={slot.name} value={slot.name}>
                {slot.title} ({SLOT_KIND_LABELS[slot.kind]})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      {props.onCreate && !props.value ? (
        <Button variant="secondary" onClick={props.onCreate}>
          {props.createLabel ?? 'Create a new field'}
        </Button>
      ) : null}
    </div>
  )
}
