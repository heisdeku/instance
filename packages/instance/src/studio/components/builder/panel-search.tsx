import {Search2} from 'reicon-react'

export function PanelSearch({
  value,
  onChange,
  placeholder,
}: {
  value: string
  onChange: (value: string) => void
  placeholder: string
}) {
  return (
    <label className="mx-2 mt-1 mb-1 flex h-7 items-center gap-1.5 rounded-md bg-raised px-2 text-faint focus-within:ring-1 focus-within:ring-faint">
      <Search2 size={12} className="shrink-0" />
      <input
        type="search"
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(event) => onChange(event.currentTarget.value)}
        className="min-w-0 flex-1 border-0 bg-transparent p-0 font-[inherit] text-xs text-ink outline-none placeholder:text-faint"
      />
    </label>
  )
}
