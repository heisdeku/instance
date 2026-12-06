import {Field as FieldPrimitive} from '@base-ui/react/field'
import type {ReactNode} from 'react'
import {cn} from '#instance/studio/utils/cn'

function FieldRoot({className, ...props}: FieldPrimitive.Root.Props) {
  return <FieldPrimitive.Root data-slot="field" className={cn('flex flex-col gap-1', className)} {...props} />
}

function FieldLabel({className, ...props}: FieldPrimitive.Label.Props) {
  return (
    <FieldPrimitive.Label
      data-slot="field-label"
      className={cn('text-[11px] leading-4 text-muted data-disabled:opacity-50', className)}
      {...props}
    />
  )
}

function FieldDescription({className, ...props}: FieldPrimitive.Description.Props) {
  return (
    <FieldPrimitive.Description
      data-slot="field-description"
      className={cn('text-[11px] leading-4 text-faint', className)}
      {...props}
    />
  )
}

function Field({label, hint, children}: {label: string; hint?: string; children: ReactNode}) {
  return (
    <FieldRoot>
      <FieldLabel>{label}</FieldLabel>
      {children}
      {hint ? <FieldDescription>{hint}</FieldDescription> : null}
    </FieldRoot>
  )
}

export {Field, FieldDescription, FieldLabel, FieldRoot}
