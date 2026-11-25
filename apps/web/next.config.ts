import type {NextConfig} from 'next'

// `instance` ships TypeScript source from the workspace during development.
const config: NextConfig = {transpilePackages: ['instance']}

export default config
