import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {defineConfig, type Options} from 'tsup'

type Plugin = NonNullable<Options['esbuildPlugins']>[number]

const rawText: Plugin = {
  name: 'raw-text',
  setup(build) {
    build.onResolve({filter: /\?raw$/}, (args) => ({
      path: `${createRequire(resolve(args.resolveDir, 'index.js')).resolve(args.path.replace(/\?raw$/, ''))}.raw`,
      namespace: 'raw-text',
    }))
    build.onLoad({filter: /.*/, namespace: 'raw-text'}, (args) => {
      const file = args.path.slice(0, -'.raw'.length)
      return {contents: readFileSync(file, 'utf8'), loader: 'text', watchFiles: [file]}
    })
  },
}

export default defineConfig((options): Options[] => [
  {
    entry: {
      index: 'src/studio/plugin.tsx',
      'instance-block': 'src/studio/instance-block-member.ts',
      react: 'src/react/components/instance-block.tsx',
      'react-projection': 'src/react/helpers/projection.ts',
      'react-preview': 'src/react/components/instance-preview.tsx',
      'tokens-from-theme-css': 'src/core/helpers/tokens-from-theme-css.ts',
    },
    format: 'esm',
    target: 'es2022',
    dts: true,
    clean: !options.watch,
    splitting: true,
    noExternal: [/\?raw$/],
    sourcemap: true,
    esbuildPlugins: [
      rawText,
      {
        name: 'client-runtime',
        setup(build) {
          build.onResolve({filter: /react\/components\/instance-runtime$/}, () => ({
            path: './react-runtime.js',
            external: true,
          }))
        },
      },
      {
        name: 'tailwind-inline',
        setup(build) {
          build.onResolve({filter: /\.css\?inline$/}, (args) => ({
            path: resolve(args.resolveDir, args.path),
            namespace: 'tailwind-inline',
          }))
          build.onLoad({filter: /.*/, namespace: 'tailwind-inline'}, (args) => {
            const input = args.path.replace(/\?inline$/, '')
            return {
              contents: execFileSync('tailwindcss', ['--input', input, '--minify'], {
                encoding: 'utf8',
                stdio: ['ignore', 'pipe', 'inherit'],
              }),
              loader: 'text',
              watchFiles: [input],
            }
          })
        },
      },
    ],
  },
  {
    entry: {'react-runtime': 'src/react/components/instance-runtime.tsx'},
    format: 'esm',
    target: 'es2022',
    dts: true,
    banner: {js: "'use client'"},
    clean: false,
    sourcemap: true,
  },
  {
    entry: {cli: 'src/eject/cli.ts'},
    format: 'esm',
    platform: 'node',
    target: 'node20',
    banner: {js: '#!/usr/bin/env node'},
    noExternal: [/\?raw$/],
    esbuildPlugins: [rawText],
    clean: false,
    sourcemap: true,
  },
])
