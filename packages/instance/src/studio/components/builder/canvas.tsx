import {type KeyboardEvent, type MouseEvent, useDeferredValue, useMemo, useRef, useState} from 'react'
import {findNode} from '#instance/core/helpers/find-node'
import {locate} from '#instance/core/helpers/locate'
import {sampleValues} from '#instance/core/helpers/sample-values'
import type {BlockNode, Breakpoint, Design, NodeType} from '#instance/core/types'
import {CanvasFrames} from '#instance/studio/components/builder/canvas-frames'
import {boxIn, frameIn, nodeIn, type Target, targetOf} from '#instance/studio/components/builder/canvas-geometry'
import {CanvasMenu} from '#instance/studio/components/builder/canvas-menu'
import {CanvasToolbar, INSERT_SHORTCUTS, type Tool} from '#instance/studio/components/builder/canvas-toolbar'
import {type TextEdit, textEditOf} from '#instance/studio/components/builder/inline-text-editor'
import {SelectionOverlay} from '#instance/studio/components/builder/selection-overlay'
import {useCanvasMeasure} from '#instance/studio/components/builder/use-canvas-measure'
import {useCanvasPointer} from '#instance/studio/components/builder/use-canvas-pointer'
import {useCanvasView} from '#instance/studio/components/builder/use-canvas-view'
import {ZoomMenu} from '#instance/studio/components/builder/zoom-menu'
import {ContextMenu, ContextMenuTrigger} from '#instance/studio/components/ui/context-menu'
import {nodeLabel} from '#instance/studio/helpers/node-label'
import {useEditorStore} from '#instance/studio/hooks/use-editor-store'
import {useInstanceConfig} from '#instance/studio/hooks/use-instance-config'
import {useTimedNotice} from '#instance/studio/hooks/use-timed-notice'

const insertKeys = Object.fromEntries(
  Object.entries(INSERT_SHORTCUTS).map(([type, key]) => [key, type as NodeType]),
) as Partial<Record<string, NodeType>>

type Shortcuts = {
  selectedId: string
  isRoot: boolean
  canEditText: boolean
  dragging: boolean
  cancelMove: () => void
  selectParent: () => void
  editText: () => void
  setTool: (tool: Tool) => void
  holdSpace: () => void
  add: (type: NodeType) => void
  duplicate: (id: string) => void
  remove: (id: string) => void
  fitAll: () => void
  fitSelection: () => void
  zoomIn: () => void
  zoomOut: () => void
  zoomReset: () => void
}

function onShortcut(event: KeyboardEvent<HTMLDivElement>, keys: Shortcuts) {
  const command = event.metaKey || event.ctrlKey
  if (event.code === 'Space') {
    event.preventDefault()
    keys.holdSpace()
    return
  }
  if (event.shiftKey) {
    switch (event.code) {
      case 'Digit1':
        keys.fitAll()
        return
      case 'Digit2':
        keys.fitSelection()
        return
      case 'Digit0':
        keys.zoomReset()
        return
    }
  }
  if (command) {
    switch (event.key) {
      case 'd':
        event.preventDefault()
        if (!keys.isRoot) keys.duplicate(keys.selectedId)
        return
      case '=':
      case '+':
        event.preventDefault()
        keys.zoomIn()
        return
      case '-':
        event.preventDefault()
        keys.zoomOut()
        return
    }
  }
  switch (event.key) {
    case 'Escape':
      if (keys.dragging) keys.cancelMove()
      else keys.selectParent()
      return
    case 'Enter':
      if (!keys.canEditText) return
      event.preventDefault()
      keys.editText()
      return
    case 'Delete':
    case 'Backspace':
      if (keys.isRoot) return
      event.preventDefault()
      keys.remove(keys.selectedId)
      return
    case 'v':
    case 'h':
      if (!command) keys.setTool(event.key === 'v' ? 'select' : 'hand')
      return
  }
  const insert = !command && !event.altKey ? insertKeys[event.key.toUpperCase()] : undefined
  if (!insert) return
  event.preventDefault()
  keys.add(insert)
  keys.setTool('select')
}

