type Block = {_type: string; children?: {text?: string}[]}

export function plainText(s: Record<string, unknown>) {
  if (Array.isArray(s.content)) {
    const text = (s.content as Block[])
      .map((block) => block.children?.map((span) => span.text ?? '').join('') ?? '')
      .join(' ')
      .trim()
    if (text) return text
  }
  return typeof s.value === 'string' && s.value ? s.value : undefined
}
