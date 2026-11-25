import {definePlugin, type DocumentActionComponent} from 'sanity'
import {ApproveAction, RequestChangesAction, ReviewBadge, SubmitForReviewAction} from './actions/review'
import {builderTool} from './builder/BuilderTool'
import {BLOCK_TYPE, ConfigProvider, DEFINITION_TYPE, resolveConfig, type InstanceConfig} from './config'
import {schemaTypes} from './schema'

const REVIEW_ACTIONS: DocumentActionComponent[] = [SubmitForReviewAction, ApproveAction, RequestChangesAction]

/**
 * Adds the block builder tool, the `instance.blockDefinition` document and the `instance.block`
 * page builder member. Add `instanceBlock()` to any page builder array to let editors use
 * approved blocks.
 */
export const instance = definePlugin<InstanceConfig | void>((options) => {
  const config = resolveConfig(options ?? {})
  return {
    name: 'instance',
    schema: {types: schemaTypes},
    tools: [builderTool],
    studio: {
      components: {
        layout: (props) => <ConfigProvider config={config}>{props.renderDefault(props)}</ConfigProvider>,
      },
    },
    document: {
      // Publishing is what approval means, so only the review actions may publish a definition.
      actions: (prev, context) =>
        context.schemaType === DEFINITION_TYPE ? [...REVIEW_ACTIONS, ...prev.filter((action) => action.action !== 'publish')] : prev,
      badges: (prev, context) => (context.schemaType === DEFINITION_TYPE ? [...prev, ReviewBadge] : prev),
    },
  }
})

/** The page builder array member: `of: [...yourBlocks, instanceBlock()]`. */
export function instanceBlock() {
  return {type: BLOCK_TYPE}
}

export {BLOCK_TYPE, DEFINITION_TYPE, type InstanceConfig}
