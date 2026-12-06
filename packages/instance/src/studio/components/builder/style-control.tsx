import {useState} from 'react'
import {Colorfilter} from 'reicon-react'
import {resolveStyleValue} from '#instance/core/helpers/resolve-style-value'
import {STYLE_PROPERTIES, type StyleProperty, type StyleValue} from '#instance/core/types'
import {RawInput} from '#instance/studio/components/builder/raw-input'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from '#instance/studio/components/ui/context-menu'
import {Note} from '#instance/studio/components/ui/note'
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '#instance/studio/components/ui/select'
import {useInstanceConfig} from '#instance/studio/hooks/use-instance-config'
import {cn} from '#instance/studio/utils/cn'

const CUSTOM = '__custom'

type Choice = {key: string; label: string; style: StyleValue}

export function StyleControl(props: {
  label: string
  property: StyleProperty
  options?: string[]
  suggestions?: string[]
  value?: StyleValue
  inherited?: StyleValue
  onChange: (value: StyleValue | null) => void
  className?: string
}) {
  const {tokens, allowRawValues} = useInstanceConfig()
  const group = STYLE_PROPERTIES[props.property]
  const groupTokens = group ? (tokens[group] ?? []) : []
  const usesTokens = group !== null && groupTokens.length > 0
  const allowCustom = !usesTokens || allowRawValues

  const choices: Choice[] =
    group && usesTokens
      ? groupTokens.map((token) => ({
          key: token.name,
          label: `${token.name} · ${token.value}`,
          style: {kind: 'token', group, token: token.name, value: token.value, cssVar: token.cssVar},
        }))
      : (props.options ?? []).map((option) => ({key: option, label: option, style: {kind: 'raw', value: option}}))

  const current = props.value
  const chosen = current
    ? choices.find((choice) =>
        current.kind === 'token'
          ? choice.style.kind === 'token' && choice.key === current.token
          : choice.style.kind === 'raw' && choice.key === current.value,
      )
    : undefined
  const [customOpen, setCustomOpen] = useState(props.value?.kind === 'raw' && !chosen)

  let placeholder = ''
  if (props.inherited) placeholder = props.inherited.kind === 'token' ? props.inherited.token : props.inherited.value
  const missingToken = props.value?.kind === 'token' && !chosen
  const emptyLabel = placeholder ? `Inherit (${placeholder})` : 'Not set'
  const items = [
    {value: null, label: emptyLabel},
    ...choices.map((choice) => ({value: choice.key, label: choice.label})),
    ...(allowCustom ? [{value: CUSTOM, label: 'Custom value…'}] : []),
  ]
  const selected = chosen?.key ?? (customOpen ? CUSTOM : null)

  return (
    <ContextMenu>
      <ContextMenuTrigger className="select-auto">
        <div className={cn('grid grid-cols-[72px_minmax(0,1fr)] items-start gap-2', props.className)}>
          <p className="truncate pt-1.5 text-[11px] leading-4 text-muted" title={props.label}>
            {props.label}
          </p>
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex min-w-0 gap-1">
              {choices.length > 0 ? (
                <Select
                  value={selected}
                  items={items}
                  onValueChange={(next) => {
                    if (next === CUSTOM) {
                      setCustomOpen(true)
                      return
                    }
                    setCustomOpen(false)
                    props.onChange(choices.find((choice) => choice.key === next)?.style ?? null)
                  }}
                >
                  <SelectTrigger
                    aria-label={`${props.label}: choose a token`}
                    className={cn(
                      'min-w-0 flex-1',
                      selected === CUSTOM &&
                        'order-last w-7 flex-none justify-center px-0 *:data-[slot=select-icon]:hidden *:data-[slot=select-value]:hidden',
                    )}
                  >
                    {selected === CUSTOM ? <Colorfilter size={14} className="text-muted" /> : null}
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {items.map((item) => (
                      <SelectItem key={item.value ?? ''} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : null}
              {choices.length === 0 || customOpen ? (
                <div className="min-w-0 flex-1">
                  <RawInput
                    property={props.property}
                    suggestions={props.suggestions}
                    value={props.value?.kind === 'raw' ? props.value.value : ''}
                    placeholder={choices.length > 0 ? 'Custom value' : placeholder}
                    disabled={!allowCustom}
                    onCommit={(value) => props.onChange(value ? {kind: 'raw', value} : null)}
                  />
                </div>
              ) : null}
            </div>
            {missingToken ? (
              <Note tone="caution">
                Token “{props.value?.kind === 'token' && props.value.token}” is not in this site’s tokens.
              </Note>
            ) : null}
          </div>
        </div>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-52">
        <ContextMenuItem
          disabled={!props.value}
          onClick={() => props.value && navigator.clipboard.writeText(resolveStyleValue(props.value))}
        >
          Copy value
        </ContextMenuItem>
        <ContextMenuItem disabled={!props.value} onClick={() => props.onChange(null)}>
          {props.inherited ? 'Reset to inherited value' : 'Remove this style'}
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}
