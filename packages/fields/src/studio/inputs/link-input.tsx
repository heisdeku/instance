import {Box, Flex, Stack} from '@sanity/ui'
import {type ReactNode, useEffect} from 'react'
import {type FieldMember, ObjectInputMember, ObjectInputMembers, type ObjectInputProps, set} from 'sanity'
import {LINK_TYPES} from '../../types'

const DESTINATIONS: readonly string[] = LINK_TYPES

function untitled(member: FieldMember): FieldMember {
  return {...member, field: {...member.field, schemaType: {...member.field.schemaType, title: undefined}}}
}

export function LinkInput(props: ObjectInputProps & {beforeAdvanced?: ReactNode}) {
  const fields = props.members.filter((member): member is FieldMember => member.kind === 'field')
  const type = fields.find((member) => member.name === 'type')
  const destination = fields.find((member) => DESTINATIONS.includes(member.name))
  const rest = props.members.filter((member) => member !== type && member !== destination)
  const firstType = (type?.field.schemaType.options?.list as {value: string}[] | undefined)?.[0]?.value
  const {value, readOnly, onChange} = props

  useEffect(() => {
    if (!readOnly && firstType && !(value as {type?: string} | undefined)?.type) onChange(set(firstType, ['type']))
  }, [value, readOnly, onChange, firstType])

  const render = {
    renderAnnotation: props.renderAnnotation,
    renderBlock: props.renderBlock,
    renderField: props.renderField,
    renderInlineBlock: props.renderInlineBlock,
    renderInput: props.renderInput,
    renderItem: props.renderItem,
    renderPreview: props.renderPreview,
  }

  return (
    <Stack gap={4}>
      <Flex gap={2} align="flex-start">
        {type ? (
          <Box flex="none">
            <ObjectInputMember member={untitled(type)} {...render} />
          </Box>
        ) : null}
        {destination ? (
          <Box flex={1}>
            <ObjectInputMember member={untitled(destination)} {...render} />
          </Box>
        ) : null}
      </Flex>
      {props.beforeAdvanced}
      <ObjectInputMembers members={rest} {...render} />
    </Stack>
  )
}
