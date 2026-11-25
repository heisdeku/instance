import type {NodeType, ScalarSlotKind, SlotKind, StyleProperty} from '../../core/types'

export const NODE_LABELS: Record<NodeType, string> = {
  box: 'Box',
  heading: 'Heading',
  text: 'Text',
  richText: 'Rich text',
  image: 'Image',
  button: 'Button',
  divider: 'Divider',
  repeater: 'Repeater',
  component: 'Component',
}

export const SLOT_KIND_LABELS: Record<SlotKind, string> = {
  string: 'Short text',
  text: 'Long text',
  richText: 'Rich text',
  image: 'Image',
  link: 'Link',
  boolean: 'Yes / no',
  number: 'Number',
  list: 'List',
}

export const SCALAR_KINDS: ScalarSlotKind[] = ['string', 'text', 'richText', 'image', 'link', 'boolean', 'number']

export type StyleGroup = {title: string; properties: {property: StyleProperty; label: string; options?: string[]}[]}

/** Inspector layout. `options` become suggestions for free-form values. */
export const STYLE_GROUPS: StyleGroup[] = [
  {
    title: 'Layout',
    properties: [
      {property: 'display', label: 'Display', options: ['block', 'flex', 'grid', 'inline-block', 'none']},
      {property: 'flexDirection', label: 'Direction', options: ['row', 'column', 'row-reverse', 'column-reverse']},
      {property: 'flexWrap', label: 'Wrap', options: ['nowrap', 'wrap']},
      {property: 'alignItems', label: 'Align items', options: ['stretch', 'flex-start', 'center', 'flex-end', 'baseline']},
      {property: 'justifyContent', label: 'Justify', options: ['flex-start', 'center', 'flex-end', 'space-between', 'space-around']},
      {property: 'gridTemplateColumns', label: 'Grid columns', options: ['1fr', 'repeat(2, 1fr)', 'repeat(3, 1fr)', 'repeat(4, 1fr)', '1fr 2fr']},
      {property: 'gap', label: 'Gap'},
      {property: 'flex', label: 'Flex', options: ['1', 'none', '0 0 auto']},
    ],
  },
  {
    title: 'Spacing',
    properties: [
      {property: 'paddingTop', label: 'Padding top'},
      {property: 'paddingBottom', label: 'Padding bottom'},
      {property: 'paddingLeft', label: 'Padding left'},
      {property: 'paddingRight', label: 'Padding right'},
      {property: 'marginTop', label: 'Margin top'},
      {property: 'marginBottom', label: 'Margin bottom'},
    ],
  },
  {
    title: 'Size',
    properties: [
      {property: 'width', label: 'Width', options: ['100%', 'auto']},
      {property: 'maxWidth', label: 'Max width', options: ['100%', '640px', '960px', '1200px']},
      {property: 'height', label: 'Height'},
      {property: 'minHeight', label: 'Min height'},
      {property: 'aspectRatio', label: 'Aspect ratio', options: ['1 / 1', '4 / 3', '16 / 9', '3 / 4']},
      {property: 'objectFit', label: 'Object fit', options: ['cover', 'contain']},
    ],
  },
  {
    title: 'Typography',
    properties: [
      {property: 'fontFamily', label: 'Font'},
      {property: 'fontSize', label: 'Size'},
      {property: 'fontWeight', label: 'Weight', options: ['400', '500', '600', '700']},
      {property: 'lineHeight', label: 'Line height', options: ['1', '1.2', '1.5']},
      {property: 'letterSpacing', label: 'Letter spacing', options: ['0', '0.02em', '-0.02em']},
      {property: 'textAlign', label: 'Align', options: ['left', 'center', 'right']},
      {property: 'textTransform', label: 'Transform', options: ['none', 'uppercase', 'capitalize']},
      {property: 'color', label: 'Color'},
    ],
  },
  {
    title: 'Background and border',
    properties: [
      {property: 'backgroundColor', label: 'Background'},
      {property: 'borderWidth', label: 'Border width'},
      {property: 'borderStyle', label: 'Border style', options: ['solid', 'dashed', 'none']},
      {property: 'borderColor', label: 'Border color'},
      {property: 'borderRadius', label: 'Radius'},
      {property: 'boxShadow', label: 'Shadow'},
      {property: 'opacity', label: 'Opacity'},
    ],
  },
]
