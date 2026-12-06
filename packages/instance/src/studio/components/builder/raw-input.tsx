import {useState} from 'react'
import {AngleDown as ChevronDownIcon} from 'reicon-react'
import {rawCssValue} from '#instance/core/helpers/raw-css-value'
import type {StyleProperty} from '#instance/core/types'
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteTrigger,
} from '#instance/studio/components/ui/autocomplete'
import {Input} from '#instance/studio/components/ui/input'

export function RawInput(props: {
  property: StyleProperty
  suggestions?: string[]
  value: string
  placeholder: string
  disabled: boolean
  onCommit: (value: string) => void
}) {
  const [typed, setDraft] = useState<string | null>(null)
  const draft = typed ?? props.value
  const result = draft.trim() ? rawCssValue.safeParse(draft) : null
  const invalid = result !== null && !result.success

  const commit = (value: string) => {
    if (value.trim() && !rawCssValue.safeParse(value).success) return
    setDraft(null)
    if (value.trim() === props.value) return
    props.onCommit(value.trim())
  }

  const inputProps = {
    placeholder: props.placeholder,
    disabled: props.disabled,
    'aria-invalid': invalid || undefined,
    onBlur: () => commit(draft),
    onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') commit(draft)
    },
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex gap-1">
        <div className="min-w-0 flex-1">
          {props.suggestions ? (
            <Autocomplete
              items={props.suggestions}
              value={draft}
              onValueChange={(next, details) => {
                setDraft(next)
                if (details.reason === 'item-press') commit(next)
              }}
            >
              <div className="relative">
                <AutocompleteInput {...inputProps} className="pr-7" />
                <AutocompleteTrigger
                  aria-label="Show suggestions"
                  disabled={props.disabled}
                  className="absolute inset-y-0 right-0"
                >
                  <ChevronDownIcon className="size-3.5 text-muted" />
                </AutocompleteTrigger>
              </div>
              <AutocompleteContent className="has-data-empty:hidden">
                <AutocompleteList>
                  {(item: string) => (
                    <AutocompleteItem key={item} value={item}>
                      {item}
                    </AutocompleteItem>
                  )}
                </AutocompleteList>
              </AutocompleteContent>
            </Autocomplete>
          ) : (
            <Input {...inputProps} value={draft} onChange={(event) => setDraft(event.currentTarget.value)} />
          )}
        </div>
      </div>
      {invalid ? <p className="text-[11px] leading-4 text-critical">{result.error.issues[0]?.message}</p> : null}
    </div>
  )
}
