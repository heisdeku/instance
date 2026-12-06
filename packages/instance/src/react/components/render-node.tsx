import {HeadingText, LongText, RichText} from '@instance/fields/react'
import type {CSSProperties, HTMLAttributes, ReactNode} from 'react'
import {disclosureMode} from '#instance/core/helpers/disclosure-mode'
import {firstPart} from '#instance/core/helpers/first-part'
import {nodeClass} from '#instance/core/helpers/node-class'
import {staggers} from '#instance/core/helpers/staggers'
import type {BlockNode, BoxNode, IconRef, PortableTextBlock, RepeaterNode, ScalarValue} from '#instance/core/types'
import {IconSvg} from '#instance/react/components/icon-svg'
import {ItemFragment} from '#instance/react/components/item-fragment'
import {visual} from '#instance/react/helpers/image'
import {link} from '#instance/react/helpers/link'
import {lookup} from '#instance/react/helpers/lookup'
import {iconValue, numberValue} from '#instance/react/helpers/scalar'
import {SR_ONLY} from '#instance/react/helpers/sr-only'
import {text} from '#instance/react/helpers/text'
import type {RenderContext, ValueScope} from '#instance/react/types'

type ItemAttributes = HTMLAttributes<HTMLElement> & Record<`data-${string}`, string | boolean | undefined>

function groupCount(node: BoxNode, scope: ValueScope): number {
  const part = firstPart(node)
  const found = part && lookup(scope, part.slot)
  return found?.value._type === 'instance.listValue' ? (found.value.items?.length ?? 0) : 0
}

function partAttributes(
  node: RepeaterNode,
  group: RenderContext['group'],
  index: number,
  count: number,
  first: boolean,
): ItemAttributes {
  switch (node.part) {
    case 'triggers':
      if (!first) return {}
      if (group?.kind === 'carousel')
        return {
          'data-instance-trigger': String(index),
          'data-active': index === 0 || undefined,
          role: 'button',
          tabIndex: 0,
          'aria-label': `Go to slide ${index + 1}`,
          'aria-current': index === 0,
        }
      return {
        'data-instance-trigger': String(index),
        'data-active': index === 0 || undefined,
        role: 'tab',
        tabIndex: index === 0 ? 0 : -1,
        'aria-selected': index === 0,
      }
    case 'panels':
      return {'data-instance-panel': String(index), role: 'tabpanel', hidden: index !== 0}
    case 'slides':
      return {
        'data-instance-slide': String(index),
        'data-active': index === 0 || undefined,
        role: 'group',
        'aria-roledescription': 'slide',
        'aria-label': `${index + 1} of ${count}`,
      }
    case undefined:
      return {}
  }
}

const painted = (icon: IconRef, context: RenderContext): IconRef =>
  icon.kind === 'upload' ? {kind: 'upload', url: context.masks[icon.url] ?? icon.url} : icon

const appearMode = (node: BlockNode) => {
  const appear = node.effects?.appear
  if (appear?.trigger !== 'inView') return undefined
  return appear.once ? 'once' : 'repeat'
}

const actionData = (node: BlockNode) => JSON.stringify(node.actions?.map(({trigger, action}) => ({trigger, ...action})))

const variantNames = (node: BoxNode) => node.variants?.map((variant) => variant.name).join(' ')

function tappable(node: BlockNode): boolean {
  if (!node.actions?.some((entry) => entry.trigger === 'tap')) return false
  if (node.type === 'button' || node.type === 'control') return false
  return !(node.type === 'box' && node.tag === 'summary')
}

const pad = (n: number) => String(n).padStart(2, '0')

