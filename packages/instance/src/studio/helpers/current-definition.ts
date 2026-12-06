import type {DocumentActionProps} from 'sanity'
import type {DefinitionDoc} from '#instance/studio/types'

export function currentDefinition(props: DocumentActionProps): DefinitionDoc | null {
  return (props.draft ?? props.published) as DefinitionDoc | null
}
