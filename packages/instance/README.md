# instance

A visual block builder for Sanity page builders. Build blocks in the Studio, review them, and ship them without a deploy.

## Install

```sh
npm install instance
```

No Tailwind, CSS loader, or bundler config is needed in your Studio or your site.

## Studio

```ts
// sanity.config.ts
import {instance} from 'instance'
import {instanceBlock} from 'instance/instance-block'

export default defineConfig({
  // ...
  plugins: [instance()],
  schema: {
    types: [
      defineType({
        name: 'page',
        type: 'document',
        fields: [{name: 'pageBuilder', type: 'array', of: [instanceBlock()]}],
      }),
    ],
  },
})
```

This adds a **Blocks** tool for building and reviewing blocks. Editors can then add approved blocks to any array that includes `instanceBlock()`.

### Options

```ts
import {tokensFromThemeCss} from 'instance/core/tokens-from-theme-css'
import themeCss from './theme.css?raw'

instance({
  tokens: tokensFromThemeCss(themeCss), // token pickers from your Tailwind v4 `@theme`
  components: {Button}, // your components, usable as nodes in the builder
  breakpoints: {md: 768, lg: 1024},
  stylesheets: ['https://fonts.googleapis.com/css2?family=Inter'], // so the canvas matches your site
  approverRoles: ['administrator'],
  allowRawValues: false,
  previewUrl: 'https://www.example.com/instance-preview', // see "Preview in your site" below
  fields: {linkableTypes: ['page']}, // document types internal links can point to
})
```

### Review

Blocks are built as drafts. **Submit for review** marks a draft ready; anyone with a role in `approverRoles` can then **Approve** it or **Request changes** with a note. Approving publishes the block and copies the reviewed design into the version pages render, so editing an approved block never changes live pages until the edit is approved too.

Approval is enforced in the Studio's UI: the Publish and Schedule actions are replaced on block documents. To stop people outside `approverRoles` publishing blocks through the API, give them a custom role that cannot publish `instance.blockDefinition`.

### Thumbnails

Every block can have an optional **thumbnail or banner** image. Set it in the builder (select the block itself, then the Thumbnail section) or in the block's document. When there is one, the block library, the page builder's block picker and page builder rows show it; when there is none, they show a live preview of the design. The thumbnail is part of the block document, so a new one reaches editors once the block is approved again.

## Site (React / Next.js)

Splice the projection into your page builder query, then render each `instance.block` item. `InstanceBlock` works as a React Server Component.

```tsx
import {InstanceBlock} from 'instance/react'
import {instanceBlockProjection} from 'instance/react/projection'

const query = `*[_type == "page" && slug.current == $slug][0]{
  pageBuilder[]{
    ...,
    _type == "instance.block" => {${instanceBlockProjection}}
  }
}`

export default async function Page({params}) {
  const page = await client.fetch(query, {slug: (await params).slug})
  return page.pageBuilder.map((block) =>
    block._type === 'instance.block' ? <InstanceBlock key={block._key} block={block} /> : null,
  )
}
```

Pass the same `components` and `breakpoints` you gave the plugin. Pass `draft` in preview mode to show a notice instead of nothing when a block can't render.

### Presentation

In draft mode, pass `sanity` to get click-to-edit overlays. It receives a path inside the block and returns a `data-sanity` attribute:

```tsx
const element = (
  <InstanceBlock
    block={block}
    draft
    sanity={(path) =>
      createDataAttribute({id: page._id, type: 'page', path: `pageBuilder[_key=="${block._key}"].${path}`}).toString()
    }
  />
)
```

Stega-encoded query results are fine: the stored design is cleaned before it is parsed.

### Preview in your site

By default the builder's canvas renders blocks inside the Studio, with your `stylesheets` and `components`. To see them with your site's own CSS, mount `InstancePreview` on one route inside your normal layout and pass that URL to the plugin as `previewUrl`. The builder then gets a **Site** view.

```tsx
// app/instance-preview/page.tsx
import {InstancePreview} from 'instance/react/preview'

export default function Page() {
  return <InstancePreview studioOrigins={['https://your-studio.sanity.studio']} />
}
```

Only the listed Studio origins can send it designs, and every design is validated before it renders.

## Eject to code

When a block has proven itself, turn it into native code:

```sh
npx instance eject <block-id> --project <project-id> --dataset production --out ./ejected
```

The block's document shows the exact command once it is approved. It writes:

- `site/`: a React component and CSS module with the same markup and styles, and its GROQ projection
- `studio/`: a schema type for the block's fields and a migration that converts every page using the Instance block to the new type, keeping its content

Register the schema type, render the component from your page builder, then dry-run the migration with `sanity migration run` before applying it with `--no-dry-run`. Ejected code uses `@instance/fields` for headings, links, images and rich text. Set `SANITY_API_READ_TOKEN` when the dataset is private.

## Requirements

React 19 and, for the Studio plugin, Sanity Studio v6. The site entry doesn't need `sanity` installed.
