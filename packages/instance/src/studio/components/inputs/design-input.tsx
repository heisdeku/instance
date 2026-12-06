import {EditIcon} from '@sanity/icons/Edit'
import {type StringInputProps, useClient, useFormValue} from 'sanity'
import {IntentLink} from 'sanity/router'
import {parseDesign} from '#instance/core/helpers/parse-design'
import {BlockPreview} from '#instance/studio/components/inputs/block-preview'
import {Button} from '#instance/studio/components/ui/button'
import {Note} from '#instance/studio/components/ui/note'
import {BUILD_INTENT} from '#instance/studio/helpers/build-intent'
import {API_VERSION} from '#instance/studio/schema-names'

export function DesignInput(props: StringInputProps) {
  const id = (useFormValue(['_id']) as string).replace(/^drafts\./, '')
  const parsed = props.value ? parseDesign(props.value) : null
  const approvedVersion = useFormValue(['approvedVersion']) as number | undefined
  const {projectId, dataset} = useClient({apiVersion: API_VERSION}).config()

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-hidden rounded-md border border-line">
        {parsed?.ok ? (
          <BlockPreview design={parsed.design} id={id} version={0} height={200} />
        ) : (
          <Note tone={parsed ? 'critical' : 'neutral'}>
            {parsed && !parsed.ok ? `The design is invalid: ${parsed.issues[0]?.message}` : 'No design yet.'}
          </Note>
        )}
      </div>
      <Button variant="primary" nativeButton={false} render={<IntentLink intent={BUILD_INTENT} params={{id}} />}>
        <EditIcon />
        Open in block builder
      </Button>
      {approvedVersion ? (
        <Note tone="neutral">
          To turn this block into native code (a schema type, a React component and a content migration), run:
          <code className="mt-2 block break-all font-mono text-[12px]">
            npx instance eject {id} --project {projectId} --dataset {dataset}
          </code>
        </Note>
      ) : null}
    </div>
  )
}
