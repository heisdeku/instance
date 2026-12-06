import {
  type BlockNode,
  type BoxNode,
  type ControlNode,
  DRAWER_SIDES,
  type Interaction,
  type Overlay,
  type RepeaterNode,
  type RepeaterPart,
} from '#instance/core/types'
import {Check, type Choice, Choose, NumberInput} from '#instance/studio/components/builder/inspector-fields'
import {Field} from '#instance/studio/components/ui/field'
import {Input} from '#instance/studio/components/ui/input'
import {Note} from '#instance/studio/components/ui/note'

type Update = (fn: (node: BlockNode) => BlockNode) => void

type Behaviour = 'none' | Interaction['kind'] | Overlay['kind']

const BEHAVIOURS: Choice<Behaviour>[] = [
  {value: 'none', label: 'None'},
  {value: 'tabs', label: 'Tabs'},
  {value: 'carousel', label: 'Carousel'},
  {value: 'disclosure', label: 'Opens and closes (details box)'},
  {value: 'modal', label: 'Modal'},
  {value: 'drawer', label: 'Drawer'},
  {value: 'popover', label: 'Popover'},
]

const OVERLAYS: Record<Overlay['kind'], Overlay> = {
  modal: {kind: 'modal'},
  drawer: {kind: 'drawer', side: 'right'},
  popover: {kind: 'popover'},
}

const SIDE_LABELS: Record<(typeof DRAWER_SIDES)[number], string> = {
  left: 'Left',
  right: 'Right',
  top: 'Top',
  bottom: 'Bottom',
}

const DEFAULTS: Record<Interaction['kind'], Interaction> = {
  disclosure: {kind: 'disclosure', exclusive: false, openOnHover: false},
  tabs: {kind: 'tabs', activateOn: 'click'},
  carousel: {kind: 'carousel', loop: false, autoplay: 0},
}

