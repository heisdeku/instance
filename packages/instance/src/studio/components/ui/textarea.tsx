import type * as React from 'react'
import {cn} from '#instance/studio/utils/cn'

function Textarea({className, ...props}: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'flex min-h-16 w-full px-2 py-1.5 leading-[18px] rounded-md border border-transparent bg-raised text-xs text-ink outline-none transition-colors hover:border-line-strong placeholder:text-faint focus-visible:border-faint disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-critical',
        className,
      )}
      {...props}
    />
  )
}

export {Textarea}
