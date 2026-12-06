import ts from 'typescript'
import {describe, expect, it} from 'vitest'
import {parseDesign} from '#instance/core/helpers/parse-design'
import type {Action, BlockNode, Design} from '#instance/core/types'
import {generateEject} from '#instance/eject/generate-eject'
import {DesignRenderer} from '#instance/react/components/design-renderer'
import {renderHtml} from './render-html'

const raw = (value: string) => ({kind: 'raw', value}) as const

const card = (action: Action): Design => ({
  version: 1,
  slots: [],
  root: {
    id: 'root',
    type: 'box',
    tag: 'section',
    style: {},
    children: [
      {
        id: 'card',
        type: 'box',
        tag: 'div',
        style: {},
        variants: [
          {
            _key: 'v',
            name: 'open',
            title: 'Open',
            overrides: {card: {base: {backgroundColor: raw('#000')}}, body: {base: {opacity: raw('1')}}},
          },
        ],
        variantTransition: {duration: 0.3, easing: 'spring'},
        children: [
          {
            id: 'title',
            type: 'text',
            text: {kind: 'static', value: 'Question'},
            style: {},
            actions: [{_key: 'a', trigger: 'tap', action}],
          },
          {id: 'body', type: 'text', text: {kind: 'static', value: 'Answer'}, style: {base: {opacity: raw('0')}}},
        ],
      },
    ],
  },
})

const toggle: Action = {kind: 'toggleVariant', target: 'card', variant: 'open'}

describe('states and interactions in the design model', () => {
  it('rejects script links and a state named default', () => {
    for (const href of ['javascript:alert(1)', 'data:text/html,x', ' javascript:x']) {
      expect(parseDesign(JSON.stringify(card({kind: 'openLink', href, newTab: false}))).ok).toBe(false)
    }
    expect(parseDesign(JSON.stringify(card({kind: 'openLink', href: '/pricing', newTab: true}))).ok).toBe(true)
    const named = card(toggle)
    const box = named.root.children[0] as Extract<BlockNode, {type: 'box'}>
    box.variants![0]!.name = 'default'
    expect(parseDesign(JSON.stringify(named)).ok).toBe(false)
  })
})

describe('rendering interactions', () => {
  it('shows the state being styled in the builder', async () => {
    const html = await renderHtml(
      <DesignRenderer
        design={card(toggle)}
        scope="x"
        values={[]}
        components={{}}
        nodeIds
        variantPreview={{id: 'card', name: 'open'}}
      />,
    )
    expect(html).toContain('data-instance-variant="open"')
  })
})

describe('ejecting interactions', () => {
  it('writes the same attributes and mounts the runtime', async () => {
    const files = await generateEject({definitionId: 'd', typeName: 'faq', title: 'FAQ', design: card(toggle)})
    const component = files.find((file) => file.path.endsWith('faq.tsx'))!.contents
    expect(component).toContain('data-instance-id="card" data-instance-variants="open"')
    expect(component).toContain('data-instance-actions={')
    expect(component).toContain('role="button" tabIndex={0}')
    expect(component).toContain('<InstanceRuntime />')
    const output = ts.transpileModule(component, {
      compilerOptions: {jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ES2022},
      reportDiagnostics: true,
    })
    expect(output.diagnostics?.map((d) => d.messageText)).toEqual([])
  })
})
