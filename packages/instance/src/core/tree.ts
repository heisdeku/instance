import {DESIGN_VERSION, type BlockNode, type ContainerNode, type Design, type NodeType} from './types'

export function newNodeId(): string {
  return Math.random().toString(36).slice(2, 10)
}

export function emptyDesign(): Design {
  return {
    version: DESIGN_VERSION,
    root: {
      id: newNodeId(),
      name: 'Block',
      type: 'box',
      tag: 'section',
      style: {
        base: {
          display: {kind: 'raw', value: 'flex'},
          flexDirection: {kind: 'raw', value: 'column'},
          gap: {kind: 'raw', value: '16px'},
          paddingTop: {kind: 'raw', value: '48px'},
          paddingBottom: {kind: 'raw', value: '48px'},
          paddingLeft: {kind: 'raw', value: '16px'},
          paddingRight: {kind: 'raw', value: '16px'},
        },
      },
      children: [],
    },
    slots: [],
  }
}

/** A sensible starting node for each type the builder can insert. */
export function createNode(type: NodeType): BlockNode {
  const base = {id: newNodeId(), style: {}}
  switch (type) {
    case 'box':
      return {
        ...base,
        type,
        tag: 'div',
        style: {base: {display: {kind: 'raw', value: 'flex'}, flexDirection: {kind: 'raw', value: 'column'}, gap: {kind: 'raw', value: '12px'}}},
        children: [],
      }
    case 'heading':
      return {...base, type, level: 2, text: {kind: 'static', value: 'Heading'}}
    case 'text':
      return {...base, type, text: {kind: 'static', value: 'Some text that explains the section.'}}
    case 'richText':
      return {...base, type, slot: ''}
    case 'image':
      return {
        ...base,
        type,
        image: {kind: 'static', value: {url: 'https://placehold.co/1200x800/png', alt: ''}},
        style: {base: {width: {kind: 'raw', value: '100%'}}},
      }
    case 'button':
      return {
        ...base,
        type,
        link: {kind: 'static', value: {label: 'Learn more', href: '#'}},
        style: {
          base: {
            display: {kind: 'raw', value: 'inline-block'},
            paddingTop: {kind: 'raw', value: '12px'},
            paddingBottom: {kind: 'raw', value: '12px'},
            paddingLeft: {kind: 'raw', value: '20px'},
            paddingRight: {kind: 'raw', value: '20px'},
            backgroundColor: {kind: 'raw', value: '#111111'},
            color: {kind: 'raw', value: '#ffffff'},
            borderRadius: {kind: 'raw', value: '6px'},
          },
        },
      }
    case 'divider':
      return {...base, type, style: {base: {borderWidth: {kind: 'raw', value: '1px 0 0'}, borderStyle: {kind: 'raw', value: 'solid'}, borderColor: {kind: 'raw', value: '#dddddd'}}}}
    case 'repeater':
      return {
        ...base,
        type,
        slot: '',
        tag: 'div',
        style: {base: {display: {kind: 'raw', value: 'grid'}, gap: {kind: 'raw', value: '16px'}}},
        children: [],
      }
    case 'component':
      return {...base, type, component: '', props: []}
  }
}

export function isContainer(node: BlockNode): node is ContainerNode {
  return node.type === 'box' || node.type === 'repeater'
}

export function findNode(root: BlockNode, id: string): BlockNode | undefined {
  if (root.id === id) return root
  if (!isContainer(root)) return undefined
  for (const child of root.children) {
    const found = findNode(child, id)
    if (found) return found
  }
  return undefined
}

export type NodeLocation = {parent: ContainerNode; index: number}

export function locate(root: ContainerNode, id: string): NodeLocation | undefined {
  const index = root.children.findIndex((child) => child.id === id)
  if (index !== -1) return {parent: root, index}
  for (const child of root.children) {
    if (!isContainer(child)) continue
    const found = locate(child, id)
    if (found) return found
  }
  return undefined
}

/** Returns a new tree with `fn` applied to the node with `id`. Nodes off that path are reused. */
export function updateNode(root: Design['root'], id: string, fn: (node: BlockNode) => BlockNode): Design['root'] {
  return mapTree(root, id, fn) as Design['root']
}

function mapTree(node: BlockNode, id: string, fn: (node: BlockNode) => BlockNode): BlockNode {
  if (node.id === id) return fn(node)
  if (!isContainer(node)) return node
  let changed = false
  const children = node.children.map((child) => {
    const next = mapTree(child, id, fn)
    if (next !== child) changed = true
    return next
  })
  return changed ? {...node, children} : node
}

export function removeNode(root: Design['root'], id: string): Design['root'] {
  const location = locate(root, id)
  if (!location) return root
  return updateNode(root, location.parent.id, (parent) => ({
    ...(parent as ContainerNode),
    children: (parent as ContainerNode).children.filter((child) => child.id !== id),
  }))
}

/** Inserts `node` into the container `parentId` at `index` (clamped to the end). */
export function insertNode(root: Design['root'], parentId: string, index: number, node: BlockNode): Design['root'] {
  return updateNode(root, parentId, (parent) => {
    if (!isContainer(parent)) throw new Error(`Node ${parentId} cannot have children`)
    const children = [...parent.children]
    children.splice(Math.min(index, children.length), 0, node)
    return {...parent, children}
  })
}

/** Moves a node to a new parent and index. Refuses to move a node into its own subtree. */
export function moveNode(root: Design['root'], id: string, parentId: string, index: number): Design['root'] {
  const node = findNode(root, id)
  if (!node || id === root.id) return root
  if (findNode(node, parentId)) return root
  const from = locate(root, id)
  if (!from) return root
  const adjusted = from.parent.id === parentId && from.index < index ? index - 1 : index
  return insertNode(removeNode(root, id), parentId, adjusted, node)
}

export function duplicateNode(root: Design['root'], id: string): Design['root'] {
  const location = locate(root, id)
  const node = findNode(root, id)
  if (!location || !node) return root
  return insertNode(root, location.parent.id, location.index + 1, withFreshIds(node))
}

function withFreshIds(node: BlockNode): BlockNode {
  const copy = {...node, id: newNodeId()}
  if (copy.type === 'box' || copy.type === 'repeater') copy.children = copy.children.map(withFreshIds)
  return copy
}

/** Slot names a node reads, used to warn about bindings to slots that no longer exist. */
export function slotsUsedBy(node: BlockNode): string[] {
  switch (node.type) {
    case 'heading':
    case 'text':
      return node.text.kind === 'slot' ? [node.text.slot] : []
    case 'image':
      return node.image.kind === 'slot' ? [node.image.slot] : []
    case 'button':
      return node.link.kind === 'slot' ? [node.link.slot] : []
    case 'richText':
    case 'repeater':
      return node.slot ? [node.slot] : []
    case 'component':
      return node.props.flatMap((p) => (p.value.kind === 'slot' ? [p.value.slot] : []))
    case 'box':
    case 'divider':
      return []
  }
}
