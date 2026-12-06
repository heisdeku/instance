import type {ReactNode} from 'react'
import {newId} from '#instance/core/helpers/new-id'
import {PLACEHOLDER_IMAGE} from '#instance/core/helpers/placeholder-image'
import {
  type Binding,
  type BlockNode,
  BOX_TAGS,
  type BoxNode,
  type ButtonNode,
  type IconRef,
  type ImageNode,
  type ImageValue,
  type LinkValue,
  type RepeaterNode,
  type ScalarSlotKind,
  type Slot,
  type SlotKind,
} from '#instance/core/types'
import {BindingField} from '#instance/studio/components/builder/binding-field'
import {IconRefSelect} from '#instance/studio/components/builder/icon-select'
import {NumberInput} from '#instance/studio/components/builder/inspector-fields'
import {
  BoxInteractionFields,
  ControlFields,
  RepeaterPartField,
} from '#instance/studio/components/builder/interaction-fields'
import {SlotSelect} from '#instance/studio/components/builder/slot-select'
import {Button} from '#instance/studio/components/ui/button'
import {Checkbox} from '#instance/studio/components/ui/checkbox'
import {Field} from '#instance/studio/components/ui/field'
import {Input} from '#instance/studio/components/ui/input'
import {Note} from '#instance/studio/components/ui/note'
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '#instance/studio/components/ui/select'
import {Textarea} from '#instance/studio/components/ui/textarea'
import {nodeTitle} from '#instance/studio/helpers/node-title'
import {slotsInScope} from '#instance/studio/helpers/slots-in-scope'
import {uniqueSlotName} from '#instance/studio/helpers/unique-slot-name'
import {useEditorStore} from '#instance/studio/hooks/use-editor-store'
import {useInstanceConfig} from '#instance/studio/hooks/use-instance-config'

const LEVELS = [1, 2, 3, 4, 5, 6] as const

type Tools = {
  update: (fn: (node: BlockNode) => BlockNode) => void
  binding: <T>(
    label: string,
    value: Binding<T>,
    kinds: SlotKind[],
    slotKind: ScalarSlotKind,
    staticEditor: (value: T, set: (value: T) => void) => ReactNode,
    set: (binding: Binding<T>) => void,
    fallback: T,
  ) => ReactNode
  slots: Slot[]
  setSlots: (slots: Slot[]) => void
  available: Slot[]
  makeSlot: (kind: ScalarSlotKind, title: string, bind: (slot: string) => void) => void
  config: ReturnType<typeof useInstanceConfig>
}

export function NodeInspector({root, node, slots}: {root: BoxNode; node: BlockNode; slots: Slot[]}) {
  const updateNode = useEditorStore((state) => state.update)
  const setSlots = useEditorStore((state) => state.setSlots)
  const config = useInstanceConfig()
  const available = slotsInScope(root, node.id, slots)
  const update = (fn: (node: BlockNode) => BlockNode) => updateNode(node.id, fn)

  const makeSlot = (kind: ScalarSlotKind, title: string, bind: (slot: string) => void) => {
    const name = uniqueSlotName(title, slots)
    setSlots([...slots, {_key: newId(), name, title, kind, required: false}])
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
      slots={available.filter((slot) => new Set(kinds).has(slot.kind))}
      staticEditor={staticEditor}
      onChange={set}
      onMakeSlot={
        value.kind === 'static'
          ? () => makeSlot(slotKind, label === 'Text' ? nodeTitle(node) : label, (slot) => set({kind: 'slot', slot}))
          : undefined
      }
    />
  )

  const tools: Tools = {update, binding, slots, setSlots, available, makeSlot, config}
  return <div className="flex flex-col gap-3">{fieldsFor(node, tools)}</div>
}

function fieldsFor(node: BlockNode, tools: Tools): ReactNode {
  switch (node.type) {
    case 'box':
      return (
        <>
          <TagField node={node} tools={tools} />
          <BoxFields node={node} tools={tools} />
        </>
      )
    case 'repeater':
      return (
        <>
          <TagField node={node} tools={tools} />
          <RepeaterFields node={node} tools={tools} />
        </>
      )
    case 'control':
      return <ControlNodeFields node={node} tools={tools} />
    case 'counter':
      return <CounterFields />
    case 'heading':
      return <HeadingFields node={node} tools={tools} />
    case 'text':
      return <TextFields node={node} tools={tools} />
    case 'richText':
      return <RichTextFields node={node} tools={tools} />
    case 'image':
      return <ImageFields node={node} tools={tools} />
    case 'icon':
      return <IconFields node={node} tools={tools} />
    case 'rating':
      return <RatingFields node={node} tools={tools} />
    case 'button':
      return <ButtonFields node={node} tools={tools} />
    case 'component':
      return <ComponentFields node={node} tools={tools} />
    case 'divider':
      return null
  }
}