export function Canvas({
  design,
  scope,
  selectedId,
  breakpoint,
}: {
  design: Design
  scope: string
  selectedId: string
  breakpoint: Breakpoint
}) {
  const store = {
    select: useEditorStore((state) => state.select),
    setBreakpoint: useEditorStore((state) => state.setBreakpoint),
    move: useEditorStore((state) => state.move),
    remove: useEditorStore((state) => state.remove),
    insert: useEditorStore((state) => state.insert),
    update: useEditorStore((state) => state.update),
    duplicate: useEditorStore((state) => state.duplicate),
    indent: useEditorStore((state) => state.indent),
    outdent: useEditorStore((state) => state.outdent),
    add: useEditorStore((state) => state.add),
    variantTarget: useEditorStore((state) => state.variantTarget),
    stateTarget: useEditorStore((state) => state.stateTarget),
  }
  const config = useInstanceConfig()
  const world = useRef<HTMLDivElement | null>(null)
  const camera = useCanvasView(world)
  const {view, viewport} = camera
  const [spaceHeld, setSpaceHeld] = useState(false)
  const [tool, setTool] = useState<Tool>('select')
  const [editing, setEditing] = useState<TextEdit | null>(null)
  const [notice, showNotice] = useTimedNotice()
  const keepFocusAfterMenu = useRef(false)
  const values = useMemo(() => sampleValues(design.slots), [design.slots])
  const shownDesign = useDeferredValue(design)
  const focusCanvas = () => viewport.current?.focus({preventScroll: true})

  const pointer = useCanvasPointer({
    root: design.root,
    view,
    setView: camera.setView,
    panning: spaceHeld || tool === 'hand',
    screen: camera.screen,
    boxOf: (element) => boxIn(viewport.current!, element),
    onMove: store.move,
    onInsert: (type, parentId, index, frame) => {
      if (frame !== breakpoint) store.setBreakpoint(frame)
      store.insert(type, parentId, index)
    },
  })
  const measured = useCanvasMeasure(world, viewport, {view, selectedId, breakpoint, hover: pointer.hover})

  const variantPreview = useMemo(() => {
    if (store.stateTarget) return {id: store.stateTarget.box, name: store.stateTarget.variant}
    const node = findNode(design.root, selectedId)
    const variant = node?.type === 'button' ? node.variants.find((v) => v._key === store.variantTarget) : undefined
    return variant ? {id: selectedId, name: variant.name} : undefined
  }, [design.root, selectedId, store.variantTarget, store.stateTarget])

  const hasText = (id: string) => {
    const node = findNode(design.root, id)
    return node?.type === 'heading' || node?.type === 'text'
  }

  const startTextEdit = (target: Target) => {
    const node = findNode(design.root, target.id)
    if (node?.type !== 'heading' && node?.type !== 'text') return
    if (node.text.kind === 'static') {
      const element = nodeIn(world.current!, target)
      if (element) setEditing({...target, ...textEditOf(element, frameIn(world.current!, target.frame), view.zoom)})
      return
    }
    const slot = node.text.slot
    const title = design.slots.find((candidate) => candidate.name === slot)?.title ?? slot
    showNotice(`This text comes from the “${title}” field, so editors fill it in on each page.`)
  }

  const finishTextEdit = (value: string | null) => {
    if (!editing) return
    if (value !== null && value !== editing.text) {
      store.update(editing.id, (node) => ({...node, text: {kind: 'static', value}}) as BlockNode)
    }
    setEditing(null)
    focusCanvas()
  }

  const selectParent = () => {
    const parent = locate(design.root, selectedId)?.parent
    if (parent) store.select(parent.id)
  }

  const selectAt = (event: MouseEvent<HTMLDivElement>) => {
    const clicked = targetOf(event.target as Element)
    if (!clicked) {
      store.select(design.root.id)
      return
    }
    if (clicked.frame !== breakpoint) store.setBreakpoint(clicked.frame)
    store.select(clicked.id)
  }

  const selectedNode = findNode(design.root, selectedId) ?? design.root
  const movingNode = pointer.moving && findNode(design.root, pointer.moving.id)
  const grid = 24 * view.zoom * (view.zoom < 0.4 ? 4 : 1)
  let cursor = 'default'
  if (pointer.pan || pointer.moving) cursor = 'grabbing'
  else if (spaceHeld || tool === 'hand') cursor = 'grab'

  return (
    <div className="relative h-full min-h-0 overflow-hidden">
      <ContextMenu>
        <ContextMenuTrigger className="absolute inset-0">
          <div
            ref={camera.viewportRef}
            data-instance-canvas
            role="application"
            // biome-ignore lint/a11y/noNoninteractiveTabindex: the canvas takes keyboard shortcuts, so it has to take focus.
            tabIndex={0}
            aria-label="Canvas. Scroll to pan, pinch or hold ⌘ and scroll to zoom, hold space and drag to pan."
            className="absolute inset-0 bg-canvas outline-none select-none"
            style={{
              cursor,
              backgroundImage: 'radial-gradient(circle, var(--color-line-strong) 1px, transparent 1px)',
              backgroundSize: `${grid}px ${grid}px`,
              backgroundPosition: `${view.originX}px ${view.originY}px`,
            }}
            onPointerDown={(event) => pointer.onPointerDown(event, focusCanvas)}
            onPointerMove={pointer.onPointerMove}
            onPointerUp={(event) => {
              const dragged = pointer.onPointerUp(event)
              if (dragged) store.select(dragged)
            }}
            onPointerCancel={pointer.cancelMove}
            onPointerLeave={() => pointer.setHover(null)}
            onClick={(event) => {
              event.preventDefault()
              if (pointer.swallowClick.current) {
                pointer.swallowClick.current = false
                return
              }
              if (!spaceHeld && tool !== 'hand') selectAt(event)
            }}
            onAuxClick={(event) => event.preventDefault()}
            onContextMenu={(event) => {
              pointer.cancelMove()
              selectAt(event)
            }}
            onDoubleClick={(event) => {
              const clicked = targetOf(event.target as Element)
              if (clicked) startTextEdit(clicked)
            }}
            onKeyDown={(event) =>
              onShortcut(event, {
                selectedId,
                isRoot: selectedId === design.root.id,
                canEditText: hasText(selectedId),
                dragging: pointer.dragging(),
                cancelMove: pointer.cancelMove,
                selectParent,
                editText: () => startTextEdit({id: selectedId, frame: breakpoint}),
                setTool,
                holdSpace: () => setSpaceHeld(true),
                add: store.add,
                duplicate: store.duplicate,
                remove: store.remove,
                fitAll: camera.fitAll,
                fitSelection: () => camera.fitSelection(measured.active),
                zoomIn: camera.zoomIn,
                zoomOut: camera.zoomOut,
                zoomReset: camera.zoomReset,
              })
            }
            onKeyUp={(event) => {
              if (event.code === 'Space') setSpaceHeld(false)
            }}
            onBlur={() => setSpaceHeld(false)}
            onDragStart={(event) => event.preventDefault()}
            onDragOver={pointer.onDragOver}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) pointer.setDrop(null)
            }}
            onDrop={pointer.onDrop}
          >
            <style>{`
          [data-instance-frame] [data-instance-node]{cursor:inherit}
          [data-instance-frame] [data-instance-node]:empty{min-height:24px}
          ${editing ? `[data-instance-frame="${editing.frame}"] [data-instance-node="${CSS.escape(editing.id)}"]{visibility:hidden}` : ''}
        `}</style>
            <CanvasFrames
              world={world}
              view={view}
              design={shownDesign}
              scope={scope}
              values={values}
              components={config.components}
              breakpoints={config.breakpoints}
              breakpoint={breakpoint}
              variantPreview={variantPreview}
              editing={editing}
              onFinishEdit={finishTextEdit}
              onPickFrame={(frame) => {
                store.setBreakpoint(frame)
                camera.fitFrame(frame)
              }}
            />
          </div>
        </ContextMenuTrigger>
        <CanvasMenu
          finalFocus={() => {
            const keep = keepFocusAfterMenu.current
            keepFocusAfterMenu.current = false
            return keep ? false : viewport.current
          }}
          isRoot={selectedId === design.root.id}
          canEditText={hasText(selectedId)}
          onEditText={() => {
            keepFocusAfterMenu.current = true
            startTextEdit({id: selectedId, frame: breakpoint})
          }}
          onDuplicate={() => store.duplicate(selectedId)}
          onSelectParent={selectParent}
          onIndent={() => store.indent(selectedId)}
          onOutdent={() => store.outdent(selectedId)}
          onDelete={() => store.remove(selectedId)}
          onZoomToSelection={() => camera.fitSelection(measured.active)}
          onZoomToFit={camera.fitAll}
          onZoomReset={camera.zoomReset}
        />
      </ContextMenu>

      <SelectionOverlay
        measured={measured}
        activeFrame={breakpoint}
        label={nodeLabel(selectedNode)}
        zoom={view.zoom}
        drop={pointer.drop}
        editing={editing !== null}
      />

      {pointer.moving && movingNode ? (
        <span
          className="pointer-events-none absolute rounded-md border border-line-strong bg-paper px-2 py-1 text-xs font-medium text-ink shadow-(--shadow-menu)"
          style={{left: pointer.moving.x + 12, top: pointer.moving.y + 12}}
        >
          {nodeLabel(movingNode)}
        </span>
      ) : null}

      {notice ? (
        <p
          role="status"
          className="pointer-events-none absolute top-4 left-1/2 max-w-[min(28rem,calc(100%-2rem))] -translate-x-1/2 rounded-lg border border-line-strong bg-paper px-3 py-2 text-center text-xs text-ink shadow-(--shadow-menu)"
        >
          {notice}
        </p>
      ) : null}

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
        <CanvasToolbar
          tool={tool}
          onTool={(next) => {
            setTool(next)
            focusCanvas()
          }}
          onAdd={(type) => {
            store.add(type)
            setTool('select')
            focusCanvas()
          }}
        />
      </div>

      <div className="absolute right-3 bottom-4">
        <ZoomMenu
          zoom={view.zoom}
          onZoomIn={camera.zoomIn}
          onZoomOut={camera.zoomOut}
          onReset={camera.zoomReset}
          onFit={camera.fitAll}
        />
      </div>
    </div>
  )
}
