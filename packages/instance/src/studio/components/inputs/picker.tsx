import {BlockThumbnail} from '#instance/studio/components/inputs/block-thumbnail'
import {Button} from '#instance/studio/components/ui/button'
import {Note} from '#instance/studio/components/ui/note'
import {Spinner} from '#instance/studio/components/ui/spinner'
import type {ApprovedDefinition} from '#instance/studio/helpers/approved-definition'
import {useApprovedDefinitions} from '#instance/studio/hooks/use-approved-definitions'

export function Picker({onPick, onCancel}: {onPick: (d: ApprovedDefinition) => void; onCancel?: () => void}) {
  const definitions = useApprovedDefinitions()

  if (definitions.state === 'loading') return <Spinner className="text-muted" />
  if (definitions.state === 'error') {
    return <Note tone="critical">Could not load blocks: {definitions.error.message}</Note>
  }
  if (definitions.value.length === 0) {
    return <Note tone="caution">No approved blocks yet. Build one in the Blocks tool and get it approved first.</Note>
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {definitions.value.map((definition) => (
          <button
            key={definition._id}
            type="button"
            onClick={() => onPick(definition)}
            data-testid={`instance-pick-${definition._id}`}
            className="overflow-hidden rounded-md border border-line bg-paper text-left text-ink"
          >
            <BlockThumbnail
              thumbnail={definition.thumbnail}
              design={definition.design}
              id={definition._id}
              version={definition.approvedVersion}
              height={120}
            />
            <div className="flex flex-col gap-1 p-3">
              <p className="text-[13px] font-semibold">{definition.title}</p>
              {definition.category || definition.description ? (
                <p className="text-[13px] text-muted">
                  {[definition.category, definition.description].filter(Boolean).join(' · ')}
                </p>
              ) : null}
            </div>
          </button>
        ))}
      </div>
      {onCancel ? (
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      ) : null}
    </div>
  )
}
