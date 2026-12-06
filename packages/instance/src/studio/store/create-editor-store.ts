import {createStore, type StoreApi} from 'zustand/vanilla'
import {createNode} from '#instance/core/helpers/create-node'
import {duplicateNode} from '#instance/core/helpers/duplicate-node'
import {findNode} from '#instance/core/helpers/find-node'
import {insertNode} from '#instance/core/helpers/insert-node'
import {isContainer} from '#instance/core/helpers/is-container'
import {locate} from '#instance/core/helpers/locate'
import {mergeDesigns} from '#instance/core/helpers/merge-designs'
import {moveNode} from '#instance/core/helpers/move-node'
import {removeNode} from '#instance/core/helpers/remove-node'
import {updateNode} from '#instance/core/helpers/update-node'
import type {
  BlockNode,
  Breakpoint,
  ComponentNode,
  Design,
  NodeStyle,
  NodeType,
  Slot,
  StyleProperty,
  StyleState,
  StyleValue,
} from '#instance/core/types'
import {type EditorState, editorStateSchema} from '#instance/studio/store/editor-state'

const HISTORY_LIMIT = 100

const sameDesign = (a: Design, b: Design) => JSON.stringify(a) === JSON.stringify(b)

export type EditorStore = EditorState & {
  select: (id: string) => void
  setBreakpoint: (breakpoint: Breakpoint) => void
  setVariantTarget: (variantKey: string | null) => void
  undo: () => void
  redo: () => void
  markSynced: (design: Design) => void
  receive: (remote: Design) => void
  add: (nodeType: NodeType) => void
  addComponent: (component: string) => void
  insert: (nodeType: NodeType, parentId: string, index: number) => void
  remove: (id: string) => void
  duplicate: (id: string) => void
  move: (id: string, parentId: string, index: number) => void
  indent: (id: string) => void
  outdent: (id: string) => void
  update: (id: string, update: (node: BlockNode) => BlockNode) => void
  setSlots: (slots: Slot[]) => void
  setStyle: (id: string, property: StyleProperty, value: StyleValue | null) => void
  setStyles: (id: string, values: Partial<Record<StyleProperty, StyleValue | null>>) => void
  setStateStyle: (id: string, state: StyleState, property: StyleProperty, value: StyleValue | null) => void
  setStateTarget: (target: {box: string; variant: string} | null) => void
}

