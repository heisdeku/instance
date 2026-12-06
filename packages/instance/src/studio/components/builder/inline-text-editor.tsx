import {type CSSProperties, useLayoutEffect, useRef} from 'react'
import type {Breakpoint} from '#instance/core/types'

export type TextEdit = {
  id: string
  frame: Breakpoint
  text: string
  style: CSSProperties
}

const TYPOGRAPHY = [
  'fontFamily',
  'fontSize',
  'fontWeight',
  'fontStyle',
  'lineHeight',
  'letterSpacing',
  'wordSpacing',
  'textTransform',
  'textAlign',
  'textDecoration',
  'color',
  'paddingTop',
  'paddingRight',
  'paddingBottom',
  'paddingLeft',
] as const

export function textEditOf(element: HTMLElement, frameElement: HTMLElement, zoom: number) {
  const rect = element.getBoundingClientRect()
  const origin = frameElement.getBoundingClientRect()
  const computed = getComputedStyle(element)
  const style: CSSProperties = {
    left: (rect.left - origin.left) / zoom,
    top: (rect.top - origin.top) / zoom,
    width: rect.width / zoom,
    minHeight: rect.height / zoom,
  }
  for (const property of TYPOGRAPHY) Object.assign(style, {[property]: computed[property]})
  return {text: element.textContent ?? '', style}
}

export function InlineTextEditor({edit, onFinish}: {edit: TextEdit; onFinish: (value: string | null) => void}) {
  const field = useRef<HTMLTextAreaElement>(null)
  const finished = useRef(false)
  const finish = (value: string | null) => {
    if (finished.current) return
    finished.current = true
    onFinish(value)
  }

  useLayoutEffect(() => {
    field.current!.focus()
    field.current!.select()
  }, [])

  return (
    <textarea
      ref={field}
      data-instance-editor
      aria-label="Edit text"
      defaultValue={edit.text}
      rows={1}
      className="absolute z-10 resize-none overflow-hidden border-0 bg-transparent outline-2 outline-select outline-offset-2"
      style={{...edit.style, boxSizing: 'border-box', margin: 0, fieldSizing: 'content'}}
      onKeyDown={(event) => {
        event.stopPropagation()
        if (event.key === 'Escape') {
          event.preventDefault()
          finish(null)
        } else if (event.key === 'Enter' && !event.shiftKey) {
          event.preventDefault()
          finish(event.currentTarget.value)
        }
      }}
      onBlur={(event) => finish(event.currentTarget.value)}
    />
  )
}
