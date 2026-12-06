import {useEditState} from 'sanity'
import {parseDesign} from '#instance/core/helpers/parse-design'
import {Centered} from '#instance/studio/components/builder/centered'
import {EditorWorkspace} from '#instance/studio/components/builder/editor-workspace'
import {Spinner} from '#instance/studio/components/ui/spinner'
import {DEFINITION_TYPE} from '#instance/studio/schema-names'
import type {EditorDocument} from '#instance/studio/types'

export function Editor({id}: {id: string}) {
  const editState = useEditState(id, DEFINITION_TYPE)
  if (!editState.ready)
    return (
      <Centered>
        <Spinner className="size-5 text-muted" />
      </Centered>
    )

  const doc = (editState.draft ?? editState.published) as EditorDocument | null
  if (!doc)
    return (
      <Centered>
        <p className="text-[13px] text-ink">This block does not exist.</p>
      </Centered>
    )
  if (!doc.design)
    return (
      <Centered>
        <p className="text-[13px] text-ink">This block has no design field yet.</p>
      </Centered>
    )

  const parsed = parseDesign(doc.design)
  if (!parsed.ok) {
    return (
      <Centered>
        <div className="flex flex-col gap-3">
          <p className="text-[13px] font-semibold text-ink">The stored design could not be read.</p>
          {parsed.issues.slice(0, 5).map((issue) => (
            <p key={`${issue.path}:${issue.message}`} className="text-[13px] text-muted">
              {issue.path}: {issue.message}
            </p>
          ))}
        </div>
      </Centered>
    )
  }
  return (
    <EditorWorkspace
      key={id}
      id={id}
      doc={doc}
      hasDraft={Boolean(editState.draft)}
      stored={doc.design}
      initial={parsed.design}
    />
  )
}
