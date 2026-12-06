import {type DragEvent, type PointerEvent, type RefObject, useRef, useState} from 'react'
import type {BoxNode, Breakpoint, NodeType} from '#instance/core/types'
import {DRAG_THRESHOLD, type Target, targetOf} from '#instance/studio/components/builder/canvas-geometry'
import {type Drop, findDrop, INSERT_DRAG_TYPE} from '#instance/studio/helpers/drop-target'
import {NODE_LABELS} from '#instance/studio/helpers/labels'
import type {Box, View} from '#instance/studio/helpers/viewport'

type Press = {id: string; clientX: number; clientY: number; dragging: boolean; drop: Drop | null}

export function useCanvasPointer({
  root,
  view,
  setView,
  panning,
  screen,
  boxOf,
  onMove,
  onInsert,
}: {
  root: BoxNode
  view: View
  setView: (view: View) => void
  panning: boolean
  screen: () => DOMRect
  boxOf: (element: Element) => Box
  onMove: (id: string, parentId: string, index: number) => void
  onInsert: (type: NodeType, parentId: string, index: number, frame: Breakpoint) => void
}) {
  const [hover, setHover] = useState<Target | null>(null)
  const [pan, setPan] = useState<{clientX: number; clientY: number; view: View} | null>(null)
  const [drop, setDrop] = useState<Drop | null>(null)
  const [moving, setMoving] = useState<{id: string; x: number; y: number} | null>(null)
  const press = useRef<Press | null>(null)
  const swallowClick: RefObject<boolean> = useRef(false)

  const dropAt = (target: Element | null, clientX: number, clientY: number, dragged: string | null) => {
    const frame = target?.closest<HTMLElement>('[data-instance-frame]')
    if (!target || !frame) return null
    const origin = screen()
    const point = {x: clientX - origin.left, y: clientY - origin.top}
    const found = findDrop({target, point, frame, root, dragged, boxOf})
    return found && {drop: found, frame: frame.dataset.instanceFrame as Breakpoint}
  }

  const cancelMove = () => {
    press.current = null
    setMoving(null)
    setDrop(null)
  }

  const onPointerDown = (event: PointerEvent<HTMLDivElement>, focus: () => void) => {
    const target = event.target as Element
    if (target.closest('[data-instance-editor]')) return
    focus()
    if (event.button === 1 || (event.button === 0 && panning)) {
      event.preventDefault()
      event.currentTarget.setPointerCapture(event.pointerId)
      setPan({clientX: event.clientX, clientY: event.clientY, view})
      return
    }
    const pressed = targetOf(target)
    if (event.button === 0 && pressed && pressed.id !== root.id) {
      press.current = {id: pressed.id, clientX: event.clientX, clientY: event.clientY, dragging: false, drop: null}
    }
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (pan) {
      setView({
        ...pan.view,
        originX: pan.view.originX + event.clientX - pan.clientX,
        originY: pan.view.originY + event.clientY - pan.clientY,
      })
      return
    }
    const pressed = press.current
    if (pressed && !pressed.dragging) {
      if (Math.hypot(event.clientX - pressed.clientX, event.clientY - pressed.clientY) < DRAG_THRESHOLD) return
      pressed.dragging = true
      event.currentTarget.setPointerCapture(event.pointerId)
      setHover(null)
    }
    if (pressed) {
      const origin = screen()
      pressed.drop =
        dropAt(document.elementFromPoint(event.clientX, event.clientY), event.clientX, event.clientY, pressed.id)
          ?.drop ?? null
      setMoving({id: pressed.id, x: event.clientX - origin.left, y: event.clientY - origin.top})
      setDrop(pressed.drop)
      return
    }
    const next = targetOf(event.target as Element)
    setHover((current) => (current?.id === next?.id && current?.frame === next?.frame ? current : next))
  }

  const onPointerUp = (event: PointerEvent<HTMLDivElement>): string | null => {
    if (pan) {
      event.currentTarget.releasePointerCapture(event.pointerId)
      setPan(null)
      return null
    }
    const pressed = press.current
    let dragged: string | null = null
    if (pressed?.dragging) {
      event.currentTarget.releasePointerCapture(event.pointerId)
      if (pressed.drop) onMove(pressed.id, pressed.drop.parentId, pressed.drop.index)
      swallowClick.current = true
      dragged = pressed.id
    }
    cancelMove()
    return dragged
  }

  const onDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (!event.dataTransfer.types.includes(INSERT_DRAG_TYPE)) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'copy'
    setHover(null)
    setDrop(dropAt(event.target as Element, event.clientX, event.clientY, null)?.drop ?? null)
  }

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    const type = event.dataTransfer.getData(INSERT_DRAG_TYPE)
    if (!Object.hasOwn(NODE_LABELS, type)) return
    event.preventDefault()
    setDrop(null)
    const found = dropAt(event.target as Element, event.clientX, event.clientY, null)
    if (found) onInsert(type as NodeType, found.drop.parentId, found.drop.index, found.frame)
  }

  return {
    hover,
    setHover,
    pan,
    drop,
    setDrop,
    moving,
    dragging: () => press.current?.dragging === true,
    swallowClick,
    cancelMove,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onDragOver,
    onDrop,
  }
}
