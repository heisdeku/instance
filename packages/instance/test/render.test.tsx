import {renderToStaticMarkup} from 'react-dom/server'
import {describe, expect, it} from 'vitest'
import {InstanceBlock, type InstanceBlockData} from '../src/react/InstanceBlock'
import {cardGrid} from './fixtures'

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
        {_key: 'a', values: [{_key: 'title', _type: 'instance.stringValue', slot: 'title', value: 'Botox'}]},
        {
          _key: 'b',
          values: [
            {_key: 'title', _type: 'instance.stringValue', slot: 'title', value: 'Fillers'},
            {_key: 'photo', _type: 'instance.imageValue', slot: 'photo', image: {url: 'https://cdn/x.jpg', alt: 'Fillers'}},
          ],
        },
      ],
    },
  ],
  ...overrides,
})

describe('InstanceBlock', () => {
  it('renders slot values, list items and scoped styles', () => {
    const html = renderToStaticMarkup(<InstanceBlock block={block()} />)
    expect(html).toContain('<h2 class="')
    expect(html).toContain('>Our services</h2>')
    expect(html).toContain('>Botox</h3>')
    expect(html).toContain('>Fillers</h3>')
    expect(html).toContain('src="https://cdn/x.jpg" alt="Fillers"')
    expect(html).toContain('container-type:inline-size')
    expect(html.match(/<img/g)).toHaveLength(1)
  })

  it('emits data-sanity paths for slot-bound elements, including list items', () => {
    const html = renderToStaticMarkup(<InstanceBlock block={block()} sanity={(path) => `p:${path}`} />)
    expect(html).toContain('data-sanity="p:values[_key==&quot;heading&quot;].value"')
    expect(html).toContain('data-sanity="p:values[_key==&quot;cards&quot;].items[_key==&quot;b&quot;].values[_key==&quot;title&quot;].value"')
  })

  it('renders nothing without an approved design, and a notice in draft mode', () => {
    const pending = block({definition: {_id: 'def1', title: 'Card grid', approvedDesign: null, approvedVersion: null}})
    expect(renderToStaticMarkup(<InstanceBlock block={pending} />)).toBe('')
    expect(renderToStaticMarkup(<InstanceBlock block={pending} draft />)).toContain('no approved design')
  })

  it('renders nothing for an invalid stored design outside draft mode', () => {
    const broken = block({definition: {_id: 'def1', approvedDesign: '{"version":1}', approvedVersion: 1}})
    expect(renderToStaticMarkup(<InstanceBlock block={broken} />)).toBe('')
    expect(renderToStaticMarkup(<InstanceBlock block={broken} draft />)).toContain('invalid')
  })

  it('renders a host component with resolved props', () => {
    const design = structuredClone(cardGrid)
    design.root.children = [
      {id: 'c', type: 'component', component: 'Badge', props: [{name: 'label', value: {kind: 'slot', slot: 'heading'}}], style: {}},
    ]
    const html = renderToStaticMarkup(
      <InstanceBlock
        block={block({definition: {_id: 'd', approvedDesign: JSON.stringify(design), approvedVersion: 1}})}
        components={{Badge: ({label}) => <mark>{label}</mark>}}
      />,
    )
    expect(html).toContain('<mark>Our services</mark>')
  })
})
