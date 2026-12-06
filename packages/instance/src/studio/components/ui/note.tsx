import type {ReactNode} from 'react'
import {cn} from '#instance/studio/utils/cn'

const tones = {
  critical: 'border-critical/20 bg-critical-soft text-critical',
  caution: 'border-caution/20 bg-caution-soft text-caution',
  neutral: 'border-line bg-paper text-ink',
} as const

export function Note({tone, children, className}: {tone: keyof typeof tones; children: ReactNode; className?: string}) {
  return <div className={cn('rounded-md border px-3 py-2 text-xs', tones[tone], className)}>{children}</div>
}
