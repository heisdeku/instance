import {PortableText, type PortableTextComponents, type PortableTextProps} from '@portabletext/react'
import type {ComponentType, HTMLAttributes, ReactNode} from 'react'
import {linkHref} from '../link-href'
import type {
  Embed,
  HeadingTextValue,
  Heading as HeadingValue,
  InternalTarget,
  ResolvedLink,
  ResolvedMedia,
} from '../types'

export function HeadingText({
  value,
  Emphasis = 'em',
}: {
  value: HeadingTextValue | undefined
  Emphasis?: ComponentType<{children: ReactNode}> | 'em'
}) {
  return (
    <>
      {(value ?? []).flatMap((block) =>
        block.children.map((span) =>
          span.marks?.includes('em') ? <Emphasis key={span._key}>{span.text}</Emphasis> : span.text,
        ),
      )}
    </>
  )
}

export function Heading({
  value,
  className,
  Emphasis,
}: {
  value: HeadingValue | undefined
  className?: string
  Emphasis?: ComponentType<{children: ReactNode}> | 'em'
}) {
  if (!value?.text?.length) return null
  const Tag = value.level
  return (
    <Tag className={className}>
      <HeadingText value={value.text} Emphasis={Emphasis} />
    </Tag>
  )
}

function embedSource(url: string): string {
  const youtube = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/)
  if (youtube) return `https://www.youtube-nocookie.com/embed/${youtube[1]}`
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`
  return url
}

function Frame({url, title, aspect}: {url: string; title: string; aspect?: string}) {
  return (
    <iframe
      src={embedSource(url)}
      title={title}
      loading="lazy"
      sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox"
      allowFullScreen
      style={{width: '100%', border: 0, aspectRatio: aspect && aspect !== 'auto' ? aspect : '16/9'}}
    />
  )
}

function Media({value}: {value: ResolvedMedia}) {
  if (value.type === 'video') {
    const video = value.video
    if (video?.source === 'url' && video.url) return <Frame url={video.url} title="Video" aspect={video.aspect} />
    if (!video?.fileUrl) return null
    return (
      <video
        src={video.fileUrl}
        poster={video.posterUrl}
        controls={!video.autoplay}
        autoPlay={video.autoplay}
        muted={video.autoplay}
        loop={video.loop}
        playsInline
        style={{width: '100%', aspectRatio: video.aspect && video.aspect !== 'auto' ? video.aspect : undefined}}
      >
        {video.captionsUrl ? <track kind="captions" src={video.captionsUrl} default /> : null}
      </video>
    )
  }
  const image = value.image
  if (!image?.url) return null
  return (
    <figure>
      <img
        src={image.url}
        alt={image.decorative ? '' : (image.alt ?? '')}
        width={image.width}
        height={image.height}
        loading="lazy"
        style={{maxWidth: '100%', height: 'auto'}}
      />
      {image.caption ? <figcaption>{image.caption}</figcaption> : null}
    </figure>
  )
}

export function RichText({
  value,
  pathFor,
  components,
}: {
  value: PortableTextProps['value']
  pathFor: (target: InternalTarget) => string
  components?: PortableTextComponents
}) {
  return (
    <PortableText
      value={value}
      components={{
        ...components,
        block: {hr: () => <hr />, ...(typeof components?.block === 'object' ? components.block : {})},
        types: {
          'fields.media': ({value: media}: {value: ResolvedMedia}) => <Media value={media} />,
          'fields.embed': ({value: embed}: {value: Embed}) =>
            embed.url ? (
              <Frame url={embed.url} title={embed.title ?? 'Embedded content'} aspect={embed.aspect} />
            ) : null,
          ...components?.types,
        },
        marks: {
          link: ({value: link, children}: {value?: ResolvedLink; children: ReactNode}) => {
            const attributes = linkHref(link, pathFor)
            return attributes ? <a {...attributes}>{children}</a> : children
          },
          ...components?.marks,
        },
      }}
    />
  )
}

export {headingPlainText} from '../heading-text'
export {type LinkAttributes, linkHref} from '../link-href'
export {ctaProjection, linkProjection, richTextProjection} from '../projections'
export * from '../types'

type LongTextBlock = {_key: string; _type: string; [field: string]: unknown}

export function LongText({
  value,
  pathFor,
  ...props
}: {value: LongTextBlock[]; pathFor: (target: InternalTarget) => string} & HTMLAttributes<HTMLElement>) {
  const [first] = value
  const plain =
    value.length === 1 && first?._type === 'block' && (first.style ?? 'normal') === 'normal' && !first.listItem
  if (plain)
    return (
      <p {...props}>
        <RichText value={first} pathFor={pathFor} components={{block: {normal: ({children}) => children}}} />
      </p>
    )
  return (
    <div {...props}>
      <RichText value={value} pathFor={pathFor} />
    </div>
  )
}
