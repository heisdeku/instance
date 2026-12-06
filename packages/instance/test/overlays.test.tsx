import ts from 'typescript'
import {describe, expect, it} from 'vitest'
import {compileCss} from '#instance/core/helpers/compile-css'
import type {BlockNode, Design, Overlay} from '#instance/core/types'
import {generateEject} from '#instance/eject/generate-eject'
import {DesignRenderer} from '#instance/react/components/design-renderer'
import {renderHtml} from './render-html'

const design = (children: BlockNode[]): Design => ({
  version: 1,
  slots: [],
  root: {id: 'root', type: 'box', tag: 'section', style: {}, children},
})

const withOverlay = (overlay: Overlay): Design =>
  design([
    {
      id: 'open',
      type: 'text',
      text: {kind: 'static', value: 'Open'},
      style: {},
      actions: [{_key: 'a', trigger: 'tap', action: {kind: 'openOverlay', target: 'panel'}}],
    },
    {
      id: 'panel',
      type: 'box',
      tag: 'div',
      overlay,
      style: {base: {display: {kind: 'raw', value: 'flex'}}},
      children: [
        {id: 'h', type: 'heading', level: 2, text: {kind: 'static', value: 'Join the list'}, style: {}},
        {
          id: 'close',
          type: 'text',
          text: {kind: 'static', value: 'Close'},
          style: {},
          actions: [{_key: 'c', trigger: 'tap', action: {kind: 'closeOverlay', target: 'panel'}}],
        },
      ],
    },
  ])

const html = (d: Design, still = false) =>
  renderHtml(<DesignRenderer design={d} scope="x" values={[]} components={{}} nodeIds={still} />)

describe('overlays', () => {
  it('shows the overlay in place on the canvas, so it can be designed', async () => {
    const page = await html(withOverlay({kind: 'modal'}), true)
    expect(page).not.toContain('<dialog')
    expect(page).not.toContain('popover=')
    expect(page).toContain('Join the list')
  })

  it('keeps a closed overlay hidden even when its design sets a display', async () => {
    const css = await compileCss(withOverlay({kind: 'modal'}), 'x')
    expect(css).toContain('dialog[data-instance-overlay]:not([open])')
    expect(css).toMatch(/display:\s*none\s*!important/)
    expect(css).toContain('prefers-reduced-motion')
  })

  it('ejects the same dialog and mounts the runtime', async () => {
    const files = await generateEject({
      definitionId: 'd',
      typeName: 'signup',
      title: 'Signup',
      design: withOverlay({kind: 'modal'}),
    })
    const component = files.find((file) => file.path.endsWith('signup.tsx'))!.contents
    expect(component).toContain('<dialog')
    expect(component).toContain('data-instance-overlay="modal"')
    expect(component).toContain('<InstanceRuntime />')
    const output = ts.transpileModule(component, {
      compilerOptions: {jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ES2022},
      reportDiagnostics: true,
    })
    expect(output.diagnostics?.map((d) => d.messageText)).toEqual([])
  })
})
