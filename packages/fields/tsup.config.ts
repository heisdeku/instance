import {defineConfig} from 'tsup'

export default defineConfig({
  entry: {index: 'src/studio/index.ts', react: 'src/react/index.tsx'},
  format: 'esm',
  target: 'es2022',
  dts: true,
  clean: true,
  splitting: true,
  sourcemap: true,
})
