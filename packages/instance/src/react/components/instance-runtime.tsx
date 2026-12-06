'use client'

import {useEffect, useRef} from 'react'
import type {Action, Trigger} from '#instance/core/types'

export function InstanceRuntime() {
  const marker = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const block = marker.current?.previousElementSibling
    if (!(block instanceof HTMLElement)) return
    const cleanups = [
      ...[...block.querySelectorAll<HTMLElement>('[data-instance-group]')].map(group),
      ...[...block.querySelectorAll<HTMLDetailsElement>('details[data-instance-disclosure]')].map(disclosure),
      ...[...block.querySelectorAll<HTMLVideoElement>('video[data-instance-autoplay]')].map(autoplayVideo),
      appearInView(block),
      ...[...block.querySelectorAll<HTMLElement>('[data-instance-actions]')].map((layer) => interactions(block, layer)),
      ...[...block.querySelectorAll<HTMLElement>('[data-instance-ticker]')].map(ticker),
      ...[...block.querySelectorAll<HTMLDialogElement>('dialog[data-instance-overlay]')].map(overlay),
    ]
    return () => {
      for (const cleanup of cleanups) cleanup()
    }
  }, [])
  return <span ref={marker} hidden />
}

type Cleanup = () => void

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function own(group: HTMLElement, selector: string): HTMLElement[] {
  return [...group.querySelectorAll<HTMLElement>(selector)].filter(
    (element) => element.closest('[data-instance-group]') === group,
  )
}

const indexOf = (element: HTMLElement, attribute: string) => Number(element.getAttribute(attribute))

