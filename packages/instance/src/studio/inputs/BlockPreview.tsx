import {Box} from '@sanity/ui'
import {sampleValues} from '../../core/sample'
import {scopeFor} from '../../core/css'
import type {Design} from '../../core/types'
import {DesignRenderer} from '../../react/InstanceBlock'
import {useInstanceConfig} from '../config'


export function BlockPreview({design, id, version, height = 160}: {design: Design; id: string; version: number; height?: number}) {
  const config = useInstanceConfig()
  return (
    <Box style={{height, overflow: 'hidden', pointerEvents: 'none', background: '#fff'}} aria-hidden>
      <div style={{width: '400%', transform: 'scale(0.25)', transformOrigin: '0 0'}}>
        <DesignRenderer
          design={design}
          scope={scopeFor(id, `preview${version}`)}
          values={sampleValues(design.slots)}
          tokens={config.tokens}
          components={config.components}
          breakpoints={config.breakpoints}
        />
      </div>
    </Box>
  )
}
