import type {ReactNode} from 'react'
import {useColorSchemeValue} from 'sanity'
import {TooltipProvider} from '#instance/studio/components/ui/tooltip'
import {ConfigContext} from '#instance/studio/config-context'
import type {ResolvedConfig} from '#instance/studio/types'
import studioCss from './ui/studio.css?inline'

export function ConfigProvider({config, children}: {config: ResolvedConfig; children: ReactNode}) {
  const scheme = useColorSchemeValue()
  return (
    <TooltipProvider>
      <ConfigContext.Provider value={config}>
        <style href="instance-studio" precedence="instance-studio">
          {studioCss}
        </style>
        <style href={`instance-scheme-${scheme}`} precedence="instance-studio">
          {`:root{--instance-scheme:${scheme}}`}
        </style>
        {config.stylesheets.map((href) => (
          <link key={href} rel="stylesheet" href={href} precedence="instance-site" />
        ))}
        {children}
      </ConfigContext.Provider>
    </TooltipProvider>
  )
}
