import {Box, Card} from '@sanity/ui'
import type {Dispatch, MouseEvent} from 'react'
import {DEFAULT_BREAKPOINTS} from '../../core/css'
import {sampleValues} from '../../core/sample'
import type {Breakpoint, Design} from '../../core/types'
import {DesignRenderer} from '../../react/InstanceBlock'
import {useInstanceConfig} from '../config'
import type {EditorAction} from './state'

/** Preview widths sit just inside each breakpoint so the edited breakpoint is the one showing. */
function previewWidth(breakpoint: Breakpoint, breakpoints = DEFAULT_BREAKPOINTS): number {
  switch (breakpoint) {
    case 'base':
      return 390
    case 'md':
      return Math.max(breakpoints.md + 32, 800)
    case 'lg':
      return Math.max(breakpoints.lg + 256, 1280)
  }
}

export function Canvas({design, scope, selectedId, breakpoint, dispatch}: {
  design: Design
  scope: string
  selectedId: string
  breakpoint: Breakpoint
  dispatch: Dispatch<EditorAction>
}) {
  const config = useInstanceConfig()

  const onClick = (event: MouseEvent) => {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-instance-node]')
    event.preventDefault()
    if (target?.dataset.instanceNode) dispatch({type: 'select', id: target.dataset.instanceNode})
  }

  return (
    <Card tone="transparent" height="fill" overflow="auto" padding={4}>
      <style>{`
        [data-instance-canvas] [data-instance-node]{cursor:default}
        [data-instance-canvas] [data-instance-node]:hover{outline:1px dashed #2276fc;outline-offset:-1px}
        [data-instance-canvas] [data-instance-node="${selectedId}"]{outline:2px solid #2276fc;outline-offset:-2px}
        [data-instance-canvas] [data-instance-node]:empty{min-height:24px}
      `}</style>
      <Box
        data-instance-canvas
        onClickCapture={onClick}
        style={{width: previewWidth(breakpoint, config.breakpoints), margin: '0 auto', background: '#fff', boxShadow: '0 1px 4px rgba(0,0,0,.15)'}}
      >
        <DesignRenderer
          design={design}
          scope={scope}
          values={sampleValues(design.slots)}
          tokens={config.tokens}
          components={config.components}
          breakpoints={config.breakpoints}
          nodeIds
        />
      </Box>
    </Card>
  )
}
