import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {DocumentIcon} from '@sanity/icons/Document'
import {EarthAmericasIcon} from '@sanity/icons/EarthAmericas'
import {EnvelopeIcon} from '@sanity/icons/Envelope'
import {LinkIcon} from '@sanity/icons/Link'
import {MobileDeviceIcon} from '@sanity/icons/MobileDevice'
import {Button} from '@sanity/ui'
import {Menu, MenuButton, MenuItem} from '@sanity/ui/menu'
import type {ComponentType} from 'react'
import {type StringInputProps, set} from 'sanity'
import type {LinkType} from '../../types'

const ICONS: Record<LinkType, ComponentType> = {
  internal: DocumentIcon,
  external: EarthAmericasIcon,
  relative: LinkIcon,
  email: EnvelopeIcon,
  phone: MobileDeviceIcon,
}

export function LinkTypeInput(props: StringInputProps) {
  const options = (props.schemaType.options?.list ?? []) as {value: LinkType; title: string}[]
  const selected = options.find((option) => option.value === props.value) ?? options[0]
  if (!selected) return null

  return (
    <MenuButton
      id={`${props.id}-menu`}
      button={
        <Button
          mode="ghost"
          icon={ICONS[selected.value]}
          iconRight={ChevronDownIcon}
          disabled={props.readOnly}
          title={`Links to: ${selected.title}`}
          aria-label={`Link type: ${selected.title}`}
        />
      }
      menu={
        <Menu>
          {options.map((option) => (
            <MenuItem
              key={option.value}
              text={option.title}
              icon={ICONS[option.value]}
              selected={option.value === selected.value}
              onClick={() => props.onChange(set(option.value))}
            />
          ))}
        </Menu>
      }
      popover={{portal: true, placement: 'bottom-start'}}
    />
  )
}
