import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {defineConfig} from 'vitest/config'

const src = fileURLToPath(new URL('./src/', import.meta.url))
const require = createRequire(import.meta.url)

export default defineConfig({
  test: {include: ['test/**/*.test.{ts,tsx}']},
  resolve: {
    alias: [{find: /^#instance\//, replacement: src}],
  },
  plugins: [
    {
      name: 'raw-text',
      enforce: 'pre',
      resolveId: (id) => (id.endsWith('.css?raw') ? `\0raw:${require.resolve(id.slice(0, -'?raw'.length))}.js` : null),
      load: (id) =>
        id.startsWith('\0raw:')
          ? `export default ${JSON.stringify(readFileSync(id.slice('\0raw:'.length, -'.js'.length), 'utf8'))}`
          : null,
    },
  ],
})
