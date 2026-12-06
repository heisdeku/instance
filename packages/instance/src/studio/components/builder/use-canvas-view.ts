import {type RefObject, useCallback, useEffect, useRef, useState} from 'react'
import {fitAllView, fitFrameView, frameIn, INSET, ZOOM_STEP} from '#instance/studio/components/builder/canvas-geometry'
import type {Measured} from '#instance/studio/components/builder/selection-overlay'
import {fitWidth, type View, zoomAt} from '#instance/studio/helpers/viewport'
import {useEditorStoreApi} from '#instance/studio/hooks/use-editor-store'

export function useCanvasView(world: RefObject<HTMLDivElement | null>) {
  const viewport = useRef<HTMLDivElement | null>(null)
  const [view, setView] = useState<View>({originX: 0, originY: 0, zoom: 1})
  const store = useEditorStoreApi()

  const viewportRef = useCallback(
    (element: HTMLDivElement | null) => {
      viewport.current = element
      if (element && world.current) setView(fitAllView(world.current, element))
    },
    [world],
  )

  useEffect(
    () =>
      store.subscribe((state, previous) => {
        if (state.breakpoint === previous.breakpoint || !world.current || !viewport.current) return
        const frame = frameIn(world.current, state.breakpoint).getBoundingClientRect()
        const visible = viewport.current.getBoundingClientRect()
        if (frame.right < visible.left || frame.left > visible.right)
          setView(fitFrameView(world.current, viewport.current, state.breakpoint))
      }),
    [store, world],
  )

  useEffect(() => {
    const element = viewport.current!
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      const lines = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : 1
      if (event.ctrlKey || event.metaKey) {
        const rect = element.getBoundingClientRect()
        const delta = Math.max(-30, Math.min(30, event.deltaY * lines))
        const point = {x: event.clientX - rect.left, y: event.clientY - rect.top}
        setView((current) => zoomAt(current, current.zoom * Math.exp(-delta * 0.01), point))
        return
      }
      setView((current) => ({
        ...current,
        originX: current.originX - event.deltaX * lines,
        originY: current.originY - event.deltaY * lines,
      }))
    }
    element.addEventListener('wheel', onWheel, {passive: false})
    return () => element.removeEventListener('wheel', onWheel)
  }, [])

  const screen = () => viewport.current!.getBoundingClientRect()
  const centre = () => ({x: screen().width / 2, y: screen().height / 2})

  return {
    view,
    setView,
    viewport,
    viewportRef,
    screen,
    fitAll: () => setView(fitAllView(world.current!, viewport.current!)),
    fitFrame: (frame: Parameters<typeof frameIn>[1]) => setView(fitFrameView(world.current!, viewport.current!, frame)),
    fitSelection: (active: Measured['active']) => {
      if (!active) return
      const {box} = active
      setView((current) =>
        fitWidth(
          {
            x: (box.x - current.originX) / current.zoom,
            y: (box.y - current.originY) / current.zoom,
            width: box.width / current.zoom,
          },
          screen(),
          INSET,
        ),
      )
    },
    zoomIn: () => setView((current) => zoomAt(current, current.zoom * ZOOM_STEP, centre())),
    zoomOut: () => setView((current) => zoomAt(current, current.zoom / ZOOM_STEP, centre())),
    zoomReset: () => setView((current) => zoomAt(current, 1, centre())),
  }
}
