import {Tooltip as TooltipPrimitive} from '@base-ui/react/tooltip'
import {cn} from '#instance/studio/utils/cn'

function TooltipProvider(props: TooltipPrimitive.Provider.Props) {
  return <TooltipPrimitive.Provider data-slot="tooltip-provider" {...props} />
}

function Tooltip({...props}: TooltipPrimitive.Root.Props) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />
}

function TooltipTrigger({...props}: TooltipPrimitive.Trigger.Props) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

function TooltipPortal(props: TooltipPrimitive.Portal.Props) {
  return <TooltipPrimitive.Portal data-slot="tooltip-portal" {...props} />
}

function TooltipPositioner({className, ...props}: TooltipPrimitive.Positioner.Props) {
  return (
    <TooltipPrimitive.Positioner
      data-slot="tooltip-positioner"
      className={cn('isolate z-[10000]', className)}
      {...props}
    />
  )
}

function TooltipPopup({className, ...props}: TooltipPrimitive.Popup.Props) {
  return (
    <TooltipPrimitive.Popup
      data-slot="tooltip-content"
      className={cn(
        'instance-tooltip z-[10000] inline-flex w-fit max-w-xs origin-(--transform-origin) items-center gap-1.5 rounded-md border border-line-strong bg-active px-2 py-1 text-[11px] text-ink shadow-(--shadow-menu)',
        className,
      )}
      {...props}
    />
  )
}

function TooltipContent({
  className,
  side = 'top',
  sideOffset = 6,
  align = 'center',
  alignOffset = 0,
  children,
  ...props
}: TooltipPrimitive.Popup.Props &
  Pick<TooltipPrimitive.Positioner.Props, 'align' | 'alignOffset' | 'side' | 'sideOffset'>) {
  return (
    <TooltipPortal>
      <TooltipPositioner align={align} alignOffset={alignOffset} side={side} sideOffset={sideOffset}>
        <TooltipPopup className={className} {...props}>
          {children}
        </TooltipPopup>
      </TooltipPositioner>
    </TooltipPortal>
  )
}

export {Tooltip, TooltipContent, TooltipPopup, TooltipPortal, TooltipPositioner, TooltipProvider, TooltipTrigger}
