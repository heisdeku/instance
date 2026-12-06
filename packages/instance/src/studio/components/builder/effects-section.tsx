import type {ReactNode} from 'react'
import {Add, Trash} from 'reicon-react'
import {REST} from '#instance/core/helpers/effects-css'
import {isContainer} from '#instance/core/helpers/is-container'
import {
  type BlockNode,
  EASINGS,
  type EffectKind,
  type Effects,
  LOOP_SECONDS_RANGE,
  LOOPS,
  MOTION_RANGES,
  type Motion,
  type NumberRange,
  SCROLL_RANGES,
  SECONDS_RANGE,
  TICKER_SPEED_RANGE,
  type Timing,
} from '#instance/core/types'
import {Check, Choose, NumberInput} from '#instance/studio/components/builder/inspector-fields'
import {InfoTip, InspectorSection} from '#instance/studio/components/builder/inspector-section'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '#instance/studio/components/ui/dropdown-menu'
import {Field} from '#instance/studio/components/ui/field'
import {useEditorStore} from '#instance/studio/hooks/use-editor-store'

const TITLES: Record<EffectKind, string> = {
  appear: 'Appear',
  hover: 'Hover',
  press: 'Press',
  loop: 'Loop',
  scroll: 'Scroll',
  ticker: 'Ticker',
}

const HINTS: Record<EffectKind, string> = {
  appear: 'Animates in from this pose when the page loads or the layer scrolls into view.',
  hover: 'Moves to this pose under a mouse pointer. Also smooths the layer’s “On hover” styles.',
  press: 'Moves to this pose while the layer is pressed.',
  loop: 'A gentle animation that repeats while the layer is on the page.',
  scroll: 'Moves from the first pose to the second as the layer scrolls through the screen.',
  ticker: 'The layer’s contents slide sideways forever, like a logo strip. Put it on a list or a row.',
}

const DEFAULTS: {[K in EffectKind]-?: NonNullable<Effects[K]>} = {
  appear: {
    trigger: 'inView',
    from: {...REST, opacity: 0, y: 24},
    duration: 0.6,
    delay: 0,
    easing: 'ease-out',
    stagger: 0,
    once: true,
  },
  hover: {to: {...REST, scale: 1.03}, duration: 0.2, delay: 0, easing: 'ease-out'},
  press: {to: {...REST, scale: 0.97}, duration: 0.15, delay: 0, easing: 'ease-out'},
  loop: {kind: 'float', duration: 3, delay: 0},
  scroll: {from: {...REST, opacity: 0, y: 60}, to: REST, range: 'entering'},
  ticker: {speed: 40, direction: 'left', pauseOnHover: true},
}

const KINDS = Object.keys(TITLES) as EffectKind[]

