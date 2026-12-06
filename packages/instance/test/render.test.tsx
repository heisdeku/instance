import {describe, expect, it} from 'vitest'
import type {Design, SlotValue} from '#instance/core/types'
import {InstanceBlock, type InstanceBlockData} from '#instance/react/components/instance-block'
import {cardGrid} from './fixtures'
import {renderHtml} from './render-html'

const block = (overrides: Partial<InstanceBlockData> = {}): InstanceBlockData => ({
  _key: 'k1',
  _type: 'instance.block',
  definition: {_id: 'def1', title: 'Card grid', approvedDesign: JSON.stringify(cardGrid), approvedVersion: 2},
  values: [
    {_key: 'heading', _type: 'instance.stringValue', slot: 'heading', value: 'Our services'},
    {
      _key: 'cards',
      _type: 'instance.listValue',
      slot: 'cards',
      items: [
        {_key: 'a', values: [{_key: 'title', _type: 'instance.stringValue', slot: 'title', value: 'Strategy'}]},
        {
          _key: 'b',
          values: [
            {_key: 'title', _type: 'instance.stringValue', slot: 'title', value: 'Design'},
            {
              _key: 'photo',
              _type: 'instance.imageValue',
              slot: 'photo',
              image: {url: 'https://cdn/x.jpg', alt: 'Design'},
            },
          ],
        },
      ],
    },
  ],
  ...overrides,
})

describe('InstanceBlock', () => {
  it('renders slot values, list items and scoped styles', async () => {
    const html = await renderHtml(<InstanceBlock block={block()} />)
    expect(html).toContain('<h2 class="')
    expect(html).toContain('>Our services</h2>')
    expect(html).toContain('>Strategy</h3>')
    expect(html).toContain('>Design</h3>')
    expect(html).toContain('src="https://cdn/x.jpg" alt="Design"')
    expect(html).toContain('container-type: inline-size')
    expect(html.match(/<img/g)).toHaveLength(1)
  })

  it('emits data-sanity paths for slot-bound elements, including list items', async () => {
    const html = await renderHtml(<InstanceBlock block={block()} sanity={(path) => `p:${path}`} />)
    expect(html).toContain('data-sanity="p:values[_key==&quot;heading&quot;].value"')
    expect(html).toContain(
      'data-sanity="p:values[_key==&quot;cards&quot;].items[_key==&quot;b&quot;].values[_key==&quot;title&quot;].value"',
    )
  })

  it('honours the Options tab: hidden, anchor and per-device hiding', async () => {
    expect(await renderHtml(<InstanceBlock block={block({hidden: true})} />)).toBe('')
    const html = await renderHtml(<InstanceBlock block={block({anchorId: 'services', hideOnMobile: true})} />)
    expect(html).toContain('id="services" data-instance-hide="mobile"')
    expect(html).toContain('@media (width < 1024px){[data-instance-hide~=mobile]{display:none}}')
  })

  it('renders nothing without an approved design, and a notice in draft mode', async () => {
    const pending = block({definition: {_id: 'def1', title: 'Card grid', approvedDesign: null, approvedVersion: null}})
    expect(await renderHtml(<InstanceBlock block={pending} />)).toBe('')
    expect(await renderHtml(<InstanceBlock block={pending} draft />)).toContain('no approved design')
  })

  it('renders nothing for an invalid stored design outside draft mode', async () => {
    const broken = block({definition: {_id: 'def1', approvedDesign: '{"version":1}', approvedVersion: 1}})
    expect(await renderHtml(<InstanceBlock block={broken} />)).toBe('')
    expect(await renderHtml(<InstanceBlock block={broken} draft />)).toContain('invalid')
  })

  it('renders a host component with resolved props', async () => {
    const design = structuredClone(cardGrid)
    design.root.children = [
      {
        id: 'c',
        type: 'component',
        component: 'Badge',
        props: [{_key: 'p-label', name: 'label', value: {kind: 'slot', slot: 'heading'}}],
        style: {},
      },
    ]
    const html = await renderHtml(
      <InstanceBlock
        block={block({definition: {_id: 'd', approvedDesign: JSON.stringify(design), approvedVersion: 1}})}
        components={{Badge}}
      />,
    )
    expect(html).toContain('<mark>Our services</mark>')
  })
})

