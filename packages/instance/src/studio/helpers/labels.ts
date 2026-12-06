import {ICON_NAMES, type IconName} from '#instance/core/helpers/icons'
import type {Breakpoint, NodeType, ScalarSlotKind, SlotKind, StyleProperty} from '#instance/core/types'

export const iconLabel = (name: IconName) => {
  const words = name.replace(/([A-Z])/g, ' $1').toLowerCase()
  return words.charAt(0).toUpperCase() + words.slice(1)
}

export const ICON_OPTIONS = ICON_NAMES.map((name) => ({value: name, title: iconLabel(name)}))

export const NODE_LABELS: Record<NodeType, string> = {
  box: 'Box',
  heading: 'Heading',
  text: 'Text',
  richText: 'Rich text',
  image: 'Image',
  button: 'Button',
  icon: 'Icon',
  rating: 'Rating',
  divider: 'Divider',
  repeater: 'Repeating list',
  control: 'Previous / next',
  counter: 'Counter',
  component: 'Component',
}

export const NODE_DESCRIPTIONS: Record<NodeType, string> = {
  box: 'A container that lays out what goes inside it',
  heading: 'A title, h1 to h6',
  text: 'A paragraph of plain text',
  richText: 'Formatted text editors write themselves',
  image: 'A picture, fixed or chosen by editors',
  button: 'A link styled as a button or text link',
  icon: 'A small symbol from the icon set',
  rating: 'Stars out of a maximum',
  divider: 'A horizontal line',
  repeater: 'Repeats its contents for each item editors add, like cards or logos',
  control: 'A button that moves a carousel or tabs to the previous or next item',
  counter: 'Shows the current item and the count, like 01 / 06',
  component: 'One of your site’s own components',
}

export const FRAME_LABELS: Record<Breakpoint, string> = {base: 'Phone', md: 'Tablet', lg: 'Desktop'}

export const SLOT_KIND_LABELS: Record<SlotKind, string> = {
  string: 'Short text',
  text: 'Long text',
  heading: 'Heading',
  richText: 'Rich text',
  image: 'Image',
  media: 'Image or video',
  link: 'Link',
  boolean: 'Yes / no',
  number: 'Number',
  icon: 'Icon',
  list: 'List',
}

export const SCALAR_KINDS: ScalarSlotKind[] = [
  'string',
  'text',
  'heading',
  'richText',
  'image',
  'media',
  'link',
  'boolean',
  'number',
  'icon',
]

export type StyleGroup = {
  title: string
  properties: {property: StyleProperty; label: string; options?: string[]; suggestions?: string[]}[]
}

