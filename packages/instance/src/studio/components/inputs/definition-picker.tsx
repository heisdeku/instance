import {useState} from 'react'
import {type ObjectInputProps, type Reference, set} from 'sanity'
import {BlockThumbnail} from '#instance/studio/components/inputs/block-thumbnail'
import {Picker} from '#instance/studio/components/inputs/picker'
import {Button} from '#instance/studio/components/ui/button'
import {useApprovedDefinition} from '#instance/studio/hooks/use-approved-definition'

export function DefinitionPicker(props: ObjectInputProps<Reference>) {
  const [choosing, setChoosing] = useState(false)
  const selectedId = props.value?._ref
  const selected = useApprovedDefinition(selectedId)

  if (selectedId && !choosing) {
    return (
      <div className="overflow-hidden rounded-md border border-line">
        {selected.state === 'ready' && selected.value ? (
          <BlockThumbnail
            thumbnail={selected.value.thumbnail}
            design={selected.value.design}
            id={selected.value._id}
            version={selected.value.approvedVersion}
          />
        ) : null}
        <div className="flex items-center gap-3 p-3">
          <p className="min-w-0 flex-1 text-[13px] font-semibold text-ink">
            {selected.state === 'ready' ? (selected.value?.title ?? 'This block is no longer approved') : 'Loading…'}
          </p>
          <Button variant="ghost" onClick={() => setChoosing(true)} disabled={props.readOnly}>
            Change block
          </Button>
        </div>
      </div>
    )
  }

  return (
    <Picker
      onPick={(definition) => {
        props.onChange(set({_type: 'reference', _ref: definition._id}))
        setChoosing(false)
      }}
      onCancel={selectedId ? () => setChoosing(false) : undefined}
    />
  )
}