describe('shared fields', () => {
  const design: Design = {
    version: 1,
    slots: [
      {_key: 'heading', name: 'heading', title: 'Heading', kind: 'heading', required: true},
      {_key: 'cta', name: 'cta', title: 'Button', kind: 'link', required: false},
      {_key: 'body', name: 'body', title: 'Body', kind: 'richText', required: false},
    ],
    root: {
      id: 'root',
      type: 'box',
      tag: 'section',
      style: {},
      children: [
        {id: 'h', type: 'heading', level: 1, text: {kind: 'slot', slot: 'heading'}, style: {}},
        {id: 'b', type: 'button', variants: [], link: {kind: 'slot', slot: 'cta'}, style: {}},
        {id: 'r', type: 'richText', slot: 'body', style: {}},
      ],
    },
  }
  const render = async (values: SlotValue[], pathFor?: (target: {slug?: string}) => string) =>
    renderHtml(
      <InstanceBlock
        pathFor={pathFor}
        block={block({
          definition: {_id: 'def2', title: 'Hero', approvedDesign: JSON.stringify(design), approvedVersion: 1},
          values,
        })}
      />,
    )

  it('renders heading emphasis', async () => {
    const html = await render([
      {
        _key: 'heading',
        _type: 'instance.headingValue',
        slot: 'heading',
        value: [
          {
            _key: 'b',
            _type: 'block',
            children: [
              {_key: 'a', _type: 'span', text: 'Ship '},
              {_key: 'c', _type: 'span', text: 'faster', marks: ['em']},
            ],
          },
        ],
      },
    ])
    expect(html).toMatch(/<h1 class="[^"]+">Ship <em>faster<\/em><\/h1>/)
  })

  it('resolves internal links through pathFor and opens new tabs safely', async () => {
    const internal = await render(
      [
        {
          _key: 'cta',
          _type: 'instance.linkValue',
          slot: 'cta',
          label: 'Pricing',
          link: {_type: 'fields.link', type: 'internal', internal: {_id: 'p', _type: 'page', slug: 'pricing'}},
        },
      ],
      (target) => `/en/${target.slug}`,
    )
    expect(internal).toMatch(/<a class="[^"]+" href="\/en\/pricing">Pricing<\/a>/)

    const external = await render([
      {
        _key: 'cta',
        _type: 'instance.linkValue',
        slot: 'cta',
        label: 'Docs',
        link: {_type: 'fields.link', type: 'external', external: 'https://sanity.io', openInNewTab: true},
      },
    ])
    expect(external).toContain('href="https://sanity.io" target="_blank" rel="noopener noreferrer"')
  })

  it('renders a button without a destination as a plain anchor, not a dead link', async () => {
    const html = await render([{_key: 'cta', _type: 'instance.linkValue', slot: 'cta', label: 'Soon'}])
    expect(html).toMatch(/<a class="[^"]+">Soon<\/a>/)
  })

  it('renders links inside rich text', async () => {
    const html = await render([
      {
        _key: 'body',
        _type: 'instance.richTextValue',
        slot: 'body',
        value: [
          {
            _key: 'p',
            _type: 'block',
            style: 'normal',
            markDefs: [{_key: 'l', _type: 'link', type: 'relative', relative: '/contact'}],
            children: [{_key: 's', _type: 'span', text: 'Contact us', marks: ['l']}],
          },
        ],
      },
    ])
    expect(html).toContain('<p><a href="/contact">Contact us</a></p>')
  })

  it('leaves out headings and text whose field is empty', async () => {
    const html = await renderHtml(
      <InstanceBlock
        block={block({
          values: [
            {_key: 'heading', _type: 'instance.stringValue', slot: 'heading', value: '  '},
            ...block().values!.slice(1),
          ],
        })}
      />,
    )
    expect(html).not.toMatch(/<h2/)
  })

  describe('long text', () => {
    const introDesign: Design = {
      ...cardGrid,
      slots: [...cardGrid.slots, {_key: 'intro', name: 'intro', title: 'Intro', kind: 'text', required: false}],
      root: {
        ...cardGrid.root,
        children: [
          ...cardGrid.root.children,
          {id: 'intro', type: 'text', text: {kind: 'slot', slot: 'intro'}, style: {}},
        ],
      },
    }
    const withIntro = (intro: SlotValue) =>
      block({
        definition: {_id: 'def1', title: 'Card grid', approvedDesign: JSON.stringify(introDesign), approvedVersion: 2},
        values: [...(block().values ?? []), intro],
      })
    const paragraph = (key: string, text: string, marks: string[] = []) => ({
      _key: key,
      _type: 'block',
      style: 'normal',
      markDefs: [],
      children: [{_key: `${key}s`, _type: 'span', text, marks}],
    })

    it('keeps one paragraph in the node’s own <p>, with its marks', async () => {
      const html = await renderHtml(
        <InstanceBlock
          block={withIntro({
            _key: 'intro',
            _type: 'instance.textValue',
            slot: 'intro',
            content: [paragraph('a', 'Bold claim', ['strong'])],
          })}
        />,
      )
      expect(html).toMatch(/<p class="[^"]+"><strong>Bold claim<\/strong><\/p>/)
    })

    it('renders several paragraphs and a rule inside a block wrapper', async () => {
      const html = await renderHtml(
        <InstanceBlock
          block={withIntro({
            _key: 'intro',
            _type: 'instance.textValue',
            slot: 'intro',
            content: [paragraph('a', 'One'), {...paragraph('b', ''), style: 'hr'}, paragraph('c', 'Two')],
          })}
        />,
      )
      expect(html).toMatch(/<div class="[^"]+"><p>One<\/p><hr\/><p>Two<\/p><\/div>/)
    })
  })
})

function Badge({label}: Record<string, string>) {
  return <mark>{label}</mark>
}
