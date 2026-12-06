export type Box = {x: number; y: number; width: number; height: number}
export type Edges = {top: number; right: number; bottom: number; left: number}

export type View = {originX: number; originY: number; zoom: number}

export const MIN_ZOOM = 0.05
export const MAX_ZOOM = 4

export function clampZoom(zoom: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom))
}

export function zoomAt(view: View, zoom: number, point: {x: number; y: number}): View {
  const next = clampZoom(zoom)
  const ratio = next / view.zoom
  return {
    originX: point.x - (point.x - view.originX) * ratio,
    originY: point.y - (point.y - view.originY) * ratio,
    zoom: next,
  }
}

export function fitWidth(
  span: {x: number; y: number; width: number},
  screen: {width: number},
  inset: {top: number; side: number},
): View {
  const zoom = clampZoom(Math.min(1, (screen.width - inset.side * 2) / span.width))
  return {originX: (screen.width - span.width * zoom) / 2 - span.x * zoom, originY: inset.top - span.y * zoom, zoom}
}
