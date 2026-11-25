import {ArrowLeftIcon} from '@sanity/icons/ArrowLeft'
import {DesktopIcon} from '@sanity/icons/Desktop'
import {DocumentIcon} from '@sanity/icons/Document'
import {MobileDeviceIcon} from '@sanity/icons/MobileDevice'
import {RedoIcon} from '@sanity/icons/Redo'
import {UndoIcon} from '@sanity/icons/Undo'
import {Box, Button, Card, Flex, Grid, Spinner, Stack, Tab, TabList, TabPanel, Text} from '@sanity/ui'
import {useEffect, useReducer, useRef, useState, type ReactNode} from 'react'
import {useDocumentOperation, useEditState} from 'sanity'
import {IntentLink, StateLink} from 'sanity/router'
import {scopeFor} from '../../core/css'
import {parseDesign} from '../../core/parse'
import {findNode} from '../../core/tree'
import type {Breakpoint, Design, NodeType} from '../../core/types'
import {DEFINITION_TYPE} from '../config'
import {REVIEW_STATUSES, type ReviewStatus} from '../schema'
import {Canvas} from './Canvas'
import {NODE_LABELS} from './labels'
import {Layers} from './Layers'
import {NodeInspector} from './NodeInspector'
import {SlotsPanel} from './SlotsPanel'
import {StyleInspector} from './StyleInspector'
import {editorReducer, initialState} from './state'

type DefinitionDoc = {title?: string; design?: string; review?: {status?: ReviewStatus; note?: string}}

const INSERTABLE: NodeType[] = ['box', 'heading', 'text', 'richText', 'image', 'button', 'divider', 'repeater', 'component']

export function Editor({id}: {id: string}) {
  const editState = useEditState(id, DEFINITION_TYPE)
  if (!editState.ready) return <Centered><Spinner muted /></Centered>

  const doc = (editState.draft ?? editState.published) as DefinitionDoc | null
  if (!doc) return <Centered><Text>This block does not exist.</Text></Centered>
  if (!doc.design) return <Centered><Text>This block has no design field yet.</Text></Centered>

  const parsed = parseDesign(doc.design)
  if (!parsed.ok) {
    return (
      <Centered>
        <Stack gap={3}>
          <Text weight="semibold">The stored design could not be read.</Text>
          {parsed.issues.slice(0, 5).map((issue, i) => <Text key={i} size={1} muted>{issue.path}: {issue.message}</Text>)}
        </Stack>
      </Centered>
    )
  }
  // Keyed by id so switching blocks resets history and selection.
  return <EditorWorkspace key={id} id={id} doc={doc} initial={parsed.design} />
}

