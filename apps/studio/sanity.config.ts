import {tokensFromThemeCss} from 'instance/core/tokens'
import {instance, instanceBlock} from 'instance'
import {defineConfig, defineField, defineType} from 'sanity'
import {structureTool} from 'sanity/structure'
import themeCss from '../web/app/theme.css?raw'

// A stand-in for a host site's own page type. Prefixed `instance.` so it never collides with
// the portfolio content that shares this dataset.
const demoPage = defineType({
  name: 'instance.demoPage',
  title: 'Demo page',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'slug', type: 'slug', options: {source: 'title'}, validation: (rule) => rule.required()}),
    defineField({name: 'pageBuilder', title: 'Page builder', type: 'array', of: [instanceBlock()]}),
  ],
})

export default defineConfig({
  name: 'default',
  title: 'Instance demo',
  projectId: '1dyyk69c',
  dataset: 'production',
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Content')
          .items([S.documentTypeListItem('instance.demoPage').title('Demo pages'), S.documentTypeListItem('instance.blockDefinition').title('Blocks')]),
    }),
    instance({tokens: tokensFromThemeCss(themeCss), allowRawValues: true}),
  ],
  schema: {types: [demoPage]},
})
