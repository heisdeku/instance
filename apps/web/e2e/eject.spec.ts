import {expect, test} from '@playwright/test'

function layout(page: import('@playwright/test').Page, which: 'instance' | 'ejected') {
  return page.evaluate((selector) => {
    const root = document.querySelector(selector)!
    const top = root.getBoundingClientRect().top
    return [...root.querySelectorAll('*')]
      .filter((el) => el.tagName !== 'STYLE')
      .map((el) => {
        const r = el.getBoundingClientRect()
        const style = getComputedStyle(el)
        return `${el.tagName} ${Math.round(r.left)},${Math.round(r.top - top)} ${Math.round(r.width)}x${Math.round(r.height)} ${style.fontFamily} ${style.color}`
      })
  }, `[data-compare="${which}"]`)
}

for (const width of [375, 800, 1440]) {
  test(`an ejected block lays out exactly like the Instance block at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 900})
    await page.goto('/eject-compare')
    await page.waitForLoadState('networkidle')
    const instance = await layout(page, 'instance')
    expect(instance.some((line) => line.startsWith('H1 '))).toBe(true)
    expect(await layout(page, 'ejected')).toEqual(instance)
  })
}
