import {createNode, duplicateNode, findNode, insertNode, isContainer, locate, moveNode, removeNode, updateNode} from '../../core/tree'
import type {BlockNode, Breakpoint, Design, NodeType, Slot, StyleProperty, StyleValue} from '../../core/types'

export type EditorState = {
  past: Design[]
  design: Design
  future: Design[]
  selectedId: string
  breakpoint: Breakpoint
}

export type EditorAction =
  | {type: 'select'; id: string}
  | {type: 'breakpoint'; breakpoint: Breakpoint}
  | {type: 'undo'}
  | {type: 'redo'}
  | {type: 'add'; nodeType: NodeType}
  | {type: 'remove'; id: string}
  | {type: 'duplicate'; id: string}
  | {type: 'move'; id: string; parentId: string; index: number}
  | {type: 'indent'; id: string}
  | {type: 'outdent'; id: string}
  | {type: 'update'; id: string; update: (node: BlockNode) => BlockNode}
  | {type: 'style'; id: string; property: StyleProperty; value: StyleValue | null}
  | {type: 'slots'; slots: Slot[]}

const HISTORY_LIMIT = 100

export function initialState(design: Design): EditorState {
  return {past: [], design, future: [], selectedId: design.root.id, breakpoint: 'base'}
}

export function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case 'select':
      return {...state, selectedId: action.id}
    case 'breakpoint':
      return {...state, breakpoint: action.breakpoint}
    case 'undo': {
      const previous = state.past.at(-1)
      if (!previous) return state
      return {...state, past: state.past.slice(0, -1), design: previous, future: [state.design, ...state.future], selectedId: keepSelection(previous, state.selectedId)}
    }
    case 'redo': {
      const [next, ...future] = state.future
      if (!next) return state
      return {...state, past: [...state.past, state.design], design: next, future, selectedId: keepSelection(next, state.selectedId)}
    }
    case 'add': {
      const node = createNode(action.nodeType)
      const root = state.design.root
      const selected = findNode(root, state.selectedId) ?? root
      // Add inside a selected container, otherwise right after the selected node.
      if (isContainer(selected)) {
        return commit(state, {...state.design, root: insertNode(root, selected.id, selected.children.length, node)}, node.id)
      }
      const location = locate(root, selected.id)!
      return commit(state, {...state.design, root: insertNode(root, location.parent.id, location.index + 1, node)}, node.id)
    }
    case 'remove': {
      if (action.id === state.design.root.id) return state
      const location = locate(state.design.root, action.id)
      return commit(state, {...state.design, root: removeNode(state.design.root, action.id)}, location?.parent.id ?? state.design.root.id)
    }
    case 'duplicate':
      if (action.id === state.design.root.id) return state
      return commit(state, {...state.design, root: duplicateNode(state.design.root, action.id)})
    case 'move':
      return commit(state, {...state.design, root: moveNode(state.design.root, action.id, action.parentId, action.index)})
    case 'indent': {
      // Move into the previous sibling when it can hold children.
      const location = locate(state.design.root, action.id)
      const previous = location && location.parent.children[location.index - 1]
      if (!previous || !isContainer(previous)) return state
      return commit(state, {...state.design, root: moveNode(state.design.root, action.id, previous.id, previous.children.length)})
    }
    case 'outdent': {
      const location = locate(state.design.root, action.id)
      if (!location || location.parent.id === state.design.root.id) return state
      const grandparent = locate(state.design.root, location.parent.id)!
      return commit(state, {...state.design, root: moveNode(state.design.root, action.id, grandparent.parent.id, grandparent.index + 1)})
    }
    case 'update':
      return commit(state, {...state.design, root: updateNode(state.design.root, action.id, action.update)})
    case 'style':
      return commit(state, {
        ...state.design,
        root: updateNode(state.design.root, action.id, (node) => {
          const props = {...node.style[state.breakpoint]}
          if (action.value) props[action.property] = action.value
          else delete props[action.property]
          return {...node, style: {...node.style, [state.breakpoint]: props}}
        }),
      })
    case 'slots':
      return commit(state, {...state.design, slots: action.slots})
  }
}

function commit(state: EditorState, design: Design, selectedId = state.selectedId): EditorState {
  if (design === state.design) return state
  return {
    ...state,
    past: [...state.past, state.design].slice(-HISTORY_LIMIT),
    design,
    future: [],
    selectedId,
  }
}

function keepSelection(design: Design, id: string): string {
  return findNode(design.root, id) ? id : design.root.id
}
