import {actionTargets} from '#instance/core/helpers/action-targets'
import {disclosureMode} from '#instance/core/helpers/disclosure-mode'
import {NO_SCRIPT_APPEAR} from '#instance/core/helpers/effects-css'
import {firstPart} from '#instance/core/helpers/first-part'
import {ICONS, type IconName} from '#instance/core/helpers/icons'
import {nodeClass} from '#instance/core/helpers/node-class'
import {staggers} from '#instance/core/helpers/staggers'
import type {
  Binding,
  BlockNode,
  BoxNode,
  ButtonNode,
  Design,
  IconRef,
  ImageNode,
  ImageValue,
  LinkValue,
  RepeaterNode,
  ScalarSlot,
  Slot,
  SlotKind,
} from '#instance/core/types'
import {buttonVariants} from '#instance/eject/button-variants'
import {pascalName} from '#instance/eject/names'
import type {EjectInput} from '#instance/eject/types'

type Scope = {slots: Slot[]; expr: string; parent: Scope | null}

type Resolved = {expr: string; kind: SlotKind}

function resolve(scope: Scope, slot: string): Resolved | null {
  const found = scope.slots.find((s) => s.name === slot)
  if (found) return {expr: `${scope.expr}.${slot}`, kind: found.kind}
  return scope.parent ? resolve(scope.parent, slot) : null
}

type Context = {
  scopeName: string
  depth: number
  components: Map<string, string>
  uses: Set<string>
  icons: Set<IconName> | 'all'
  design: Design
  group?: {kind: 'tabs' | 'carousel'; list: string}
  targets: ReadonlySet<string>
  inList?: {usesIndex: boolean}
}

const literal = (value: string) => `{${JSON.stringify(value)}}`

function className(context: Context, node: BlockNode): string {
  return `className={styles[${JSON.stringify(nodeClass(context.scopeName, node.id))}]}`
}

function textContent(binding: Binding<string>, scope: Scope, context: Context): string {
  if (binding.kind === 'static') return literal(binding.value)
  const resolved = resolve(scope, binding.slot)
  if (!resolved) return ''
  if (resolved.kind === 'heading') {
    context.uses.add('HeadingText')
    return `<HeadingText value={${resolved.expr} ?? undefined} />`
  }
  return `{${resolved.expr}}`
}

function textProp(binding: Binding<string>, scope: Scope, context: Context): string {
  if (binding.kind === 'static') return JSON.stringify(binding.value)
  const resolved = resolve(scope, binding.slot)
  if (!resolved) return "''"
  if (resolved.kind === 'heading') {
    context.uses.add('headingPlainText')
    return `headingPlainText(${resolved.expr} ?? undefined)`
  }
  return `${resolved.expr} ?? ''`
}

function setIcon(context: Context, name: IconName, attrs = ''): string {
  if (context.icons !== 'all') context.icons.add(name)
  return `<Icon name=${JSON.stringify(name)}${attrs} />`
}

function uploadedIcon(context: Context, url: string, attrs = ''): string {
  context.uses.add('CSSProperties')
  return `<span${attrs} className="instance-text-fill instance-icon" style={{'--instance-mask': \`url(\${JSON.stringify(${url})})\`} as CSSProperties} aria-hidden />`
}

function icon(context: Context, ref: IconRef | undefined): string {
  if (!ref) return ''
  return ref.kind === 'set' ? setIcon(context, ref.name) : uploadedIcon(context, JSON.stringify(ref.url))
}

const SR_ONLY =
  "{{position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', border: 0}}"

function label(text: string, hidden: boolean | undefined): string {
  return hidden ? `<span style=${SR_ONLY}>${text}</span>` : text
}

function withClass(context: Context, node: BlockNode, extra: string): string {
  return `className={\`\${styles[${JSON.stringify(nodeClass(context.scopeName, node.id))}]} \${styles[${JSON.stringify(extra)}]}\`}`
}

