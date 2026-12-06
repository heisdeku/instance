import {isContainer} from '#instance/core/helpers/is-container'
import type {BlockNode, BoxNode, Design, Slot} from '#instance/core/types'

type Entry = {node: BlockNode; parent: string | null; children: string[]}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

function pick<T>(base: T | undefined, local: T | undefined, remote: T | undefined): T | undefined {
  if (same(local, base)) return remote
  return local
}

function flatten(root: BoxNode): Map<string, Entry> {
  const entries = new Map<string, Entry>()
  const visit = (node: BlockNode, parent: string | null) => {
    const children = isContainer(node) ? node.children : []
    entries.set(node.id, {
      node: isContainer(node) ? {...node, children: []} : node,
      parent,
      children: children.map((child) => child.id),
    })
    for (const child of children) visit(child, node.id)
  }
  visit(root, null)
  return entries
}

function mergeOrder(base: string[] = [], local: string[] = [], remote: string[] = []): string[] {
  const order = same(local, base) ? remote : local
  return [...new Set([...order, ...remote, ...local])]
}

function mergeTree(base: BoxNode, local: BoxNode, remote: BoxNode): BoxNode {
  const [b, l, r] = [flatten(base), flatten(local), flatten(remote)]
  const merged = new Map<string, Entry>()
  for (const id of new Set([...b.keys(), ...l.keys(), ...r.keys()])) {
    const node = pick(b.get(id)?.node, l.get(id)?.node, r.get(id)?.node)
    if (!node) continue
    const parent = pick(b.get(id)?.parent, l.get(id)?.parent, r.get(id)?.parent) ?? null
    merged.set(id, {node, parent, children: mergeOrder(b.get(id)?.children, l.get(id)?.children, r.get(id)?.children)})
  }

  const visited = new Set<string>()
  const build = (id: string): BlockNode => {
    visited.add(id)
    const {node, children} = merged.get(id)!
    if (!isContainer(node)) return node
    const kids = [...children, ...merged.keys()].filter(
      (child, index, all) => all.indexOf(child) === index && !visited.has(child) && merged.get(child)?.parent === id,
    )
    for (const kid of kids) visited.add(kid)
    return {...node, children: kids.map(build)}
  }

  const root = build(local.id) as BoxNode
  const stranded = [...merged.keys()].filter((id) => !visited.has(id))
  for (const id of stranded) visited.add(id)
  return {...root, children: [...root.children, ...stranded.map(build)]}
}

function mergeSlots(base: Slot[], local: Slot[], remote: Slot[]): Slot[] {
  const byKey = (slots: Slot[]) => new Map(slots.map((slot) => [slot._key, slot]))
  const [b, l, r] = [byKey(base), byKey(local), byKey(remote)]
  const order = mergeOrder(
    base.map((slot) => slot._key),
    local.map((slot) => slot._key),
    remote.map((slot) => slot._key),
  )
  return order.flatMap((key) => pick(b.get(key), l.get(key), r.get(key)) ?? [])
}

export function mergeDesigns(base: Design, local: Design, remote: Design): Design {
  return {
    version: local.version,
    root: mergeTree(base.root, local.root, remote.root),
    slots: mergeSlots(base.slots, local.slots, remote.slots),
  }
}
