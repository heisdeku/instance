import {createContext, type ReactNode} from 'react'
import type {StoreApi} from 'zustand/vanilla'
import type {EditorStore} from '#instance/studio/store/create-editor-store'

export const EditorStoreContext = createContext<StoreApi<EditorStore> | null>(null)

export function EditorStoreProvider({store, children}: {store: StoreApi<EditorStore>; children: ReactNode}) {
  return <EditorStoreContext.Provider value={store}>{children}</EditorStoreContext.Provider>
}
