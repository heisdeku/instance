import {describe, expect, it} from 'vitest'
import {emptyDesign} from '#instance/core/helpers/empty-design'
import {findNode} from '#instance/core/helpers/find-node'
import {parseDesign} from '#instance/core/helpers/parse-design'
import {createEditorStore} from '#instance/studio/store/create-editor-store'

describe('builder editor state', () => {
  it('adds nodes inside the selected box and after a selected leaf', () => {
    const store = createEditorStore(emptyDesign())
    store.getState().add('heading')
    const headingId = store.getState().selectedId
    store.getState().add('text')
    expect(store.getState().design.root.children.map((node) => node.type)).toEqual(['heading', 'text'])
    expect(store.getState().design.root.children[0]!.id).toBe(headingId)
  })

  it('undoes and redoes, and a new edit clears redo', () => {
    const store = createEditorStore(emptyDesign())
    store.getState().add('heading')
    store.getState().undo()
    expect(store.getState().design.root.children).toHaveLength(0)
    expect(store.getState().selectedId).toBe(store.getState().design.root.id)
    store.getState().redo()
    expect(store.getState().design.root.children).toHaveLength(1)
    store.getState().undo()
    store.getState().add('divider')
    expect(store.getState().future).toHaveLength(0)
  })

  it('writes styles to the active breakpoint only, and clears them', () => {
    const store = createEditorStore(emptyDesign())
    const id = store.getState().design.root.id
    store.getState().setBreakpoint('lg')
    store.getState().setStyle(id, 'gap', {kind: 'raw', value: '40px'})
    expect(store.getState().design.root.style.lg).toEqual({gap: {kind: 'raw', value: '40px'}})
    expect(store.getState().design.root.style.base?.gap).toEqual({kind: 'raw', value: '16px'})
    store.getState().setStyle(id, 'gap', null)
    expect(store.getState().design.root.style.lg).toEqual({})
  })

  it('indents into the previous box and outdents back', () => {
    const store = createEditorStore(emptyDesign())
    store.getState().add('box')
    const boxId = store.getState().selectedId
    store.getState().select(store.getState().design.root.id)
    store.getState().add('text')
    const textId = store.getState().selectedId
    store.getState().indent(textId)
    expect(findNode(store.getState().design.root, boxId)).toMatchObject({children: [{id: textId}]})
    store.getState().outdent(textId)
    expect(store.getState().design.root.children.map((node) => node.id)).toEqual([boxId, textId])
  })

  it('never removes or duplicates the root', () => {
    const store = createEditorStore(emptyDesign())
    const state = store.getState()
    state.remove(state.design.root.id)
    expect(store.getState()).toBe(state)
    state.duplicate(state.design.root.id)
    expect(store.getState()).toBe(state)
  })

  it('produces designs that pass validation for every insertable node', () => {
    const store = createEditorStore(emptyDesign())
    for (const nodeType of ['box', 'heading', 'text', 'image', 'button', 'divider'] as const) {
      store.getState().select(store.getState().design.root.id)
      store.getState().add(nodeType)
    }
    expect(parseDesign(JSON.stringify(store.getState().design)).ok).toBe(true)
  })
})

describe('editing a block with other people', () => {
  const twoHeadings = () => {
    const store = createEditorStore(emptyDesign())
    store.getState().add('heading')
    store.getState().select(store.getState().design.root.id)
    store.getState().add('text')
    const base = store.getState().design
    return {base, store: createEditorStore(base)}
  }

  it('keeps both people’s edits to different layers', () => {
    const {base, store} = twoHeadings()
    const [heading, text] = base.root.children
    store.getState().update(heading!.id, (node) => ({...node, name: 'Mine'}))
    const remote = {...base, root: {...base.root, children: [heading!, {...text!, name: 'Theirs'}]}}
    store.getState().receive(remote)
    expect(store.getState().design.root.children.map((node) => node.name)).toEqual(['Mine', 'Theirs'])
  })

  it('keeps a layer someone else added, and this editor’s edit wins on the same layer', () => {
    const {base, store} = twoHeadings()
    const [heading] = base.root.children
    store.getState().update(heading!.id, (node) => ({...node, name: 'Mine'}))
    const added = {...base.root.children[1]!, id: 'theirs'}
    const remote = {
      ...base,
      root: {...base.root, children: [{...heading!, name: 'Theirs'}, ...base.root.children.slice(1), added]},
    }
    store.getState().receive(remote)
    const children = store.getState().design.root.children
    expect(children.map((node) => node.id)).toEqual([...base.root.children.map((node) => node.id), 'theirs'])
    expect(children[0]!.name).toBe('Mine')
  })

  it('takes someone else’s design as is when this editor has nothing unsaved', () => {
    const {base, store} = twoHeadings()
    const remote = {...base, root: {...base.root, children: base.root.children.slice(1)}}
    store.getState().receive(remote)
    expect(store.getState().design).toEqual(remote)
    expect(store.getState().synced).toEqual(remote)
  })

  it('does not let undo bring back what someone else removed', () => {
    const {base, store} = twoHeadings()
    const [heading, text] = base.root.children
    store.getState().update(heading!.id, (node) => ({...node, name: 'Mine'}))
    store.getState().markSynced(store.getState().design)
    store
      .getState()
      .receive({...store.getState().design, root: {...base.root, children: [{...heading!, name: 'Mine'}]}})
    store.getState().undo()
    const children = store.getState().design.root.children
    expect(children.map((node) => node.id)).toEqual([heading!.id])
    expect(children[0]!.name).toBeUndefined()
    expect(findNode(store.getState().design.root, text!.id)).toBeUndefined()
  })

  it('puts a layer whose parent someone removed back at the top level', () => {
    const store = createEditorStore(emptyDesign())
    store.getState().add('box')
    const boxId = store.getState().selectedId
    const base = store.getState().design
    const local = createEditorStore(base)
    local.getState().select(boxId)
    local.getState().add('heading')
    const headingId = local.getState().selectedId
    local.getState().receive({...base, root: {...base.root, children: []}})
    expect(local.getState().design.root.children.map((node) => node.id)).toEqual([headingId])
    expect(parseDesign(JSON.stringify(local.getState().design)).ok).toBe(true)
  })
})
