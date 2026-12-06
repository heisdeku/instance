import ts from 'typescript'
import {describe, expect, it} from 'vitest'
import {compileCss} from '#instance/core/helpers/compile-css'
import {REST} from '#instance/core/helpers/effects-css'
import {parseDesign} from '#instance/core/helpers/parse-design'
import {
  type BlockNode,
  type Design,
  type Effects,
  MOTION_RANGES,
  type Motion,
  type SlotValue,
} from '#instance/core/types'
import {generateEject} from '#instance/eject/generate-eject'
import {DesignRenderer} from '#instance/react/components/design-renderer'
import {renderHtml} from './render-html'

const timing = {duration: 0.6, delay: 0.1, easing: 'ease-out'} as const
const fadeUp: NonNullable<Effects['appear']> = {
  ...timing,
  trigger: 'inView',
  from: {...REST, opacity: 0, y: 24},
  stagger: 0.08,
  once: true,
}

const card = (effects: Effects): BlockNode => ({
  id: 'c',
  type: 'text',
  text: {kind: 'slot', slot: 'title'},
  style: {},
  effects,
})

const design = (effects: Effects): Design => ({
  version: 1,
  slots: [
    {
      _key: 'items',
      name: 'items',
      title: 'Items',
      kind: 'list',
      required: false,
      itemSlots: [{_key: 'title', name: 'title', title: 'Title', kind: 'string', required: false}],
    },
  ],
  root: {
    id: 'root',
    type: 'box',
    tag: 'section',
    style: {},
    children: [{id: 'l', type: 'repeater', slot: 'items', tag: 'div', style: {}, children: [card(effects)]}],
  },
})

const values: SlotValue[] = [
  {
    _key: 'items',
    _type: 'instance.listValue',
    slot: 'items',
    items: ['One', 'Two'].map((value, i) => ({
      _key: `i${i}`,
      values: [{_key: 'title', _type: 'instance.stringValue', slot: 'title', value}],
    })),
  },
]

const render = (d: Design, nodeIds = false) =>
  renderHtml(<DesignRenderer design={d} scope="x" values={values} components={{}} nodeIds={nodeIds} />)

describe('effects in the design model', () => {
  it('parses every effect', () => {
    const effects: Effects = {
      appear: fadeUp,
      hover: {...timing, to: {...REST, scale: 1.03}},
      press: {...timing, to: {...REST, scale: 0.97}},
      loop: {kind: 'float', duration: 3, delay: 0},
      scroll: {from: {...REST, opacity: 0}, to: REST, range: 'entering'},
      ticker: {speed: 40, direction: 'left', pauseOnHover: true},
    }
    const result = parseDesign(JSON.stringify(design(effects)))
    expect(result.ok ? [] : result.issues).toEqual([])
  })

  it('holds each pose value to the range the inspector offers', () => {
    const parses = (from: Motion) => parseDesign(JSON.stringify(design({appear: {...fadeUp, from}}))).ok
    for (const key of Object.keys(MOTION_RANGES) as (keyof Motion)[]) {
      const {min, max} = MOTION_RANGES[key]
      if (Number.isFinite(max)) {
        expect(parses({...REST, [key]: max}), `${key} at its max`).toBe(true)
        expect(parses({...REST, [key]: max + 1}), `${key} past its max`).toBe(false)
      }
      if (Number.isFinite(min)) expect(parses({...REST, [key]: min - 1}), `${key} under its min`).toBe(false)
    }
    expect(parses({...REST, x: -5000, rotate: 720})).toBe(true)
  })
})

describe('effects CSS', () => {
  it('holds an in-view layer in its start pose until it appears, except in the builder at rest', async () => {
    const css = await compileCss(design({appear: fadeUp}), 'x')
    expect(css).toMatch(/@keyframes x-c-appear\s*\{\s*from\s*\{\s*opacity: 0;\s*translate: 0px 24px;/)
    expect(css).toMatch(/\.x:not\(\[data-instance-still\]\) \.x-c:not\(\[data-instance-appeared\]\)\s*\{\s*opacity: 0;/)
    expect(css).toContain('.x-c[data-instance-appeared]')
    expect(css).toContain('calc(0.1s + var(--instance-i, 0) * 0.08s)')
  })

  it('plays nothing for people who prefer reduced motion', async () => {
    const css = await compileCss(design({appear: fadeUp, loop: {kind: 'pulse', duration: 2, delay: 0}}), 'x')
    const motion = css.slice(css.indexOf('@media (prefers-reduced-motion: no-preference)'))
    expect(motion).toContain('x-loop-pulse 2s ease-in-out 0s infinite')
    expect(css.slice(0, css.indexOf('@media (prefers-reduced-motion: no-preference)'))).not.toContain('animation:')
  })

  it('compiles hover, scroll and ticker', async () => {
    const css = await compileCss(
      design({
        hover: {...timing, to: {...REST, y: -4}},
        scroll: {from: {...REST, opacity: 0.2}, to: REST, range: 'crossing'},
        ticker: {speed: 40, direction: 'right', pauseOnHover: true},
      }),
      'x',
    )
    expect(css).toMatch(/@media \(hover: hover\)\s*\{\s*\.x-c:hover\s*\{\s*translate: 0px -4px;/)
    expect(css).toContain('animation-timeline: view()')
    expect(css).toContain('animation-range: cover 0% cover 100%')
    expect(css).toMatch(/\.x\s*\{\s*overflow-x: clip;/)
    expect(css).toMatch(/:has\(> \.x-c\)\s*\{\s*overflow: clip;/)
    expect(css).toContain('x-ticker var(--instance-ticker-duration) linear infinite reverse')
  })
})

describe('rendering effects', () => {
  it('marks in-view layers, staggers list items and shows them without script', async () => {
    const html = await render(design({appear: fadeUp}))
    expect(html).toMatch(/<p style="--instance-i:0" class="x-c" data-instance-appear="once">One<\/p>/)
    expect(html).toMatch(/<p style="--instance-i:1" class="x-c" data-instance-appear="once">Two<\/p>/)
    expect(html).toContain('<noscript><style>.x [data-instance-appear]{opacity:1!important;')
    expect(html).toContain('<span hidden=""></span>')
  })

  it('shows the builder canvas at rest, without the runtime', async () => {
    const still = await render(design({appear: fadeUp}), true)
    expect(still).toContain('data-instance-still="true"')
    expect(still).not.toContain('<span hidden=""></span>')
    expect(still).not.toContain('<noscript>')
  })
})

describe('ejecting effects', () => {
  it('writes the same attributes, stagger index, no-script rule and runtime', async () => {
    const files = await generateEject({
      definitionId: 'd',
      typeName: 'cards',
      title: 'Cards',
      design: design({appear: fadeUp}),
    })
    const component = files.find((file) => file.path.endsWith('cards.tsx'))!.contents
    expect(component).toContain('data-instance-appear="once"')
    expect(component).toContain("style={{'--instance-i': index} as CSSProperties}")
    expect(component).toContain('.map((item1, index) =>')
    expect(component).toContain('<noscript><style>')
    expect(component).toContain('<InstanceRuntime />')
    const output = ts.transpileModule(component, {
      compilerOptions: {jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ES2022},
      reportDiagnostics: true,
    })
    expect(output.diagnostics?.map((d) => d.messageText)).toEqual([])
  })
})
