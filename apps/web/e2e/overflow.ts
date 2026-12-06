import type {Page} from '@playwright/test'

export function overflowIssues(page: Page) {
  return page.evaluate(() => {
    const issues: string[] = []
    const vw = document.documentElement.clientWidth
    const label = (el: Element) => `${el.tagName.toLowerCase()}.${el.className}`.slice(0, 80)
    for (const el of document.querySelectorAll<HTMLElement>('main *')) {
      const r = el.getBoundingClientRect()
      if (!r.width || !r.height) continue
      if (r.right > vw + 1 || r.left < -1) issues.push(`viewport: ${label(el)}`)
      if (
        el.scrollWidth > el.clientWidth + 1 &&
        getComputedStyle(el).overflowX === 'visible' &&
        el.children.length === 0
      ) {
        issues.push(`text: ${label(el)}`)
      }
      for (let p = el.parentElement; p && p.tagName !== 'MAIN'; p = p.parentElement) {
        if (getComputedStyle(p).overflow === 'visible') continue
        const b = p.getBoundingClientRect()
        if (r.right > b.right + 1 || r.left < b.left - 1 || r.bottom > b.bottom + 1)
          issues.push(`clipped: ${label(el)}`)
        break
      }
    }
    if (document.documentElement.scrollWidth > vw) issues.push('page scrolls sideways')
    return issues
  })
}
