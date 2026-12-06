import {type KeyboardEvent, useState} from 'react'
import {Checkbox} from '#instance/studio/components/ui/checkbox'
import {Field} from '#instance/studio/components/ui/field'
import {Input} from '#instance/studio/components/ui/input'
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '#instance/studio/components/ui/select'

export type Choice<T extends string> = {value: T; label: string}

export function Choose<T extends string>({
  label,
  value,
  choices,
  onChange,
}: {
  label: string
  value: T
  choices: Choice<T>[]
  onChange: (value: T) => void
}) {
  return (
    <Field label={label}>
      <Select value={value} items={choices} onValueChange={(next) => next && onChange(next)}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {choices.map((choice) => (
            <SelectItem key={choice.value} value={choice.value}>
              {choice.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  )
}

export function Check({label, checked, onChange}: {label: string; checked: boolean; onChange: (on: boolean) => void}) {
  return (
    <label className="flex items-center gap-2 text-xs text-ink">
      <Checkbox checked={checked} onCheckedChange={onChange} />
      {label}
    </label>
  )
}

export function NumberInput({
  value,
  onChange,
  min,
  max,
  step = 1,
  ...rest
}: {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  'aria-label'?: string
  id?: string
}) {
  const [typed, setTyped] = useState<string | null>(null)
  const text = typed ?? String(value)
  const parse = (entry: string) => {
    const number = Number(entry.trim())
    if (!entry.trim() || !Number.isFinite(number)) return null
    if ((min !== undefined && number < min) || (max !== undefined && number > max)) return null
    return number
  }
  const commit = () => {
    if (typed === null) return
    const number = parse(typed)
    setTyped(null)
    if (number !== null && number !== value) onChange(number)
  }
  const decimals = (String(step).split('.')[1] ?? '').length
  const stepBy = (event: KeyboardEvent<HTMLInputElement>, direction: 1 | -1) => {
    event.preventDefault()
    let next = (parse(text) ?? value) + direction * step * (event.shiftKey ? 10 : 1)
    if (min !== undefined) next = Math.max(min, next)
    if (max !== undefined) next = Math.min(max, next)
    setTyped(null)
    onChange(Number(next.toFixed(decimals)))
  }
  return (
    <Input
      {...rest}
      type="text"
      inputMode="decimal"
      value={text}
      aria-invalid={(typed !== null && parse(typed) === null) || undefined}
      onChange={(event) => setTyped(event.currentTarget.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === 'Enter') commit()
        if (event.key === 'ArrowUp') stepBy(event, 1)
        if (event.key === 'ArrowDown') stepBy(event, -1)
      }}
    />
  )
}
