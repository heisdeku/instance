import {useId} from 'react'
import type {IconComponent} from 'reicon-react'

export function Segmented<Value extends string>({
  label,
  items,
  value,
  onChange,
}: {
  label: string
  items: {value: Value; label: string; icon?: IconComponent}[]
  value: Value | null
  onChange: (value: Value) => void
}) {
  const name = useId()
  return (
    <fieldset className="m-0 flex min-w-0 gap-0.5 rounded-md border-0 bg-raised p-0.5">
      <legend className="sr-only">{label}</legend>
      {items.map((item) => {
        const Icon = item.icon
        return (
          <label
            key={item.value}
            className="flex h-6 min-w-0 flex-1 cursor-pointer items-center justify-center gap-1 rounded px-1.5 text-[11px] text-muted hover:text-ink has-checked:bg-active has-checked:text-ink has-focus-visible:ring-2 has-focus-visible:ring-faint"
          >
            <input
              type="radio"
              name={name}
              value={item.value}
              checked={item.value === value}
              readOnly
              onClick={() => onChange(item.value)}
              className="sr-only"
            />
            {Icon ? <Icon size={12} className="shrink-0" /> : null}
            <span className="truncate">{item.label}</span>
          </label>
        )
      })}
    </fieldset>
  )
}
