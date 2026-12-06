import {ICON_NAMES, type IconName} from '#instance/core/helpers/icons'
import type {IconRef} from '#instance/core/types'
import {IconSvg} from '#instance/react/components/icon-svg'
import {Input} from '#instance/studio/components/ui/input'
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '#instance/studio/components/ui/select'
import {iconLabel} from '#instance/studio/helpers/labels'

const ITEMS = ICON_NAMES.map((name) => ({value: name, label: iconLabel(name)}))

function IconOption({name}: {name: IconName}) {
  return (
    <span className="flex items-center gap-2">
      <IconSvg icon={{kind: 'set', name}} className="size-4 text-ink" />
      {iconLabel(name)}
    </span>
  )
}

export function IconSelect({
  value,
  onChange,
  onClear,
}: {
  value: IconName | undefined
  onChange: (icon: IconName) => void
  onClear?: () => void
}) {
  return (
    <Select
      value={value ?? null}
      items={[{value: null, label: 'None'}, ...ITEMS]}
      onValueChange={(icon) => (icon ? onChange(icon) : onClear?.())}
    >
      <SelectTrigger>
        <SelectValue>{(icon: IconName | null) => (icon ? <IconOption name={icon} /> : 'None')}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {onClear ? <SelectItem value={null}>None</SelectItem> : null}
        {ICON_NAMES.map((name) => (
          <SelectItem key={name} value={name}>
            <IconOption name={name} />
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

const SOURCES = [
  {value: 'set', label: 'From the icon set'},
  {value: 'upload', label: 'Uploaded SVG'},
] as const

export function IconRefSelect({
  value,
  onChange,
  onClear,
}: {
  value: IconRef | undefined
  onChange: (icon: IconRef) => void
  onClear?: () => void
}) {
  const source = value?.kind ?? 'set'
  return (
    <div className="flex flex-col gap-2">
      <Select
        value={source}
        items={[...SOURCES]}
        onValueChange={(next) => {
          if (!next || next === source) return
          onChange(next === 'set' ? {kind: 'set', name: 'sparkle'} : {kind: 'upload', url: ''})
        }}
      >
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {SOURCES.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {value?.kind === 'upload' ? (
        <Input
          value={value.url}
          placeholder="SVG URL, from Assets"
          onChange={(event) => onChange({kind: 'upload', url: event.currentTarget.value})}
        />
      ) : (
        <IconSelect value={value?.name} onChange={(name) => onChange({kind: 'set', name})} onClear={onClear} />
      )}
    </div>
  )
}
