import {Stack} from '@sanity/ui'
import {useEffect, useState} from 'react'
import {type ArrayOfObjectsInputProps, FormFieldSet, FormInput, useFormValue} from 'sanity'
import type {Slot, SlotKind} from '#instance/core/types'
import {DefinitionContext} from '#instance/studio/components/inputs/design-context'
import {Note} from '#instance/studio/components/ui/note'
import {Spinner} from '#instance/studio/components/ui/spinner'
import {currentSlotPatches, type StoredValue} from '#instance/studio/helpers/current-slot-patches'
import {listItemValuesPath} from '#instance/studio/helpers/list-item-values-path'
import {useApprovedDefinition} from '#instance/studio/hooks/use-approved-definition'

const WHOLE = new Set<SlotKind>(['list', 'heading', 'link', 'string', 'text'])

const INLINE_FIELDS: Record<Exclude<SlotKind, 'list' | 'heading' | 'link' | 'string' | 'text'>, string[]> = {
  richText: ['value'],
  image: ['image'],
  media: ['media'],
  boolean: ['value'],
  number: ['value'],
  icon: ['source', 'value', 'upload'],
}

export function ValuesInput(props: ArrayOfObjectsInputProps) {
  const {path, onChange, readOnly} = props
  const value = props.value as StoredValue[] | undefined

  const listed = listItemValuesPath(path)
  const blockPath = listed?.blockPath ?? path.slice(0, -1)
  const listSlot = listed?.listSlot ?? null

  const definitionId = useFormValue([...blockPath, 'definition', '_ref']) as string | undefined
  const definition = useApprovedDefinition(definitionId)
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set())
  const toggle = (slot: string, collapse: boolean) =>
    setCollapsed((current) => {
      const next = new Set(current)
      if (collapse) next.add(slot)
      else next.delete(slot)
      return next
    })

  let slots: Slot[] | null = null
  if (definition.state === 'ready' && definition.value) {
    const all = definition.value.design.slots
    if (listSlot === null) {
      slots = all
    } else {
      const list = all.find((slot) => slot.name === listSlot)
      slots = list?.kind === 'list' ? list.itemSlots : []
    }
  }

  useEffect(() => {
    if (!slots || readOnly) return
    const patches = currentSlotPatches(slots, value ?? [])
    if (patches.length) onChange(patches)
  }, [slots, value, readOnly, onChange])

  if (definition.state === 'loading') return <Spinner className="text-muted" />
  if (definition.state === 'error') {
    return <Note tone="critical">Could not load this block: {definition.error.message}</Note>
  }
  if (!definition.value) {
    return <Note tone="caution">The selected block is not approved, so its fields cannot be shown.</Note>
  }
  if (!slots || slots.some((slot) => !value?.some((item) => item._key === slot.name)))
    return <Spinner className="text-muted" />

  return (
    <DefinitionContext.Provider value={definition.value}>
      <Stack gap={4}>
        {slots.map((slot) => (
          <FormFieldSet
            key={slot.name}
            inputId={`${props.id}-${slot.name}`}
            path={[...path, {_key: slot.name}]}
            title={slot.required ? `${slot.title} *` : slot.title}
            level={1}
            collapsible
            collapsed={collapsed.has(slot.name)}
            onCollapse={() => toggle(slot.name, true)}
            onExpand={() => toggle(slot.name, false)}
          >
            {WHOLE.has(slot.kind) ? (
              <FormInput {...props} relativePath={[{_key: slot.name}]} />
            ) : (
              INLINE_FIELDS[slot.kind as keyof typeof INLINE_FIELDS].map((field) => (
                <FormInput key={field} {...props} relativePath={[{_key: slot.name}, field]} />
              ))
            )}
          </FormFieldSet>
        ))}
      </Stack>
    </DefinitionContext.Provider>
  )
}
