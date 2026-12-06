import {type HeadingTextValue, headingPlainText} from '@instance/fields/react'
import type {Binding, HeadingTag, PortableTextBlock} from '#instance/core/types'
import {lookup} from '#instance/react/helpers/lookup'
import type {ValueScope} from '#instance/react/types'

export function text(
  binding: Binding<string>,
  scope: ValueScope,
): {
  text: string
  heading?: HeadingTextValue
  blocks?: PortableTextBlock[]
  path?: string
  level?: HeadingTag
  size?: {name: string; css: string}
} {
  if (binding.kind === 'static') return {text: binding.value}
  const found = lookup(scope, binding.slot)
  if (found?.value._type === 'instance.stringValue') {
    return {
      text: found.value.value ?? '',
      path: `${found.path}.value`,
      level: found.value.level,
      size: found.value.size,
    }
  }
  if (found?.value._type === 'instance.textValue') {
    const content = found.value.content ?? []
    return {text: blocksText(content), blocks: content, path: `${found.path}.content`}
  }
  if (found?.value._type === 'instance.headingValue') {
    return {
      text: headingPlainText(found.value.value),
      heading: found.value.value,
      path: `${found.path}.value`,
      level: found.value.level,
      size: found.value.size,
    }
  }
  return {text: ''}
}

function blocksText(blocks: PortableTextBlock[]): string {
  return blocks
    .map((block) => ((block.children ?? []) as {text?: string}[]).map((span) => span.text ?? '').join(''))
    .join('\n')
}
