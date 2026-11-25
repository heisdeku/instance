import {Button, Card, Flex, Select, Stack, Text, TextArea, TextInput} from '@sanity/ui'
import type {Dispatch, ReactNode} from 'react'
import {locate} from '../../core/tree'
import {
  BOX_TAGS,
  type Binding,
  type BlockNode,
  type BoxNode,
  type BoxTag,
  type ImageValue,
  type LinkValue,
  type ScalarSlotKind,
  type Slot,
  type SlotKind,
} from '../../core/types'
import {useInstanceConfig} from '../config'
import {SLOT_KIND_LABELS} from './labels'
import type {EditorAction} from './state'

/** Slots a node can bind to: the block's own, plus the item slots of any repeater around it. */
function slotsInScope(root: BoxNode, nodeId: string, slots: Slot[]): Slot[] {
  const scoped: Slot[] = []
  let id = nodeId
  for (let location = locate(root, id); location; location = locate(root, id)) {
    if (location.parent.type === 'repeater') {
      const list = slots.find((slot) => slot.name === (location.parent as {slot: string}).slot)
      if (list?.kind === 'list') scoped.push(...list.itemSlots)
    }
    id = location.parent.id
  }
  return [...scoped, ...slots]
}

function uniqueSlotName(base: string, slots: Slot[]): string {
  const clean = base.replace(/[^a-zA-Z0-9]+(.)?/g, (_, c: string | undefined) => (c ? c.toUpperCase() : '')).replace(/^[^a-zA-Z]+/, '')
  const stem = clean ? clean[0]!.toLowerCase() + clean.slice(1) : 'field'
  let name = stem
  for (let n = 2; slots.some((slot) => slot.name === name); n++) name = `${stem}${n}`
  return name
}

type Props = {root: BoxNode; node: BlockNode; slots: Slot[]; dispatch: Dispatch<EditorAction>}

