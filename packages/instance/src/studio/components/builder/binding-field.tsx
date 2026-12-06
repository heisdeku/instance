import type {ReactNode} from 'react'
import type {Binding, Slot} from '#instance/core/types'
import {Button} from '#instance/studio/components/ui/button'
import {Field} from '#instance/studio/components/ui/field'
import {Note} from '#instance/studio/components/ui/note'
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '#instance/studio/components/ui/select'

export function BindingField<T>(props: {
  label: string
  value: Binding<T>
  slots: Slot[]
  staticEditor: (value: T, set: (value: T) => void) => ReactNode
  onChange: (binding: Binding<T>) => void
  onMakeSlot?: () => void
  fallback: T
}) {
  const {value} = props
  const items = [
    {value: null, label: 'Fixed in the design'},
    ...props.slots.map((slot) => ({value: slot.name, label: `Editor field: ${slot.title}`})),
  ]
  return (
    <Field label={props.label}>
      <Select
        value={value.kind === 'slot' ? value.slot : null}
        items={items}
        onValueChange={(slot) => {
          props.onChange(
            slot
              ? {kind: 'slot', slot}
              : {kind: 'static', value: value.kind === 'static' ? value.value : props.fallback},
          )
        }}
      >
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={null}>Fixed in the design</SelectItem>
          {props.slots.map((slot) => (
            <SelectItem key={slot.name} value={slot.name}>
              Editor field: {slot.title}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {value.kind === 'static'
        ? props.staticEditor(value.value, (next) => props.onChange({kind: 'static', value: next}))
        : null}
      {value.kind === 'slot' && !props.slots.some((slot) => slot.name === value.slot) ? (
        <Note tone="critical">Field “{value.slot}” no longer exists. Pick another one.</Note>
      ) : null}
      {props.onMakeSlot ? (
        <Button variant="ghost" onClick={props.onMakeSlot}>
          Let editors change this
        </Button>
      ) : null}
    </Field>
  )
}
