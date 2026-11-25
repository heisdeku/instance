import {CloseIcon} from '@sanity/icons/Close'
import {Box, Button, Card, Flex, Select, Stack, Text, TextInput} from '@sanity/ui'
import {useState, type Dispatch} from 'react'
import {rawCssValue} from '../../core/parse'
import {resolveStyleValue} from '../../core/css'
import {BREAKPOINTS, STYLE_PROPERTIES, type BlockNode, type Breakpoint, type StyleProperty, type StyleValue} from '../../core/types'
import {useInstanceConfig} from '../config'
import {STYLE_GROUPS} from './labels'
import type {EditorAction} from './state'

const CUSTOM = '__custom'

/** The value a smaller breakpoint already sets, shown as the placeholder for this one. */
function inherited(node: BlockNode, breakpoint: Breakpoint, property: StyleProperty): StyleValue | undefined {
  const index = BREAKPOINTS.indexOf(breakpoint)
  for (let i = index - 1; i >= 0; i--) {
    const value = node.style[BREAKPOINTS[i]!]?.[property]
    if (value) return value
  }
  return undefined
}

export function StyleInspector({node, breakpoint, dispatch}: {node: BlockNode; breakpoint: Breakpoint; dispatch: Dispatch<EditorAction>}) {
  return (
    <Stack gap={3}>
      {STYLE_GROUPS.map((group, i) => (
        <details key={group.title} open={i < 2}>
          <summary style={{cursor: 'pointer', padding: '4px 0'}}>
            <Text as="span" size={1} weight="semibold">
              {group.title}
            </Text>
          </summary>
          <Stack gap={2} paddingTop={2}>
            {group.properties.map(({property, label, options}) => (
              <StyleControl
                key={`${node.id}-${breakpoint}-${property}`}
                label={label}
                property={property}
                options={options}
                value={node.style[breakpoint]?.[property]}
                inherited={inherited(node, breakpoint, property)}
                onChange={(value) => dispatch({type: 'style', id: node.id, property, value})}
              />
            ))}
          </Stack>
        </details>
      ))}
    </Stack>
  )
}

function StyleControl(props: {
  label: string
  property: StyleProperty
  options?: string[]
  value?: StyleValue
  inherited?: StyleValue
  onChange: (value: StyleValue | null) => void
}) {
  const {tokens, allowRawValues} = useInstanceConfig()
  const group = STYLE_PROPERTIES[props.property]
  const groupTokens = group ? (tokens[group] ?? []) : []
  const useTokens = group !== null && groupTokens.length > 0
  const [customOpen, setCustomOpen] = useState(props.value?.kind === 'raw')

  const placeholder = props.inherited ? (resolveStyleValue(props.inherited, tokens) ?? '') : ''
  const missingToken = props.value?.kind === 'token' && resolveStyleValue(props.value, tokens) === null

  return (
    <Flex align="flex-start" gap={2}>
      <Box style={{width: 96, flexShrink: 0, paddingTop: 8}}>
        <Text size={1} muted>
          {props.label}
        </Text>
      </Box>
      <Stack gap={1} flex={1}>
        {useTokens && group ? (
          <Select
            fontSize={1}
            padding={2}
            value={props.value?.kind === 'token' ? props.value.token : customOpen ? CUSTOM : ''}
            onChange={(event) => {
              const next = event.currentTarget.value
              if (next === CUSTOM) return setCustomOpen(true)
              setCustomOpen(false)
              props.onChange(next ? {kind: 'token', group, token: next} : null)
            }}
          >
            <option value="">{placeholder ? `Inherit (${placeholder})` : 'Not set'}</option>
            {groupTokens.map((token) => (
              <option key={token.name} value={token.name}>
                {token.name} · {token.value}
              </option>
            ))}
            {allowRawValues ? <option value={CUSTOM}>Custom value…</option> : null}
          </Select>
        ) : null}
        {!useTokens || customOpen ? (
          <RawInput
            property={props.property}
            options={props.options}
            value={props.value?.kind === 'raw' ? props.value.value : ''}
            placeholder={useTokens ? 'Custom value' : placeholder}
            disabled={useTokens && !allowRawValues}
            onCommit={(value) => props.onChange(value ? {kind: 'raw', value} : null)}
          />
        ) : null}
        {missingToken ? (
          <Card tone="caution" padding={2} radius={2}>
            <Text size={0}>Token “{props.value?.kind === 'token' && props.value.token}” is not in this site’s tokens.</Text>
          </Card>
        ) : null}
      </Stack>
    </Flex>
  )
}

function RawInput(props: {
  property: StyleProperty
  options?: string[]
  value: string
  placeholder: string
  disabled: boolean
  onCommit: (value: string) => void
}) {
  const [draft, setDraft] = useState(props.value)
  const result = draft.trim() ? rawCssValue.safeParse(draft) : null
  const invalid = result !== null && !result.success
  const listId = props.options ? `instance-options-${props.property}` : undefined

  const commit = () => {
    if (invalid || draft.trim() === props.value) return
    props.onCommit(draft.trim())
  }

  return (
    <Stack gap={1}>
      <Flex gap={1}>
        <Box flex={1}>
          <TextInput
            fontSize={1}
            padding={2}
            value={draft}
            placeholder={props.placeholder}
            disabled={props.disabled}
            customValidity={invalid ? 'Invalid value' : undefined}
            list={listId}
            onChange={(event) => setDraft(event.currentTarget.value)}
            onBlur={commit}
            onKeyDown={(event) => {
              if (event.key === 'Enter') commit()
            }}
          />
          {listId ? (
            <datalist id={listId}>
              {props.options!.map((option) => (
                <option key={option} value={option} />
              ))}
            </datalist>
          ) : null}
        </Box>
        {props.value ? (
          <Button
            mode="bleed"
            icon={CloseIcon}
            padding={2}
            aria-label="Clear"
            onClick={() => {
              setDraft('')
              props.onCommit('')
            }}
          />
        ) : null}
      </Flex>
      {invalid ? (
        <Text size={0} style={{color: 'var(--card-badge-critical-fg-color, #c33)'}}>
          {result.error.issues[0]?.message}
        </Text>
      ) : null}
    </Stack>
  )
}
