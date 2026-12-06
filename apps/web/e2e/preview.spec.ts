import {expect, test} from '@playwright/test'
import {fakeStudio} from './fake-studio'

const STUDIO = 'http://localhost:3333'
const DESIGN = {
  version: 1,
  slots: [],
  root: {
    id: 'root',
    type: 'box',
    tag: 'section',
    style: {base: {paddingTop: {kind: 'raw', value: '24px'}}},
    children: [{id: 'h', type: 'heading', level: 2, text: {kind: 'static', value: 'From the builder'}, style: {}}],
  },
}

test('the preview route renders a design the Studio sends, playing its effects like the page', async ({page}) => {
  await fakeStudio(page, STUDIO)
  const animated = structuredClone(DESIGN) as typeof DESIGN & {root: {children: Record<string, unknown>[]}}
  animated.root.children[0]!.effects = {
    appear: {
      trigger: 'inView',
      from: {opacity: 0, x: 0, y: 24, scale: 1, rotate: 0, blur: 0},
      duration: 0.4,
      delay: 0,
      easing: 'ease-out',
      stagger: 0,
      once: true,
    },
  }
  await page.evaluate(
    (json) => (window as unknown as {render: (j: string) => void}).render(json),
    JSON.stringify(animated),
  )
  const heading = page.frameLocator('#preview').getByRole('heading', {name: 'From the builder'})
  await expect(heading).toBeVisible()
  await expect(heading).toHaveAttribute('data-instance-appeared', '')
  await expect.poll(() => heading.evaluate((element) => getComputedStyle(element).opacity)).toBe('1')
})

test('the preview route rejects unsafe CSS in a design', async ({page}) => {
  await fakeStudio(page, STUDIO)
  const unsafe = structuredClone(DESIGN)
  unsafe.root.style.base.paddingTop.value = '1px;}body{display:none'
  await page.evaluate(
    (json) => (window as unknown as {render: (j: string) => void}).render(json),
    JSON.stringify(unsafe),
  )
  await expect(page.frameLocator('#preview').getByText(/not allowed in a CSS value/)).toBeVisible()
})

test('the preview route ignores pages from other origins', async ({page}) => {
  await fakeStudio(page, 'http://localhost:4444').catch(() => undefined)
  await page.evaluate(
    (json) => (window as unknown as {render: (j: string) => void}).render(json),
    JSON.stringify(DESIGN),
  )
  await page.waitForTimeout(1000)
  await expect(page.frameLocator('#preview').getByRole('heading', {name: 'From the builder'})).toHaveCount(0)
})

test('interactions switch a box between its states, by mouse and keyboard', async ({page}) => {
  await fakeStudio(page, STUDIO)
  const raw = (value: string) => ({kind: 'raw', value})
  const design = {
    version: 1,
    slots: [],
    root: {
      id: 'root',
      type: 'box',
      tag: 'section',
      style: {},
      children: [
        {
          id: 'card',
          type: 'box',
          tag: 'div',
          style: {},
          variants: [{_key: 'v', name: 'open', title: 'Open', overrides: {body: {base: {opacity: raw('1')}}}}],
          variantTransition: {duration: 0, easing: 'ease'},
          children: [
            {
              id: 'title',
              type: 'text',
              text: {kind: 'static', value: 'Question'},
              style: {},
              actions: [{_key: 'a', trigger: 'tap', action: {kind: 'toggleVariant', target: 'card', variant: 'open'}}],
            },
            {id: 'body', type: 'text', text: {kind: 'static', value: 'Answer'}, style: {base: {opacity: raw('0')}}},
          ],
        },
      ],
    },
  }
  await page.evaluate(
    (json) => (window as unknown as {render: (j: string) => void}).render(json),
    JSON.stringify(design),
  )
  const frame = page.frameLocator('#preview')
  const question = frame.getByRole('button', {name: 'Question'})
  const answer = frame.getByText('Answer')
  await expect(answer).toHaveCSS('opacity', '0')

  await question.click()
  await expect(answer).toHaveCSS('opacity', '1')
  await question.click()
  await expect(answer).toHaveCSS('opacity', '0')

  await question.focus()
  await question.press('Enter')
  await expect(answer).toHaveCSS('opacity', '1')
})
