import {CloseIcon} from '@sanity/icons/Close'
import {useState} from 'react'
import {type DocumentActionComponent, useCurrentUser, useDocumentOperation} from 'sanity'
import {Button} from '#instance/studio/components/ui/button'
import {Textarea} from '#instance/studio/components/ui/textarea'
import {currentDefinition} from '#instance/studio/helpers/current-definition'
import {useIsApprover} from '#instance/studio/hooks/use-is-approver'

export const RequestChangesAction: DocumentActionComponent = (props) => {
  const {patch} = useDocumentOperation(props.id, props.type)
  const user = useCurrentUser()
  const isApprover = useIsApprover()
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState('')
  const doc = currentDefinition(props)
  if (!props.draft || doc?.review?.status !== 'inReview' || !isApprover) return null

  const close = () => {
    setOpen(false)
    props.onComplete()
  }

  return {
    label: 'Request changes',
    icon: CloseIcon,
    tone: 'caution',
    onHandle: () => setOpen(true),
    dialog: open && {
      type: 'dialog',
      header: 'Request changes',
      onClose: close,
      content: (
        <div className="flex flex-col gap-3">
          <p className="text-[13px] text-ink">Tell the builder what to change. They will see this note on the block.</p>
          <Textarea rows={4} value={note} onChange={(event) => setNote(event.currentTarget.value)} autoFocus />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={close}>
              Cancel
            </Button>
            <Button
              variant="primary"
              className="bg-caution text-paper hover:bg-caution/90"
              disabled={!note.trim()}
              onClick={() => {
                patch.execute([
                  {setIfMissing: {review: {}}},
                  {
                    set: {
                      'review.status': 'changesRequested',
                      'review.note': note.trim(),
                      'review.reviewedBy': user?.id,
                      'review.reviewedAt': new Date().toISOString(),
                    },
                  },
                ])
                close()
              }}
            >
              Send back
            </Button>
          </div>
        </div>
      ),
    },
  }
}