function TagField({node, tools}: {node: BoxNode | RepeaterNode; tools: Tools}) {
  const {update} = tools
  return (
    <Field label="HTML element">
      <Select
        value={node.tag}
        items={BOX_TAGS.map((tag) => ({value: tag, label: tag}))}
        onValueChange={(tag) => {
          if (!tag) return
          update((n) => ({...n, tag}) as BlockNode)
        }}
      >
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {BOX_TAGS.map((tag) => (
            <SelectItem key={tag} value={tag}>
              {tag}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  )
}

function BoxFields({node, tools}: {node: Extract<BlockNode, {type: 'box'}>; tools: Tools}) {
  const {update} = tools
  return <BoxInteractionFields node={node} update={update} />
}

function ControlNodeFields({node, tools}: {node: Extract<BlockNode, {type: 'control'}>; tools: Tools}) {
  const {update} = tools
  return <ControlFields node={node} update={update} />
}

function CounterFields() {
  return (
    <p className="m-0 text-[11px] leading-4 text-muted">
      Shows the current item and the count, like 01 / 06, for the tabs or carousel box around it.
    </p>
  )
}

function RepeaterFields({node, tools}: {node: Extract<BlockNode, {type: 'repeater'}>; tools: Tools}) {
  const {update, slots, setSlots} = tools
  return (
    <>
      <RepeaterPartField node={node} update={update} />

      <p className="m-0 text-[11px] leading-4 text-muted">
        Design one item inside this layer. On the page it repeats once for every item editors add to the list, so three
        testimonials become three cards.
      </p>
      <SlotSelect
        label="Repeat for each item in"
        kinds={['list']}
        slots={slots}
        value={node.slot}
        onChange={(slot) => update((n) => ({...n, slot}) as BlockNode)}
        createLabel="Create a list field"
        onCreate={() => {
          const name = uniqueSlotName('Items', slots)
          setSlots([...slots, {_key: newId(), name, title: 'Items', kind: 'list', required: false, itemSlots: []}])
          update((n) => ({...n, slot: name}) as BlockNode)
        }}
        hint={
          node.slot
            ? 'Give each item its fields (title, image…) in the Fields tab, then bind the layers inside to them.'
            : undefined
        }
      />
    </>
  )
}

function HeadingFields({node, tools}: {node: Extract<BlockNode, {type: 'heading'}>; tools: Tools}) {
  const {update, binding} = tools
  return (
    <>
      <Field label="Level">
        <Select
          value={node.level}
          items={LEVELS.map((level) => ({value: level, label: `H${level}`}))}
          onValueChange={(level) => {
            if (level === null) return
            update((n) => ({...n, level}) as BlockNode)
          }}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LEVELS.map((level) => (
              <SelectItem key={level} value={level}>
                H{level}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      {binding(
        'Text',
        node.text,
        ['heading', 'string', 'text'],
        'heading',
        (value, set) => (
          <Input value={value} onChange={(event) => set(event.currentTarget.value)} />
        ),
        (text) => update((n) => ({...n, text}) as BlockNode),
        'Heading',
      )}
    </>
  )
}

function TextFields({node, tools}: {node: Extract<BlockNode, {type: 'text'}>; tools: Tools}) {
  const {update, binding} = tools
  return (
    <>
      {binding(
        'Text',
        node.text,
        ['text', 'string', 'heading'],
        'text',
        (value, set) => (
          <Textarea rows={3} value={value} onChange={(event) => set(event.currentTarget.value)} />
        ),
        (text) => update((n) => ({...n, text}) as BlockNode),
        'Text',
      )}
    </>
  )
}

function RichTextFields({node, tools}: {node: Extract<BlockNode, {type: 'richText'}>; tools: Tools}) {
  const {update, available, makeSlot} = tools
  return (
    <SlotSelect
      label="Rich text field"
      kinds={['richText']}
      slots={available}
      value={node.slot}
      onChange={(slot) => update((n) => ({...n, slot}) as BlockNode)}
      onCreate={() => makeSlot('richText', 'Body', (slot) => update((n) => ({...n, slot}) as BlockNode))}
    />
  )
}

function ImageFields({node, tools}: {node: Extract<BlockNode, {type: 'image'}>; tools: Tools}) {
  const {update, binding} = tools
  return (
    <>
      {binding(
        'Image',
        node.image,
        ['image', 'media'],
        'image',
        (value: ImageValue, set) => (
          <div className="flex flex-col gap-2">
            <Input
              value={value.url}
              placeholder="Image URL"
              onChange={(event) => set({...value, url: event.currentTarget.value})}
            />
            <Input
              value={value.alt ?? ''}
              placeholder="Alternative text"
              onChange={(event) => set({...value, alt: event.currentTarget.value})}
            />
          </div>
        ),
        (image) => update((n) => ({...n, image}) as BlockNode),
        PLACEHOLDER_IMAGE,
      )}
      <Toggle
        label="Fill with text colour"
        hint="For icons and logos: the image's shape is painted in this element's colour."
        checked={node.fillWithTextColor === true}
        onChange={(on) =>
          update((n) => {
            const {fillWithTextColor: _, ...rest} = n as ImageNode
            return on ? {...rest, fillWithTextColor: true} : rest
          })
        }
      />
    </>
  )
}

function IconFields({node, tools}: {node: Extract<BlockNode, {type: 'icon'}>; tools: Tools}) {
  const {update, binding} = tools
  return (
    <>
      {binding(
        'Icon',
        node.icon,
        ['icon'],
        'icon',
        (value: IconRef, set) => (
          <IconRefSelect value={value} onChange={set} />
        ),
        (icon) => update((n) => ({...n, icon}) as BlockNode),
        {kind: 'set', name: 'sparkle'},
      )}
    </>
  )
}

function RatingFields({node, tools}: {node: Extract<BlockNode, {type: 'rating'}>; tools: Tools}) {
  const {update, binding} = tools
  return (
    <>
      {binding(
        'Rating',
        node.value,
        ['number'],
        'number',
        (value: number, set) => (
          <NumberInput min={0} max={node.max} step={0.5} value={value} onChange={set} />
        ),
        (value) => update((n) => ({...n, value}) as BlockNode),
        5,
      )}
      <Field label="Out of">
        <NumberInput
          min={1}
          max={10}
          value={node.max}
          onChange={(max) => update((n) => ({...n, max: Math.round(max)}) as BlockNode)}
        />
      </Field>
    </>
  )
}

function ButtonFields({node, tools}: {node: Extract<BlockNode, {type: 'button'}>; tools: Tools}) {
  const {update, binding} = tools
  return (
    <>
      <Field label="Icon">
        <IconRefSelect
          value={node.icon}
          onChange={(icon) => update((n) => ({...n, icon}) as BlockNode)}
          onClear={() =>
            update((n) => {
              const {icon: _, ...rest} = n as typeof node
              return rest
            })
          }
        />
      </Field>
      <Toggle
        label="Hide label"
        hint="Only screen readers hear the label. For icon-only links and links covering a whole card."
        checked={node.srOnlyLabel === true}
        onChange={(on) =>
          update((n) => {
            const {srOnlyLabel: _, ...rest} = n as ButtonNode
            return on ? {...rest, srOnlyLabel: true} : rest
          })
        }
      />

      {binding(
        'Link',
        node.link,
        ['link'],
        'link',
        (value: LinkValue, set) => (
          <div className="flex flex-col gap-2">
            <Input
              value={value.label}
              placeholder="Label"
              onChange={(event) => set({...value, label: event.currentTarget.value})}
            />
            <Input
              value={value.href}
              placeholder="/path or https://"
              onChange={(event) => set({...value, href: event.currentTarget.value})}
            />
          </div>
        ),
        (link) => update((n) => ({...n, link}) as BlockNode),
        {label: 'Learn more', href: '#'},
      )}
    </>
  )
}

function ComponentFields({node, tools}: {node: Extract<BlockNode, {type: 'component'}>; tools: Tools}) {
  const {update, binding, config} = tools
  return (
    <>
      <Field label="Component">
        <Select
          value={node.component || null}
          items={[
            {value: null, label: 'Choose…'},
            ...Object.keys(config.components).map((name) => ({value: name, label: name})),
          ]}
          onValueChange={(component) => update((n) => ({...n, component: component ?? ''}) as BlockNode)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={null}>Choose…</SelectItem>
            {Object.keys(config.components).map((name) => (
              <SelectItem key={name} value={name}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      {Object.keys(config.components).length === 0 ? (
        <Note tone="caution">
          No components registered. Pass `components` to instance() to use your site’s components.
        </Note>
      ) : null}
      {node.props.map((prop, index) => (
        <div key={prop._key} className="flex flex-col gap-2">
          <div className="flex gap-2">
            <Input
              value={prop.name}
              placeholder="Prop name"
              onChange={(event) => {
                const name = event.currentTarget.value
                update(
                  (n) =>
                    ({
                      ...n,
                      props: (n as typeof node).props.map((p, i) => (i === index ? {...p, name} : p)),
                    }) as BlockNode,
                )
              }}
            />
            <Button
              variant="ghost"
              onClick={() =>
                update((n) => ({...n, props: (n as typeof node).props.filter((_, i) => i !== index)}) as BlockNode)
              }
            >
              Remove
            </Button>
          </div>
          {binding(
            prop.name || 'Value',
            prop.value,
            ['string', 'text', 'heading'],
            'string',
            (value, set) => (
              <Input value={value} onChange={(event) => set(event.currentTarget.value)} />
            ),
            (value) =>
              update(
                (n) =>
                  ({
                    ...n,
                    props: (n as typeof node).props.map((p, i) => (i === index ? {...p, value} : p)),
                  }) as BlockNode,
              ),
            '',
          )}
        </div>
      ))}
      <Button
        variant="ghost"
        onClick={() =>
          update(
            (n) =>
              ({
                ...n,
                props: [...(n as typeof node).props, {_key: newId(), name: '', value: {kind: 'static', value: ''}}],
              }) as BlockNode,
          )
        }
      >
        Add prop
      </Button>
    </>
  )
}
function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string
  hint: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label className="flex items-start gap-2 text-xs text-ink">
      <Checkbox className="mt-0.5" checked={checked} onCheckedChange={onChange} />
      <span className="flex flex-col gap-0.5">
        {label}
        <span className="text-[11px] leading-4 text-faint">{hint}</span>
      </span>
    </label>
  )
}
