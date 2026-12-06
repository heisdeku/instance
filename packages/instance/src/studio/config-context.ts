import {createContext} from 'react'
import type {ResolvedConfig} from '#instance/studio/types'

export const ConfigContext = createContext<ResolvedConfig | null>(null)
