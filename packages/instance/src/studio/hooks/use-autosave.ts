import {useEffect, useState} from 'react'
import {useDocumentOperation} from 'sanity'
import {useStore} from 'zustand'
import type {StoreApi} from 'zustand/vanilla'
import {parseDesign} from '#instance/core/helpers/parse-design'
import {DEFINITION_TYPE} from '#instance/studio/schema-names'
import type {EditorStore} from '#instance/studio/store/create-editor-store'

export function useAutosave(id: string, store: StoreApi<EditorStore>, stored: string): boolean {
  const {patch} = useDocumentOperation(id, DEFINITION_TYPE)
  const design = useStore(store, (state) => state.design)
  const synced = useStore(store, (state) => state.synced)
  const [saved, setSaved] = useState(true)

  useEffect(() => {
    if (stored === JSON.stringify(store.getState().synced)) return
    const parsed = parseDesign(stored)
    if (parsed.ok) store.getState().receive(parsed.design)
  }, [stored, store])

  useEffect(() => {
    const json = JSON.stringify(design)
    if (json === JSON.stringify(synced)) {
      setSaved(true)
      return
    }
    setSaved(false)
    const timer = setTimeout(() => {
      patch.execute([{set: {design: json}}])
      store.getState().markSynced(design)
    }, 500)
    return () => clearTimeout(timer)
  }, [design, synced, patch, store])

  return saved
}
