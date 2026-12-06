import type {Design, Slot} from '#instance/core/types'
import {buttonVariants} from '#instance/eject/button-variants'
import type {EjectInput} from '#instance/eject/types'

function projection(slot: Slot, design: Design): string {
  const name = slot.name
  switch (slot.kind) {
    case 'string':
    case 'heading':
    case 'boolean':
    case 'number':
      return name
    case 'icon':
      return `${name}{source, value, "upload": upload.asset->url}`
    case 'media':
      return `${name}{type, "image": image{"url": asset->url, "alt": select(decorative == true => "", alt), "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height}, "video": video{source, url, autoplay, loop, aspect, "fileUrl": file.asset->url, "posterUrl": poster.asset->url, "captionsUrl": captions.asset->url}}`
    case 'text':
    case 'richText':
      return `${name}[]{\${richTextProjection}}`
    case 'image':
      return `"${name}": select(defined(${name}.asset) => {"url": ${name}.asset->url, "alt": select(${name}.decorative == true => "", ${name}.alt), "width": ${name}.asset->metadata.dimensions.width, "height": ${name}.asset->metadata.dimensions.height})`
    case 'link':
      return `${name}{label, link{\${linkProjection}}}${buttonVariants(design, name).length ? `, ${name}Variant` : ''}`
    case 'list':
      return `${name}[]{_key, ${slot.itemSlots.map((item) => projection(item, design)).join(', ')}}`
  }
}

export function projectionSource({typeName, title, design}: EjectInput): string {
  const kinds = design.slots.flatMap((slot) => (slot.kind === 'list' ? slot.itemSlots : [slot])).map((s) => s.kind)
  const imports = [
    kinds.includes('link') ? 'linkProjection' : null,
    kinds.includes('text') || kinds.includes('richText') ? 'richTextProjection' : null,
  ].filter(Boolean)
  return `${imports.length ? `import {${imports.join(', ')}} from '@instance/fields/react'\n\n` : ''}/**
 * GROQ for one "${title}" block. Splice it into the page builder projection:
 * \`pageBuilder[]{..., _type == "${typeName}" => {\${${typeName}Projection}}}\`
 */
export const ${typeName}Projection = \`_key, _type, ${design.slots.map((slot) => projection(slot, design)).join(', ')}\`
`
}
