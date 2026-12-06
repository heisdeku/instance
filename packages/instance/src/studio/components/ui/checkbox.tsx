import {Checkbox as CheckboxPrimitive} from '@base-ui/react/checkbox'
import {Check as CheckIcon} from 'reicon-react'
import {cn} from '#instance/studio/utils/cn'

function Checkbox({className, ...props}: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        'peer relative flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-line-strong bg-raised transition-colors outline-none group-has-disabled/field:opacity-50 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-line after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-accent focus-visible:ring-[3px] focus-visible:ring-accent/30 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-critical aria-invalid:ring-3 aria-invalid:ring-critical/20 aria-invalid:aria-checked:border-accent data-checked:border-accent data-checked:bg-accent data-checked:text-on-accent group-has-[:focus-visible]/field-label:data-checked:border-accent',
        className,
      )}
      {...props}
    >
      <CheckboxIndicator />
    </CheckboxPrimitive.Root>
  )
}

function CheckboxIndicator({className, children, ...props}: CheckboxPrimitive.Indicator.Props) {
  return (
    <CheckboxPrimitive.Indicator
      data-slot="checkbox-indicator"
      className={cn('grid place-content-center text-current transition-none [&>svg]:size-3.5', className)}
      {...props}
    >
      {children ?? <CheckIcon />}
    </CheckboxPrimitive.Indicator>
  )
}

export {Checkbox, CheckboxIndicator}
