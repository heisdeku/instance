import {BREAKPOINTS, type Breakpoint} from '#instance/core/types'
import type {Measured} from '#instance/studio/components/builder/selection-overlay'
import {type Box, fitWidth, type View} from '#instance/studio/helpers/viewport'

export const FRAME_GAP = 80
export const INSET = {top: 64, side: 48}
export const ZOOM_STEP = 1.25
export const DRAG_THRESHOLD = 4

export type Target = {id: string; frame: Breakpoint}

export function targetOf(element: Element | null): Target | null {
  const id = element?.closest<HTMLElement>('[data-instance-node]')?.dataset.instanceNode
  const frame = element?.closest<HTMLElement>('[data-instance-frame]')?.dataset.instanceFrame as Breakpoint | undefined
  return id && frame ? {id, frame} : null
}

export function frameIn(world: HTMLElement, frame: Breakpoint) {
  return world.querySelector<HTMLElement>(`[data-instance-frame="${frame}"]`)!
}

export function nodeIn(world: HTMLElement, {id, frame}: Target) {
  return frameIn(world, frame).querySelector<HTMLElement>(`[data-instance-node="${CSS.escape(id)}"]`)
}

export function boxIn(viewport: HTMLElement, element: Element): Box {
  const origin = viewport.getBoundingClientRect()
  const rect = element.getBoundingClientRect()
  return {x: rect.left - origin.left, y: rect.top - origin.top, width: rect.width, height: rect.height}
}

export function fitFrameView(world: HTMLElement, viewport: HTMLElement, frame: Breakpoint) {
  const element = frameIn(world, frame)
  return fitWidth({x: element.offsetLeft, y: 0, width: element.offsetWidth}, viewport.getBoundingClientRect(), INSET)
}

export function fitAllView(world: HTMLElement, viewport: HTMLElement) {
  return fitWidth({x: 0, y: 0, width: world.offsetWidth}, viewport.getBoundingClientRect(), INSET)
}

export function measure(
  world: HTMLElement,
  viewport: HTMLElement,
  {view, selectedId, breakpoint, hover}: {view: View; selectedId: string; breakpoint: Breakpoint; hover: Target | null},
): Measured {
  const shown = (box: Box) => box.width > 0 || box.height > 0
  const boxOf = (element: Element) => boxIn(viewport, element)

  const selection = BREAKPOINTS.flatMap((frame) => {
    const element = nodeIn(world, {id: selectedId, frame})
    const box = element && boxOf(element)
    return box && shown(box) ? [{frame, box}] : []
  })

  const activeElement = nodeIn(world, {id: selectedId, frame: breakpoint})
  let active: Measured['active'] = null
  if (activeElement && shown(boxOf(activeElement))) {
    const style = getComputedStyle(activeElement)
    const px = (value: string) => (Number.parseFloat(value) || 0) * view.zoom
    const box = boxOf(activeElement)
    active = {
      box,
      touchesFrameTop: Math.abs(box.y - boxOf(frameIn(world, breakpoint)).y) < 2,
      padding: {
        top: px(style.paddingTop),
        right: px(style.paddingRight),
        bottom: px(style.paddingBottom),
        left: px(style.paddingLeft),
      },
      margin: {
        top: px(style.marginTop),
        right: px(style.marginRight),
        bottom: px(style.marginBottom),
        left: px(style.marginLeft),
      },
    }
  }

  const hovered = hover && !(hover.id === selectedId && hover.frame === breakpoint) ? nodeIn(world, hover) : null
  return {hover: hovered ? boxOf(hovered) : null, selection, active}
}