export function EffectsSection({node}: {node: BlockNode}) {
  const update = useEditorStore((state) => state.update)
  const effects = node.effects ?? {}
  const set = <K extends EffectKind>(kind: K, value: Effects[K] | undefined) =>
    update(node.id, (n) => {
      const next: Effects = {...n.effects}
      if (value) next[kind] = value
      else delete next[kind]
      const {effects: _, ...rest} = n
      return Object.keys(next).length ? ({...rest, effects: next} as BlockNode) : (rest as BlockNode)
    })
  const available = KINDS.filter((kind) => !effects[kind] && (kind !== 'ticker' || isContainer(node)))

  return (
    <InspectorSection
      title="Effects"
      info="Animate this layer as it appears, on hover or press, on a loop or with the scroll. Open the preview to see them."
      action={
        available.length ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Add an effect"
              className="flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted hover:bg-hover hover:text-ink"
            >
              <Add size={14} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              {available.map((kind) => (
                <DropdownMenuItem key={kind} onClick={() => set(kind, DEFAULTS[kind])}>
                  {TITLES[kind]}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null
      }
    >
      {effects.appear ? (
        <Card kind="appear" onRemove={() => set('appear', undefined)}>
          <Choose
            label="Starts"
            value={effects.appear.trigger}
            choices={[
              {value: 'inView', label: 'When scrolled into view'},
              {value: 'load', label: 'When the page loads'},
            ]}
            onChange={(trigger) => set('appear', {...effects.appear!, trigger})}
          />
          <PoseFields
            label="From"
            value={effects.appear.from}
            onChange={(from) => set('appear', {...effects.appear!, from})}
          />
          <TimingFields value={effects.appear} onChange={(timing) => set('appear', {...effects.appear!, ...timing})} />
          <NumberRow
            label="Stagger list items (s)"
            value={effects.appear.stagger}
            step={0.02}
            onChange={(stagger) => set('appear', {...effects.appear!, stagger})}
          />
          {effects.appear.trigger === 'inView' ? (
            <Check
              label="Only the first time it scrolls into view"
              checked={effects.appear.once}
              onChange={(once) => set('appear', {...effects.appear!, once})}
            />
          ) : null}
        </Card>
      ) : null}
      {effects.hover ? (
        <Card kind="hover" onRemove={() => set('hover', undefined)}>
          <PoseFields label="To" value={effects.hover.to} onChange={(to) => set('hover', {...effects.hover!, to})} />
          <TimingFields value={effects.hover} onChange={(timing) => set('hover', {...effects.hover!, ...timing})} />
        </Card>
      ) : null}
      {effects.press ? (
        <Card kind="press" onRemove={() => set('press', undefined)}>
          <PoseFields label="To" value={effects.press.to} onChange={(to) => set('press', {...effects.press!, to})} />
          <TimingFields value={effects.press} onChange={(timing) => set('press', {...effects.press!, ...timing})} />
        </Card>
      ) : null}
      {effects.loop ? (
        <Card kind="loop" onRemove={() => set('loop', undefined)}>
          <Choose
            label="Motion"
            value={effects.loop.kind}
            choices={LOOPS.map((kind) => ({value: kind, label: kind.charAt(0).toUpperCase() + kind.slice(1)}))}
            onChange={(kind) => set('loop', {...effects.loop!, kind})}
          />
          <NumberRow
            label="Each cycle (s)"
            value={effects.loop.duration}
            step={0.1}
            range={LOOP_SECONDS_RANGE}
            onChange={(duration) => set('loop', {...effects.loop!, duration})}
          />
          <NumberRow
            label="Delay (s)"
            value={effects.loop.delay}
            step={0.1}
            onChange={(delay) => set('loop', {...effects.loop!, delay})}
          />
        </Card>
      ) : null}
      {effects.scroll ? (
        <Card kind="scroll" onRemove={() => set('scroll', undefined)}>
          <Choose
            label="While the layer"
            value={effects.scroll.range}
            choices={SCROLL_RANGES.map((range) => ({value: range, label: `is ${range} the screen`}))}
            onChange={(range) => set('scroll', {...effects.scroll!, range})}
          />
          <PoseFields
            label="From"
            value={effects.scroll.from}
            onChange={(from) => set('scroll', {...effects.scroll!, from})}
          />
          <PoseFields label="To" value={effects.scroll.to} onChange={(to) => set('scroll', {...effects.scroll!, to})} />
        </Card>
      ) : null}
      {effects.ticker ? (
        <Card kind="ticker" onRemove={() => set('ticker', undefined)}>
          <NumberRow
            label="Speed (px per second)"
            value={effects.ticker.speed}
            step={5}
            range={TICKER_SPEED_RANGE}
            onChange={(speed) => set('ticker', {...effects.ticker!, speed})}
          />
          <Choose
            label="Direction"
            value={effects.ticker.direction}
            choices={[
              {value: 'left', label: 'Left'},
              {value: 'right', label: 'Right'},
            ]}
            onChange={(direction) => set('ticker', {...effects.ticker!, direction})}
          />
          <Check
            label="Pause on hover"
            checked={effects.ticker.pauseOnHover}
            onChange={(pauseOnHover) => set('ticker', {...effects.ticker!, pauseOnHover})}
          />
        </Card>
      ) : null}
    </InspectorSection>
  )
}

function Card({kind, onRemove, children}: {kind: EffectKind; onRemove: () => void; children: ReactNode}) {
  return (
    <div className="flex flex-col gap-2 rounded-md border border-line p-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <span className="text-xs font-medium text-ink">{TITLES[kind]}</span>
          <InfoTip label={`${TITLES[kind]} effect`}>{HINTS[kind]}</InfoTip>
        </div>
        <button
          type="button"
          aria-label={`Remove ${TITLES[kind].toLowerCase()} effect`}
          onClick={onRemove}
          className="flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted hover:bg-hover hover:text-ink"
        >
          <Trash size={13} />
        </button>
      </div>
      {children}
    </div>
  )
}

const POSE_FIELDS: {key: keyof Motion; label: string; step: number}[] = [
  {key: 'opacity', label: 'Opacity', step: 0.1},
  {key: 'scale', label: 'Scale', step: 0.05},
  {key: 'rotate', label: 'Rotate°', step: 5},
  {key: 'x', label: 'X px', step: 4},
  {key: 'y', label: 'Y px', step: 4},
  {key: 'blur', label: 'Blur px', step: 1},
]

function PoseFields({label, value, onChange}: {label: string; value: Motion; onChange: (value: Motion) => void}) {
  return (
    <fieldset className="m-0 flex flex-col gap-1 border-0 p-0">
      <legend className="mb-1 p-0 text-[11px] text-muted">{label}</legend>
      <div className="grid grid-cols-3 gap-1.5">
        {POSE_FIELDS.map(({key, label: fieldLabel, step}) => (
          <Field key={key} label={fieldLabel}>
            <NumberInput
              {...MOTION_RANGES[key]}
              step={step}
              value={value[key]}
              onChange={(number) => onChange({...value, [key]: number})}
            />
          </Field>
        ))}
      </div>
    </fieldset>
  )
}

function TimingFields({value, onChange}: {value: Timing; onChange: (value: Timing) => void}) {
  return (
    <>
      <div className="grid grid-cols-2 gap-1.5">
        <NumberRow
          label="Duration (s)"
          value={value.duration}
          step={0.05}
          onChange={(duration) => onChange({...value, duration})}
        />
        <NumberRow
          label="Delay (s)"
          value={value.delay}
          step={0.05}
          onChange={(delay) => onChange({...value, delay})}
        />
      </div>
      <Choose
        label="Easing"
        value={value.easing}
        choices={EASINGS.map((easing) => ({value: easing, label: easing}))}
        onChange={(easing) => onChange({...value, easing})}
      />
    </>
  )
}

function NumberRow({
  label,
  value,
  step,
  range = SECONDS_RANGE,
  onChange,
}: {
  label: string
  value: number
  step: number
  range?: NumberRange
  onChange: (value: number) => void
}) {
  return (
    <Field label={label}>
      <NumberInput {...range} step={step} value={value} onChange={onChange} />
    </Field>
  )
}
