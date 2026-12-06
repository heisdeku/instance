import type {InternalTarget} from '@instance/fields/react'
import {use, useId} from 'react'
import type {Breakpoints} from '#instance/core/breakpoints'
import {actionTargets} from '#instance/core/helpers/action-targets'
import {NO_SCRIPT_CSS} from '#instance/core/helpers/effects-css'
import {isContainer} from '#instance/core/helpers/is-container'
import type {BlockNode, Design, SlotValue} from '#instance/core/types'
import {shortHash} from '#instance/core/utils/short-hash'
import {InstanceRuntime} from '#instance/react/components/instance-runtime'
import {renderNode} from '#instance/react/components/render-node'
import {blockCss} from '#instance/react/helpers/block-css'
import {maskSources} from '#instance/react/helpers/mask-sources'
import {slugPath} from '#instance/react/helpers/slug-path'
import type {InstanceComponents, RenderContext} from '#instance/react/types'

export type DesignRendererProps = {
  design: Design
  scope: string
  values: SlotValue[]
  components: InstanceComponents
  breakpoints?: Breakpoints
  sanity?: (path: string) => string
  pathFor?: (target: InternalTarget) => string
  nodeIds?: boolean
  variantPreview?: {id: string; name: string}
  hoistStyles?: boolean
}

export function DesignRenderer({
  design,
  scope,
  values,
  components,
  breakpoints,
  sanity,
  pathFor = slugPath,
  nodeIds = false,
  variantPreview,
  hoistStyles = false,
}: DesignRendererProps) {
  const css = use(blockCss(design, scope, breakpoints))
  const masks = use(maskSources(design.root, values))
  const still = nodeIds
  const instance = useId()
  const interactive = needsRuntime(design.root, mediaSlots(design))
  const context: RenderContext = {
    scope,
    components,
    sanity,
    pathFor,
    nodeIds,
    variantPreview,
    masks,
    instance,
    targets: actionTargets(design.root),
  }
  return (
    <>
      {hoistStyles ? (
        <style href={`${scope}-${shortHash(css)}`} precedence="instance">
          {css}
        </style>
      ) : (
        <style>{css}</style>
      )}
      {!still && appearsInView(design.root) ? (
        <noscript>
          <style>{NO_SCRIPT_CSS(scope)}</style>
        </noscript>
      ) : null}
      <div className={scope} data-instance-block data-instance-still={still || undefined}>
        {renderNode(design.root, {values, parent: null, basePath: 'values'}, context)}
      </div>
      {interactive && !still ? <InstanceRuntime /> : null}
    </>
  )
}

function appearsInView(node: BlockNode): boolean {
  if (node.effects?.appear?.trigger === 'inView') return true
  return isContainer(node) && node.children.some(appearsInView)
}

function mediaSlots(design: Design): ReadonlySet<string> {
  const scalars = design.slots.flatMap((slot) => (slot.kind === 'list' ? slot.itemSlots : [slot]))
  return new Set(scalars.filter((slot) => slot.kind === 'media').map((slot) => slot.name))
}

function needsRuntime(node: BlockNode, media: ReadonlySet<string>): boolean {
  if (node.type === 'image' && node.image.kind === 'slot' && media.has(node.image.slot)) return true
  if (node.effects?.appear?.trigger === 'inView' || node.effects?.ticker) return true
  if (node.type === 'box' && node.interaction) return true
  if (node.actions?.length) return true
  return isContainer(node) && node.children.some((child) => needsRuntime(child, media))
}
