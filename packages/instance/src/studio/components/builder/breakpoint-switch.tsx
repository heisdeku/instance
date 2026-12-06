import {Mobile3, Monitor3, Tablet} from 'reicon-react'
import type {Breakpoint} from '#instance/core/types'
import {Segmented} from '#instance/studio/components/builder/segmented'

const SCOPE: Record<Breakpoint, string> = {
  base: 'Styles apply to every screen.',
  md: 'Styles apply to tablet and up.',
  lg: 'Styles apply to desktop.',
}

export function BreakpointSwitch({value, onChange}: {value: Breakpoint; onChange: (value: Breakpoint) => void}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Segmented
        label="Breakpoint"
        value={value}
        onChange={onChange}
        items={[
          {value: 'base', label: 'Phone', icon: Mobile3},
          {value: 'md', label: 'Tablet', icon: Tablet},
          {value: 'lg', label: 'Desktop', icon: Monitor3},
        ]}
      />
      <p className="text-[11px] leading-4 text-faint">{SCOPE[value]}</p>
    </div>
  )
}
