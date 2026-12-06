import {readFileSync} from 'node:fs'
import {describe, expect, it} from 'vitest'
import {compileCss} from '#instance/core/helpers/compile-css'
import {createNode} from '#instance/core/helpers/create-node'
import {emptyDesign} from '#instance/core/helpers/empty-design'
import {findNode} from '#instance/core/helpers/find-node'
import {insertNode} from '#instance/core/helpers/insert-node'
import {moveNode} from '#instance/core/helpers/move-node'
import {parseDesign} from '#instance/core/helpers/parse-design'
import {removeNode} from '#instance/core/helpers/remove-node'
import {tokensFromThemeCss} from '#instance/core/helpers/tokens-from-theme-css'
import {cardGrid} from './fixtures'

describe('parseDesign', () => {
  it('rejects slots without a key', () => {
    const {_key, ...unkeyed} = cardGrid.slots[0]!
    expect(parseDesign(JSON.stringify({...cardGrid, slots: [unkeyed, ...cardGrid.slots.slice(1)]})).ok).toBe(false)
  })

  it('reads a design that Presentation stega-encoded', () => {
    const encoded = `${JSON.stringify(cardGrid)}${'\u200B\u200C\u200D\uFEFF'.repeat(6)}`
    expect(parseDesign(encoded)).toEqual({ok: true, design: cardGrid})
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

  it('rejects a token whose css variable is not a custom property name', () => {
    const design = structuredClone(cardGrid)
    design.root.style.base = {color: {kind: 'token', group: 'color', token: 'x', value: 'red', cssVar: 'red);x:y'}}
    expect(parseDesign(JSON.stringify(design)).ok).toBe(false)
  })

  it('rejects node ids that are not CSS safe', () => {
    const design = structuredClone(cardGrid)
    design.root.id = 'a b'
    expect(parseDesign(JSON.stringify(design)).ok).toBe(false)
  })

  it('rejects duplicate slot names', () => {
    const design = structuredClone(cardGrid)
    design.slots.push({_key: 'heading', name: 'heading', title: 'Again', kind: 'text', required: false})
    expect(parseDesign(JSON.stringify(design)).ok).toBe(false)
  })
})

describe('compileCss', () => {
  const compiled = async (...args: Parameters<typeof compileCss>) => (await compileCss(...args)).replace(/\s+/g, ' ')

  it('compiles each layer class with Tailwind, resolving tokens and breakpoints', async () => {
    const css = await compiled(cardGrid, 'ibx')
    expect(css).toContain('tailwindcss v4')
    expect(css).toContain('.ibx { container-type: inline-size; }')
    expect(css).toContain('padding-top: var(--spacing-8,2rem);')
    expect(css).toContain('@container (width >= 768px) { padding-top: calc(var(--spacing, 0.25rem) * 16); }')
    expect(css).toContain('@container (width >= 1024px) { grid-template-columns: repeat(3, 1fr); }')
  })

  it('keeps base resets below node styles in specificity', async () => {
    const design = structuredClone(cardGrid)
    design.root.children[1]!.style.base = {height: {kind: 'raw', value: '100%'}}
    const css = await compiled(design, 'ibx')
    expect(css).toContain(':where(.ibx img) { display: block; max-width: 100%; height: auto; }')
    expect(css).toMatch(/\.ibx-grid \{[^}]*height: 100%;/)
  })

  it('writes the stored literal for tokens without a css variable, on the spacing scale', async () => {
    const design = structuredClone(cardGrid)
    design.root.style = {base: {paddingTop: {kind: 'token', group: 'space', token: '8', value: '2rem'}}}
    expect(await compiled(design, 'ibx')).toContain('.ibx-root { padding-top: calc(var(--spacing, 0.25rem) * 8); }')
  })

  it('honours custom breakpoints', async () => {
    expect(await compiled(cardGrid, 'ibx', {md: 600, lg: 900})).toContain('@container (width >= 600px)')
  })

  it('writes plain CSS for a value Tailwind cannot take, at every breakpoint of that property', async () => {
    const design = structuredClone(cardGrid)
    design.root.style = {
      base: {gridTemplateColumns: {kind: 'raw', value: '[full-start] 1fr [full-end]'}},
      md: {gridTemplateColumns: {kind: 'raw', value: '1fr 1fr'}},
    }
    const css = await compiled(design, 'ibx')
    expect(css).toContain('grid-template-columns: [full-start] 1fr [full-end];')
    expect(css).toContain('@container (width >= 768px) { grid-template-columns: 1fr 1fr; }')
  })

  it('falls back to plain CSS when Tailwind rejects a utility', async () => {
    const design = structuredClone(cardGrid)
    design.root.style = {base: {gap: {kind: 'raw', value: 'auto'}}}
    expect(await compiled(design, 'ibx')).toContain('.ibx-root { gap: auto; }')
  })

  it("writes theme values with Tailwind's default as the fallback, so a site's own theme wins", async () => {
    const css = await compiled(cardGrid, 'ibx')
    expect(css).toContain('var(--spacing, 0.25rem)')
    expect(css).not.toContain(':root')
  })
})

describe('button variants', () => {
  it('compiles each variant as an override on the button, chosen by data-variant', async () => {
    const design = structuredClone(cardGrid)
    design.root.children.push({
      id: 'cta',
      type: 'button',
      link: {kind: 'static', value: {label: 'Go', href: '#'}},
      style: {base: {color: {kind: 'raw', value: '#111'}}},
      variants: [
        {
          _key: 'filled',
          name: 'filled',
          title: 'Filled',
          style: {base: {backgroundColor: {kind: 'raw', value: '#f50'}}},
        },
      ],
    })
    const css = (await compileCss(design, 'ibx')).replace(/\s+/g, ' ')
    expect(css).toContain('.ibx-cta { color: #111; }')
    expect(css).toContain('.ibx-cta[data-variant="filled"] { background-color: #f50; }')
  })

  it('rejects a button without its variants list', () => {
    const parsed = parseDesign(
      JSON.stringify({
        ...cardGrid,
        root: {
          ...cardGrid.root,
          children: [{id: 'b', type: 'button', link: {kind: 'static', value: {label: 'x', href: '#'}}, style: {}}],
        },
      }),
    )
    expect(parsed.ok).toBe(false)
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

describe('reference hero designs', () => {
  it.each(['hero-layout-a', 'hero-layout-b', 'hero-layout-c'])('%s parses', (name) => {
    const json = readFileSync(new URL(`./designs/${name}.json`, import.meta.url), 'utf8')
    const result = parseDesign(json)
    expect(result.ok ? [] : result.issues).toEqual([])
  })
})
