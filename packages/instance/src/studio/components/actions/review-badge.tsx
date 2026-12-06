import type {DocumentBadgeComponent} from 'sanity'
import type {DefinitionDoc} from '#instance/studio/types'

const BADGES = {
  draft: {label: 'Draft'},
  inReview: {label: 'In review', color: 'primary'},
  changesRequested: {label: 'Changes requested', color: 'warning'},
  approved: {label: 'Approved', color: 'success'},
} as const

export const ReviewBadge: DocumentBadgeComponent = (props) => {
  const doc = (props.draft ?? props.published) as DefinitionDoc | null
  const status = doc?.review?.status ?? 'draft'
  const approvedButEditedSince = status === 'approved' && props.draft != null
  return BADGES[approvedButEditedSince ? 'draft' : status]
}
