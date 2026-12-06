'use client'

import {Suspense, useDeferredValue, useEffect, useState} from 'react'
import type {Breakpoints} from '#instance/core/breakpoints'
import {parseDesign} from '#instance/core/helpers/parse-design'
import type {PreviewChildMessage, PreviewRenderMessage} from '#instance/core/preview-protocol'
import type {Design, SlotValue} from '#instance/core/types'
import {DesignRenderer} from '#instance/react/components/design-renderer'
import type {InstanceComponents} from '#instance/react/types'

export type InstancePreviewProps = {
  studioOrigins: string[]
  components?: InstanceComponents
  breakpoints?: Breakpoints
}

type Rendered = {design: Design; values: SlotValue[]; scope: string}

const NO_COMPONENTS: InstanceComponents = {}

export function InstancePreview({studioOrigins, components = NO_COMPONENTS, breakpoints}: InstancePreviewProps) {
  const [rendered, setRendered] = useState<Rendered | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (window.parent === window) return
    const post = (message: PreviewChildMessage) => {
      for (const origin of studioOrigins) window.parent.postMessage(message, origin)
    }

    const onMessage = (event: MessageEvent<PreviewRenderMessage>) => {
      if (event.source !== window.parent || !studioOrigins.includes(event.origin)) return
      if (event.data?.source !== 'instance' || event.data.type !== 'render') return
      const parsed = parseDesign(event.data.designJson)
      if (!parsed.ok) {
        setError(parsed.issues[0]?.message ?? 'Invalid design')
        return
      }
      setError(null)
      setRendered({
        design: parsed.design,
        values: event.data.values,
        scope: event.data.scope,
      })
    }
    const onClick = (event: MouseEvent) => {
      if ((event.target as HTMLElement).closest('a[href]')) event.preventDefault()
    }
    const observer = new ResizeObserver(() =>
      post({source: 'instance', type: 'height', height: document.documentElement.scrollHeight}),
    )

    window.addEventListener('message', onMessage)
    document.addEventListener('click', onClick, true)
    observer.observe(document.body)
    post({source: 'instance', type: 'ready'})
    return () => {
      window.removeEventListener('message', onMessage)
      document.removeEventListener('click', onClick, true)
      observer.disconnect()
    }
  }, [studioOrigins])

  const shown = useDeferredValue(rendered)

  if (error) return <p style={{padding: 16, color: '#c33', fontFamily: 'system-ui'}}>{error}</p>
  if (!shown) return null
  return (
    <Suspense fallback={null}>
      <DesignRenderer
        design={shown.design}
        scope={shown.scope}
        values={shown.values}
        components={components}
        breakpoints={breakpoints}
      />
    </Suspense>
  )
}
