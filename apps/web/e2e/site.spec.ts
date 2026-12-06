import {expect, type Page, test} from '@playwright/test'
import {overflowIssues} from './overflow'

const WIDTHS = [320, 360, 375, 414, 767, 768, 1023, 1024, 1280, 1440]

async function openDemoPage(page: Page) {
  await page.goto('/instance-demo')
  await expect(page.locator('[data-instance-block]')).not.toHaveCount(0)
}

test('published Instance blocks render, with accessible images and no console errors', async ({page}) => {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await openDemoPage(page)
  const blocks = page.locator('[data-instance-block]')
  await expect(blocks.first()).toBeVisible()
  await expect(blocks.first().locator('h1, h2, h3').first()).toBeVisible()
  for (const image of await blocks.locator('img').all()) expect(await image.getAttribute('alt')).not.toBeNull()
  expect(errors).toEqual([])
})

for (const width of WIDTHS) {
  test(`nothing overflows at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 900})
    await openDemoPage(page)
    await expect(page.locator('[data-instance-block]').first()).toBeVisible()
    expect(await overflowIssues(page)).toEqual([])
  })
}

test('the overflow check catches a real overflow', async ({page}) => {
  await page.setViewportSize({width: 320, height: 900})
  await openDemoPage(page)
  await page
    .locator('[data-instance-block] h1, [data-instance-block] h2')
    .first()
    .evaluate((heading) => {
      heading.style.whiteSpace = 'nowrap'
      heading.textContent = 'A heading far too long to fit on one line of a phone screen'
    })
  expect(await overflowIssues(page)).not.toEqual([])
})
