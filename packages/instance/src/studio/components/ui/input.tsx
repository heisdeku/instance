import {Input as BaseInput} from '@base-ui/react/input'
import type * as React from 'react'
import {cn} from '#instance/studio/utils/cn'

function Input({className, ...props}: React.ComponentProps<typeof BaseInput>) {
  return (
    <BaseInput
      data-slot="input"
      className={cn(
        'flex h-7 w-full min-w-0 px-2 py-1 font-normal [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none rounded-md border border-transparent bg-raised text-xs text-ink outline-none transition-colors hover:border-line-strong placeholder:text-faint focus-visible:border-faint disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-critical',
        className,
      )}
      {...props}
    />
  )
}

export {Input}
