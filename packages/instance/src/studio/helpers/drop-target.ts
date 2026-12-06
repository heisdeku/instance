import {findNode} from '#instance/core/helpers/find-node'
import {isContainer} from '#instance/core/helpers/is-container'
import {locate} from '#instance/core/helpers/locate'
import type {ContainerNode} from '#instance/core/types'
import type {Box} from '#instance/studio/helpers/viewport'

export const INSERT_DRAG_TYPE = 'application/x-instance-node-type'

export type FlowAxis = 'x' | 'y' | 'grid'

export type Drop = {parentId: string; index: number; container: Box; line: Box | null}

const EDGE = 8

export function dropIndex(siblings: Box[], axis: FlowAxis, point: {x: number; y: number}): number {
  if (axis === 'grid') {
    let nearest = 0
    let best = Number.POSITIVE_INFINITY
    siblings.forEach((box, index) => {
      const distance = Math.hypot(box.x + box.width / 2 - point.x, box.y + box.height / 2 - point.y)
      if (distance < best) {
        best = distance
        nearest = index
      }
    })
    const box = siblings[nearest]!
    return point.x > box.x + box.width / 2 ? nearest + 1 : nearest
  }
  if (axis === 'x') return siblings.filter((box) => box.x + box.width / 2 < point.x).length
  return siblings.filter((box) => box.y + box.height / 2 < point.y).length
}

export function findDrop({
  target,
  point,
  frame,
  root,
  dragged,
  boxOf,
}: {
  target: Element
  point: {x: number; y: number}
  frame: Element
  root: ContainerNode
  dragged: string | null
  boxOf: (element: Element) => Box
}): Drop | null {
  const firstElementOf = (id: string, within: Element = frame) =>
    within.querySelector<HTMLElement>(`[data-instance-node="${CSS.escape(id)}"]`)

  const element = target.closest<HTMLElement>('[data-instance-node]') ?? firstElementOf(root.id)!
  if (dragged && firstElementOf(dragged)?.contains(element)) return null

  const node = findNode(root, element.dataset.instanceNode!)!
  const box = boxOf(element)
  const nearEdge =
    Math.min(point.x - box.x, box.x + box.width - point.x, point.y - box.y, box.y + box.height - point.y) < EDGE

  if (isContainer(node) && (node.id === root.id || node.children.length === 0 || !nearEdge)) return into(node, element)
  const parent = locate(root, node.id)!.parent
  return into(parent, firstElementOf(parent.id)!)

  function into(container: ContainerNode, containerElement: HTMLElement): Drop {
    const style = getComputedStyle(containerElement)
    const flex = style.display.includes('flex')
    let axis: FlowAxis = 'y'
    if (style.display.includes('grid') || (flex && style.flexWrap === 'wrap')) axis = 'grid'
    else if (flex && style.flexDirection.startsWith('row')) axis = 'x'

    const shown = container.children.flatMap((child, index) => {
      const childElement = firstElementOf(child.id, containerElement)
      const childBox = childElement && boxOf(childElement)
      return childBox && (childBox.width > 0 || childBox.height > 0) ? [{index, box: childBox}] : []
    })
    const containerBox = boxOf(containerElement)
    if (shown.length === 0)
      return {parentId: container.id, index: container.children.length, container: containerBox, line: null}

    const at = dropIndex(
      shown.map((child) => child.box),
      axis,
      point,
    )
    const last = shown.at(-1)!
    const index = at < shown.length ? shown[at]!.index : last.index + 1
    const reference = shown[Math.min(at, shown.length - 1)]!.box
    if (axis === 'y') {
      const y = at < shown.length ? reference.y : reference.y + reference.height
      return {
        parentId: container.id,
        index,
        container: containerBox,
        line: {x: reference.x, y: y - 1, width: reference.width, height: 2},
      }
    }
    const x = at < shown.length ? reference.x : reference.x + reference.width
    return {
      parentId: container.id,
      index,
      container: containerBox,
      line: {x: x - 1, y: reference.y, width: 2, height: reference.height},
    }
  }
}
