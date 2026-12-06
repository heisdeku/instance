import {Button as BaseButton} from '@base-ui/react/button'
import {cva, type VariantProps} from 'class-variance-authority'
import type * as React from 'react'
import {Spinner} from '#instance/studio/components/ui/spinner'
import {cn} from '#instance/studio/utils/cn'

const buttonVariants = cva(
  "instance-press inline-flex max-w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-normal text-center rounded-md font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-faint disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: 'bg-accent text-on-accent hover:bg-accent/90',
        destructive: 'bg-critical text-on-accent hover:bg-critical/90',
        outline: 'border border-line-strong bg-transparent text-ink hover:bg-hover',
        secondary: 'bg-raised text-ink hover:bg-hover',
        ghost: 'bg-transparent text-ink hover:bg-hover',
        link: 'bg-transparent text-accent underline-offset-4 hover:underline',
        primary: 'bg-accent text-on-accent hover:bg-accent/90',
        critical: 'bg-transparent text-critical hover:bg-critical-soft',
      },
      size: {
        default: 'min-h-7 px-2.5 py-1 text-xs',
        xs: "min-h-6 px-2 py-0.5 text-[11px] [&_svg:not([class*='size-'])]:size-3.5",
        sm: 'min-h-6 px-2 py-0.5 text-xs',
        lg: 'min-h-8 px-3 py-1.5 text-[13px]',
        icon: 'size-7',
        'icon-xs': "size-5 rounded [&_svg:not([class*='size-'])]:size-3.5",
        'icon-sm': "size-6 [&_svg:not([class*='size-'])]:size-3.5",
        'icon-lg': 'size-8',
      },
    },
    defaultVariants: {variant: 'outline', size: 'default'},
  },
)

type ButtonProps = React.ComponentProps<typeof BaseButton> &
  VariantProps<typeof buttonVariants> & {
    loading?: boolean
  }

function Button({className, variant, size, loading = false, disabled, children, ...props}: ButtonProps) {
  const iconOnly = size?.startsWith('icon') ?? false
  return (
    <BaseButton
      data-slot="button"
      data-loading={loading || undefined}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      className={cn(buttonVariants({variant, size, className}))}
      {...props}
    >
      {loading && <Spinner />}
      {loading && iconOnly ? null : children}
    </BaseButton>
  )
}

export {Button, buttonVariants}
