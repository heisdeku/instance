import {memo, type RefObject, Suspense} from 'react'
import type {Breakpoints} from '#instance/core/breakpoints'
import {BREAKPOINTS, type Breakpoint, type Design, type SlotValue} from '#instance/core/types'
import {DesignRenderer} from '#instance/react/components/design-renderer'
import type {InstanceComponents} from '#instance/react/types'
import {FRAME_GAP} from '#instance/studio/components/builder/canvas-geometry'
import {InlineTextEditor, type TextEdit} from '#instance/studio/components/builder/inline-text-editor'
import {FRAME_LABELS} from '#instance/studio/helpers/labels'
import {previewWidth} from '#instance/studio/helpers/preview-width'
import type {View} from '#instance/studio/helpers/viewport'

export function CanvasFrames({
  world,
  view,
  design,
  scope,
  values,
  components,
  breakpoints,
  breakpoint,
  variantPreview,
  editing,
  onFinishEdit,
  onPickFrame,
}: {
  world: RefObject<HTMLDivElement | null>
  view: View
  design: Design
  scope: string
  values: SlotValue[]
  components: InstanceComponents
  breakpoints: Breakpoints | undefined
  breakpoint: Breakpoint
  variantPreview: {id: string; name: string} | undefined
  editing: TextEdit | null
  onFinishEdit: (value: string | null) => void
  onPickFrame: (frame: Breakpoint) => void
}) {
  return (
    <div
      ref={world}
      className="absolute top-0 left-0 flex origin-top-left items-start"
      style={{gap: FRAME_GAP, transform: `translate(${view.originX}px, ${view.originY}px) scale(${view.zoom})`}}
    >
      {BREAKPOINTS.map((frame) => (
        <div key={frame} data-instance-frame={frame} className="relative">
          <button
            type="button"
            className="absolute bottom-full left-0 flex cursor-pointer items-baseline border-0 bg-transparent p-0 whitespace-nowrap"
            style={{gap: 6 / view.zoom, marginBottom: 8 / view.zoom}}
            onClick={(event) => {
              event.stopPropagation()
              onPickFrame(frame)
            }}
          >
            <span
              className={frame === breakpoint ? 'text-select' : 'text-muted hover:text-ink'}
              style={{fontSize: 12 / view.zoom, fontWeight: 500}}
            >
              {FRAME_LABELS[frame]}
            </span>
            <span className="font-mono text-faint" style={{fontSize: 11 / view.zoom}}>
              {previewWidth(frame, breakpoints)}
            </span>
          </button>
          <Frame
            design={design}
            scope={scope}
            values={values}
            components={components}
            breakpoints={breakpoints}
            width={previewWidth(frame, breakpoints)}
            variantPreview={variantPreview}
          />
          {editing?.frame === frame ? <InlineTextEditor edit={editing} onFinish={onFinishEdit} /> : null}
        </div>
      ))}
    </div>
  )
}

const Frame = memo(function Frame({
  design,
  scope,
  values,
  components,
  breakpoints,
  width,
  variantPreview,
}: {
  design: Design
  scope: string
  values: SlotValue[]
  components: InstanceComponents
  breakpoints: Breakpoints | undefined
  width: number
  variantPreview: {id: string; name: string} | undefined
}) {
  return (
    <div
      className="bg-white shadow-[0_1px_3px_rgb(19_20_27/0.12),0_0_0_1px_rgb(19_20_27/0.05)]"
      style={{width, colorScheme: 'light'}}
    >
      <Suspense fallback={<div style={{height: 240}} />}>
        <DesignRenderer
          design={design}
          scope={scope}
          values={values}
          components={components}
          breakpoints={breakpoints}
          nodeIds
          variantPreview={variantPreview}
        />
      </Suspense>
    </div>
  )
})