export function NodeInspector({root, node, slots, dispatch}: Props) {
  const config = useInstanceConfig()
  const available = slotsInScope(root, node.id, slots)
  const update = (fn: (node: BlockNode) => BlockNode) => dispatch({type: 'update', id: node.id, update: fn})

  /** Turns a static value into a new editor-facing field, the quickest way to make a block reusable. */
  const makeSlot = (kind: ScalarSlotKind, title: string, bind: (slot: string) => void) => {
    const name = uniqueSlotName(title, slots)
    dispatch({type: 'slots', slots: [...slots, {name, title, kind, required: false}]})
    bind(name)
  }

  const binding = <T,>(
    label: string,
    value: Binding<T>,
    kinds: SlotKind[],
    slotKind: ScalarSlotKind,
    staticEditor: (value: T, set: (value: T) => void) => ReactNode,
    set: (binding: Binding<T>) => void,
    fallback: T,
  ) => (
    <BindingField
      label={label}
      value={value}
      fallback={fallback}
      slots={available.filter((slot) => kinds.includes(slot.kind))}
      staticEditor={staticEditor}
      onChange={set}
      onMakeSlot={value.kind === 'static' ? () => makeSlot(slotKind, label === 'Text' ? nodeTitle(node) : label, (slot) => set({kind: 'slot', slot})) : undefined}
    />
  )

  return (
    <Stack gap={4}>
      <Field label="Layer name">
        <TextInput
          fontSize={1}
          padding={2}
          value={node.name ?? ''}
          placeholder="Optional"
          onChange={(event) => {
            const name = event.currentTarget.value
            update((n) => ({...n, name: name || undefined}))
          }}
        />
      </Field>

      {node.type === 'box' || node.type === 'repeater' ? (
        <Field label="HTML element">
          <Select fontSize={1} padding={2} value={node.tag} onChange={(event) => {
            const tag = event.currentTarget.value as BoxTag
            update((n) => ({...n, tag}) as BlockNode)
          }}>
            {BOX_TAGS.map((tag) => <option key={tag} value={tag}>{tag}</option>)}
          </Select>
        </Field>
      ) : null}

      {node.type === 'repeater' ? (
        <SlotSelect label="Repeat over list" kinds={['list']} slots={slots} value={node.slot}
          onChange={(slot) => update((n) => ({...n, slot}) as BlockNode)}
          hint="Children render once per item. Add the list and its item fields under Fields." />
      ) : null}

      {node.type === 'heading' ? (
        <>
          <Field label="Level">
            <Select fontSize={1} padding={2} value={node.level} onChange={(event) => {
              const level = Number(event.currentTarget.value) as 1 | 2 | 3 | 4 | 5 | 6
              update((n) => ({...n, level}) as BlockNode)
            }}>
              {[1, 2, 3, 4, 5, 6].map((level) => <option key={level} value={level}>H{level}</option>)}
            </Select>
          </Field>
          {binding('Text', node.text, ['string', 'text'], 'string',
            (value, set) => <TextInput fontSize={1} padding={2} value={value} onChange={(e) => set(e.currentTarget.value)} />,
            (text) => update((n) => ({...n, text}) as BlockNode), 'Heading')}
        </>
      ) : null}

      {node.type === 'text'
        ? binding('Text', node.text, ['string', 'text'], 'text',
            (value, set) => <TextArea fontSize={1} padding={2} rows={3} value={value} onChange={(e) => set(e.currentTarget.value)} />,
            (text) => update((n) => ({...n, text}) as BlockNode), 'Text')
        : null}

      {node.type === 'richText' ? (
        <SlotSelect label="Rich text field" kinds={['richText']} slots={available} value={node.slot}
          onChange={(slot) => update((n) => ({...n, slot}) as BlockNode)}
          onCreate={() => makeSlot('richText', 'Body', (slot) => update((n) => ({...n, slot}) as BlockNode))} />
      ) : null}

      {node.type === 'image'
        ? binding('Image', node.image, ['image'], 'image',
            (value: ImageValue, set) => (
              <Stack gap={2}>
                <TextInput fontSize={1} padding={2} value={value.url} placeholder="Image URL" onChange={(e) => set({...value, url: e.currentTarget.value})} />
                <TextInput fontSize={1} padding={2} value={value.alt ?? ''} placeholder="Alternative text" onChange={(e) => set({...value, alt: e.currentTarget.value})} />
              </Stack>
            ),
            (image) => update((n) => ({...n, image}) as BlockNode), {url: 'https://placehold.co/1200x800/png', alt: ''})
        : null}

      {node.type === 'button'
        ? binding('Link', node.link, ['link'], 'link',
            (value: LinkValue, set) => (
              <Stack gap={2}>
                <TextInput fontSize={1} padding={2} value={value.label} placeholder="Label" onChange={(e) => set({...value, label: e.currentTarget.value})} />
                <TextInput fontSize={1} padding={2} value={value.href} placeholder="/path or https://" onChange={(e) => set({...value, href: e.currentTarget.value})} />
              </Stack>
            ),
            (link) => update((n) => ({...n, link}) as BlockNode), {label: 'Learn more', href: '#'})
        : null}

      {node.type === 'component' ? (
        <>
          <Field label="Component">
            <Select fontSize={1} padding={2} value={node.component} onChange={(event) => {
              const component = event.currentTarget.value
              update((n) => ({...n, component}) as BlockNode)
            }}>
              <option value="">Choose…</option>
              {Object.keys(config.components).map((name) => <option key={name} value={name}>{name}</option>)}
            </Select>
          </Field>
          {Object.keys(config.components).length === 0 ? (
            <Card tone="caution" padding={2} radius={2}>
              <Text size={1}>No components registered. Pass `components` to instance() to use your site’s components.</Text>
            </Card>
          ) : null}
          {node.props.map((prop, index) =>
            <Stack key={index} gap={2}>
              <Flex gap={2}>
                <TextInput fontSize={1} padding={2} value={prop.name} placeholder="Prop name" onChange={(e) => {
                  const name = e.currentTarget.value
                  update((n) => ({...n, props: (n as typeof node).props.map((p, i) => (i === index ? {...p, name} : p))}) as BlockNode)
                }} />
                <Button mode="bleed" text="Remove" onClick={() => update((n) => ({...n, props: (n as typeof node).props.filter((_, i) => i !== index)}) as BlockNode)} />
              </Flex>
              {binding(prop.name || 'Value', prop.value, ['string', 'text'], 'string',
                (value, set) => <TextInput fontSize={1} padding={2} value={value} onChange={(e) => set(e.currentTarget.value)} />,
                (value) => update((n) => ({...n, props: (n as typeof node).props.map((p, i) => (i === index ? {...p, value} : p))}) as BlockNode), '')}
            </Stack>,
          )}
          <Button mode="ghost" text="Add prop" onClick={() => update((n) => ({...n, props: [...(n as typeof node).props, {name: '', value: {kind: 'static', value: ''}}]}) as BlockNode)} />
        </>
      ) : null}
    </Stack>
  )
}