function group(root: HTMLElement): Cleanup {
  const isCarousel = root.dataset.instanceGroup === 'carousel'
  const loop = root.dataset.loop === 'true'
  const autoplay = Number(root.dataset.autoplay ?? 0)
  const triggers = own(root, '[data-instance-trigger]')
  const panels = own(root, '[data-instance-panel]')
  const track = own(root, '[data-instance-slides]')[0]
  const slides = own(root, '[data-instance-slide]')
  const controls = own(root, '[data-instance-control]')
  const counters = own(root, '[data-instance-counter]')
  const count = Math.max(
    slides.length ? Math.max(...slides.map((slide) => indexOf(slide, 'data-instance-slide'))) + 1 : 0,
    panels.length ? Math.max(...panels.map((panel) => indexOf(panel, 'data-instance-panel'))) + 1 : 0,
    triggers.length,
  )
  if (!count) return () => {}
  let current = 0
  const pad = (n: number) => String(n).padStart(2, '0')

  const show = (index: number) => {
    current = index
    for (const trigger of triggers) {
      const selected = indexOf(trigger, 'data-instance-trigger') === index
      trigger.toggleAttribute('data-active', selected)
      trigger.setAttribute(isCarousel ? 'aria-current' : 'aria-selected', String(selected))
      if (!isCarousel) trigger.tabIndex = selected ? 0 : -1
    }
    for (const panel of panels) panel.hidden = indexOf(panel, 'data-instance-panel') !== index
    for (const slide of slides) slide.toggleAttribute('data-active', indexOf(slide, 'data-instance-slide') === index)
    for (const counter of counters) counter.textContent = `${pad(index + 1)} / ${pad(count)}`
    for (const control of controls) {
      if (!(control instanceof HTMLButtonElement) || loop) continue
      control.disabled = control.dataset.instanceControl === 'previous' ? index === 0 : index === count - 1
    }
  }

  const slideAt = (index: number) => slides.find((slide) => indexOf(slide, 'data-instance-slide') === index)

  const scrollToSlide = (index: number) => {
    const slide = slideAt(index)
    if (!track || !slide) return
    track.scrollTo({left: slide.offsetLeft - (slides[0]?.offsetLeft ?? 0)})
  }

  const go = (index: number) => {
    const next = loop ? (index + count) % count : Math.min(Math.max(index, 0), count - 1)
    if (isCarousel && track) scrollToSlide(next)
    show(next)
  }

  const listeners: Cleanup[] = []
  const on = <K extends keyof HTMLElementEventMap>(
    target: HTMLElement,
    type: K,
    handler: (event: HTMLElementEventMap[K]) => void,
  ) => {
    target.addEventListener(type, handler)
    listeners.push(() => target.removeEventListener(type, handler))
  }

  for (const control of controls)
    on(control, 'click', () => go(current + (control.dataset.instanceControl === 'previous' ? -1 : 1)))

  for (const trigger of triggers) {
    const index = indexOf(trigger, 'data-instance-trigger')
    on(trigger, 'click', () => go(index))
    if (root.dataset.activate === 'hover')
      on(trigger, 'pointerenter', (event) => {
        if (event.pointerType === 'mouse') go(index)
      })
    on(trigger, 'keydown', (event) => {
      if (isCarousel) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          go(index)
        }
        return
      }
      const keys: Record<string, number> = {
        ArrowRight: index + 1,
        ArrowDown: index + 1,
        ArrowLeft: index - 1,
        ArrowUp: index - 1,
        Home: 0,
        End: count - 1,
      }
      const target = keys[event.key]
      if (target === undefined) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          go(index)
        }
        return
      }
      event.preventDefault()
      const next = (target + count) % count
      go(next)
      triggers.find((t) => indexOf(t, 'data-instance-trigger') === next)?.focus()
    })
  }

  if (track) {
    let frame = 0
    on(track, 'scroll', () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const left = track.scrollLeft
        let nearest = 0
        let distance = Number.POSITIVE_INFINITY
        const start = slides[0]?.offsetLeft ?? 0
        for (const slide of slides) {
          const d = Math.abs(slide.offsetLeft - start - left)
          if (d < distance) {
            distance = d
            nearest = indexOf(slide, 'data-instance-slide')
          }
        }
        const atEnd = left + track.clientWidth >= track.scrollWidth - 2
        show(atEnd && !loop ? count - 1 : nearest)
      })
    })
    listeners.push(() => cancelAnimationFrame(frame))
  }

  if (isCarousel && autoplay > 0 && !reducedMotion()) {
    let paused = false
    const pause = () => {
      paused = true
    }
    const resume = () => {
      paused = false
    }
    on(root, 'pointerenter', pause)
    on(root, 'pointerleave', resume)
    on(root, 'focusin', pause)
    on(root, 'focusout', resume)
    const timer = setInterval(() => {
      if (!paused && !document.hidden) go(current + 1 >= count ? 0 : current + 1)
    }, autoplay * 1000)
    listeners.push(() => clearInterval(timer))
  }

  show(0)
  return () => {
    for (const off of listeners) off()
  }
}

function disclosure(details: HTMLDetailsElement): Cleanup {
  const summary = details.querySelector('summary')
  const sync = () => summary?.setAttribute('aria-expanded', String(details.open))
  const onDocumentClick = (event: MouseEvent) => {
    if (details.open && !details.contains(event.target as Node)) details.open = false
  }
  const onKey = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !details.open) return
    details.open = false
    summary?.focus()
  }
  let closing = 0
  const onEnter = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    clearTimeout(closing)
    details.open = true
  }
  const onLeave = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    closing = window.setTimeout(() => {
      details.open = false
    }, 150)
  }
  const mode = details.dataset.instanceDisclosure
  details.addEventListener('toggle', sync)
  if (mode !== 'inline') {
    document.addEventListener('click', onDocumentClick)
    details.addEventListener('keydown', onKey)
  }
  if (mode === 'hover') {
    details.addEventListener('pointerenter', onEnter)
    details.addEventListener('pointerleave', onLeave)
  }
  sync()
  return () => {
    clearTimeout(closing)
    details.removeEventListener('toggle', sync)
    document.removeEventListener('click', onDocumentClick)
    details.removeEventListener('keydown', onKey)
    details.removeEventListener('pointerenter', onEnter)
    details.removeEventListener('pointerleave', onLeave)
  }
}

