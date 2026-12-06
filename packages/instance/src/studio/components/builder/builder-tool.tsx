import {ComponentIcon} from '@sanity/icons/Component'
import type {Tool} from 'sanity'
import {route, useRouter} from 'sanity/router'
import {BlockList} from '#instance/studio/components/builder/block-list'
import {Editor} from '#instance/studio/components/builder/editor'
import {BUILD_INTENT} from '#instance/studio/helpers/build-intent'

function BuilderTool() {
  const id = useRouter().state.id
  const blockId = typeof id === 'string' ? id : undefined
  return blockId ? <Editor id={blockId} /> : <BlockList />
}

export const builderTool: Tool = {
  name: 'instance',
  title: 'Blocks',
  icon: ComponentIcon,
  component: BuilderTool,
  router: route.create('/', [route.create('/:id')]),
  canHandleIntent: (intent) => intent === BUILD_INTENT,
  getIntentState: (_intent, params) => ({id: params.id}),
}
