import {describe, expect, it} from 'vitest'
import {compileCss, scopeFor} from '../src/core/css'
import {parseDesign} from '../src/core/parse'
import {tokensFromThemeCss} from '../src/core/tokens'
import {createNode, emptyDesign, findNode, insertNode, moveNode, removeNode} from '../src/core/tree'
import {cardGrid} from './fixtures'

describe('parseDesign', () => {
  it('accepts a valid design', () => {
    expect(parseDesign(JSON.stringify(cardGrid))).toEqual({ok: true, design: cardGrid})
  })

  it('rejects invalid JSON', () => {
    expect(parseDesign('{nope').ok).toBe(false)
  })

  it.each(['red;}body{display:none', '</style><script>', 'url(javascript:alert(1))', '1px /* x */'])(
    'rejects unsafe raw css %s',
    (value) => {
      const design = structuredClone(cardGrid)
      design.root.style.base = {color: {kind: 'raw', value}}
      const result = parseDesign(JSON.stringify(design))
      expect(result.ok).toBe(false)
    },
  )

  it('rejects node ids that are not CSS safe', () => {
    const design = structuredClone(cardGrid)
    design.root.id = 'a b'
    expect(parseDesign(JSON.stringify(design)).ok).toBe(false)
  })

  it('rejects duplicate slot names', () => {
    const design = structuredClone(cardGrid)
    design.slots.push({name: 'heading', title: 'Again', kind: 'text', required: false})
    expect(parseDesign(JSON.stringify(design)).ok).toBe(false)
  })
})

describe('compileCss', () => {
  const tokens = {space: [{name: '8', value: '2rem', cssVar: '--spacing-8'}]}

  it('scopes rules, resolves tokens and wraps breakpoints in container queries', () => {
    const css = compileCss(cardGrid, 'ibx', tokens)
    expect(css).toContain('.ibx{container-type:inline-size}')
    expect(css).toContain('.ibx-root{padding-top:var(--spacing-8,2rem);color:#222;}')
    expect(css).toContain('@container (min-width:768px){.ibx-root{padding-top:64px;}}')
    expect(css).toContain('@container (min-width:1024px){.ibx-grid{grid-template-columns:repeat(3, 1fr);}}')
  })

  it('drops declarations whose token was removed from the manifest', () => {
    expect(compileCss(cardGrid, 'ibx', {})).toContain('.ibx-root{color:#222;}')
  })

  it('emits literal values for tokens without a css variable', () => {
    expect(compileCss(cardGrid, 'ibx', {space: [{name: '8', value: '2rem'}]})).toContain('padding-top:2rem;')
  })
})

describe('scopeFor', () => {
  it('is stable per definition version and changes between versions', () => {
    expect(scopeFor('abc', '1')).toBe(scopeFor('abc', '1'))
    expect(scopeFor('abc', '1')).not.toBe(scopeFor('abc', '2'))
    expect(scopeFor('abc', '1')).toMatch(/^ib[a-z0-9]+$/)
  })
})

describe('tree operations', () => {
  it('inserts, moves and removes nodes without mutating the input', () => {
    const design = emptyDesign()
    const box = createNode('box')
    const heading = createNode('heading')
    let root = insertNode(design.root, design.root.id, 0, box)
    root = insertNode(root, design.root.id, 1, heading)
    const moved = moveNode(root, heading.id, box.id, 0)
    expect(findNode(moved, box.id)).toMatchObject({children: [{id: heading.id}]})
    expect(root.children).toHaveLength(2)
    expect(removeNode(moved, box.id).children).toHaveLength(0)
  })

  it('refuses to move a node into its own subtree', () => {
    const design = emptyDesign()
    const outer = createNode('box')
    const inner = createNode('box')
    let root = insertNode(design.root, design.root.id, 0, outer)
    root = insertNode(root, outer.id, 0, inner)
    expect(moveNode(root, outer.id, inner.id, 0)).toBe(root)
  })

  it('moves a node later within the same parent to the intended index', () => {
    const design = emptyDesign()
    const [a, b, c] = [createNode('text'), createNode('text'), createNode('text')]
    let root = design.root
    for (const [i, n] of [a, b, c].entries()) root = insertNode(root, root.id, i, n)
    const moved = moveNode(root, a.id, root.id, 3)
    expect(moved.children.map((n) => n.id)).toEqual([b.id, c.id, a.id])
  })
})

describe('tokensFromThemeCss', () => {
  it('reads Tailwind v4 @theme blocks into token groups', () => {
    const tokens = tokensFromThemeCss(`
      :root { --color-ignored: red; }
      @theme {
        --color-primary: #0a7;
        --text-lg: 1.125rem;
        --text-lg--line-height: 1.75rem;
        --font-sans: Inter, sans-serif;
        --font-weight-bold: 700;
        --color-brand: var(--brand);
        --radius-card: 12px;
      }`)
    expect(tokens).toEqual({
      color: [{name: 'primary', value: '#0a7', cssVar: '--color-primary'}],
      fontSize: [{name: 'lg', value: '1.125rem', cssVar: '--text-lg'}],
      fontFamily: [{name: 'sans', value: 'Inter, sans-serif', cssVar: '--font-sans'}],
      fontWeight: [{name: 'bold', value: '700', cssVar: '--font-weight-bold'}],
      radius: [{name: 'card', value: '12px', cssVar: '--radius-card'}],
    })
  })
})
