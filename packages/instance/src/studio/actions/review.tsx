import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {CloseIcon} from '@sanity/icons/Close'
import {PublishIcon} from '@sanity/icons/Publish'
import {Button, Flex, Stack, Text, TextArea} from '@sanity/ui'
import {useState} from 'react'
import {
  useCurrentUser,
  useDocumentOperation,
  type DocumentActionComponent,
  type DocumentActionProps,
  type DocumentBadgeComponent,
} from 'sanity'
import {parseDesign} from '../../core/parse'
import {useInstanceConfig} from '../config'
import type {ReviewStatus} from '../schema'

type DefinitionDoc = {
  design?: string
  approvedVersion?: number
  review?: {status?: ReviewStatus; note?: string}
}

function current(props: DocumentActionProps): DefinitionDoc | null {
  return (props.draft ?? props.published) as DefinitionDoc | null
}

function useIsApprover(): boolean {
  const user = useCurrentUser()
  const {approverRoles} = useInstanceConfig()
  return Boolean(user?.roles.some((role) => approverRoles.includes(role.name)))
}

export const SubmitForReviewAction: DocumentActionComponent = (props) => {
  const {patch} = useDocumentOperation(props.id, props.type)
  const user = useCurrentUser()
  const doc = current(props)
  if (!props.draft || doc?.review?.status === 'inReview') return null

  const parsed = doc?.design ? parseDesign(doc.design) : null
  return {
    label: 'Submit for review',
    icon: PublishIcon,
    tone: 'primary',
    disabled: !parsed?.ok,
    title: parsed?.ok ? undefined : 'Fix the design before submitting it',
    onHandle: () => {
      patch.execute([
        {setIfMissing: {review: {}}},
        {set: {'review.status': 'inReview', 'review.submittedBy': user?.id, 'review.submittedAt': new Date().toISOString()}},
        {unset: ['review.note']},
      ])
      props.onComplete()
    },
  }
}

/** Copies the reviewed design into `approvedDesign` and publishes, which is what pages render. */
export const ApproveAction: DocumentActionComponent = (props) => {
  const {patch, publish} = useDocumentOperation(props.id, props.type)
  const user = useCurrentUser()
  const isApprover = useIsApprover()
  const doc = current(props)
  if (!props.draft || doc?.review?.status !== 'inReview' || !isApprover) return null

  return {
    label: 'Approve',
    icon: CheckmarkIcon,
    tone: 'positive',
    disabled: Boolean(publish.disabled),
    title: publish.disabled ? `Cannot publish yet (${publish.disabled})` : undefined,
    onHandle: () => {
      patch.execute([
        {setIfMissing: {review: {}}},
        {
          set: {
            approvedDesign: doc.design,
            approvedVersion: (doc.approvedVersion ?? 0) + 1,
            'review.status': 'approved',
            'review.reviewedBy': user?.id,
            'review.reviewedAt': new Date().toISOString(),
          },
        },
      ])
      publish.execute()
      props.onComplete()
    },
  }
}

export const RequestChangesAction: DocumentActionComponent = (props) => {
  const {patch} = useDocumentOperation(props.id, props.type)
  const user = useCurrentUser()
  const isApprover = useIsApprover()
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState('')
  const doc = current(props)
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
        <Stack gap={3}>
          <Text size={1}>Tell the builder what to change. They will see this note on the block.</Text>
          <TextArea rows={4} value={note} onChange={(event) => setNote(event.currentTarget.value)} autoFocus />
          <Flex justify="flex-end" gap={2}>
            <Button mode="bleed" text="Cancel" onClick={close} />
            <Button
              tone="caution"
              text="Send back"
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
            />
          </Flex>
        </Stack>
      ),
    },
  }
}

const BADGES = {
  draft: {label: 'Draft'},
  inReview: {label: 'In review', color: 'primary'},
  changesRequested: {label: 'Changes requested', color: 'warning'},
  approved: {label: 'Approved', color: 'success'},
} as const

export const ReviewBadge: DocumentBadgeComponent = (props) => {
  const doc = (props.draft ?? props.published) as DefinitionDoc | null
  const status = doc?.review?.status ?? 'draft'
  // A draft on top of an approved version is unreviewed work, whatever the copied status says.
  const effective = status === 'approved' && props.draft ? 'draft' : status
  return BADGES[effective]
}
