import {Add} from 'reicon-react'
import {newId} from '#instance/core/helpers/new-id'
import type {Slot} from '#instance/core/types'
import {SlotEditor} from '#instance/studio/components/builder/slot-editor'
import {Button} from '#instance/studio/components/ui/button'
import {freeName} from '#instance/studio/helpers/free-name'
import {SCALAR_KINDS} from '#instance/studio/helpers/labels'
import {useEditorStore} from '#instance/studio/hooks/use-editor-store'

export function SlotsPanel({slots}: {slots: Slot[]}) {
  const setSlots = useEditorStore((state) => state.setSlots)

  return (
    <div className="flex flex-col gap-3 p-3">
      <p className="text-[11px] leading-4 text-faint">
        Fields are what editors fill in when they use this block. Bind one to a layer from its Content section.
      </p>
      {slots.map((slot, index) => (
        <SlotEditor
          key={slot._key}
          slot={slot}
          kinds={[...SCALAR_KINDS, 'list']}
          taken={slots.filter((_, i) => i !== index).map((s) => s.name)}
          onChange={(next) => setSlots(slots.map((s, i) => (i === index ? next : s)))}
          onRemove={() => setSlots(slots.filter((_, i) => i !== index))}
        />
      ))}
      <Button
        variant="secondary"
        onClick={() =>
          setSlots([
            ...slots,
            {_key: newId(), name: freeName(slots), title: 'New field', kind: 'string', required: false},
          ])
        }
      >
        <Add size={14} />
        Add field
      </Button>
    </div>
  )
}
