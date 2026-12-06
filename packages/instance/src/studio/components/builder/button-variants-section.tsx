import {useState} from 'react'
import {Add, Trash3} from 'reicon-react'
import {newId} from '#instance/core/helpers/new-id'
import type {BlockNode, ButtonNode} from '#instance/core/types'
import {InspectorSection} from '#instance/studio/components/builder/inspector-section'
import {Button} from '#instance/studio/components/ui/button'
import {Input} from '#instance/studio/components/ui/input'
import {useEditorStore} from '#instance/studio/hooks/use-editor-store'
import {cn} from '#instance/studio/utils/cn'

const slug = (title: string) =>
  title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/^(?![a-z])/, 'v-')

export function ButtonVariantsSection({node}: {node: ButtonNode}) {
  const update = useEditorStore((state) => state.update)
  const target = useEditorStore((state) => state.variantTarget)
  const setTarget = useEditorStore((state) => state.setVariantTarget)
  const [draft, setDraft] = useState('')
  const selected = node.variants.find((variant) => variant._key === target)

  const setVariants = (variants: ButtonNode['variants']) =>
    update(node.id, (current) => ({...current, variants}) as BlockNode)

  const add = () => {
    const title = draft.trim()
    if (!title) return
    const taken = new Set(node.variants.map((variant) => variant.name))
    let name = slug(title) || 'variant'
    for (let n = 2; taken.has(name); n++) name = `${slug(title)}-${n}`
    const variant = {_key: newId(), name, title, style: {}}
    setVariants([...node.variants, variant])
    setTarget(variant._key)
    setDraft('')
  }

  return (
    <InspectorSection title="Button variants">
      <div className="flex flex-wrap gap-1">
        {[{_key: null, title: 'Default'}, ...node.variants].map((variant) => (
          <button
            key={variant._key ?? 'default'}
            type="button"
            aria-pressed={target === variant._key}
            onClick={() => setTarget(variant._key)}
            className={cn(
              'h-6 cursor-pointer rounded-full border-0 px-2.5 font-[inherit] text-[11px]',
              target === variant._key ? 'bg-select text-white' : 'bg-raised text-muted hover:text-ink',
            )}
          >
            {variant.title}
          </button>
        ))}
      </div>
      <p className="m-0 text-[11px] leading-4 text-faint">
        {selected
          ? `Styles below change only “${selected.title}”. Editors choose it per block.`
          : 'Add the looks editors can choose per block. Each variant overrides the default style.'}
      </p>
      {selected ? (
        <div className="flex gap-1">
          <Input
            aria-label="Variant name"
            value={selected.title}
            onChange={(event) => {
              const title = event.currentTarget.value
              setVariants(
                node.variants.map((variant) => (variant._key === selected._key ? {...variant, title} : variant)),
              )
            }}
          />
          <Button
            variant="critical"
            size="icon"
            aria-label={`Remove ${selected.title}`}
            onClick={() => {
              setTarget(null)
              setVariants(node.variants.filter((variant) => variant._key !== selected._key))
            }}
          >
            <Trash3 size={14} />
          </Button>
        </div>
      ) : (
        <form
          className="flex gap-1"
          onSubmit={(event) => {
            event.preventDefault()
            add()
          }}
        >
          <Input
            aria-label="New variant name"
            placeholder="e.g. Filled, Outline, Text"
            value={draft}
            onChange={(event) => setDraft(event.currentTarget.value)}
          />
          <Button type="submit" variant="secondary" size="icon" aria-label="Add variant" disabled={!draft.trim()}>
            <Add size={14} />
          </Button>
        </form>
      )}
    </InspectorSection>
  )
}
