export const HEADING_LEVELS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p'] as const
export type HeadingLevel = (typeof HEADING_LEVELS)[number]

export type HeadingSpan = {_key: string; _type: 'span'; text: string; marks?: string[]}
export type HeadingBlock = {_key: string; _type: 'block'; style?: 'normal'; markDefs?: []; children: HeadingSpan[]}

export type HeadingTextValue = HeadingBlock[]

export type Heading = {_type: 'fields.heading'; text?: HeadingTextValue; level: HeadingLevel}

export const LINK_TYPES = ['internal', 'external', 'relative', 'email', 'phone'] as const
export type LinkType = (typeof LINK_TYPES)[number]

export type Link = {
  _type: 'fields.link'
  type: LinkType
  internal?: {_ref: string}
  external?: string
  relative?: string
  email?: string
  phone?: string
  openInNewTab?: boolean
  params?: string
}

export type ResolvedLink = Omit<Link, 'internal'> & {internal?: InternalTarget | null}
export type InternalTarget = {_id: string; _type: string; slug?: string}

export type Cta = {_type: 'fields.cta'; _key?: string; label?: string; link?: ResolvedLink; variant?: string}
export type LabeledLink = {_type: 'fields.labeledLink'; _key?: string; label?: string; link?: ResolvedLink}

export type ResolvedImage = {
  url?: string
  width?: number
  height?: number
  alt?: string
  decorative?: boolean
  caption?: string
}

export type ResolvedMedia = {
  _type: 'fields.media'
  type?: 'image' | 'video'
  image?: ResolvedImage
  video?: {
    source?: 'upload' | 'url'
    url?: string
    fileUrl?: string
    posterUrl?: string
    captionsUrl?: string
    autoplay?: boolean
    loop?: boolean
    aspect?: string
  }
}

export type Embed = {_type: 'fields.embed'; url?: string; title?: string; aspect?: string}