export function createEditorStore(design: Design): StoreApi<EditorStore> {
  const initial = editorStateSchema.parse({
    past: [],
    design,
    synced: design,
    future: [],
    selectedId: design.root.id,
    breakpoint: 'base',
    variantTarget: null,
    stateTarget: null,
  })

  return createStore<EditorStore>((set, get) => {
    const kept = (next: Design, id: string) => (findNode(next.root, id) ? id : next.root.id)

    const commit = (next: Design, selectedId = get().selectedId) => {
      const state = get()
      if (next === state.design) return
      set({
        past: [...state.past, state.design].slice(-HISTORY_LIMIT),
        design: next,
        future: [],
        selectedId,
      })
    }

    const addNode = (node: BlockNode) => {
      const state = get()
      const root = state.design.root
      const selected = findNode(root, state.selectedId) ?? root
      if (isContainer(selected)) {
        commit({...state.design, root: insertNode(root, selected.id, selected.children.length, node)}, node.id)
        return
      }
      const location = locate(root, selected.id)!
      commit({...state.design, root: insertNode(root, location.parent.id, location.index + 1, node)}, node.id)
    }

    return {
      ...initial,
      select: (id) => set({selectedId: id, variantTarget: null}),
      setVariantTarget: (variantTarget) => set({variantTarget}),
      setStateTarget: (stateTarget) => set({stateTarget}),
      setBreakpoint: (breakpoint) => set({breakpoint}),
      undo: () => {
        const state = get()
        const previous = state.past.at(-1)
        if (!previous) return
        set({
          past: state.past.slice(0, -1),
          design: previous,
          future: [state.design, ...state.future],
          selectedId: kept(previous, state.selectedId),
        })
      },
      redo: () => {
        const state = get()
        const [next, ...future] = state.future
        if (!next) return
        set({
          past: [...state.past, state.design],
          design: next,
          future,
          selectedId: kept(next, state.selectedId),
        })
      },
      markSynced: (synced) => set({synced}),
      receive: (remote) => {
        const state = get()
        if (sameDesign(remote, state.synced)) return
        const design = mergeDesigns(state.synced, state.design, remote)
        const rebase = (entry: Design) => mergeDesigns(state.design, entry, design)
        set({
          synced: remote,
          design,
          past: state.past.map(rebase),
          future: state.future.map(rebase),
          selectedId: kept(design, state.selectedId),
        })
      },
      add: (nodeType) => addNode(createNode(nodeType)),
      addComponent: (component) => addNode({...(createNode('component') as ComponentNode), component}),
      insert: (nodeType, parentId, index) => {
        const state = get()
        const node = createNode(nodeType)
        commit({...state.design, root: insertNode(state.design.root, parentId, index, node)}, node.id)
      },
      remove: (id) => {
        const state = get()
        if (id === state.design.root.id) return
        const location = locate(state.design.root, id)
        commit({...state.design, root: removeNode(state.design.root, id)}, location?.parent.id ?? state.design.root.id)
      },
      duplicate: (id) => {
        const state = get()
        if (id === state.design.root.id) return
        commit({...state.design, root: duplicateNode(state.design.root, id)})
      },
      move: (id, parentId, index) => {
        const state = get()
        commit({...state.design, root: moveNode(state.design.root, id, parentId, index)})
      },
      indent: (id) => {
        const state = get()
        const location = locate(state.design.root, id)
        const previous = location?.parent.children[location.index - 1]
        if (!previous || !isContainer(previous)) return
        commit({...state.design, root: moveNode(state.design.root, id, previous.id, previous.children.length)})
      },
      outdent: (id) => {
        const state = get()
        const location = locate(state.design.root, id)
        if (!location || location.parent.id === state.design.root.id) return
        const grandparent = locate(state.design.root, location.parent.id)!
        commit({...state.design, root: moveNode(state.design.root, id, grandparent.parent.id, grandparent.index + 1)})
      },
      update: (id, update) => {
        const state = get()
        commit({...state.design, root: updateNode(state.design.root, id, update)})
      },
      setSlots: (slots) => {
        const state = get()
        commit({...state.design, slots})
      },
      setStyle: (id, property, value) => get().setStyles(id, {[property]: value}),
      setStateStyle: (id, styleState, property, value) => {
        const state = get()
        commit({
          ...state.design,
          root: updateNode(state.design.root, id, (node) => {
            const props = {...node.states?.[styleState]}
            if (value) props[property] = value
            else delete props[property]
            return {...node, states: {...node.states, [styleState]: props}}
          }),
        })
      },
      setStyles: (id, values) => {
        const state = get()
        const target = state.stateTarget
        const box = target ? findNode(state.design.root, target.box) : undefined
        if (target && box?.type === 'box' && findNode(box, id)) {
          commit({
            ...state.design,
            root: updateNode(state.design.root, box.id, (node) => {
              if (node.type !== 'box') return node
              const variants = node.variants?.map((variant) => {
                if (variant.name !== target.variant) return variant
                const style: NodeStyle = {...variant.overrides[id]}
                const props = {...style[state.breakpoint]}
                for (const [property, value] of Object.entries(values) as [StyleProperty, StyleValue | null][]) {
                  if (value) props[property] = value
                  else delete props[property]
                }
                return {...variant, overrides: {...variant.overrides, [id]: {...style, [state.breakpoint]: props}}}
              })
              return {...node, variants}
            }),
          })
          return
        }
        commit({
          ...state.design,
          root: updateNode(state.design.root, id, (node) => {
            const withValues = (style: NodeStyle): NodeStyle => {
              const props = {...style[state.breakpoint]}
              for (const [property, value] of Object.entries(values) as [StyleProperty, StyleValue | null][]) {
                if (value) props[property] = value
                else delete props[property]
              }
              return {...style, [state.breakpoint]: props}
            }
            if (node.type === 'button' && state.variantTarget && !state.stateTarget) {
              const variants = node.variants.map((variant) =>
                variant._key === state.variantTarget ? {...variant, style: withValues(variant.style)} : variant,
              )
              return {...node, variants}
            }
            return {...node, style: withValues(node.style)}
          }),
        })
      },
    }
  })
}
