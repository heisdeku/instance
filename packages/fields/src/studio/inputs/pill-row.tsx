import {Button, Flex, Text} from '@sanity/ui'

export function PillRow<Value extends string>({
  label,
  options,
  value,
  onChange,
  disabled,
}: {
  label: string
  options: {title: string; value: Value}[]
  value: Value
  onChange: (value: Value) => void
  disabled?: boolean
}) {
  return (
    <Flex gap={2} wrap="wrap" align="center" role="radiogroup" aria-label={label}>
      <Text size={1} weight="medium" muted>
        {label}:
      </Text>
      <Flex gap={1} wrap="wrap">
        {options.map((option) => {
          const active = option.value === value
          return (
            <Button
              key={option.value || 'none'}
              role="radio"
              aria-checked={active}
              text={option.title}
              mode={active ? 'default' : 'bleed'}
              tone={active ? 'primary' : 'default'}
              padding={2}
              fontSize={0}
              radius="full"
              disabled={disabled}
              style={active ? undefined : {opacity: 0.55}}
              onClick={() => onChange(option.value)}
            />
          )
        })}
      </Flex>
    </Flex>
  )
}
