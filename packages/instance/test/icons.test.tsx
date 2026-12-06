import ts from 'typescript'
import {beforeAll, describe, expect, it} from 'vitest'
import {ICON_NAMES, ICONS} from '#instance/core/helpers/icons'
import type {BlockNode, Design, SlotValue} from '#instance/core/types'
import {generateEject} from '#instance/eject/generate-eject'
import {IconSvg} from '#instance/react/components/icon-svg'
import {InstanceBlock} from '#instance/react/components/instance-block'
import {renderHtml} from './render-html'

const design = (children: BlockNode[], slots: Design['slots'] = []): Design => ({
  version: 1,
  slots,
  root: {id: 'root', type: 'box', tag: 'section', style: {}, children},
})

const render = async (d: Design, values: SlotValue[] = []) =>
  renderHtml(
    <InstanceBlock
      block={{
        _key: 'k',
        _type: 'instance.block',
        definition: {_id: 'd', title: 'T', approvedDesign: JSON.stringify(d), approvedVersion: 1},
        values,
      }}
    />,
  )

const ICON_SLOT: Design['slots'] = [{_key: 'icon', name: 'icon', title: 'Icon', kind: 'icon', required: false}]
const iconNode: BlockNode = {id: 'i', type: 'icon', icon: {kind: 'slot', slot: 'icon'}, style: {}}

describe('icon set', () => {
  it('draws every icon in currentColor, with no hard-coded colour', async () => {
    for (const name of ICON_NAMES) {
      const drawing = JSON.stringify(ICONS[name].elements)
      expect(drawing).toContain('currentColor')
      expect(drawing).not.toMatch(/#[0-9a-f]{3,6}/i)
    }
  })

  it('renders every icon as flat SVG shapes', async () => {
    for (const name of ICON_NAMES) {
      const html = await renderHtml(<IconSvg icon={{kind: 'set', name}} />)
      expect(html).toMatch(/^<svg[^>]*>(<(path|circle|line|rect|polyline) [^>]*><\/\2>)+<\/svg>$/)
    }
  })
})

describe('icon node', () => {
  it('renders the chosen icon as decorative inline SVG', async () => {
    const html = await render(design([iconNode], ICON_SLOT), [
      {_key: 'icon', _type: 'instance.iconValue', slot: 'icon', value: 'instagram'},
    ])
    expect(html).toMatch(/<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" aria-hidden="true"[^>]*class="/)
    expect(html).toContain(`d="${ICONS.instagram.elements[0]![1].d}"`)
  })

  it('renders nothing for an unknown or missing icon name', async () => {
    const unknown = await render(design([iconNode], ICON_SLOT), [
      {_key: 'icon', _type: 'instance.iconValue', slot: 'icon', value: 'myspace'},
    ])
    expect(unknown).not.toContain('<svg')
    expect(await render(design([iconNode], ICON_SLOT))).not.toContain('<svg')
  })
})

describe('rating node', () => {
  const rating = (value: number): BlockNode => ({
    id: 'r',
    type: 'rating',
    value: {kind: 'static', value},
    max: 5,
    style: {},
  })

  it('draws max stars twice, clipping the top row to the value, with a spoken label', async () => {
    const html = await render(design([rating(4.5)]))
    expect(html).toContain('role="img" aria-label="Rated 4.5 out of 5"')
    expect(html).toContain('style="width:90%"')
    expect(html.match(/<svg/g)).toHaveLength(10)
  })

  it('clamps values outside 0..max', async () => {
    expect(await render(design([rating(9)]))).toContain('style="width:100%"')
  })
})

describe('button with a hidden label', () => {
  it('keeps the label for screen readers only and still draws the icon', async () => {
    const html = await render(
      design([
        {
          id: 'b',
          type: 'button',
          variants: [],
          link: {kind: 'static', value: {label: 'Instagram', href: 'https://instagram.com/x'}},
          icon: {kind: 'set', name: 'instagram'},
          srOnlyLabel: true,
          style: {},
        },
      ]),
    )
    expect(html).toMatch(/<span style="position:absolute;width:1px;height:1px;[^"]*">Instagram<\/span><svg/)
  })
})

describe('textFilled image', () => {
  it('paints the picture as a mask in the text colour, labelled by its alt text', async () => {
    const html = await render(
      design([
        {
          id: 't',
          type: 'image',
          fillWithTextColor: true,
          image: {kind: 'static', value: {url: 'https://cdn/logo.svg', alt: 'Vogue'}},
          style: {},
        },
      ]),
    )
    expect(html).toMatch(/<span class="[^"]* instance-text-fill" style="[^"]*" role="img" aria-label="Vogue"><\/span>/)
    expect(html).toContain('--instance-mask:url(&quot;https://cdn/logo.svg&quot;)')
    expect(html).toContain('mask: var(--instance-mask) center/contain no-repeat')
    expect(html).not.toContain('<img')
  })

  it('hides a textFilled image without alt text from screen readers', async () => {
    const html = await render(
      design([
        {id: 't', type: 'image', fillWithTextColor: true, image: {kind: 'static', value: {url: 'x.svg'}}, style: {}},
      ]),
    )
    expect(html).toContain('aria-hidden="true"')
  })
})

describe('eject', () => {
  const all = design(
    [
      iconNode,
      {id: 's', type: 'icon', icon: {kind: 'static', value: {kind: 'set', name: 'phone'}}, style: {}},
      {id: 'r', type: 'rating', value: {kind: 'slot', slot: 'score'}, max: 5, style: {}},
      {id: 't', type: 'image', fillWithTextColor: true, image: {kind: 'slot', slot: 'logo'}, style: {}},
      {
        id: 'b',
        type: 'button',
        variants: [],
        link: {kind: 'slot', slot: 'cta'},
        icon: {kind: 'set', name: 'arrowRight'},
        srOnlyLabel: true,
        style: {},
      },
    ],
    [
      ...ICON_SLOT,
      {_key: 'score', name: 'score', title: 'Score', kind: 'number', required: false},
      {_key: 'logo', name: 'logo', title: 'Logo', kind: 'image', required: false},
      {_key: 'cta', name: 'cta', title: 'CTA', kind: 'link', required: false},
    ],
  )
  let files: Record<string, string> = {}
  beforeAll(async () => {
    files = Object.fromEntries(
      (await generateEject({definitionId: 'd', title: 'All', design: all, typeName: 'allNew'})).map((f) => [
        f.path.split('/').at(-1),
        f.contents,
      ]),
    )
  })

  it('generates a component that parses as TSX', async () => {
    const source = files['allNew.tsx']!
    const out = ts.transpileModule(source, {
      reportDiagnostics: true,
      compilerOptions: {jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022},
      fileName: 'allNew.tsx',
    })
    expect(out.diagnostics).toEqual([])
    expect(source).toContain('const ICONS = {')
    for (const name of ICON_NAMES) expect(source).toContain(`  ${name}: {`)
    expect(source).toContain('styles["instance-rating"]')
    expect(source).toContain('styles["instance-text-fill"]')
  })

  it('gives icon slots a fixed list in the native schema and keeps the CSS helpers', async () => {
    expect(files['allNew.schema.ts']).toContain(`options: {list: ${JSON.stringify(ICON_NAMES)}}`)
    expect(files['allNew.module.css']).toContain('.instance-rating')
  })
})