function staticImage(context: Context, node: ImageNode, value: ImageValue, extra: string): string {
  if (node.fillWithTextColor)
    return textFilled(context, node, JSON.stringify(value.url), JSON.stringify(value.alt ?? ''))
  const size = `${value.width ? ` width={${value.width}}` : ''}${value.height ? ` height={${value.height}}` : ''}`
  return `<img ${className(context, node)}${extra} src=${JSON.stringify(value.url)} alt=${JSON.stringify(value.alt ?? '')}${size} loading="lazy" />`
}

function textFilled(context: Context, node: ImageNode, url: string, alt: string): string {
  context.uses.add('CSSProperties')
  return `<span ${withClass(context, node, 'instance-text-fill')} role={${alt} ? 'img' : undefined} aria-label={${alt} || undefined} aria-hidden={${alt} ? undefined : true} style={{'--instance-mask': \`url(\${JSON.stringify(${url})})\`} as CSSProperties} />`
}

function staticLink(context: Context, node: ButtonNode, value: LinkValue, extra: string): string {
  return `<a ${className(context, node)}${extra} href=${JSON.stringify(value.href)}>${label(literal(value.label), node.srOnlyLabel)}${icon(context, node.icon)}</a>`
}

function box(node: BoxNode, scope: Scope, context: Context, cls: string): string {
  const children = () => node.children.map((child) => render(child, scope, context)).join('')
  if (node.overlay?.kind === 'popover') {
    context.uses.add('InstanceRuntime')
    return `<${node.tag} ${cls} popover="auto" data-instance-overlay="popover">${children()}</${node.tag}>`
  }
  if (node.overlay) {
    context.uses.add('InstanceRuntime')
    const side = node.overlay.kind === 'drawer' ? ` data-side=${JSON.stringify(node.overlay.side)}` : ''
    return `<dialog ${cls} data-instance-overlay=${JSON.stringify(node.overlay.kind)}${side}>${children()}</dialog>`
  }
  const interaction = node.interaction
  let attrs = ''
  let inner = context
  if (interaction?.kind === 'disclosure' && node.tag === 'details') {
    let open = ''
    if (interaction.openFirst && context.inList) {
      context.inList.usesIndex = true
      open = ' open={index === 0}'
    } else if (interaction.openFirst) open = ' open'
    if (interaction.exclusive) context.uses.add('useId')
    attrs = `${interaction.exclusive ? ` name={\`\${instance}${node.id}\`}` : ''}${open} data-instance-disclosure=${JSON.stringify(disclosureMode(interaction))}`
    context.uses.add('InstanceRuntime')
  }
  if (interaction?.kind === 'tabs' || interaction?.kind === 'carousel') {
    context.uses.add('InstanceRuntime')
    const part = firstPart(node)
    const list = part ? resolve(scope, part.slot)?.expr : undefined
    inner = {...context, group: {kind: interaction.kind, list: list ?? '[]'}}
    attrs =
      interaction.kind === 'tabs'
        ? ` data-instance-group="tabs" data-activate=${JSON.stringify(interaction.activateOn)}`
        : ` data-instance-group="carousel" data-loop=${JSON.stringify(String(interaction.loop))} data-autoplay=${JSON.stringify(String(interaction.autoplay))} aria-roledescription="carousel"`
  }
  return `<${node.tag} ${cls}${attrs}>${node.children.map((child) => render(child, scope, inner)).join('')}</${node.tag}>`
}

function partAttributes(node: RepeaterNode, context: Context, first: boolean, count: string): string {
  switch (node.part) {
    case 'triggers':
      if (!first) return ''
      if (context.group?.kind === 'carousel')
        return ` data-instance-trigger={index} data-active={index === 0 || undefined} role="button" tabIndex={0} aria-label={\`Go to slide \${index + 1}\`} aria-current={index === 0}`
      return ' data-instance-trigger={index} data-active={index === 0 || undefined} role="tab" tabIndex={index === 0 ? 0 : -1} aria-selected={index === 0}'
    case 'panels':
      return ' data-instance-panel={index} role="tabpanel" hidden={index !== 0}'
    case 'slides':
      return ` data-instance-slide={index} data-active={index === 0 || undefined} role="group" aria-roledescription="slide" aria-label={\`\${index + 1} of \${${count}}\`}`
    case undefined:
      return ''
  }
}

function effectAttributes(node: BlockNode, context: Context): string {
  const effects = node.effects
  let out = ''
  if (effects?.appear?.trigger === 'inView') {
    context.uses.add('InstanceRuntime')
    context.uses.add('appearInView')
    out += ` data-instance-appear=${JSON.stringify(effects.appear.once ? 'once' : 'repeat')}`
  }
  if (effects?.ticker) {
    context.uses.add('InstanceRuntime')
    out += ` data-instance-ticker=${JSON.stringify(String(effects.ticker.speed))}`
  }
  return out
}

function interactionAttributes(node: BlockNode, context: Context, hasRole: boolean): string {
  let out = ''
  if (context.targets.has(node.id)) out += ` data-instance-id=${JSON.stringify(node.id)}`
  if (node.type === 'box' && node.variants?.length)
    out += ` data-instance-variants=${JSON.stringify(node.variants.map((variant) => variant.name).join(' '))}`
  if (!node.actions?.length) return out
  context.uses.add('InstanceRuntime')
  const data = JSON.stringify(node.actions.map(({trigger, action}) => ({trigger, ...action})))
  out += ` data-instance-actions={${JSON.stringify(data)}}`
  const tap = node.actions.some((entry) => entry.trigger === 'tap')
  const native = node.type === 'button' || node.type === 'control' || (node.type === 'box' && node.tag === 'summary')
  if (tap && !native && !hasRole) out += ' role="button" tabIndex={0}'
  return out
}

function render(node: BlockNode, scope: Scope, context: Context, extra = ''): string {
  const cls = `${className(context, node)}${effectAttributes(node, context)}${interactionAttributes(node, context, extra.includes(' role='))}${extra}`
  switch (node.type) {
    case 'box':
      return box(node, scope, context, cls)
    case 'heading':
      return `<h${node.level} ${cls}>${textContent(node.text, scope, context)}</h${node.level}>`
    case 'text': {
      const resolved = node.text.kind === 'slot' ? resolve(scope, node.text.slot) : null
      if (resolved?.kind === 'text') {
        context.uses.add('LongText')
        context.uses.add('pathFor')
        return `<LongText ${cls} value={${resolved.expr} ?? []} pathFor={pathFor} />`
      }
      return `<p ${cls}>${textContent(node.text, scope, context)}</p>`
    }
    case 'richText': {
      const resolved = resolve(scope, node.slot)
      context.uses.add('RichText')
      context.uses.add('pathFor')
      return `<div ${cls}><RichText value={${resolved ? `${resolved.expr} ?? []` : '[]'}} pathFor={pathFor} /></div>`
    }
    case 'image': {
      if (node.image.kind === 'static') return staticImage(context, node, node.image.value, extra)
      const resolved = resolve(scope, node.image.slot)
      if (!resolved) return ''
      const v = resolved.expr
      if (resolved.kind === 'media') {
        context.uses.add('InstanceRuntime')
        const video = `${v}.video`
        const src = `(${video}?.source === 'url' ? ${video}.url : ${video}?.fileUrl)`
        const videoTag = `<video ${cls} src={${src} ?? undefined} poster={${video}?.posterUrl ?? undefined} muted={${video}?.autoplay ?? false} loop={(${video}?.loop || ${video}?.autoplay) ?? false} playsInline controls={!${video}?.autoplay} preload={${video}?.autoplay ? 'metadata' : 'none'} data-instance-autoplay={${video}?.autoplay ? '' : undefined}>{${video}?.captionsUrl ? <track kind="captions" src={${video}.captionsUrl} default /> : null}</video>`
        const imageTag = `<img ${cls} src={${v}.image?.url} alt={${v}.image?.alt ?? ''} width={${v}.image?.width} height={${v}.image?.height} loading="lazy" />`
        return `{${v}?.type === 'video' && ${src} ? ${videoTag} : ${v}?.image?.url ? ${imageTag} : null}`
      }
      if (node.fillWithTextColor) {
        return `{${v} ? ${textFilled(context, node, `${v}.url`, `(${v}.alt ?? '')`)} : null}`
      }
      return `{${v} ? <img ${cls} src={${v}.url} alt={${v}.alt ?? ''} width={${v}.width} height={${v}.height} loading="lazy" /> : null}`
    }
    case 'button': {
      if (node.link.kind === 'static') return staticLink(context, node, node.link.value, extra)
      const resolved = resolve(scope, node.link.slot)
      if (!resolved) return ''
      const v = resolved.expr
      context.uses.add('linkHref')
      context.uses.add('pathFor')
      const variant = buttonVariants(context.design, node.link.slot).length
        ? ` data-variant={${v}Variant ?? undefined}`
        : ''
      return `{${v}?.label ? <a ${cls}${variant} {...linkHref(${v}.link ?? undefined, pathFor)}>${label(`{${v}.label}`, node.srOnlyLabel)}${icon(context, node.icon)}</a> : null}`
    }
    case 'icon': {
      if (node.icon.kind === 'static') {
        const ref = node.icon.value
        return ref.kind === 'set'
          ? setIcon(context, ref.name, ` ${cls}`)
          : `<span ${withClass(context, node, 'instance-text-fill')}${extra} style={{'--instance-mask': ${JSON.stringify(`url(${JSON.stringify(ref.url)})`)}} as CSSProperties} aria-hidden />`
      }
      const resolved = resolve(scope, node.icon.slot)
      if (!resolved) return ''
      context.icons = 'all'
      context.uses.add('CSSProperties')
      const v = resolved.expr
      return `{${v}?.source === 'upload' ? (${v}.upload ? <span ${withClass(context, node, 'instance-text-fill')}${extra} style={{'--instance-mask': \`url(\${JSON.stringify(${v}.upload)})\`} as CSSProperties} aria-hidden /> : null) : ${v}?.value && ${v}.value in ICONS ? <Icon name={${v}.value as IconName} ${cls} /> : null}`
    }
    case 'rating': {
      let value = JSON.stringify(node.value.kind === 'static' ? node.value.value : 0)
      if (node.value.kind === 'slot') {
        const resolved = resolve(scope, node.value.slot)
        if (!resolved) return ''
        value = resolved.expr
      }
      const stars = `{Array.from({length: ${node.max}}, (_, i) => ${setIcon(context, 'star', ' key={i}')})}`
      const clamped = `Math.min(Math.max(${value}, 0), ${node.max})`
      const markup = `<span ${withClass(context, node, 'instance-rating')} role="img" aria-label={\`Rated \${${clamped}} out of ${node.max}\`}><span>${stars}</span><span style={{width: \`\${(${clamped} / ${node.max}) * 100}%\`}}>${stars}</span></span>`
      return node.value.kind === 'slot' ? `{typeof ${value} === 'number' ? ${markup} : null}` : markup
    }
    case 'divider':
      return `<hr ${cls} />`
    case 'repeater': {
      const list = scope.slots.find((slot) => slot.name === node.slot) ?? findList(scope, node.slot)
      const resolved = resolve(scope, node.slot)
      if (!resolved || list?.kind !== 'list') return `<${node.tag} ${cls} />`
      context.uses.add('Fragment')
      const item = `item${context.depth + 1}`
      const inner: Scope = {slots: list.itemSlots, expr: item, parent: scope}
      const count = `(${resolved.expr} ?? []).length`
      const stagger = node.children.some(staggers)
      if (stagger) context.uses.add('CSSProperties')
      const inList = {usesIndex: node.part !== undefined || stagger}
      const children = node.children
        .map((child, position) =>
          render(
            child,
            inner,
            {...context, depth: context.depth + 1, inList},
            `${partAttributes(node, context, position === 0, count)}${stagger ? " style={{'--instance-i': index} as CSSProperties}" : ''}`,
          ),
        )
        .join('')
      const own =
        node.part === 'slides'
          ? ' data-instance-slides=""'
          : node.part === 'triggers' && context.group?.kind === 'tabs'
            ? ' role="tablist"'
            : ''
      const index = inList.usesIndex ? ', index' : ''
      return `<${node.tag} ${cls}${own}>{(${resolved.expr} ?? []).map((${item}${index}) => (<Fragment key={${item}._key}>${children}</Fragment>))}</${node.tag}>`
    }
    case 'control':
      return `<button ${cls} type="button" aria-label=${JSON.stringify(node.label)} data-instance-control=${JSON.stringify(node.action)}>${node.children.map((child) => render(child, scope, context)).join('')}</button>`
    case 'counter': {
      const list = context.group?.list ?? '[]'
      return `<span ${cls} data-instance-counter="" aria-hidden>{\`01 / \${String((${list} ?? []).length).padStart(2, '0')}\`}</span>`
    }
    case 'component': {
      const local = `Host${pascalName(node.component.replace(/[^a-zA-Z0-9]/g, ''))}`
      context.components.set(node.component, local)
      const props = node.props.map((prop) => `${prop.name}={${textProp(prop.value, scope, context)}}`).join(' ')
      return `{${local} ? <div ${cls}><${local} ${props} /></div> : null}`
    }
  }
}

function findList(scope: Scope, name: string): Slot | undefined {
  const found = scope.slots.find((slot) => slot.name === name)
  if (found) return found
  return scope.parent ? findList(scope.parent, name) : undefined
}

function scalarType(kind: ScalarSlot['kind']): string {
  switch (kind) {
    case 'string':
      return 'string | null'
    case 'heading':
      return 'HeadingTextValue | null'
    case 'text':
      return 'LongTextValue | null'
    case 'richText':
      return 'RichTextValue | null'
    case 'image':
      return '{url: string; alt?: string | null; width?: number; height?: number} | null'
    case 'media':
      return 'ResolvedMedia | null'
    case 'link':
      return '{label?: string | null; link?: ResolvedLink | null} | null'
    case 'boolean':
      return 'boolean | null'
    case 'number':
      return 'number | null'
    case 'icon':
      return "{source?: 'set' | 'upload' | null; value?: string | null; upload?: string | null} | null"
  }
}

function slotType(slot: Slot, design: Design): string {
  const scalar = (s: ScalarSlot) => {
    const type = `${s.name}?: ${scalarType(s.kind)}`
    return s.kind === 'link' && buttonVariants(design, s.name).length
      ? `${type}; ${s.name}Variant?: string | null`
      : type
  }
  if (slot.kind !== 'list') return scalar(slot)
  return `${slot.name}?: {_key: string; ${slot.itemSlots.map(scalar).join('; ')}}[] | null`
}

function kindsUsed(slots: Slot[]): Set<SlotKind> {
  return new Set(
    slots.flatMap((slot) => (slot.kind === 'list' ? [slot.kind, ...slot.itemSlots.map((i) => i.kind)] : [slot.kind])),
  )
}

const PATH_FOR_DEFAULT = `, pathFor = (target) => \`/\${target.slug ?? ''}\``

export function componentSource({typeName, title, design}: EjectInput): string {
  const name = pascalName(typeName)
  const context: Context = {
    scopeName: typeName,
    depth: 0,
    components: new Map(),
    uses: new Set(),
    icons: new Set(),
    design,
    targets: actionTargets(design.root),
  }
  const body = render(design.root, {slots: design.slots, expr: 'block', parent: null}, context)
  const kinds = kindsUsed(design.slots)
  const {uses} = context

  const fieldsImports = [
    uses.has('HeadingText') ? 'HeadingText' : null,
    kinds.has('heading') ? 'type HeadingTextValue' : null,
    uses.has('headingPlainText') ? 'headingPlainText' : null,
    uses.has('pathFor') ? 'type InternalTarget' : null,
    uses.has('linkHref') ? 'linkHref' : null,
    kinds.has('link') ? 'type ResolvedLink' : null,
    kinds.has('media') ? 'type ResolvedMedia' : null,
    kinds.has('richText') ? 'RichText' : null,
    kinds.has('text') || uses.has('LongText') ? 'LongText' : null,
  ].filter(Boolean)
  const iconNames: IconName[] = context.icons === 'all' ? (Object.keys(ICONS) as IconName[]) : [...context.icons]
  const reactImports = [
    uses.has('Fragment') ? 'Fragment' : null,
    context.components.size ? 'type ComponentType' : null,
    uses.has('CSSProperties') ? 'type CSSProperties' : null,
    uses.has('useId') ? 'useId' : null,
    iconNames.length ? 'createElement' : null,
    iconNames.length ? 'type SVGAttributes' : null,
  ].filter(Boolean)
  const iconTable = iconNames.length
    ? `
const ICONS = {
${iconNames.map((icon) => `  ${icon}: ${JSON.stringify(ICONS[icon])},`).join('\n')}
} satisfies Record<string, {viewBox: string; elements: [string, Record<string, string>][]}>
type IconName = keyof typeof ICONS

/** Icon artwork from reicon (MIT, https://reicon.dev). */
function Icon({name, ...attrs}: {name: IconName} & SVGAttributes<SVGSVGElement>) {
  const {viewBox, elements} = ICONS[name]
  return createElement(
    'svg',
    {width: '1em', height: '1em', viewBox, fill: 'none', 'aria-hidden': true, style: {flexShrink: 0}, ...attrs},
    ...elements.map(([tag, props]) => createElement(tag, props)),
  )
}
`
    : ''
  const needsPathFor = uses.has('pathFor')
  const componentEntries = [...context.components.entries()]

  return `${fieldsImports.length ? `import {${fieldsImports.join(', ')}} from '@instance/fields/react'\n` : ''}${reactImports.length ? `import {${reactImports.join(', ')}} from 'react'\n` : ''}${uses.has('InstanceRuntime') ? "import {InstanceRuntime} from 'instance/react'\n" : ''}import './${typeName}.tailwind.css'
import styles from './${typeName}.module.css'
${kinds.has('richText') ? "\ntype RichTextValue = Parameters<typeof RichText>[0]['value']\n" : ''}${kinds.has('text') ? "\ntype LongTextValue = Parameters<typeof LongText>[0]['value']\n" : ''}
/** The shape \`${typeName}Projection\` returns. */
export type ${name}Value = {_key: string; _type: ${JSON.stringify(typeName)}; ${design.slots.map((slot) => slotType(slot, design)).join('; ')}}

export type ${name}Props = {
  block: ${name}Value
${needsPathFor ? '  /** Route for an internal link. Defaults to `/slug`. */\n  pathFor?: (target: InternalTarget) => string\n' : ''}${componentEntries.length ? `  components: {${componentEntries.map(([key]) => `${JSON.stringify(key)}?: ComponentType<Record<string, string>>`).join('; ')}}\n` : ''}}

/** Ejected from the Instance block "${title}". Same markup and CSS as the approved design. */
export function ${name}({block${needsPathFor ? PATH_FOR_DEFAULT : ''}${componentEntries.length ? ', components' : ''}}: ${name}Props) {
${componentEntries.map(([key, local]) => `  const ${local} = components[${JSON.stringify(key)}]\n`).join('')}${uses.has('useId') ? '  // Exclusive accordions group by name across the page: one name per rendered block.\n  const instance = useId()\n' : ''}  return ${uses.has('InstanceRuntime') ? `<>${uses.has('appearInView') ? `<noscript><style>{${JSON.stringify(NO_SCRIPT_APPEAR)}}</style></noscript>` : ''}<div className={styles.${typeName}}>${body}</div><InstanceRuntime /></>` : `<div className={styles.${typeName}}>${body}</div>`}
}
${iconTable}`
}