function autoplayVideo(video: HTMLVideoElement): Cleanup {
  if (reducedMotion()) return () => {}
  video.muted = true
  const observer = new IntersectionObserver(([entry]) => {
    if (entry?.isIntersecting) video.play().catch(() => {})
    else video.pause()
  })
  observer.observe(video)
  return () => observer.disconnect()
}

function appearInView(block: HTMLElement): Cleanup {
  const layers = [...block.querySelectorAll<HTMLElement>('[data-instance-appear]')]
  if (!layers.length) return () => {}
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const layer = entry.target as HTMLElement
        if (entry.isIntersecting) {
          layer.toggleAttribute('data-instance-appeared', true)
          if (layer.dataset.instanceAppear === 'once') observer.unobserve(layer)
        } else if (entry.boundingClientRect.top > 0) layer.removeAttribute('data-instance-appeared')
      }
    },
    {rootMargin: '0px 0px -10% 0px'},
  )
  for (const layer of layers) observer.observe(layer)
  return () => observer.disconnect()
}

function ticker(track: HTMLElement): Cleanup {
  const frame = track.parentElement
  if (!frame) return () => {}
  const originals = [...track.children]
  const fill = () => {
    for (const copy of track.querySelectorAll(':scope > [data-instance-copy]')) copy.remove()
    const setWidth = track.scrollWidth
    if (!setWidth) return
    let sets = Math.max(2, Math.ceil((frame.clientWidth * 2) / setWidth))
    if (sets % 2) sets++
    for (let set = 1; set < sets; set++)
      for (const original of originals) {
        const copy = original.cloneNode(true) as HTMLElement
        copy.setAttribute('data-instance-copy', '')
        copy.setAttribute('aria-hidden', 'true')
        copy.inert = true
        track.append(copy)
      }
    const speed = Number(track.dataset.instanceTicker) || 40
    track.style.setProperty('--instance-ticker-duration', `${((setWidth * sets) / 2 / speed).toFixed(2)}s`)
    track.toggleAttribute('data-instance-ticker-ready', true)
  }
  fill()
  let width = frame.clientWidth
  const observer = new ResizeObserver(() => {
    if (frame.clientWidth === width) return
    width = frame.clientWidth
    fill()
  })
  observer.observe(frame)
  return () => observer.disconnect()
}

type RuntimeAction = Action & {trigger: Trigger}

function findTarget(block: HTMLElement, from: HTMLElement, id: string): HTMLElement | null {
  const selector = `[data-instance-id="${CSS.escape(id)}"]`
  for (let node: HTMLElement | null = from; node && block.contains(node); node = node.parentElement) {
    if (node.matches(selector)) return node
    const inside = node.querySelector<HTMLElement>(selector)
    if (inside) return inside
  }
  return null
}

function setVariant(box: HTMLElement, variant: string | null) {
  if (variant) box.setAttribute('data-instance-variant', variant)
  else box.removeAttribute('data-instance-variant')
}

