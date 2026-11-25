import {describe, expect, it} from 'vitest'
import {parseDesign} from '../src/core/parse'
import {emptyDesign, findNode} from '../src/core/tree'
import {editorReducer, initialState} from '../src/studio/builder/state'

describe('builder editor state', () => {
  it('adds nodes inside the selected box and after a selected leaf', () => {
    let state = initialState(emptyDesign())
    state = editorReducer(state, {type: 'add', nodeType: 'heading'})
    const headingId = state.selectedId
    state = editorReducer(state, {type: 'add', nodeType: 'text'})
    expect(state.design.root.children.map((n) => n.type)).toEqual(['heading', 'text'])
    expect(state.design.root.children[0]!.id).toBe(headingId)
  })

  it('undoes and redoes, and a new edit clears redo', () => {
    let state = initialState(emptyDesign())
    state = editorReducer(state, {type: 'add', nodeType: 'heading'})
    state = editorReducer(state, {type: 'undo'})
    expect(state.design.root.children).toHaveLength(0)
    expect(state.selectedId).toBe(state.design.root.id)
    state = editorReducer(state, {type: 'redo'})
    expect(state.design.root.children).toHaveLength(1)
    state = editorReducer(state, {type: 'undo'})
    state = editorReducer(state, {type: 'add', nodeType: 'divider'})
    expect(state.future).toHaveLength(0)
  })

  it('writes styles to the active breakpoint only, and clears them', () => {
    let state = initialState(emptyDesign())
    const id = state.design.root.id
    state = editorReducer(state, {type: 'breakpoint', breakpoint: 'lg'})
    state = editorReducer(state, {type: 'style', id, property: 'gap', value: {kind: 'raw', value: '40px'}})
    expect(state.design.root.style.lg).toEqual({gap: {kind: 'raw', value: '40px'}})
    expect(state.design.root.style.base?.gap).toEqual({kind: 'raw', value: '16px'})
    state = editorReducer(state, {type: 'style', id, property: 'gap', value: null})
    expect(state.design.root.style.lg).toEqual({})
  })

  it('indents into the previous box and outdents back', () => {
    let state = initialState(emptyDesign())
    state = editorReducer(state, {type: 'add', nodeType: 'box'})
    const boxId = state.selectedId
    state = editorReducer(state, {type: 'select', id: state.design.root.id})
    state = editorReducer(state, {type: 'add', nodeType: 'text'})
    const textId = state.selectedId
    state = editorReducer(state, {type: 'indent', id: textId})
    expect(findNode(state.design.root, boxId)).toMatchObject({children: [{id: textId}]})
    state = editorReducer(state, {type: 'outdent', id: textId})
    expect(state.design.root.children.map((n) => n.id)).toEqual([boxId, textId])
  })

  it('never removes or duplicates the root', () => {
    const state = initialState(emptyDesign())
    expect(editorReducer(state, {type: 'remove', id: state.design.root.id})).toBe(state)
    expect(editorReducer(state, {type: 'duplicate', id: state.design.root.id})).toBe(state)
  })

  it('produces designs that pass validation for every insertable node', () => {
    let state = initialState(emptyDesign())
    for (const nodeType of ['box', 'heading', 'text', 'image', 'button', 'divider'] as const) {
      state = editorReducer(state, {type: 'select', id: state.design.root.id})
      state = editorReducer(state, {type: 'add', nodeType})
    }
    expect(parseDesign(JSON.stringify(state.design)).ok).toBe(true)
  })
})
