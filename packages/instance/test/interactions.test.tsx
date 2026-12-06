import ts from 'typescript'
import {describe, expect, it} from 'vitest'
import {compileCss} from '#instance/core/helpers/compile-css'
import {parseDesign} from '#instance/core/helpers/parse-design'
import type {BlockNode, Design, ListValue, SlotValue} from '#instance/core/types'
import {generateEject} from '#instance/eject/generate-eject'
import {InstanceBlock} from '#instance/react/components/instance-block'
import {renderHtml} from './render-html'

const design = (children: BlockNode[], slots: Design['slots'] = []): Design => ({
  version: 1,
  slots,
  root: {id: 'root', type: 'box', tag: 'section', style: {}, children},
})

const render = async (d: Design, values: SlotValue[] = []) => {
  const parsed = parseDesign(JSON.stringify(d))
  expect(parsed.ok ? [] : parsed.issues).toEqual([])
  return renderHtml(
    <InstanceBlock
      block={{
        _key: 'k',
        _type: 'instance.block',
        definition: {_id: 'd', title: 'T', approvedDesign: JSON.stringify(d), approvedVersion: 1},
        values,
      }}
    />,
  )
}

const ITEMS: Design['slots'] = [
  {
    _key: 'items',
    name: 'items',
    title: 'Items',
    kind: 'list',
    required: false,
    itemSlots: [{_key: 'title', name: 'title', title: 'Title', kind: 'string', required: false}],
  },
]

const items = (...titles: string[]): ListValue => ({
  _key: 'items',
  _type: 'instance.listValue',
  slot: 'items',
  items: titles.map((title, i) => ({
    _key: `i${i}`,
    values: [{_key: 'title', _type: 'instance.stringValue', slot: 'title', value: title}],
  })),
})

const title: BlockNode = {id: 't', type: 'text', text: {kind: 'slot', slot: 'title'}, style: {}}

const tabs = design(
  [
    {
      id: 'g',
      type: 'box',
      tag: 'div',
      style: {},
      interaction: {kind: 'tabs', activateOn: 'click'},
      children: [
        {id: 'tl', type: 'repeater', slot: 'items', tag: 'div', part: 'triggers', style: {}, children: [title]},
        {
          id: 'pl',
          type: 'repeater',
          slot: 'items',
          tag: 'div',
          part: 'panels',
          style: {},
          children: [{...title, id: 'pt'}],
        },
        {id: 'c', type: 'counter', style: {}},
      ],
    },
  ],
  ITEMS,
)

const carousel = design(
  [
    {
      id: 'g',
      type: 'box',
      tag: 'div',
      style: {},
      interaction: {kind: 'carousel', loop: false, autoplay: 0},
      children: [
        {
          id: 'prev',
          type: 'control',
          action: 'previous',
          label: 'Previous photo',
          style: {},
          children: [
            {id: 'pi', type: 'icon', icon: {kind: 'static', value: {kind: 'set', name: 'arrowRight'}}, style: {}},
          ],
        },
        {id: 'sl', type: 'repeater', slot: 'items', tag: 'div', part: 'slides', style: {}, children: [title]},
        {id: 'c', type: 'counter', style: {}},
      ],
    },
  ],
  ITEMS,
)

describe('tabs', () => {
  it('renders every panel, showing only the first, with tab roles', async () => {
    const html = await render(tabs, [items('One', 'Two', 'Three')])
    expect(html).toContain('data-instance-group="tabs"')
    expect(html).toContain('role="tablist"')
    expect(html).toMatch(
      /<p[^>]*data-instance-trigger="0"[^>]*data-active="true"[^>]*role="tab"[^>]*tabindex="0"[^>]*aria-selected="true"/,
    )
    expect(html).toMatch(/<p[^>]*data-instance-trigger="1"[^>]*role="tab"[^>]*tabindex="-1"[^>]*aria-selected="false"/)
    expect(html).toMatch(/<p[^>]*data-instance-panel="0" role="tabpanel"[^>]*>One/)
    expect(html).toMatch(/<p[^>]*data-instance-panel="1" role="tabpanel" hidden=""[^>]*>Two/)
    expect(html).toContain('>01 / 03</span>')
  })

  it('ships the runtime only for blocks that need it', async () => {
    expect(await render(tabs, [items('One')])).toContain('<span hidden=""></span>')
    expect(await render(design([title]))).not.toContain('<span hidden=""></span>')
  })
})

describe('carousel', () => {
  it('renders a scrollable slide track with labelled slides and controls', async () => {
    const html = await render(carousel, [items('One', 'Two')])
    expect(html).toContain(
      'data-instance-group="carousel" data-loop="false" data-autoplay="0" aria-roledescription="carousel"',
    )
    expect(html).toContain('data-instance-slides=""')
    expect(html).toMatch(/data-instance-slide="1" role="group" aria-roledescription="slide" aria-label="2 of 2"/)
    expect(html).toMatch(/<button[^>]*type="button" aria-label="Previous photo" data-instance-control="previous"><svg/)
  })
})

