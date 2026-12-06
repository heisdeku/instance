import {type FieldMember, ObjectInputMember, type ObjectInputProps} from 'sanity'

export function TextValueInput(props: ObjectInputProps) {
  const content = props.members.find(
    (member): member is FieldMember => member.kind === 'field' && member.name === 'content',
  )
  if (!content) return null
  return (
    <ObjectInputMember
      member={content}
      renderAnnotation={props.renderAnnotation}
      renderBlock={props.renderBlock}
      renderField={(field) => field.children}
      renderInlineBlock={props.renderInlineBlock}
      renderInput={props.renderInput}
      renderItem={props.renderItem}
      renderPreview={props.renderPreview}
    />
  )
}
