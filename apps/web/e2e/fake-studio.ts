import {expect, type Page} from '@playwright/test'

export async function fakeStudio(page: Page, origin: string) {
  await page.route(`${origin}/e2e-parent`, (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: `<iframe id="preview" src="http://localhost:3000/instance-preview" style="width:800px;height:600px"></iframe>
<script>
  window.messages = []
  addEventListener('message', (event) => window.messages.push(event.data))
  window.render = (designJson) => document.getElementById('preview').contentWindow.postMessage(
    {source: 'instance', type: 'render', designJson, values: [], scope: 'ibtest'}, 'http://localhost:3000')
</script>`,
    }),
  )
  await page.goto(`${origin}/e2e-parent`)
  await expect
    .poll(() =>
      page.evaluate(() => (window as unknown as {messages: {type: string}[]}).messages.some((m) => m.type === 'ready')),
    )
    .toBe(true)
}
