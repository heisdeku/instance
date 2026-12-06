import {Toolbar as ToolbarPrimitive} from '@base-ui/react/toolbar'
import {buttonVariants} from '#instance/studio/components/ui/button'
import {cn} from '#instance/studio/utils/cn'

function Toolbar({className, ...props}: ToolbarPrimitive.Root.Props) {
  return (
    <ToolbarPrimitive.Root
      data-slot="toolbar"
      className={cn(
        'flex w-fit items-center gap-1 rounded-md border border-line bg-paper p-1 data-[orientation=vertical]:flex-col',
        className,
      )}
      {...props}
    />
  )
}

function ToolbarButton({className, ...props}: ToolbarPrimitive.Button.Props) {
  return (
    <ToolbarPrimitive.Button
      data-slot="toolbar-button"
      className={cn(buttonVariants({variant: 'ghost', size: 'sm'}), className)}
      {...props}
    />
  )
}

function ToolbarSeparator({className, ...props}: ToolbarPrimitive.Separator.Props) {
  return (
    <ToolbarPrimitive.Separator
      data-slot="toolbar-separator"
      className={cn(
        'mx-1 h-5 w-px shrink-0 bg-line data-[orientation=horizontal]:my-1 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-5',
        className,
      )}
      {...props}
    />
  )
}

export {Toolbar, ToolbarButton, ToolbarSeparator}
