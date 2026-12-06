import {fields} from '@instance/fields'
import {type DocumentActionComponent, definePlugin} from 'sanity'
import {ApproveAction} from '#instance/studio/components/actions/approve-action'
import {RequestChangesAction} from '#instance/studio/components/actions/request-changes-action'
import {ReviewBadge} from '#instance/studio/components/actions/review-badge'
import {SubmitForReviewAction} from '#instance/studio/components/actions/submit-for-review-action'
import {builderTool} from '#instance/studio/components/builder/builder-tool'
import {ConfigProvider} from '#instance/studio/components/config-provider'
import {resolveConfig} from '#instance/studio/helpers/resolve-config'
import {schemaTypes} from '#instance/studio/schema/schema'
import {DEFINITION_TYPE} from '#instance/studio/schema-names'
import type {InstanceConfig} from '#instance/studio/types'

const REVIEW_ACTIONS: DocumentActionComponent[] = [SubmitForReviewAction, ApproveAction, RequestChangesAction]
const PUBLISHING_ACTIONS = new Set(['publish', 'schedule'])

// biome-ignore lint/suspicious/noConfusingVoidType: `void` is what lets TypeScript accept `instance()` with no argument.
export const instance = definePlugin<InstanceConfig | void>((options) => {
  const config = resolveConfig(options ?? {})
  return {
    name: 'instance',
    plugins: [fields(options?.fields ?? {linkableTypes: []})],
    schema: {types: schemaTypes},
    tools: [builderTool],
    studio: {
      components: {
        layout: (props) => <ConfigProvider config={config}>{props.renderDefault(props)}</ConfigProvider>,
      },
    },
    document: {
      actions: (prev, context) =>
        context.schemaType === DEFINITION_TYPE
          ? [...REVIEW_ACTIONS, ...prev.filter((action) => !PUBLISHING_ACTIONS.has(action.action ?? ''))]
          : prev,
      badges: (prev, context) => (context.schemaType === DEFINITION_TYPE ? [...prev, ReviewBadge] : prev),
    },
  }
})

export type {Breakpoints} from '#instance/core/breakpoints'
export type {Token, TokenGroup, Tokens} from '#instance/core/types'
export type {InstanceComponents} from '#instance/react/types'
export type {InstanceConfig} from '#instance/studio/types'
