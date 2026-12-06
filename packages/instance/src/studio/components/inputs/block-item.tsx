import {Badge, Flex} from '@sanity/ui'
import type {ObjectItemProps} from 'sanity'

type Visibility = {hidden?: boolean; hideOnDesktop?: boolean; hideOnMobile?: boolean}

function visibilityNote({hidden, hideOnDesktop, hideOnMobile}: Visibility) {
  if (hidden || (hideOnDesktop && hideOnMobile)) return {text: 'Hidden', tone: 'critical'} as const
  if (hideOnDesktop) return {text: 'Mobile only', tone: 'caution'} as const
  if (hideOnMobile) return {text: 'Desktop only', tone: 'caution'} as const
  return null
}

export function BlockItem(props: ObjectItemProps) {
  const note = visibilityNote((props.value ?? {}) as Visibility)
  if (!note) return props.renderDefault(props)
  const status = (
    <Flex gap={1} align="center">
      <Badge tone={note.tone} fontSize={0}>
        {note.text}
      </Badge>
    </Flex>
  )
  return props.renderDefault({
    ...props,
    inputProps: {
      ...props.inputProps,
      renderPreview: (preview) => props.inputProps.renderPreview({...preview, status}),
    },
  })
}