function EditorWorkspace({id, doc, initial}: {id: string; doc: DefinitionDoc; initial: Design}) {
  const [state, dispatch] = useReducer(editorReducer, initial, initialState)
  const [tab, setTab] = useState<'layer' | 'style' | 'fields'>('layer')
  const saved = useAutosave(id, state.design)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'z') return
      if ((event.target as HTMLElement).closest('input, textarea, select')) return
      event.preventDefault()
      dispatch({type: event.shiftKey ? 'redo' : 'undo'})
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const selected = findNode(state.design.root, state.selectedId) ?? state.design.root
  const check = parseDesign(JSON.stringify(state.design))
  const status = doc.review?.status ?? 'draft'

  return (
    <Flex direction="column" height="fill">
      <Card borderBottom padding={2}>
        <Flex align="center" gap={2}>
          <Button as={StateLink} state={{}} mode="bleed" icon={ArrowLeftIcon} aria-label="All blocks" />
          <Box flex={1}>
            <Text weight="semibold" textOverflow="ellipsis">{doc.title || 'Untitled block'}</Text>
          </Box>
          <Text size={1} muted>{REVIEW_STATUSES.find((s) => s.value === status)?.title}</Text>
          <Text size={1} muted data-testid="instance-save-state">{saved ? 'Saved' : 'Saving…'}</Text>
          <BreakpointSwitch value={state.breakpoint} onChange={(breakpoint) => dispatch({type: 'breakpoint', breakpoint})} />
          <Button mode="bleed" icon={UndoIcon} aria-label="Undo" disabled={!state.past.length} onClick={() => dispatch({type: 'undo'})} />
          <Button mode="bleed" icon={RedoIcon} aria-label="Redo" disabled={!state.future.length} onClick={() => dispatch({type: 'redo'})} />
          <Button as={IntentLink} intent="edit" params={{id, type: DEFINITION_TYPE}} icon={DocumentIcon} text="Review" mode="ghost" />
        </Flex>
      </Card>

      {status === 'changesRequested' && doc.review?.note ? (
        <Card tone="caution" padding={3} borderBottom>
          <Text size={1}><strong>Changes requested:</strong> {doc.review.note}</Text>
        </Card>
      ) : null}
      {!check.ok ? (
        <Card tone="critical" padding={3} borderBottom>
          <Text size={1}>Fix before submitting: {check.issues[0]?.message}{check.issues[0]?.path ? ` (${check.issues[0].path})` : ''}</Text>
        </Card>
      ) : null}

      <Grid style={{flex: 1, minHeight: 0, gridTemplateColumns: '260px minmax(0, 1fr) 320px'}}>
        <Card borderRight overflow="auto" padding={3}>
          <Stack gap={4}>
            <Stack gap={2}>
              <Text size={1} weight="semibold">Add</Text>
              <Flex gap={1} wrap="wrap">
                {INSERTABLE.map((type) => (
                  <Button key={type} mode="ghost" fontSize={1} padding={2} text={NODE_LABELS[type]}
                    onClick={() => dispatch({type: 'add', nodeType: type})} data-testid={`instance-add-${type}`} />
                ))}
              </Flex>
            </Stack>
            <Stack gap={2}>
              <Text size={1} weight="semibold">Layers</Text>
              <Layers root={state.design.root} selectedId={state.selectedId} dispatch={dispatch} />
            </Stack>
          </Stack>
        </Card>

        <Canvas
          design={state.design}
          scope={scopeFor(id, 'builder')}
          selectedId={state.selectedId}
          breakpoint={state.breakpoint}
          dispatch={dispatch}
        />

        <Card borderLeft overflow="auto" padding={3}>
          <Stack gap={3}>
            <TabList gap={1}>
              <Tab id="layer" aria-controls="layer-panel" label="Layer" selected={tab === 'layer'} onClick={() => setTab('layer')} />
              <Tab id="style" aria-controls="style-panel" label="Style" selected={tab === 'style'} onClick={() => setTab('style')} />
              <Tab id="fields" aria-controls="fields-panel" label="Fields" selected={tab === 'fields'} onClick={() => setTab('fields')} />
            </TabList>
            <TabPanel id="layer-panel" aria-labelledby="layer" hidden={tab !== 'layer'}>
              <NodeInspector root={state.design.root} node={selected} slots={state.design.slots} dispatch={dispatch} />
            </TabPanel>
            <TabPanel id="style-panel" aria-labelledby="style" hidden={tab !== 'style'}>
              <Stack gap={3}>
                <Text size={1} muted>
                  Editing {state.breakpoint === 'base' ? 'all screens' : `${state.breakpoint === 'md' ? 'tablet' : 'desktop'} and up`}.
                </Text>
                <StyleInspector node={selected} breakpoint={state.breakpoint} dispatch={dispatch} />
              </Stack>
            </TabPanel>
            <TabPanel id="fields-panel" aria-labelledby="fields" hidden={tab !== 'fields'}>
              <SlotsPanel slots={state.design.slots} dispatch={dispatch} />
            </TabPanel>
          </Stack>
        </Card>
      </Grid>
    </Flex>
  )
}

/** Writes the design to the draft half a second after the last change. Returns whether it is saved. */
function useAutosave(id: string, design: Design): boolean {
  const {patch} = useDocumentOperation(id, DEFINITION_TYPE)
  const json = JSON.stringify(design)
  const savedJson = useRef(json)
  const [saved, setSaved] = useState(true)

  useEffect(() => {
    if (json === savedJson.current) return
    setSaved(false)
    const timer = setTimeout(() => {
      patch.execute([{set: {design: json}}])
      savedJson.current = json
      setSaved(true)
    }, 500)
    return () => clearTimeout(timer)
  }, [json, patch])

  return saved
}

const BREAKPOINT_OPTIONS: {value: Breakpoint; label: string; icon: typeof DesktopIcon}[] = [
  {value: 'base', label: 'Phone', icon: MobileDeviceIcon},
  {value: 'md', label: 'Tablet', icon: MobileDeviceIcon},
  {value: 'lg', label: 'Desktop', icon: DesktopIcon},
]

function BreakpointSwitch({value, onChange}: {value: Breakpoint; onChange: (value: Breakpoint) => void}) {
  return (
    <Flex gap={1}>
      {BREAKPOINT_OPTIONS.map((option) => (
        <Button key={option.value} mode={value === option.value ? 'default' : 'bleed'} icon={option.icon} text={option.label}
          fontSize={1} padding={2} selected={value === option.value} onClick={() => onChange(option.value)} />
      ))}
    </Flex>
  )
}

function Centered({children}: {children: ReactNode}) {
  return <Flex height="fill" align="center" justify="center" padding={5}>{children}</Flex>
}