function run(block: HTMLElement, layer: HTMLElement, action: RuntimeAction) {
  if (action.kind === 'openLink') {
    if (action.newTab) window.open(action.href, '_blank', 'noopener')
    else window.location.assign(action.href)
    return
  }
  const target = findTarget(block, layer, action.target)
  if (!target) return
  const current = target.getAttribute('data-instance-variant')
  switch (action.kind) {
    case 'setVariant':
      setVariant(target, action.variant)
      return
    case 'toggleVariant':
      setVariant(target, current === action.variant ? null : action.variant)
      return
    case 'nextVariant': {
      const names = (target.dataset.instanceVariants ?? '').split(' ').filter(Boolean)
      const cycle = [null, ...names]
      setVariant(target, cycle[(cycle.indexOf(current) + 1) % cycle.length] ?? null)
      return
    }
    case 'scrollTo':
      target.scrollIntoView({behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start'})
      return
    case 'toggleVideo': {
      const video = target instanceof HTMLVideoElement ? target : target.querySelector('video')
      if (!video) return
      if (video.paused) video.play().catch(() => {})
      else video.pause()
      return
    }
    case 'openOverlay':
      if (target instanceof HTMLDialogElement) {
        if (!target.open) target.showModal()
      } else if (!target.matches(':popover-open')) {
        const anchor = `--instance-anchor-${++anchors}`
        layer.style.setProperty('anchor-name', anchor)
        target.style.setProperty('position-anchor', anchor)
        target.showPopover()
      }
      return
    case 'closeOverlay':
      if (target instanceof HTMLDialogElement) target.close()
      else if (target.matches(':popover-open')) target.hidePopover()
      return
    case 'openLightbox':
      lightbox(target)
  }
}

let headingIds = 0
let anchors = 0

function overlay(dialog: HTMLDialogElement): Cleanup {
  const heading = dialog.querySelector('h1, h2, h3, h4, h5, h6')
  if (heading && !dialog.hasAttribute('aria-labelledby')) {
    heading.id ||= `instance-overlay-${++headingIds}`
    dialog.setAttribute('aria-labelledby', heading.id)
  }
  const onClick = (event: MouseEvent) => {
    if (event.target !== dialog) return
    const box = dialog.getBoundingClientRect()
    const inside =
      event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom
    if (!inside) dialog.close()
  }
  dialog.addEventListener('click', onClick)
  return () => dialog.removeEventListener('click', onClick)
}

function largestSource(image: HTMLImageElement): string {
  const candidates = image.srcset.split(',').map((candidate) => candidate.trim().split(/\s+/))
  const widest = candidates.toSorted((a, b) => Number.parseInt(b[1] ?? '0', 10) - Number.parseInt(a[1] ?? '0', 10))[0]
  return widest?.[0] || image.currentSrc || image.src
}

function lightbox(target: HTMLElement) {
  const image = target instanceof HTMLImageElement ? target : target.querySelector('img')
  if (!image) return
  const dialog = document.createElement('dialog')
  dialog.setAttribute('data-instance-lightbox', '')
  dialog.setAttribute('aria-label', image.alt || 'Image')
  const close = document.createElement('button')
  close.type = 'button'
  close.setAttribute('aria-label', 'Close')
  close.textContent = '×'
  const large = document.createElement('img')
  large.src = largestSource(image)
  large.alt = image.alt
  dialog.append(close, large)
  dialog.addEventListener('click', () => dialog.close())
  dialog.addEventListener('close', () => setTimeout(() => dialog.remove(), 300))
  document.body.append(dialog)
  dialog.showModal()
}

function interactions(block: HTMLElement, layer: HTMLElement): Cleanup {
  const list = JSON.parse(layer.dataset.instanceActions ?? '[]') as RuntimeAction[]
  const by = (trigger: string) => list.filter((action) => action.trigger === trigger)
  const fire = (trigger: string) => {
    for (const action of by(trigger)) run(block, layer, action)
  }
  const cleanups: Cleanup[] = []
  const on = <K extends keyof HTMLElementEventMap>(type: K, handler: (event: HTMLElementEventMap[K]) => void) => {
    layer.addEventListener(type, handler)
    cleanups.push(() => layer.removeEventListener(type, handler))
  }
  if (by('tap').length) {
    on('click', () => fire('tap'))
    if (layer.getAttribute('role') === 'button')
      on('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        fire('tap')
      })
  }
  if (by('hoverStart').length)
    on('pointerenter', (event) => {
      if (event.pointerType === 'mouse') fire('hoverStart')
    })
  if (by('hoverEnd').length)
    on('pointerleave', (event) => {
      if (event.pointerType === 'mouse') fire('hoverEnd')
    })
  if (by('inView').length) {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) fire('inView')
    })
    observer.observe(layer)
    cleanups.push(() => observer.disconnect())
  }
  fire('load')
  return () => {
    for (const cleanup of cleanups) cleanup()
  }
}