export function renderNode(
  node: BlockNode,
  scope: ValueScope,
  context: RenderContext,
  item: ItemAttributes = {},
): ReactNode {
  const attrs = (path?: string) => {
    const base: ItemAttributes = {
      ...item,
      className: nodeClass(context.scope, node.id),
      'data-sanity': path && context.sanity ? context.sanity(path) : undefined,
      'data-instance-node': context.nodeIds ? node.id : undefined,
      'data-instance-appear': appearMode(node),
      'data-instance-ticker': node.effects?.ticker ? String(node.effects.ticker.speed) : undefined,
      'data-instance-id': context.targets.has(node.id) ? node.id : undefined,
      'data-instance-actions': node.actions?.length ? actionData(node) : undefined,
      'data-instance-variants': node.type === 'box' && node.variants?.length ? variantNames(node) : undefined,
      'data-instance-variant':
        node.type === 'box' && context.variantPreview?.id === node.id ? context.variantPreview.name : undefined,
    }
    if (tappable(node) && !item.role) {
      base.role = 'button'
      base.tabIndex = 0
    }
    return base
  }

  switch (node.type) {
    case 'box': {
      const Tag = node.tag
      const interaction = node.interaction
      if (node.overlay && !context.nodeIds) {
        const children = node.children.map((child) => renderNode(child, scope, context))
        if (node.overlay.kind === 'popover')
          return (
            <Tag key={node.id} {...attrs()} popover="auto" data-instance-overlay="popover">
              {children}
            </Tag>
          )
        return (
          <dialog
            key={node.id}
            {...attrs()}
            data-instance-overlay={node.overlay.kind}
            data-side={node.overlay.kind === 'drawer' ? node.overlay.side : undefined}
          >
            {children}
          </dialog>
        )
      }
      if (interaction?.kind === 'disclosure' && node.tag === 'details')
        return (
          <details
            key={node.id}
            {...attrs()}
            name={interaction.exclusive ? `${context.instance}${node.id}` : undefined}
            open={(interaction.openFirst && !context.itemIndex) || undefined}
            data-instance-disclosure={disclosureMode(interaction)}
          >
            {node.children.map((child) => renderNode(child, scope, context))}
          </details>
        )
      if (interaction?.kind === 'tabs' || interaction?.kind === 'carousel') {
        const inner = {...context, group: {kind: interaction.kind, count: groupCount(node, scope)}}
        return (
          <Tag
            key={node.id}
            {...attrs()}
            data-instance-group={interaction.kind}
            data-activate={interaction.kind === 'tabs' ? interaction.activateOn : undefined}
            data-loop={interaction.kind === 'carousel' ? String(interaction.loop) : undefined}
            data-autoplay={interaction.kind === 'carousel' ? String(interaction.autoplay) : undefined}
            aria-roledescription={interaction.kind === 'carousel' ? 'carousel' : undefined}
          >
            {node.children.map((child) => renderNode(child, scope, inner))}
          </Tag>
        )
      }
      return (
        <Tag key={node.id} {...attrs()}>
          {node.children.map((child) => renderNode(child, scope, context))}
        </Tag>
      )
    }
    case 'heading': {
      const resolved = text(node.text, scope)
      const Tag = resolved.level ?? (`h${node.level}` as const)
      if (node.text.kind === 'slot' && !resolved.text.trim())
        return context.nodeIds ? <Tag key={node.id} {...attrs()} /> : null
      return (
        <Tag
          key={node.id}
          {...attrs(resolved.path)}
          style={resolved.size ? {...item.style, fontSize: resolved.size.css} : item.style}
        >
          {resolved.heading ? <HeadingText value={resolved.heading} /> : resolved.text}
        </Tag>
      )
    }
    case 'text': {
      const resolved = text(node.text, scope)
      if (node.text.kind === 'slot' && !resolved.text.trim())
        return context.nodeIds ? <p key={node.id} {...attrs()} /> : null
      if (resolved.blocks)
        return <LongText key={node.id} {...attrs(resolved.path)} value={resolved.blocks} pathFor={context.pathFor} />
      return (
        <p key={node.id} {...attrs(resolved.path)}>
          {resolved.heading ? <HeadingText value={resolved.heading} /> : resolved.text}
        </p>
      )
    }
    case 'richText': {
      const found = lookup(scope, node.slot)
      const blocks: PortableTextBlock[] =
        found?.value._type === 'instance.richTextValue' && found.value.value ? found.value.value : []
      return (
        <div key={node.id} {...attrs(found && `${found.path}.value`)}>
          <RichText value={blocks} pathFor={context.pathFor} />
        </div>
      )
    }
    case 'image': {
      const resolved = visual(node.image, scope)
      if (!resolved.visual) return context.nodeIds ? <div key={node.id} {...attrs()} /> : null
      if (resolved.visual.kind === 'video') {
        const video = resolved.visual.video
        return (
          <video
            key={node.id}
            {...attrs(resolved.path)}
            src={video.src}
            poster={video.poster}
            muted={video.autoplay}
            loop={video.loop || video.autoplay}
            playsInline
            controls={!video.autoplay}
            preload={video.autoplay ? 'metadata' : 'none'}
            data-instance-autoplay={video.autoplay ? '' : undefined}
          >
            {video.captions ? <track kind="captions" src={video.captions} default /> : null}
          </video>
        )
      }
      const image = resolved.visual.image
      if (node.fillWithTextColor) {
        const {className, ...rest} = attrs(resolved.path)
        const shape = {
          ...rest,
          className: `${className} instance-text-fill`,
          style: {
            ...rest.style,
            '--instance-mask': `url(${JSON.stringify(context.masks[image.url] ?? image.url)})`,
          } as CSSProperties,
        }
        if (image.alt) return <span key={node.id} {...shape} role="img" aria-label={image.alt} />
        return <span key={node.id} {...shape} aria-hidden />
      }
      return (
        <img
          key={node.id}
          {...attrs(resolved.path)}
          src={image.url}
          alt={image.alt ?? ''}
          width={image.width}
          height={image.height}
          loading="lazy"
        />
      )
    }
    case 'button': {
      const resolved = link(node.link, scope, context.pathFor)
      if (!resolved.link) return context.nodeIds ? <span key={node.id} {...attrs()} /> : null
      return (
        <a
          key={node.id}
          {...attrs(resolved.path)}
          {...resolved.link.attributes}
          data-variant={context.variantPreview?.id === node.id ? context.variantPreview.name : resolved.link.variant}
        >
          {node.srOnlyLabel ? <span style={SR_ONLY}>{resolved.link.label}</span> : resolved.link.label}
          {node.icon ? <IconSvg icon={painted(node.icon, context)} /> : null}
        </a>
      )
    }
    case 'icon': {
      const resolved = iconValue(node.icon, scope)
      if (!resolved.icon) return context.nodeIds ? <span key={node.id} {...attrs()} /> : null
      return <IconSvg key={node.id} icon={painted(resolved.icon, context)} {...attrs(resolved.path)} />
    }
    case 'rating': {
      const resolved = numberValue(node.value, scope)
      if (resolved.value === undefined) return context.nodeIds ? <span key={node.id} {...attrs()} /> : null
      const value = Math.min(Math.max(resolved.value, 0), node.max)
      const {className, ...rest} = attrs(resolved.path)
      const stars = [...Array(node.max).keys()].map((position) => (
        <IconSvg key={position} icon={{kind: 'set', name: 'star'}} />
      ))
      return (
        <span
          key={node.id}
          {...rest}
          className={`${className} instance-rating`}
          role="img"
          aria-label={`Rated ${value} out of ${node.max}`}
        >
          <span>{stars}</span>
          <span style={{width: `${(value / node.max) * 100}%`}}>{stars}</span>
        </span>
      )
    }
    case 'divider':
      return <hr key={node.id} {...attrs()} />
    case 'repeater': {
      const Tag = node.tag
      const found = lookup(scope, node.slot)
      const items = found?.value._type === 'instance.listValue' ? (found.value.items ?? []) : []
      const own =
        node.part === 'triggers'
          ? {role: context.group?.kind === 'tabs' ? 'tablist' : undefined}
          : node.part === 'slides'
            ? {'data-instance-slides': ''}
            : {}
      const stagger = node.children.some(staggers)
      return (
        <Tag key={node.id} {...attrs()} {...own}>
          {items.map((entry, index) => {
            const itemScope: ValueScope = {
              values: entry.values ?? ([] as ScalarValue[]),
              parent: scope,
              basePath: `${found!.path}.items[_key=="${entry._key}"].values`,
            }
            return (
              <ItemFragment key={entry._key}>
                {node.children.map((child, position) =>
                  renderNode(
                    child,
                    itemScope,
                    {...context, itemIndex: index},
                    stagger
                      ? {
                          ...partAttributes(node, context.group, index, items.length, position === 0),
                          style: {'--instance-i': index} as CSSProperties,
                        }
                      : partAttributes(node, context.group, index, items.length, position === 0),
                  ),
                )}
              </ItemFragment>
            )
          })}
        </Tag>
      )
    }
    case 'control':
      return (
        <button key={node.id} {...attrs()} type="button" aria-label={node.label} data-instance-control={node.action}>
          {node.children.map((child) => renderNode(child, scope, context))}
        </button>
      )
    case 'counter':
      return (
        <span key={node.id} {...attrs()} data-instance-counter="" aria-hidden>
          {`01 / ${pad(context.group?.count ?? 0)}`}
        </span>
      )
    case 'component': {
      const Component = context.components[node.component]
      if (!Component)
        return context.nodeIds ? (
          <div key={node.id} {...attrs()}>
            Unknown component “{node.component}”
          </div>
        ) : null
      const props = Object.fromEntries(node.props.map((prop) => [prop.name, text(prop.value, scope).text]))
      return (
        <div key={node.id} {...attrs()}>
          <Component {...props} />
        </div>
      )
    }
  }
}
