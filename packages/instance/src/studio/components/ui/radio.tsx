import {Radio as RadioPrimitive} from '@base-ui/react/radio'
import {cn} from '#instance/studio/utils/cn'

function Radio({className, ...props}: RadioPrimitive.Root.Props) {
  return (
    <RadioPrimitive.Root
      data-slot="radio"
      className={cn(
        'group/radio-group-item peer relative flex aspect-square size-4 shrink-0 rounded-full border border-line outline-none group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-line after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-accent focus-visible:ring-[3px] focus-visible:ring-accent/30 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-critical aria-invalid:ring-3 aria-invalid:ring-critical/20 aria-invalid:aria-checked:border-accent data-checked:border-accent data-checked:bg-accent data-checked:text-paper group-has-[:focus-visible]/field-label:data-checked:border-accent',
        className,
      )}
      {...props}
    />
  )
}

export {Radio}
