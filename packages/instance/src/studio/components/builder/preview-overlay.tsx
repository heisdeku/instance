import {Suspense, useCallback, useEffect, useMemo, useRef, useState} from 'react'
import {Mobile3, Monitor3, Tablet, X} from 'reicon-react'
import {sampleValues} from '#instance/core/helpers/sample-values'
import type {Design} from '#instance/core/types'
import {DesignRenderer} from '#instance/react/components/design-renderer'
import {Segmented} from '#instance/studio/components/builder/segmented'
import {SitePreview} from '#instance/studio/components/builder/site-preview'
import {previewWidth} from '#instance/studio/helpers/preview-width'
import {useInstanceConfig} from '#instance/studio/hooks/use-instance-config'

type Device = 'base' | 'md' | 'lg' | 'fill'

export function enterPreviewFullscreen() {
  document.documentElement.requestFullscreen?.().catch(() => {})
}

type Source = 'instance' | 'site'

export function PreviewOverlay({
  title,
  design,
  scope,
  onClose,
}: {
  title: string
  design: Design
  scope: string
  onClose: () => void
}) {
  const config = useInstanceConfig()
  const [device, setDevice] = useState<Device>('lg')
  const [source, setSource] = useState<Source>(config.previewUrl ? 'site' : 'instance')
  const [fillWidth, setFillWidth] = useState(0)
  const stage = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const [closing, setClosing] = useState(false)
  const values = useMemo(() => sampleValues(design.slots), [design.slots])
  const width = device === 'fill' ? fillWidth : previewWidth(device, config.breakpoints)

  const closed = useRef(false)
  const close = useCallback(() => {
    if (closed.current) return
    closed.current = true
    setClosing(true)
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
  }, [])

  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement) close()
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.stopPropagation()
      close()
    }
    document.addEventListener('fullscreenchange', onChange)
    window.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('fullscreenchange', onChange)
      window.removeEventListener('keydown', onKey, true)
    }
  }, [close])

  useEffect(() => {
    dialog.current!.showModal()
    closeButton.current!.focus()
  }, [])

  useEffect(() => {
    const element = stage.current!
    const observer = new ResizeObserver(([entry]) => setFillWidth(Math.floor(entry!.contentRect.width)))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-label={`Preview of ${title}`}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      data-closing={closing || undefined}
      onTransitionEnd={(event) => {
        if (closing && event.target === event.currentTarget && event.propertyName === 'opacity') onClose()
      }}
      className="instance-reveal fixed inset-0 z-[9000] m-0 flex size-full max-h-none max-w-none flex-col border-0 bg-canvas p-0 font-sans text-ink antialiased"
      style={{colorScheme: 'var(--instance-scheme, light dark)'}}
      onContextMenu={(event) => event.preventDefault()}
    >
      <header className="flex h-12 shrink-0 items-center gap-3 border-b border-line bg-paper px-3">
        <p className="m-0 min-w-0 flex-1 truncate text-xs font-medium">{title}</p>
        <div className="w-80">
          <Segmented<Device>
            label="Preview width"
            value={device}
            onChange={setDevice}
            items={[
              {value: 'base', label: 'Phone', icon: Mobile3},
              {value: 'md', label: 'Tablet', icon: Tablet},
              {value: 'lg', label: 'Desktop', icon: Monitor3},
              {value: 'fill', label: 'Full'},
            ]}
          />
        </div>
        <span className="w-16 text-right font-mono text-[11px] text-faint">{width}px</span>
        {config.previewUrl ? (
          <div className="w-44">
            <Segmented<Source>
              label="Rendered by"
              value={source}
              onChange={setSource}
              items={[
                {value: 'site', label: 'Your site'},
                {value: 'instance', label: 'Instance'},
              ]}
            />
          </div>
        ) : null}
        <button
          ref={closeButton}
          type="button"
          onClick={close}
          className="flex h-7 cursor-pointer items-center gap-1.5 rounded-md border-0 bg-raised px-2.5 font-[inherit] text-xs text-ink hover:bg-hover"
        >
          <X size={14} />
          Close
          <span className="text-faint">Esc</span>
        </button>
      </header>

      <div ref={stage} className="instance-scroll min-h-0 flex-1 overflow-auto">
        {source === 'site' && config.previewUrl ? (
          <SitePreview previewUrl={config.previewUrl} design={design} scope={scope} width={width || 1} />
        ) : (
          <div className={device === 'fill' ? '' : 'p-6'}>
            <div className="mx-auto bg-white" style={{width: width || undefined, colorScheme: 'light'}}>
              <Suspense fallback={<div style={{height: 240}} />}>
                <DesignRenderer
                  design={design}
                  scope={scope}
                  values={values}
                  components={config.components}
                  breakpoints={config.breakpoints}
                />
              </Suspense>
            </div>
          </div>
        )}
      </div>
    </dialog>
  )
}
