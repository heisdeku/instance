import {PortableText} from '@portabletext/react'
import type {ComponentType, ReactNode} from 'react'
import {compileCss, nodeClass, scopeFor, type Breakpoints} from '../core/css'
import {parseDesign} from '../core/parse'
import type {
  Binding,
  BlockNode,
  Design,
  ImageValue,
  LinkValue,
  PortableTextBlock,
  ScalarValue,
  SlotValue,
  Tokens,
} from '../core/types'

/** The shape `instanceBlockProjection` returns for one `instance.block` array item. */
export type InstanceBlockData = {
  _key: string
  _type: 'instance.block'
  definition: {_id: string; title?: string | null; approvedDesign?: string | null; approvedVersion?: number | null} | null
  values?: SlotValue[] | null
}

/** Host components a `component` node can render. Keys are names the host chooses. */
export type InstanceComponents = Record<string, ComponentType<Record<string, string>>>

export type InstanceBlockProps = {
  block: InstanceBlockData
  tokens?: Tokens
  components?: InstanceComponents
  breakpoints?: Breakpoints
  /**
   * Returns a `data-sanity` attribute for a path relative to this block, e.g.
   * `values[_key=="heading"].value`. Pass it in draft mode to get Presentation overlays.
   */
  sanity?: (path: string) => string
  /** Shows a visible notice instead of rendering nothing when the block cannot render. */
  draft?: boolean
}

export function InstanceBlock({block, tokens = {}, components = {}, breakpoints, sanity, draft = false}: InstanceBlockProps) {
  const definition = block.definition
  if (!definition?.approvedDesign) {
    return draft ? <Notice>This block has no approved design yet.</Notice> : null
  }
  const parsed = parseDesign(definition.approvedDesign)
  if (!parsed.ok) {
    if (!draft) return null
    return <Notice>The design for “{definition.title}” is invalid: {parsed.issues[0]?.message}</Notice>
  }
  return (
    <DesignRenderer
      design={parsed.design}
      scope={scopeFor(definition._id, String(definition.approvedVersion ?? 0))}
      values={block.values ?? []}
      tokens={tokens}
      components={components}
      breakpoints={breakpoints}
      sanity={sanity}
    />
  )
}

export type DesignRendererProps = {
  design: Design
  scope: string
  values: SlotValue[]
  tokens: Tokens
  components: InstanceComponents
  breakpoints?: Breakpoints
  sanity?: (path: string) => string
  /** Builder only: tags every element with its node id so the canvas can select it. */
  nodeIds?: boolean
}

/** Renders an already parsed design. Used by `InstanceBlock` and by the Studio canvas. */
export function DesignRenderer({design, scope, values, tokens, components, breakpoints, sanity, nodeIds = false}: DesignRendererProps) {
  const css = compileCss(design, scope, tokens, breakpoints)
  const context: RenderContext = {scope, components, sanity, nodeIds}
  return (
    <>
      {/* React 19 hoists and de-duplicates this by href, so N instances of a block share one sheet. */}
      <style href={scope} precedence="instance">
        {css}
      </style>
      <div className={scope}>{renderNode(design.root, {values, parent: null, basePath: 'values'}, context)}</div>
    </>
  )
}

type RenderContext = {
  scope: string
  components: InstanceComponents
  sanity?: (path: string) => string
  nodeIds: boolean
}

/** Slot values visible to a node. Inside a repeater the item is searched before its parent. */
type ValueScope = {values: SlotValue[]; parent: ValueScope | null; basePath: string}

function lookup(scope: ValueScope, slot: string): {value: SlotValue; path: string} | undefined {
  const value = scope.values.find((v) => v.slot === slot)
  if (value) return {value, path: `${scope.basePath}[_key=="${value._key}"]`}
  return scope.parent ? lookup(scope.parent, slot) : undefined
}

function text(binding: Binding<string>, scope: ValueScope): {text: string; path?: string} {
  if (binding.kind === 'static') return {text: binding.value}
  const found = lookup(scope, binding.slot)
  if (found?.value._type === 'instance.stringValue' || found?.value._type === 'instance.textValue') {
    return {text: found.value.value ?? '', path: `${found.path}.value`}
  }
  return {text: ''}
}

