import {DEFAULT_BREAKPOINTS} from '#instance/core/breakpoints'
import type {Breakpoint} from '#instance/core/types'

const PREVIEW_DEVICE = {base: 390, md: 800, lg: 1280} as const

export function previewWidth(breakpoint: Breakpoint, breakpoints = DEFAULT_BREAKPOINTS): number {
  const preferred = PREVIEW_DEVICE[breakpoint]
  if (breakpoint === 'base') return Math.min(preferred, breakpoints.md - 1)
  if (breakpoint === 'md') return Math.min(Math.max(preferred, breakpoints.md), breakpoints.lg - 1)
  return Math.max(preferred, breakpoints.lg)
}
