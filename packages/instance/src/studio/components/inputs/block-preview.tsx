import {Suspense} from 'react'
import {sampleValues} from '#instance/core/helpers/sample-values'
import {scopeFor} from '#instance/core/helpers/scope-for'
import type {Design} from '#instance/core/types'
import {DesignRenderer} from '#instance/react/components/design-renderer'
import {useInstanceConfig} from '#instance/studio/hooks/use-instance-config'

export function BlockPreview({
  design,
  id,
  version,
  height = 160,
}: {
  design: Design
  id: string
  version: number
  height?: number
}) {
  const config = useInstanceConfig()
  return (
    <div className="overflow-hidden bg-white" style={{height, pointerEvents: 'none', colorScheme: 'light'}} aria-hidden>
      <div style={{width: '400%', transform: 'scale(0.25)', transformOrigin: '0 0'}}>
        <Suspense fallback={null}>
          <DesignRenderer
            design={design}
            scope={scopeFor(id, `preview${version}`)}
            values={sampleValues(design.slots)}
            components={config.components}
            breakpoints={config.breakpoints}
          />
        </Suspense>
      </div>
    </div>
  )
}