export function BoxInteractionFields({node, update}: {node: BoxNode; update: Update}) {
  const interaction = node.interaction
  const overlay = node.overlay
  const set = (next: Interaction | undefined) =>
    update((n) => {
      const {interaction: _, overlay: __, ...rest} = n as BoxNode
      if (!next) return rest
      const box: BoxNode = {...rest, interaction: next}
      if (next.kind === 'disclosure') box.tag = 'details'
      return box
    })
  const setOverlay = (next: Overlay) =>
    update((n) => {
      const {interaction: _, overlay: __, ...rest} = n as BoxNode
      return {...rest, tag: rest.tag === 'details' || rest.tag === 'summary' ? 'div' : rest.tag, overlay: next}
    })
  const choose = (kind: Behaviour) => {
    if (kind === 'none') set(undefined)
    else if (kind === 'modal' || kind === 'drawer' || kind === 'popover') setOverlay(OVERLAYS[kind])
    else set(DEFAULTS[kind])
  }
  return (
    <div className="flex flex-col gap-2">
      <Choose
        label="Behaviour"
        value={overlay?.kind ?? interaction?.kind ?? 'none'}
        choices={BEHAVIOURS}
        onChange={choose}
      />
      {overlay ? (
        <p className="m-0 text-[11px] leading-4 text-muted">
          Hidden until a layer’s “Open overlay” interaction opens it. Escape and clicks outside close it.
        </p>
      ) : null}
      {overlay?.kind === 'drawer' ? (
        <Choose
          label="Slides in from"
          value={overlay.side}
          choices={DRAWER_SIDES.map((side) => ({value: side, label: SIDE_LABELS[side]}))}
          onChange={(side) => setOverlay({kind: 'drawer', side})}
        />
      ) : null}
      {interaction?.kind === 'disclosure' ? (
        <>
          <p className="m-0 text-[11px] leading-4 text-muted">
            The first layer inside, a summary box, is what people click. The rest shows when it is open. Use it for
            accordion items, dropdowns and mobile menus.
          </p>
          <Check
            label="Close the others in the same list when one opens"
            checked={interaction.exclusive}
            onChange={(exclusive) => set({...interaction, exclusive})}
          />
          <Check
            label="Start with the first item open"
            checked={interaction.openFirst === true}
            onChange={(on) => {
              const {openFirst: _, ...rest} = interaction
              set(on ? {...rest, openFirst: true} : rest)
            }}
          />
          <Check
            label="Floats over the page, like a dropdown or menu: Escape and clicks outside close it"
            checked={interaction.popup === true || interaction.openOnHover}
            onChange={(on) => {
              const {popup: _, ...rest} = interaction
              set(on ? {...rest, popup: true} : {...rest, openOnHover: false})
            }}
          />
          <Check
            label="Open on hover with a mouse"
            checked={interaction.openOnHover}
            onChange={(openOnHover) => set({...interaction, openOnHover})}
          />
        </>
      ) : null}
      {interaction?.kind === 'tabs' ? (
        <>
          <p className="m-0 text-[11px] leading-4 text-muted">
            Put a repeating list set to “Tabs” inside, and one or more lists over the same field set to “Panels”. Only
            the selected item’s panels show.
          </p>
          <Choose
            label="Switch tabs on"
            value={interaction.activateOn}
            choices={[
              {value: 'click', label: 'Click'},
              {value: 'hover', label: 'Hover, or click on touch screens'},
            ]}
            onChange={(activateOn) => set({...interaction, activateOn})}
          />
        </>
      ) : null}
      {interaction?.kind === 'carousel' ? (
        <>
          <p className="m-0 text-[11px] leading-4 text-muted">
            Put a repeating list set to “Slides” inside; it scrolls sideways and swipes. Add previous and next buttons,
            a counter, or a list set to “Tabs” for dots. To let slides run past the edge, make the slides list wider
            than its box.
          </p>
          <Check
            label="Loop back to the start"
            checked={interaction.loop}
            onChange={(loop) => set({...interaction, loop})}
          />
          <Field label="Autoplay, seconds per slide (0 for off)">
            <NumberInput
              min={0}
              max={60}
              value={interaction.autoplay}
              onChange={(autoplay) => set({...interaction, autoplay: Math.round(autoplay)})}
            />
          </Field>
        </>
      ) : null}
      {interaction?.kind === 'disclosure' && node.tag !== 'details' ? (
        <Note tone="caution">Set the HTML element to details for this to open and close.</Note>
      ) : null}
    </div>
  )
}

const PARTS: Choice<RepeaterPart | 'none'>[] = [
  {value: 'none', label: 'Plain list'},
  {value: 'triggers', label: 'Tabs, or carousel dots'},
  {value: 'panels', label: 'Panels, one shows at a time'},
  {value: 'slides', label: 'Slides'},
]

export function RepeaterPartField({node, update}: {node: RepeaterNode; update: Update}) {
  return (
    <Choose
      label="Inside tabs or a carousel"
      value={node.part ?? 'none'}
      choices={PARTS}
      onChange={(part) =>
        update((n) => {
          const {part: _, ...rest} = n as RepeaterNode
          return part === 'none' ? rest : {...rest, part}
        })
      }
    />
  )
}

export function ControlFields({node, update}: {node: ControlNode; update: Update}) {
  return (
    <>
      <Choose
        label="Moves to"
        value={node.action}
        choices={[
          {value: 'previous', label: 'Previous item'},
          {value: 'next', label: 'Next item'},
        ]}
        onChange={(action) =>
          update((n) => ({...n, action, label: action === 'previous' ? 'Previous' : 'Next'}) as BlockNode)
        }
      />
      <Field label="Label for screen readers">
        <Input
          value={node.label}
          onChange={(event) => update((n) => ({...n, label: event.currentTarget.value}) as BlockNode)}
        />
      </Field>
    </>
  )
}
