import {mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {afterAll, describe, expect, it} from 'vitest'
import {isContainer} from '#instance/core/helpers/is-container'
import {nodeClass} from '#instance/core/helpers/node-class'
import {parseDesign} from '#instance/core/helpers/parse-design'
import type {BlockNode, Design} from '#instance/core/types'
import {generateEject} from '#instance/eject/generate-eject'
import {camelName} from '#instance/eject/names'
import {cardGrid} from './fixtures'

const heroB = (() => {
  const result = parseDesign(readFileSync(new URL('./designs/hero-layout-b.json', import.meta.url), 'utf8'))
  if (!result.ok) throw new Error('fixture is invalid')
  return result.design
})()

const files = async (design: Design, typeName = 'splitPanel') =>
  Object.fromEntries(
    (await generateEject({definitionId: 'def-1', title: 'Split panel', design, typeName})).map((f) => [
      f.path.split('/').at(-1),
      f.contents,
    ]),
  )
const out = await files(heroB)

function ids(node: BlockNode): string[] {
  return [node.id, ...(isContainer(node) ? node.children.flatMap(ids) : [])]
}

describe('camelName', () => {
  it('turns a block title into a schema type name', () => {
    expect(camelName('Hero · Split panel')).toBe('heroSplitPanel')
    expect(camelName('3 column grid')).toBe('block3ColumnGrid')
  })
})

describe('generateEject', () => {
  it('gives every slot a native field with the shared field types', () => {
    const schema = out['splitPanel.schema.ts']!
    for (const slot of heroB.slots) expect(schema).toContain(`name: ${JSON.stringify(slot.name)}`)
    expect(schema).toContain("type: 'fields.labeledLink'")
    expect(schema).toContain("type: 'fields.image'")
    expect(schema).toContain('validation: (rule) => rule.required()')
  })

  it('renders every layer with the class the CSS module defines', () => {
    const component = out['splitPanel.tsx']!
    const css = out['splitPanel.module.css']!
    for (const id of ids(heroB.root)) {
      const cls = nodeClass('splitPanel', id)
      expect(component).toContain(`styles["${cls}"]`)
    }
    expect(css).toContain('.splitPanel {\n  container-type: inline-size;\n}')
  })

  it('keeps the CSS module pure and puts Tailwind theme defaults in the global file', () => {
    const css = out['splitPanel.module.css']!
    const global = out['splitPanel.tailwind.css']!
    expect(css).not.toContain(':root')
    expect(css).not.toContain('@property')
    expect(global).toContain('@property --tw-')
    expect(out['splitPanel.tsx']).toContain("import './splitPanel.tailwind.css'")
  })

  it('projects images and links the way the component reads them', () => {
    const projection = out['splitPanel.projection.ts']!
    expect(projection).toContain('"heroImage": select(defined(heroImage.asset)')
    expect(projection).toContain(`primaryCta{label, link{\${linkProjection}}}`)
    expect(projection).toContain('pressLogos[]{_key, "logo": select(defined(logo.asset)')
  })

  it('imports only what the component uses', async () => {
    const component = (await files(cardGrid, 'cardGrid'))['cardGrid.tsx']!
    expect(component).toContain("import {Fragment} from 'react'")
    expect(component).not.toContain('linkHref')
    expect(component).not.toContain('HeadingText')
  })

  it('gives a button with variants a style field the component applies', async () => {
    const design: Design = {
      ...cardGrid,
      slots: [...cardGrid.slots, {_key: 'cta', name: 'cta', title: 'Button', kind: 'link', required: false}],
      root: {
        ...cardGrid.root,
        children: [
          ...cardGrid.root.children,
          {
            id: 'b',
            type: 'button',
            link: {kind: 'slot', slot: 'cta'},
            style: {},
            variants: [{_key: 'o', name: 'outline', title: 'Outline', style: {}}],
          },
        ],
      },
    }
    const generated = await files(design, 'cardGrid')
    expect(generated['cardGrid.schema.ts']).toContain(
      'defineField({name: "ctaVariant", title: "Button style", type: \'string\', options: {list: [{"title":"Outline","value":"outline"}]}})',
    )
    expect(generated['cardGrid.projection.ts']).toMatch(/cta\{label, link\{\$\{linkProjection\}\}\}, ctaVariant/)
    expect(generated['cardGrid.tsx']).toContain('data-variant={block.ctaVariant ?? undefined}')
    expect(generated['cardGrid.tsx']).toContain('ctaVariant?: string | null')
    expect(generated['migration.ts']).toContain('ctaVariant: find(block.values, "cta")?.variant')
  })
})

describe('generated migration', () => {
  const dir = join(import.meta.dirname, '.eject-tmp')
  afterAll(() => rmSync(dir, {recursive: true, force: true}))

  it('converts a stored Instance block to the native type and leaves other blocks alone', async () => {
    mkdirSync(dir, {recursive: true})
    writeFileSync(join(dir, 'migration.ts'), out['migration.ts']!)
    const {default: migration} = await import(join(dir, 'migration.ts'))
    const object = migration.migrate.object as (node: Record<string, unknown>) => unknown

    const stored = {
      _key: 'k1',
      _type: 'instance.block',
      definition: {_type: 'reference', _ref: 'def-1'},
      values: [
        {_key: 'heading', _type: 'instance.stringValue', slot: 'heading', value: 'Healthy skin'},
        {
          _key: 'primaryCta',
          _type: 'instance.linkValue',
          slot: 'primaryCta',
          label: 'Book',
          link: {_type: 'fields.link', type: 'relative', relative: '/book'},
        },
        {
          _key: 'heroImage',
          _type: 'instance.imageValue',
          slot: 'heroImage',
          image: {_type: 'fields.image', asset: {_ref: 'image-1'}},
        },
        {
          _key: 'pressLogos',
          _type: 'instance.listValue',
          slot: 'pressLogos',
          items: [
            {
              _key: 'a',
              values: [{_key: 'logo', _type: 'instance.imageValue', slot: 'logo', image: {asset: {_ref: 'image-2'}}}],
            },
          ],
        },
      ],
    }

    expect(object(stored)).toEqual({
      type: 'set',
      value: {
        _key: 'k1',
        _type: 'splitPanel',
        eyebrow: undefined,
        heading: 'Healthy skin',
        intro: undefined,
        primaryCta: {
          _type: 'fields.labeledLink',
          label: 'Book',
          link: {_type: 'fields.link', type: 'relative', relative: '/book'},
        },
        secondaryCta: undefined,
        heroImage: {_type: 'fields.image', asset: {_ref: 'image-1'}},
        pressLabel: undefined,
        pressLogos: [{_key: 'a', _type: 'pressLogosItem', logo: {asset: {_ref: 'image-2'}}}],
      },
    })
    expect(object({...stored, definition: {_ref: 'other'}})).toBeUndefined()
    expect(object({_key: 'x', _type: 'hero'})).toBeUndefined()
  })
})