function nodeTitle(node: BlockNode): string {
  if (node.name) return node.name
  return node.type === 'heading' ? 'Heading' : 'Text'
}

function Field({label, children}: {label: string; children: ReactNode}) {
  return (
    <Stack gap={2}>
      <Text size={1} weight="semibold">{label}</Text>
      {children}
    </Stack>
  )
}

function BindingField<T>(props: {
  label: string
  value: Binding<T>
  slots: Slot[]
  staticEditor: (value: T, set: (value: T) => void) => ReactNode
  onChange: (binding: Binding<T>) => void
  onMakeSlot?: () => void
  /** Used when switching back from a slot, since a slot binding has no static value to keep. */
  fallback: T
}) {
  const {value} = props
  return (
    <Field label={props.label}>
      <Select
        fontSize={1}
        padding={2}
        value={value.kind === 'slot' ? value.slot : ''}
        onChange={(event) => {
          const slot = event.currentTarget.value
          props.onChange(slot ? {kind: 'slot', slot} : {kind: 'static', value: value.kind === 'static' ? value.value : props.fallback})
        }}
      >
        <option value="">Fixed in the design</option>
        {props.slots.map((slot) => (
          <option key={slot.name} value={slot.name}>Editor field: {slot.title}</option>
        ))}
      </Select>
      {value.kind === 'static' ? props.staticEditor(value.value, (next) => props.onChange({kind: 'static', value: next})) : null}
      {value.kind === 'slot' && !props.slots.some((slot) => slot.name === value.slot) ? (
        <Card tone="critical" padding={2} radius={2}>
          <Text size={1}>Field “{value.slot}” no longer exists. Pick another one.</Text>
        </Card>
      ) : null}
      {props.onMakeSlot ? (
        <Button mode="bleed" fontSize={1} padding={2} text="Let editors change this" onClick={props.onMakeSlot} />
      ) : null}
    </Field>
  )
}

function SlotSelect(props: {
  label: string
  kinds: SlotKind[]
  slots: Slot[]
  value: string
  onChange: (slot: string) => void
  onCreate?: () => void
  hint?: string
}) {
  const options = props.slots.filter((slot) => props.kinds.includes(slot.kind))
  return (
    <Field label={props.label}>
      <Select fontSize={1} padding={2} value={props.value} onChange={(event) => props.onChange(event.currentTarget.value)}>
        <option value="">Choose a field…</option>
        {options.map((slot) => (
          <option key={slot.name} value={slot.name}>
            {slot.title} ({SLOT_KIND_LABELS[slot.kind]})
          </option>
        ))}
      </Select>
      {props.hint ? <Text size={1} muted>{props.hint}</Text> : null}
      {props.onCreate && !props.value ? <Button mode="bleed" fontSize={1} padding={2} text="Create a new field" onClick={props.onCreate} /> : null}
    </Field>
  )
}