describe('disclosure', () => {
  const faqItem = (interaction: Extract<BlockNode, {type: 'box'}>['interaction']): BlockNode => ({
    id: 'd',
    type: 'box',
    tag: 'details',
    interaction,
    style: {},
    children: [{id: 's', type: 'box', tag: 'summary', style: {}, children: [title]}],
  })
  const faq = (interaction: Extract<BlockNode, {type: 'box'}>['interaction']) =>
    design([{id: 'l', type: 'repeater', slot: 'items', tag: 'div', style: {}, children: [faqItem(interaction)]}], ITEMS)

  it('opens a details box outside a list when it starts open', async () => {
    const html = await render(
      design([faqItem({kind: 'disclosure', exclusive: false, openOnHover: false, openFirst: true})]),
    )
    expect(html).toMatch(/<details[^>]* open=""/)
  })

  it('names each copy of a block apart, so two accordions on a page do not close each other', async () => {
    const json = JSON.stringify(faq({kind: 'disclosure', exclusive: true, openOnHover: false}))
    const block = (key: string) => (
      <InstanceBlock
        key={key}
        block={{
          _key: key,
          _type: 'instance.block',
          definition: {_id: 'd', title: 'T', approvedDesign: json, approvedVersion: 1},
          values: [items('One', 'Two')],
        }}
      />
    )
    const html = await renderHtml([block('a'), block('b')])
    const names = new Set([...html.matchAll(/<details[^>]* name="([^"]+)"/g)].map((match) => match[1]))
    expect(names.size).toBe(2)
  })

  it('ejects the first item open', async () => {
    const files = await generateEject({
      definitionId: 'd',
      typeName: 'faq',
      title: 'FAQ',
      design: faq({kind: 'disclosure', exclusive: true, openOnHover: false, openFirst: true}),
    })
    const component = files.find((file) => file.path.endsWith('faq.tsx'))!.contents
    expect(component).toContain('.map((item1, index) =>')
    expect(component).toContain(`name={\`\${instance}d\`} open={index === 0} data-instance-disclosure="inline"`)
    expect(component).toContain('const instance = useId()')
  })
})

describe('state styles', () => {
  it('compiles hover under a hover media query and active for open, selected or current', async () => {
    const css = await compileCss(
      design([
        {
          ...title,
          states: {
            hover: {color: {kind: 'raw', value: '#ff0000'}},
            active: {opacity: {kind: 'raw', value: '0.5'}},
          },
        },
      ]),
      'x',
    )
    expect(css).toMatch(/@media \(hover: hover\)\s*\{\s*\.x-t:hover/)
    expect(css).toContain('.x-t:is([open],[data-active],[aria-expanded="true"])')
    expect(css).toMatch(
      /@scope \(\[open\],\[data-active\],\[aria-expanded="true"\]\) to \(details,\[data-instance-trigger\],\[data-instance-slide\]\) \{\s*\.x-t/,
    )
  })
})

const MEDIA: Design['slots'] = [{_key: 'media', name: 'media', title: 'Media', kind: 'media', required: false}]
const photo: BlockNode = {id: 'p', type: 'image', image: {kind: 'slot', slot: 'media'}, style: {}}

describe('media', () => {
  it('renders a chosen video muted and looping with its poster, played by the runtime', async () => {
    const html = await render(design([photo], MEDIA), [
      {
        _key: 'media',
        _type: 'instance.mediaValue',
        slot: 'media',
        media: {
          _type: 'fields.media',
          type: 'video',
          video: {source: 'upload', fileUrl: 'https://cdn/v.mp4', posterUrl: 'https://cdn/p.jpg', autoplay: true},
        },
      },
    ])
    expect(html).toMatch(
      /<video[^>]*src="https:\/\/cdn\/v.mp4" poster="https:\/\/cdn\/p.jpg"[^>]*loop=""[^>]*playsInline=""[^>]*preload="metadata" data-instance-autoplay=""/,
    )
    expect(html).not.toContain('controls')
  })

  it('renders a chosen image as an image', async () => {
    const html = await render(design([photo], MEDIA), [
      {
        _key: 'media',
        _type: 'instance.mediaValue',
        slot: 'media',
        media: {_type: 'fields.media', type: 'image', image: {url: 'https://cdn/i.jpg', alt: 'A room'}},
      },
    ])
    expect(html).toMatch(/<img[^>]*src="https:\/\/cdn\/i.jpg" alt="A room"/)
  })
})

describe('eject', () => {
  it('writes the same interactive markup and mounts the runtime', async () => {
    const files = await generateEject({definitionId: 'd', typeName: 'gallery', title: 'Gallery', design: carousel})
    const component = files.find((file) => file.path.endsWith('gallery.tsx'))!.contents
    expect(component).toContain("import {InstanceRuntime} from 'instance/react'")
    expect(component).toContain('data-instance-slides=""')
    expect(component).toContain('data-instance-control="previous"')
    expect(component).toContain('<InstanceRuntime />')
    const output = ts.transpileModule(component, {
      compilerOptions: {jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ES2022},
      reportDiagnostics: true,
    })
    expect(output.diagnostics?.map((d) => d.messageText)).toEqual([])
  })
})
