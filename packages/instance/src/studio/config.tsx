import {createContext, useContext, type ReactNode} from 'react'
import type {Breakpoints} from '../core/css'
import type {Tokens} from '../core/types'
import type {InstanceComponents} from '../react/InstanceBlock'

export type InstanceConfig = {
  tokens?: Tokens
  components?: InstanceComponents
  allowRawValues?: boolean
  approverRoles?: string[]
  breakpoints?: Breakpoints
}

export type ResolvedConfig = {
  tokens: Tokens
  components: InstanceComponents
  allowRawValues: boolean
  approverRoles: string[]
  breakpoints?: Breakpoints
}

export function resolveConfig(config: InstanceConfig): ResolvedConfig {
  const tokens = config.tokens ?? {}
  const hasTokens = Object.values(tokens).some((group) => group.length > 0)
  return {
    tokens,
    components: config.components ?? {},
    allowRawValues: config.allowRawValues ?? !hasTokens,
    approverRoles: config.approverRoles ?? ['administrator'],
    breakpoints: config.breakpoints,
  }
}

const ConfigContext = createContext<ResolvedConfig | null>(null)

export function ConfigProvider({config, children}: {config: ResolvedConfig; children: ReactNode}) {
  return <ConfigContext.Provider value={config}>{children}</ConfigContext.Provider>
}

export function useInstanceConfig(): ResolvedConfig {
  const config = useContext(ConfigContext)
  if (!config) throw new Error('Instance components must render inside the instance() Studio plugin')
  return config
}

export const API_VERSION = '2025-02-19'
export const DEFINITION_TYPE = 'instance.blockDefinition'
export const BLOCK_TYPE = 'instance.block'
