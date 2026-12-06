import {useContext} from 'react'
import {useStore} from 'zustand'
import {EditorStoreContext} from '#instance/studio/components/editor-store-provider'
import type {EditorStore} from '#instance/studio/store/create-editor-store'

export function useEditorStore<Selected>(selector: (state: EditorStore) => Selected): Selected {
  const store = useContext(EditorStoreContext)
  if (!store) throw new Error('useEditorStore must be used inside the block editor')
  return useStore(store, selector)
}

export function useEditorStoreApi() {
  const store = useContext(EditorStoreContext)
  if (!store) throw new Error('useEditorStoreApi must be used inside the block editor')
  return store
}
