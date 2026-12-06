import {useState} from 'react'
import {TOKEN_GROUPS, type TokenGroup} from '#instance/core/types'
import {PanelGroup} from '#instance/studio/components/builder/panel-group'
import {PanelSearch} from '#instance/studio/components/builder/panel-search'
import {useInstanceConfig} from '#instance/studio/hooks/use-instance-config'

const GROUP_TITLES: Record<TokenGroup, string> = {
  color: 'Color',
  space: 'Spacing',
  size: 'Size',
  fontFamily: 'Font family',
  fontSize: 'Font size',
  fontWeight: 'Font weight',
  lineHeight: 'Line height',
  radius: 'Radius',
  shadow: 'Shadow',
}

export function ThemePanel() {
  const {tokens, allowRawValues} = useInstanceConfig()
  const [query, setQuery] = useState('')
  const needle = query.trim().toLowerCase()
  const groups = TOKEN_GROUPS.map((group) => ({
    group,
    tokens: (tokens[group] ?? []).filter(
      (token) => token.name.toLowerCase().includes(needle) || (token.cssVar ?? '').toLowerCase().includes(needle),
    ),
  })).filter((entry) => entry.tokens.length > 0)
  const total = TOKEN_GROUPS.reduce((sum, group) => sum + (tokens[group]?.length ?? 0), 0)

  if (total === 0) {
    return (
      <div className="flex flex-col gap-2 px-4 py-3 text-[11px] leading-4 text-faint">
        <p className="text-xs text-ink">No tokens</p>
        <p>Every style takes free-form values. Pass `tokens` to instance() so pickers offer your site’s own scale.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-1 pb-3">
      <div className="flex h-7 items-center px-4 text-[11px] text-muted">
        {total} tokens{allowRawValues ? ' · custom values allowed' : ''}
      </div>
      <PanelSearch value={query} onChange={setQuery} placeholder="Search tokens" />
      {groups.map(({group, tokens: shown}) => (
        <PanelGroup key={group} title={GROUP_TITLES[group]} count={shown.length}>
          <ul className="m-0 flex list-none flex-col gap-0.5 p-0 px-2 pb-1">
            {shown.map((token) => (
              <li
                key={token.name}
                title={`${token.name}: ${token.value}`}
                className="flex h-7 items-center gap-2 rounded-md px-2 text-xs hover:bg-hover"
              >
                {group === 'color' ? (
                  <span
                    className="size-3.5 shrink-0 rounded-sm ring-1 ring-line-strong"
                    style={{background: token.value}}
                  />
                ) : null}
                <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-ink">
                  {token.cssVar ?? token.name}
                </span>
                {group === 'color' ? null : (
                  <span className="max-w-24 shrink-0 truncate text-[11px] text-faint">{token.value}</span>
                )}
              </li>
            ))}
          </ul>
        </PanelGroup>
      ))}
      {groups.length === 0 ? <p className="px-4 text-[11px] text-faint">No tokens match.</p> : null}
    </div>
  )
}
