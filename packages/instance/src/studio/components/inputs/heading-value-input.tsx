import {PillRow} from '@instance/fields'
import {Stack} from '@sanity/ui'
import {type FieldMember, ObjectInputMember, type ObjectInputProps, set, unset} from 'sanity'
import {resolveStyleValue} from '#instance/core/helpers/resolve-style-value'
import {HEADING_TAGS, type HeadingTag, type ScalarValue} from '#instance/core/types'
import {headingBoundTo, useDefinition} from '#instance/studio/components/inputs/design-context'
import {useInstanceConfig} from '#instance/studio/hooks/use-instance-config'

type TextValue = Extract<ScalarValue, {_type: 'instance.headingValue' | 'instance.stringValue'}>

const TYPE_PILLS = HEADING_TAGS.map((value) => ({value, title: value.toUpperCase()}))

export function HeadingValueInput(props: ObjectInputProps) {
  const value = props.value as TextValue | undefined
  const definition = useDefinition()
  const {tokens} = useInstanceConfig()
  const node = definition && value ? headingBoundTo(definition.design, value.slot) : undefined
  const designed: HeadingTag = node ? `h${node.level}` : 'h2'
  const sizes = tokens.fontSize ?? []
  const isHeading = value?._type === 'instance.headingValue' || node !== undefined
  const text = props.members.find((member): member is FieldMember => member.kind === 'field' && member.name === 'value')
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
    <Stack gap={3}>
      {text ? <ObjectInputMember member={text} {...render} renderField={(field) => field.children} /> : null}
      {isHeading ? (
        <PillRow
          label="Heading Type"
          options={TYPE_PILLS}
          value={value?.level ?? designed}
          disabled={props.readOnly}
          onChange={(level) => props.onChange(level === designed ? unset(['level']) : set(level, ['level']))}
        />
      ) : null}
      {isHeading && sizes.length > 0 ? (
        <PillRow
          label="Font Size"
          options={[{value: '', title: 'None'}, ...sizes.map((token) => ({value: token.name, title: token.name}))]}
          value={value?.size?.name ?? ''}
          disabled={props.readOnly}
          onChange={(name) => {
            const token = sizes.find((candidate) => candidate.name === name)
            if (!token) {
              props.onChange(unset(['size']))
              return
            }
            const css = resolveStyleValue({kind: 'token', group: 'fontSize', ...token, token: token.name})
            props.onChange(set({name: token.name, css}, ['size']))
          }}
        />
      ) : null}
    </Stack>
  )
}
