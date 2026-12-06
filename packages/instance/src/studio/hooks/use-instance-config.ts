import {useContext} from 'react'
import {ConfigContext} from '#instance/studio/config-context'
import type {ResolvedConfig} from '#instance/studio/types'

export function useInstanceConfig(): ResolvedConfig {
  const config = useContext(ConfigContext)
  if (!config) throw new Error('Instance components must render inside the instance() Studio plugin')
  return config
}