function image(binding: Binding<ImageValue>, scope: ValueScope): {image?: ImageValue; path?: string} {
  if (binding.kind === 'static') return {image: binding.value}
  const found = lookup(scope, binding.slot)
  if (found?.value._type !== 'instance.imageValue' || !found.value.image) return {}
  return {image: found.value.image, path: `${found.path}.image`}
}

function link(binding: Binding<LinkValue>, scope: ValueScope): {link?: LinkValue; path?: string} {
  if (binding.kind === 'static') return {link: binding.value}
  const found = lookup(scope, binding.slot)
  if (found?.value._type !== 'instance.linkValue' || !found.value.label) return {}
  return {link: {label: found.value.label, href: found.value.href ?? '#'}, path: `${found.path}.label`}
}

function renderNode(node: BlockNode, scope: ValueScope, context: RenderContext): ReactNode {
  const attrs = (path?: string) => ({
    key: node.id,
    className: nodeClass(context.scope, node.id),
    'data-sanity': path && context.sanity ? context.sanity(path) : undefined,
    'data-instance-node': context.nodeIds ? node.id : undefined,
  })

  switch (node.type) {
    case 'box': {
      const Tag = node.tag
      return <Tag {...attrs()}>{node.children.map((child) => renderNode(child, scope, context))}</Tag>
    }
    case 'heading': {
      const Tag = `h${node.level}` as const
      const resolved = text(node.text, scope)
      return <Tag {...attrs(resolved.path)}>{resolved.text}</Tag>
    }
    case 'text': {
      const resolved = text(node.text, scope)
      return <p {...attrs(resolved.path)}>{resolved.text}</p>
    }
    case 'richText': {
      const found = lookup(scope, node.slot)
      const blocks: PortableTextBlock[] =
        found?.value._type === 'instance.richTextValue' && found.value.value ? found.value.value : []
      return (
        <div {...attrs(found && `${found.path}.value`)}>
          <PortableText value={blocks} />
        </div>
      )
    }
    case 'image': {
      const resolved = image(node.image, scope)
      if (!resolved.image) return context.nodeIds ? <div {...attrs()} /> : null
      return (
        <img
          {...attrs(resolved.path)}
          src={resolved.image.url}
          alt={resolved.image.alt ?? ''}
          width={resolved.image.width}
          height={resolved.image.height}
          loading="lazy"
        />
      )
    }
    case 'button': {
      const resolved = link(node.link, scope)
      if (!resolved.link) return context.nodeIds ? <span {...attrs()} /> : null
      return (
        <a {...attrs(resolved.path)} href={resolved.link.href}>
          {resolved.link.label}
        </a>
      )
    }
    case 'divider':
      return <hr {...attrs()} />
    case 'repeater': {
      const Tag = node.tag
      const found = lookup(scope, node.slot)
      const items = found?.value._type === 'instance.listValue' ? (found.value.items ?? []) : []
      return (
        <Tag {...attrs()}>
          {items.map((item) => {
            const itemScope: ValueScope = {
              values: item.values ?? ([] as ScalarValue[]),
              parent: scope,
              basePath: `${found!.path}.items[_key=="${item._key}"].values`,
            }
            return (
              <ItemFragment key={item._key}>
                {node.children.map((child) => renderNode(child, itemScope, context))}
              </ItemFragment>
            )
          })}
        </Tag>
      )
    }
    case 'component': {
      const Component = context.components[node.component]
      if (!Component) return context.nodeIds ? <div {...attrs()}>Unknown component “{node.component}”</div> : null
      const props = Object.fromEntries(node.props.map((prop) => [prop.name, text(prop.value, scope).text]))
      return (
        <div {...attrs()}>
          <Component {...props} />
        </div>
      )
    }
  }
}

function ItemFragment({children}: {children: ReactNode}) {
  return <>{children}</>
}

function Notice({children}: {children: ReactNode}) {
  return (
    <div role="note" style={{padding: 16, border: '1px dashed #c33', color: '#c33', fontFamily: 'system-ui', fontSize: 14}}>
      {children}
    </div>
  )
}
