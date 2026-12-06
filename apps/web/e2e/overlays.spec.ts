import {expect, type Page, test} from '@playwright/test'
import {fakeStudio} from './fake-studio'

const raw = (value: string) => ({kind: 'raw', value})
const pad = (value: string) => ({
  paddingTop: raw(value),
  paddingRight: raw(value),
  paddingBottom: raw(value),
  paddingLeft: raw(value),
})

const text = (id: string, value: string, actions: unknown[] = []) => ({
  id,
  type: 'text',
  text: {kind: 'static', value},
  style: {base: pad('8px')},
  actions,
})

const tap = (key: string, action: Record<string, string>) => ({_key: key, trigger: 'tap', action})

const withOverlay = (overlay: Record<string, string>) => ({
  version: 1,
  slots: [],
  root: {
    id: 'root',
    type: 'box',
    tag: 'section',
    style: {base: {minHeight: raw('1600px'), ...pad('24px')}},
    children: [
      text('opener', 'Open the panel', [tap('o', {kind: 'openOverlay', target: 'panel'})]),
      {
        id: 'panel',
        type: 'box',
        tag: 'div',
        overlay,
        style: {base: {display: raw('flex'), flexDirection: raw('column'), width: raw('320px'), ...pad('24px')}},
        children: [
          {id: 'h', type: 'heading', level: 2, text: {kind: 'static', value: 'Join the list'}, style: {}},
          text('close', 'Close', [tap('c', {kind: 'closeOverlay', target: 'panel'})]),
        ],
      },
    ],
  },
})

async function show(page: Page, design: unknown) {
  await fakeStudio(page, 'http://localhost:3333')
  await page.evaluate(
    (json) => (window as unknown as {render: (j: string) => void}).render(json),
    JSON.stringify(design),
  )
  const frame = page.frameLocator('#preview')
  await expect(frame.getByText('Open the panel').or(frame.getByRole('button', {name: 'Logo'}))).toBeVisible()
  return frame
}

test('a modal stays hidden until opened, then closes on Escape, the backdrop and its close button', async ({page}) => {
  const frame = await show(page, withOverlay({kind: 'modal'}))
  const dialog = frame.getByRole('dialog', {name: 'Join the list'})
  await expect(dialog).toBeHidden()

  const opener = frame.getByText('Open the panel')
  await opener.click()
  await expect(dialog).toBeVisible()
  await expect.poll(() => frame.locator('html').evaluate((html) => getComputedStyle(html).overflow)).toBe('hidden')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(opener).toBeFocused()

  await opener.click()
  await expect(dialog).toBeVisible()
  await frame.locator('body').click({position: {x: 5, y: 5}, force: true})
  await expect(dialog).toBeHidden()

  await opener.click()
  await dialog.getByText('Close').click()
  await expect(dialog).toBeHidden()
})

test('a drawer opens against the side it was given, full height', async ({page}) => {
  const frame = await show(page, withOverlay({kind: 'drawer', side: 'left'}))
  await frame.getByText('Open the panel').click()
  const dialog = frame.getByRole('dialog', {name: 'Join the list'})
  await expect(dialog).toBeVisible()
  await expect
    .poll(() =>
      dialog.evaluate((element) => {
        const box = element.getBoundingClientRect()
        return {left: box.left, height: box.height === window.innerHeight}
      }),
    )
    .toEqual({left: 0, height: true})
})

test('a popover opens under the layer that opened it and closes on a click elsewhere', async ({page}) => {
  const frame = await show(page, withOverlay({kind: 'popover'}))
  const opener = frame.getByText('Open the panel')
  await opener.click()
  const popover = frame.locator('[data-instance-overlay=popover]')
  await expect(popover).toBeVisible()
  const below = await opener.boundingBox()
  await expect
    .poll(async () => (await popover.boundingBox())?.y)
    .toBeGreaterThanOrEqual((below?.y ?? 0) + (below?.height ?? 0))
  await frame.locator('body').click({position: {x: 700, y: 500}})
  await expect(popover).toBeHidden()
})

test('an image opens full size in a lightbox and a click closes it', async ({page}) => {
  const frame = await show(page, {
    version: 1,
    slots: [],
    root: {
      id: 'root',
      type: 'box',
      tag: 'section',
      style: {},
      children: [
        {
          id: 'img',
          type: 'image',
          image: {kind: 'static', value: {url: 'http://localhost:3000/icon.svg', alt: 'Logo', width: 32, height: 32}},
          style: {base: {width: raw('64px')}},
          actions: [tap('l', {kind: 'openLightbox', target: 'img'})],
        },
      ],
    },
  })
  await frame.getByRole('button', {name: 'Logo'}).click()
  const lightbox = frame.getByRole('dialog', {name: 'Logo'})
  await expect(lightbox).toBeVisible()
  await expect(lightbox.getByRole('button', {name: 'Close'})).toBeFocused()
  await lightbox.click()
  await expect(frame.locator('[data-instance-lightbox]')).toHaveCount(0)
})
