import type {HeadingTextValue} from './types'

export function headingPlainText(text: HeadingTextValue | undefined): string {
  return (text ?? []).flatMap((block) => block.children.map((span) => span.text)).join('')
}
