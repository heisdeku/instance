import {PublishIcon} from '@sanity/icons/Publish'
import {type DocumentActionComponent, useCurrentUser, useDocumentOperation} from 'sanity'
import {parseDesign} from '#instance/core/helpers/parse-design'
import {currentDefinition} from '#instance/studio/helpers/current-definition'

export const SubmitForReviewAction: DocumentActionComponent = (props) => {
  const {patch} = useDocumentOperation(props.id, props.type)
  const user = useCurrentUser()
  const doc = currentDefinition(props)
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
        {
          set: {
            'review.status': 'inReview',
            'review.submittedBy': user?.id,
            'review.submittedAt': new Date().toISOString(),
          },
        },
        {unset: ['review.note']},
      ])
      props.onComplete()
    },
  }
}
