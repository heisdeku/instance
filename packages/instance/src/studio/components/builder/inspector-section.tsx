import type {ReactNode} from 'react'
import {InfoCircle} from 'reicon-react'
import {Tooltip, TooltipContent, TooltipTrigger} from '#instance/studio/components/ui/tooltip'

export const ICON_BUTTON =
  'flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted hover:bg-hover hover:text-ink'

export function InspectorSection({
  title,
  info,
  action,
  children,
}: {
  title: string
  info?: string
  action?: ReactNode
  children?: ReactNode
}) {
  return (
    <section className="flex flex-col gap-2 border-b border-line px-3 py-2.5 last:border-b-0">
      <div className="flex h-6 items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1">
          <h3 className="m-0 text-xs font-medium text-ink">{title}</h3>
          {info ? <InfoTip label={title}>{info}</InfoTip> : null}
        </div>
        {action}
      </div>
      {children ? <div className="flex flex-col gap-2 pb-0.5 empty:hidden">{children}</div> : null}
    </section>
  )
}

export function InfoTip({label, children}: {label: string; children: string}) {
  return (
    <Tooltip>
      <TooltipTrigger
        aria-label={`About ${label.toLowerCase()}`}
        className="flex size-5 shrink-0 cursor-help items-center justify-center rounded border-0 bg-transparent p-0 text-faint hover:text-ink"
      >
        <InfoCircle size={12} />
      </TooltipTrigger>
      <TooltipContent side="left" className="max-w-60 leading-4">
        {children}
      </TooltipContent>
    </Tooltip>
  )
}
