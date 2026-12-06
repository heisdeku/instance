import {Add, Brush, Trash} from 'reicon-react'
import {newId} from '#instance/core/helpers/new-id'
import {type BoxNode, type BoxVariant, EASINGS} from '#instance/core/types'
import {Choose, NumberInput} from '#instance/studio/components/builder/inspector-fields'
import {ICON_BUTTON, InspectorSection} from '#instance/studio/components/builder/inspector-section'
import {Field} from '#instance/studio/components/ui/field'
import {Input} from '#instance/studio/components/ui/input'
import {useEditorStore} from '#instance/studio/hooks/use-editor-store'
import {cn} from '#instance/studio/utils/cn'

function stateName(title: string, taken: string[]): string {
  const stem =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^[^a-z]+|-+$/g, '') || 'state'
  const used = new Set([...taken, 'default'])
  let name = stem
  for (let n = 2; used.has(name); n++) name = `${stem}-${n}`
  return name
}

export function VariantsSection({node}: {node: BoxNode}) {
  const update = useEditorStore((state) => state.update)
  const stateTarget = useEditorStore((state) => state.stateTarget)
  const setStateTarget = useEditorStore((state) => state.setStateTarget)
  const variants = node.variants ?? []
  const editing = stateTarget?.box === node.id ? stateTarget.variant : null

  const write = (next: BoxVariant[]) =>
    update(node.id, (n) => {
      const {variants: _, variantTransition, ...rest} = n as BoxNode
      if (!next.length) return rest
      return {...rest, variants: next, variantTransition: variantTransition ?? {duration: 0.3, easing: 'ease-out'}}
    })

  const add = () => {
    const title = `State ${variants.length + 1}`
    const name = stateName(
      title,
      variants.map((v) => v.name),
    )
    write([...variants, {_key: newId(), name, title, overrides: {}}])
    setStateTarget({box: node.id, variant: name})
  }

  return (
    <InspectorSection
      title="States"
      info="Other looks for this box, like Open or Selected. Switch between them with interactions."
      action={
        <button type="button" aria-label="Add a state" onClick={add} className={ICON_BUTTON}>
          <Add size={14} />
        </button>
      }
    >
      {variants.map((variant) => (
        <div key={variant._key} className="flex items-center gap-1">
          <Input
            aria-label="State name"
            value={variant.title}
            onChange={(event) => {
              const title = event.currentTarget.value
              if (title.trim()) write(variants.map((v) => (v._key === variant._key ? {...v, title} : v)))
            }}
          />
          <button
            type="button"
            aria-label={`Style the ${variant.title} state`}
            aria-pressed={editing === variant.name}
            onClick={() => setStateTarget(editing === variant.name ? null : {box: node.id, variant: variant.name})}
            className={cn(ICON_BUTTON, editing === variant.name && 'bg-active text-ink')}
          >
            <Brush size={13} />
          </button>
          <button
            type="button"
            aria-label={`Remove the ${variant.title} state`}
            onClick={() => {
              if (editing === variant.name) setStateTarget(null)
              write(variants.filter((v) => v._key !== variant._key))
            }}
            className={ICON_BUTTON}
          >
            <Trash size={13} />
          </button>
        </div>
      ))}
      {node.variantTransition ? (
        <div className="grid grid-cols-2 gap-1.5">
          <Field label="Transition (s)">
            <NumberInput
              min={0}
              max={60}
              step={0.05}
              value={node.variantTransition.duration}
              onChange={(duration) =>
                update(node.id, (n) => ({...n, variantTransition: {...(n as BoxNode).variantTransition!, duration}}))
              }
            />
          </Field>
          <Choose
            label="Easing"
            value={node.variantTransition.easing}
            choices={EASINGS.map((easing) => ({value: easing, label: easing}))}
            onChange={(easing) =>
              update(node.id, (n) => ({...n, variantTransition: {...(n as BoxNode).variantTransition!, easing}}))
            }
          />
        </div>
      ) : null}
    </InspectorSection>
  )
}
