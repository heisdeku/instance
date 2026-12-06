import {type ReactNode, useState} from 'react'
import {AngleDown, AngleRight} from 'reicon-react'

export function PanelGroup({
  title,
  count,
  action,
  defaultOpen = true,
  children,
}: {
  title: string
  count?: number
  action?: ReactNode
  defaultOpen?: boolean
  children: ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  const Chevron = open ? AngleDown : AngleRight
  return (
    <section className="flex flex-col">
      <div className="flex h-7 items-center gap-1 pr-4 pl-1.5">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="flex h-6 min-w-0 flex-1 cursor-pointer items-center gap-1.5 rounded-md border-0 bg-transparent px-1 text-left font-[inherit] text-xs font-medium text-ink hover:bg-hover"
        >
          <Chevron size={12} className="shrink-0 text-muted" />
          <span className="truncate">{title}</span>
        </button>
        {action}
        {count === undefined ? null : <span className="text-[11px] text-faint tabular-nums">{count}</span>}
      </div>
      {open ? children : null}
    </section>
  )
}
