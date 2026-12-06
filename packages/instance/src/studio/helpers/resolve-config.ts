import type {InstanceConfig, ResolvedConfig} from '#instance/studio/types'

export function resolveConfig(config: InstanceConfig): ResolvedConfig {
  const tokens = config.tokens ?? {}
  const hasTokens = Object.values(tokens).some((group) => group.length > 0)
  return {
    tokens,
    components: config.components ?? {},
    allowRawValues: config.allowRawValues ?? !hasTokens,
    approverRoles: config.approverRoles ?? ['administrator'],
    breakpoints: config.breakpoints,
    stylesheets: config.stylesheets ?? [],
    previewUrl: config.previewUrl,
  }
}
