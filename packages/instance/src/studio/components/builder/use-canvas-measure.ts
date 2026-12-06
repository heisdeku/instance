import {type RefObject, useEffect, useEffectEvent, useLayoutEffect, useState} from 'react'
import type {Breakpoint} from '#instance/core/types'
import {measure, type Target} from '#instance/studio/components/builder/canvas-geometry'
import type {Measured} from '#instance/studio/components/builder/selection-overlay'
import type {View} from '#instance/studio/helpers/viewport'

export function useCanvasMeasure(
  world: RefObject<HTMLDivElement | null>,
  viewport: RefObject<HTMLDivElement | null>,
  at: {view: View; selectedId: string; breakpoint: Breakpoint; hover: Target | null},
): Measured {
  const [measured, setMeasured] = useState<Measured>({hover: null, selection: [], active: null})
  const remeasure = useEffectEvent(() => {
    if (world.current && viewport.current) setMeasured(measure(world.current, viewport.current, at))
  })

  const {view, selectedId, breakpoint, hover} = at
  useLayoutEffect(() => {
    if (world.current && viewport.current)
      setMeasured(measure(world.current, viewport.current, {view, selectedId, breakpoint, hover}))
  }, [world, viewport, view, selectedId, breakpoint, hover])

  useEffect(() => {
    const frames = world.current!
    const resizes = new ResizeObserver(() => remeasure())
    resizes.observe(frames)
    resizes.observe(viewport.current!)
    const mutations = new MutationObserver((records) => {
      const fromDesign = records.some((record) => {
        const element = record.target instanceof Element ? record.target : record.target.parentElement
        return !element?.closest('[data-instance-editor]')
      })
      if (fromDesign) remeasure()
    })
    mutations.observe(frames, {subtree: true, childList: true, characterData: true, attributes: true})
    const onLoad = () => remeasure()
    frames.addEventListener('load', onLoad, true)
    void document.fonts.ready.then(onLoad)
    return () => {
      resizes.disconnect()
      mutations.disconnect()
      frames.removeEventListener('load', onLoad, true)
    }
  }, [world, viewport])

  return measured
}
