import type {InternalTarget} from '@instance/fields/react'
import type {ReactNode} from 'react'
import {type Breakpoints, DEFAULT_BREAKPOINTS} from '#instance/core/breakpoints'
import {parseDesign} from '#instance/core/helpers/parse-design'
import {scopeFor} from '#instance/core/helpers/scope-for'
import type {SlotValue} from '#instance/core/types'
import {DesignRenderer} from '#instance/react/components/design-renderer'
import {Notice} from '#instance/react/components/notice'
import type {InstanceComponents} from '#instance/react/types'

export type InstanceBlockData = {
  _key: string
  _type: 'instance.block'
  definition: {
    _id: string
    title?: string | null
    approvedDesign?: string | null
    approvedVersion?: number | null
  } | null
  values?: SlotValue[] | null
  anchorId?: string | null
  hidden?: boolean | null
  hideOnMobile?: boolean | null
  hideOnDesktop?: boolean | null
}

export type InstanceBlockProps = {
  block: InstanceBlockData
  components?: InstanceComponents
  breakpoints?: Breakpoints
  sanity?: (path: string) => string
  pathFor?: (target: InternalTarget) => string
  draft?: boolean
}

const NO_COMPONENTS: InstanceComponents = {}

export function InstanceBlock({
  block,
  components = NO_COMPONENTS,
  breakpoints,
  sanity,
  pathFor,
  draft = false,
}: InstanceBlockProps) {
  const definition = block.definition
  if (block.hidden) return null
  if (!definition?.approvedDesign) {
    return draft ? <Notice>This block has no approved design yet.</Notice> : null
  }
  const parsed = parseDesign(definition.approvedDesign)
  if (!parsed.ok) {
    if (!draft) return null
    return (
      <Notice>
        The design for “{definition.title}” is invalid: {parsed.issues[0]?.message}
      </Notice>
    )
  }
  const rendered = (
    <DesignRenderer
      design={parsed.design}
      scope={scopeFor(definition._id, String(definition.approvedVersion ?? 0))}
      values={block.values ?? []}
      components={components}
      breakpoints={breakpoints}
      sanity={sanity}
      pathFor={pathFor}
      hoistStyles
    />
  )
  return (
    <BlockOptions block={block} desktop={breakpoints?.lg ?? DEFAULT_BREAKPOINTS.lg}>
      {rendered}
    </BlockOptions>
  )
}

function BlockOptions({block, desktop, children}: {block: InstanceBlockData; desktop: number; children: ReactNode}) {
  const hide = [block.hideOnMobile && 'mobile', block.hideOnDesktop && 'desktop'].filter(Boolean).join(' ')
  if (!block.anchorId && !hide) return children
  return (
    <div id={block.anchorId ?? undefined} data-instance-hide={hide || undefined}>
      {hide ? (
        <style href={`instance-visibility-${desktop}`} precedence="instance">
          {`@media (width < ${desktop}px){[data-instance-hide~=mobile]{display:none}}@media (width >= ${desktop}px){[data-instance-hide~=desktop]{display:none}}`}
        </style>
      ) : null}
      {children}
    </div>
  )
}

export type {Breakpoints} from '#instance/core/breakpoints'
export type {SlotValue} from '#instance/core/types'
export {InstanceRuntime} from '#instance/react/components/instance-runtime'
export type {InstanceComponents} from '#instance/react/types'
