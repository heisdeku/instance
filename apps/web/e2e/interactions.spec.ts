import {expect, test} from '@playwright/test'

const PAGE = '/homepage-one'

test('tabs switch panels with a click and the arrow keys', async ({page}) => {
  await page.goto(PAGE)
  const group = page.locator('[data-instance-group="tabs"]').first()
  const tabs = group.locator('[role=tab]')
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
  const panels = group.locator('[role=tabpanel]:visible')
  const first = await panels.allInnerTexts()

  await tabs.nth(1).click()
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'false')
  expect(await panels.allInnerTexts()).not.toEqual(first)

  await tabs.nth(1).press('ArrowDown')
  await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true')
  await expect(tabs.nth(2)).toBeFocused()
})

test('carousel arrows scroll the slides and update the counter', async ({page}) => {
  await page.goto(PAGE)
  const carousel = page.locator('[data-instance-group="carousel"]').first()
  const previous = carousel.locator('[data-instance-control="previous"]')
  const next = carousel.locator('[data-instance-control="next"]')
  const counter = carousel.locator('[data-instance-counter]')
  const track = carousel.locator('[data-instance-slides]')

  await expect(previous).toBeDisabled()
  await expect(counter).toHaveText(/^01 \/ \d\d$/)
  await next.click()
  await expect(counter).toHaveText(/^02 \//)
  await expect.poll(() => track.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
  await expect(previous).toBeEnabled()
  await previous.click()
  await expect(counter).toHaveText(/^01 \//)
})

test('the mobile menu opens, and closes on Escape and outside clicks', async ({page}) => {
  await page.setViewportSize({width: 375, height: 800})
  await page.goto(PAGE)
  const menu = page.locator('details[data-instance-disclosure]').first()
  const toggle = menu.locator('summary')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')

  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await expect(menu.locator('a').first()).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')

  await toggle.click()
  await page.mouse.click(200, 700)
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
})

test('the hero video plays muted while on screen', async ({page}) => {
  await page.goto(PAGE)
  const video = page.locator('video[data-instance-autoplay]').first()
  await expect(video).toHaveAttribute('poster', /cdn\.sanity\.io/)
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => !element.paused && element.muted)).toBe(true)
})

test('the hero video stays still for people who prefer reduced motion', async ({browser}) => {
  const context = await browser.newContext({reducedMotion: 'reduce'})
  const page = await context.newPage()
  await page.goto(`http://localhost:3000${PAGE}`)
  const video = page.locator('video[data-instance-autoplay]').first()
  await expect(video).toBeVisible()
  await page.waitForTimeout(1500)
  expect(await video.evaluate((element: HTMLVideoElement) => element.paused)).toBe(true)
  await context.close()
})

test('uploaded icons are painted from inlined SVG, so they need no CDN CORS', async ({page}) => {
  await page.goto(PAGE)
  const icon = page.locator('.instance-icon').first()
  await expect(icon).toBeVisible()
  expect(await icon.evaluate((element) => getComputedStyle(element).maskImage)).toContain('data:image/svg+xml')
})

test('an accordion starts with its first item open and stays open when people click elsewhere', async ({page}) => {
  await page.goto('/library-faq')
  const accordion = page.locator('[data-instance-block]').first().locator('details[data-instance-disclosure="inline"]')
  await expect(accordion.first()).toHaveAttribute('open', '')
  await expect(accordion.nth(1)).not.toHaveAttribute('open')

  await page.mouse.click(5, 5)
  await expect(accordion.first()).toHaveAttribute('open', '')

  await accordion.nth(1).locator('summary').click()
  await expect(accordion.nth(1)).toHaveAttribute('open', '')
  await expect(accordion.first()).not.toHaveAttribute('open')
})
