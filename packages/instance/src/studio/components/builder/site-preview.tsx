import {useEffect, useMemo, useRef, useState} from 'react'
import {sampleValues} from '#instance/core/helpers/sample-values'
import type {PreviewChildMessage, PreviewRenderMessage} from '#instance/core/preview-protocol'
import type {Design} from '#instance/core/types'

export function SitePreview({
  previewUrl,
  design,
  scope,
  width,
}: {
  previewUrl: string
  design: Design
  scope: string
  width: number
}) {
  const frame = useRef<HTMLIFrameElement>(null)
  const pane = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [height, setHeight] = useState(600)
  const [available, setAvailable] = useState(0)
  const values = useMemo(() => sampleValues(design.slots), [design.slots])

  useEffect(() => {
    const previewOrigin = new URL(previewUrl, window.location.href).origin
    const onMessage = (event: MessageEvent<PreviewChildMessage>) => {
      if (event.source !== frame.current?.contentWindow || event.origin !== previewOrigin) return
      if (event.data?.source !== 'instance') return
      if (event.data.type === 'ready') setReady(true)
      if (event.data.type === 'height') setHeight(event.data.height)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [previewUrl])

  useEffect(() => {
    if (!ready) return
    const message: PreviewRenderMessage = {
      source: 'instance',
      type: 'render',
      designJson: JSON.stringify(design),
      values,
      scope,
    }
    frame.current?.contentWindow?.postMessage(message, new URL(previewUrl, window.location.href).origin)
  }, [ready, design, values, scope, previewUrl])

  useEffect(() => {
    const element = pane.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setAvailable(entry!.contentRect.width))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const zoom = available ? Math.min(1, available / width) : 1

  return (
    <div ref={pane} className="h-full overflow-auto bg-canvas p-6">
      <iframe
        ref={frame}
        title="Site preview"
        src={previewUrl}
        sandbox="allow-scripts allow-same-origin"
        className="mx-auto block border-0 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.12)]"
        style={{width, height, zoom}}
      />
      {!ready ? <p className="mt-3 text-center text-xs text-muted">Waiting for {previewUrl}…</p> : null}
    </div>
  )
}