export const STYLE_GROUPS: StyleGroup[] = [
  {
    title: 'Layout',
    properties: [
      {
        property: 'display',
        label: 'Display',
        options: ['block', 'flex', 'grid', 'inline', 'inline-block', 'inline-flex', 'none'],
      },
      {property: 'flexDirection', label: 'Direction', options: ['row', 'column', 'row-reverse', 'column-reverse']},
      {property: 'flexWrap', label: 'Wrap', options: ['nowrap', 'wrap', 'wrap-reverse']},
      {
        property: 'alignItems',
        label: 'Align items',
        options: ['stretch', 'flex-start', 'center', 'flex-end', 'baseline'],
      },
      {
        property: 'justifyContent',
        label: 'Justify',
        options: ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'],
      },
      {
        property: 'alignSelf',
        label: 'Align self',
        options: ['auto', 'flex-start', 'center', 'flex-end', 'stretch', 'baseline'],
      },
      {
        property: 'gridTemplateColumns',
        label: 'Grid columns',
        suggestions: ['1fr', 'repeat(2, 1fr)', 'repeat(3, 1fr)', 'repeat(4, 1fr)', '1fr 2fr'],
      },
      {property: 'gap', label: 'Gap'},
      {property: 'flex', label: 'Flex', suggestions: ['1', 'none', '0 0 auto']},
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
      {property: 'width', label: 'Width', suggestions: ['100%', 'auto']},
      {property: 'maxWidth', label: 'Max width', suggestions: ['100%', '640px', '960px', '1200px']},
      {property: 'height', label: 'Height'},
      {property: 'minWidth', label: 'Min width'},
      {property: 'minHeight', label: 'Min height'},
      {property: 'aspectRatio', label: 'Aspect ratio', suggestions: ['1 / 1', '4 / 3', '16 / 9', '3 / 4']},
      {property: 'objectFit', label: 'Object fit', options: ['cover', 'contain', 'fill', 'none', 'scale-down']},
    ],
  },
  {
    title: 'Typography',
    properties: [
      {property: 'fontFamily', label: 'Font'},
      {property: 'fontSize', label: 'Size'},
      {property: 'fontWeight', label: 'Weight', suggestions: ['400', '500', '600', '700']},
      {property: 'lineHeight', label: 'Line height', suggestions: ['1', '1.2', '1.5']},
      {property: 'letterSpacing', label: 'Letter spacing', suggestions: ['0', '0.02em', '-0.02em']},
      {property: 'textAlign', label: 'Align', options: ['left', 'center', 'right', 'justify']},
      {property: 'textTransform', label: 'Transform', options: ['none', 'uppercase', 'lowercase', 'capitalize']},
      {property: 'whiteSpace', label: 'Wrapping', options: ['normal', 'nowrap', 'pre', 'pre-wrap']},
      {property: 'textDecoration', label: 'Decoration', options: ['none', 'underline', 'line-through']},
      {property: 'color', label: 'Color'},
    ],
  },
  {
    title: 'Position',
    properties: [
      {property: 'position', label: 'Position', options: ['static', 'relative', 'absolute', 'sticky', 'fixed']},
      {property: 'inset', label: 'Inset', suggestions: ['0', 'auto']},
      {property: 'top', label: 'Top'},
      {property: 'right', label: 'Right'},
      {property: 'bottom', label: 'Bottom'},
      {property: 'left', label: 'Left'},
      {property: 'zIndex', label: 'Layer order', suggestions: ['0', '1', '2']},
      {property: 'overflow', label: 'Overflow', options: ['visible', 'hidden', 'auto', 'scroll', 'clip']},
      {
        property: 'cursor',
        label: 'Cursor',
        options: ['auto', 'default', 'pointer', 'text', 'grab', 'zoom-in', 'not-allowed', 'none'],
      },
      {property: 'transform', label: 'Transform', suggestions: ['rotate(180deg)', 'translateX(4px)', 'scale(1.03)']},
      {property: 'transition', label: 'Transition', suggestions: ['all 0.2s ease', 'transform 0.3s ease']},
    ],
  },
  {
    title: 'Background and border',
    properties: [
      {property: 'backgroundColor', label: 'Background'},
      {
        property: 'backgroundImage',
        label: 'Background image',
        suggestions: ['linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.6) 100%)'],
      },
      {property: 'backgroundSize', label: 'Background size', options: ['auto', 'cover', 'contain']},
      {property: 'backgroundPosition', label: 'Background position', suggestions: ['center', 'top', 'bottom']},
      {property: 'borderWidth', label: 'Border width'},
      {property: 'borderStyle', label: 'Border style', options: ['solid', 'dashed', 'dotted', 'none']},
      {property: 'borderColor', label: 'Border color'},
      {property: 'borderRadius', label: 'Radius'},
      {property: 'boxShadow', label: 'Shadow'},
      {property: 'opacity', label: 'Opacity'},
      {property: 'filter', label: 'Filter', suggestions: ['brightness(0) invert(1)', 'grayscale(1)', 'blur(8px)']},
    ],
  },
]

export const STYLE_FIELDS: Partial<Record<StyleProperty, StyleGroup['properties'][number]>> = Object.fromEntries(
  STYLE_GROUPS.flatMap((group) => group.properties).map((field) => [field.property, field]),
)
