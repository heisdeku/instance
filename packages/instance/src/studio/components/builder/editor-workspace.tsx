import {useEffect, useRef, useState} from 'react'
import {useStore} from 'zustand'
import {findNode} from '#instance/core/helpers/find-node'
import {parseDesign} from '#instance/core/helpers/parse-design'
import {scopeFor} from '#instance/core/helpers/scope-for'
import type {Design} from '#instance/core/types'
import {Canvas} from '#instance/studio/components/builder/canvas'
import {Collaborators} from '#instance/studio/components/builder/collaborators'
import {LeftPanel} from '#instance/studio/components/builder/left-panel'
import {enterPreviewFullscreen, PreviewOverlay} from '#instance/studio/components/builder/preview-overlay'
import {type PanelSize, ResizeHandle} from '#instance/studio/components/builder/resize-handle'
import {RightPanel} from '#instance/studio/components/builder/right-panel'
import {EditorStoreProvider} from '#instance/studio/components/editor-store-provider'
import {Note} from '#instance/studio/components/ui/note'
import {useAutosave} from '#instance/studio/hooks/use-autosave'
import {useBuilderPresence} from '#instance/studio/hooks/use-builder-presence'
import {REVIEW_STATUSES} from '#instance/studio/schema/schema'
import {createEditorStore} from '#instance/studio/store/create-editor-store'
import type {EditorDocument} from '#instance/studio/types'

const LEFT = {min: 200, max: 400, initial: 240}
const RIGHT = {min: 260, max: 460, initial: 294}
const WIDTHS_KEY = 'instance.panel-widths'

function storedWidths(): {left: number; right: number} {
  try {
    const stored = JSON.parse(localStorage.getItem(WIDTHS_KEY) ?? 'null') as {left: number; right: number} | null
    if (stored && Number.isFinite(stored.left) && Number.isFinite(stored.right)) return stored
  } catch {}
  return {left: LEFT.initial, right: RIGHT.initial}
}

export function EditorWorkspace({
  id,
  doc,
  hasDraft,
  stored,
  initial,
}: {
  id: string
  doc: EditorDocument
  hasDraft: boolean
  stored: string
  initial: Design
}) {
  const [store] = useState(() => createEditorStore(initial))
  const state = useStore(store)
  const [previewing, setPreviewing] = useState(false)
  const saved = useAutosave(id, store, stored)
  const others = useBuilderPresence(id, state.selectedId)
  const [widths, setWidths] = useState(storedWidths)
  const left: PanelSize = {...LEFT, width: Math.min(LEFT.max, Math.max(LEFT.min, widths.left))}
  const right: PanelSize = {...RIGHT, width: Math.min(RIGHT.max, Math.max(RIGHT.min, widths.right))}

  useEffect(() => {
    try {
      localStorage.setItem(WIDTHS_KEY, JSON.stringify(widths))
    } catch {}
  }, [widths])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'z') return
      if ((event.target as HTMLElement).closest('input, textarea, select, [role="listbox"]')) return
      event.preventDefault()
      const {undo, redo} = store.getState()
      if (event.shiftKey) redo()
      else undo()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [store])

  const workspace = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = workspace.current!
    const onContextMenu = (event: MouseEvent) => {
      if (!(event.target as Element).closest('input, textarea, [contenteditable]')) event.preventDefault()
    }
    element.addEventListener('contextmenu', onContextMenu)
    return () => element.removeEventListener('contextmenu', onContextMenu)
  }, [])

  const selected = findNode(state.design.root, state.selectedId) ?? state.design.root
  const check = parseDesign(JSON.stringify(state.design))
  const reviewStatus = doc.review?.status ?? 'draft'
  const status = reviewStatus === 'approved' && hasDraft ? 'draft' : reviewStatus
  const scope = scopeFor(id, 'builder')

  return (
    <EditorStoreProvider store={store}>
      <div
        ref={workspace}
        className="grid h-full min-h-0 bg-well font-sans text-ink antialiased"
        style={{gridTemplateColumns: `${left.width}px minmax(0,1fr) ${right.width}px`}}
      >
        <LeftPanel
          title={doc.title || 'Untitled block'}
          root={state.design.root}
          selectedId={state.selectedId}
          slots={state.design.slots}
        />

        <main className="relative min-h-0 min-w-0">
          <ResizeHandle
            edge="left"
            label="Resize layers panel"
            size={left}
            onResize={(width) => setWidths((current) => ({...current, left: width}))}
          />
          <ResizeHandle
            edge="right"
            label="Resize inspector panel"
            size={right}
            onResize={(width) => setWidths((current) => ({...current, right: width}))}
          />
          <Canvas design={state.design} scope={scope} selectedId={state.selectedId} breakpoint={state.breakpoint} />
          <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-col items-center gap-2">
            {status === 'changesRequested' && doc.review?.note ? (
              <Note tone="caution" className="pointer-events-auto max-w-xl shadow-(--shadow-menu)">
                <strong>Changes requested:</strong> {doc.review.note}
              </Note>
            ) : null}
            <Collaborators others={others} root={state.design.root} />
            {check.ok ? null : (
              <Note tone="critical" className="pointer-events-auto max-w-xl shadow-(--shadow-menu)">
                Fix before submitting: {check.issues[0]?.message}
                {check.issues[0]?.path ? ` (${check.issues[0].path})` : ''}
              </Note>
            )}
          </div>
        </main>

        <RightPanel
          id={id}
          root={state.design.root}
          node={selected}
          slots={state.design.slots}
          breakpoint={state.breakpoint}
          status={status}
          statusLabel={REVIEW_STATUSES.find((s) => s.value === status)?.title ?? status}
          saved={saved}
          canUndo={state.past.length > 0}
          canRedo={state.future.length > 0}
          thumbnail={doc.thumbnail}
          onPreview={() => {
            enterPreviewFullscreen()
            setPreviewing(true)
          }}
        />
      </div>
      {previewing ? (
        <PreviewOverlay
          title={doc.title || 'Untitled block'}
          design={state.design}
          scope={scope}
          onClose={() => setPreviewing(false)}
        />
      ) : null}
    </EditorStoreProvider>
  )
}
