import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {type DocumentActionComponent, useCurrentUser, useDocumentOperation} from 'sanity'
import {currentDefinition} from '#instance/studio/helpers/current-definition'
import {useIsApprover} from '#instance/studio/hooks/use-is-approver'

export const ApproveAction: DocumentActionComponent = (props) => {
  const {patch, publish} = useDocumentOperation(props.id, props.type)
  const user = useCurrentUser()
  const isApprover = useIsApprover()
  const doc = currentDefinition(props)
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

ApproveAction.action = 'publish'
