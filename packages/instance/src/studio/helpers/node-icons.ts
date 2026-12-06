import {
  AlignVSpacing,
  ArrowCircleRight,
  Component,
  DocumentText,
  Element4,
  Gallery,
  Hashtag,
  type IconComponent,
  Layer,
  Link,
  Repeat3,
  Sparkles,
  Star,
  TextalignJustifyleft,
  TextSquare,
} from 'reicon-react'
import type {NodeType} from '#instance/core/types'

export const NODE_ICONS: Record<NodeType, IconComponent> = {
  box: Element4,
  heading: TextSquare,
  text: TextalignJustifyleft,
  richText: DocumentText,
  image: Gallery,
  button: Link,
  icon: Sparkles,
  rating: Star,
  divider: AlignVSpacing,
  repeater: Repeat3,
  control: ArrowCircleRight,
  counter: Hashtag,
  component: Component,
}

export const ROOT_ICON = Layer
