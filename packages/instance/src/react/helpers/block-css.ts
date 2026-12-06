import type {Breakpoints} from '#instance/core/breakpoints'
import {compileCss} from '#instance/core/helpers/compile-css'
import type {Design} from '#instance/core/types'

const LIMIT = 200

type Tracked = Promise<string> & {status?: 'fulfilled' | 'rejected'; value?: string; reason?: unknown}

const cache = new Map<string, Tracked>()

export function blockCss(design: Design, scope: string, breakpoints?: Breakpoints): Promise<string> {
  const key = `${scope}|${breakpoints?.md}|${breakpoints?.lg}|${JSON.stringify(design)}`
  let css = cache.get(key)
  if (!css) {
    const tracked: Tracked = compileCss(design, scope, breakpoints)
    tracked.then(
      (value) => Object.assign(tracked, {status: 'fulfilled', value}),
      (reason) => Object.assign(tracked, {status: 'rejected', reason}),
    )
    css = tracked
    cache.set(key, css)
    if (cache.size > LIMIT) cache.delete(cache.keys().next().value as string)
  }
  return css
}
