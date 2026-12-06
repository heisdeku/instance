import {instance} from 'instance'
import {tokensFromThemeCss} from 'instance/core/tokens-from-theme-css'
import {instanceBlock} from 'instance/instance-block'
import {defineConfig, defineField, defineType} from 'sanity'
import {defineLocations, presentationTool} from 'sanity/presentation'
import {structureTool} from 'sanity/structure'
import {FONT_STYLESHEET} from '../web/app/fonts'
import themeCss from '../web/app/theme.css?raw'
import {heroPhotoIntro} from './ejected/heroPhotoIntro/heroPhotoIntro.schema'

const SITE_URL = process.env.SANITY_STUDIO_SITE_URL ?? 'http://localhost:3000'

const demoPage = defineType({
  name: 'instance.demoPage',
  title: 'Demo page',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: {source: 'title'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'pageBuilder',
      title: 'Page builder',
      type: 'array',
      of: [instanceBlock(), {type: heroPhotoIntro.name}],
    }),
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
          .items([
            S.documentTypeListItem('instance.demoPage').title('Demo pages'),
            S.documentTypeListItem('instance.blockDefinition').title('Blocks'),
          ]),
    }),
    presentationTool({
      previewUrl: {origin: SITE_URL, previewMode: {enable: '/api/draft-mode/enable'}},
      resolve: {
        locations: {
          'instance.demoPage': defineLocations({
            select: {title: 'title', slug: 'slug.current'},
            resolve: (doc) => ({locations: [{title: doc?.title ?? 'Demo page', href: `/${doc?.slug}`}]}),
          }),
        },
      },
    }),
    instance({
      tokens: tokensFromThemeCss(themeCss),
      allowRawValues: true,
      stylesheets: [FONT_STYLESHEET],
      previewUrl: `${SITE_URL}/instance-preview`,
      fields: {linkableTypes: ['instance.demoPage']},
    }),
  ],
  schema: {types: [demoPage, heroPhotoIntro]},
})
