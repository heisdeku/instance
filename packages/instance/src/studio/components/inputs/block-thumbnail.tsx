import type {Design} from '#instance/core/types'
import {BlockPreview} from '#instance/studio/components/inputs/block-preview'
import type {Thumbnail} from '#instance/studio/helpers/approved-definition'

export function BlockThumbnail({
  thumbnail,
  design,
  id,
  version,
  height = 160,
}: {
  thumbnail?: Thumbnail | null
  design: Design
  id: string
  version: number
  height?: number
}) {
  if (!thumbnail?.url) return <BlockPreview design={design} id={id} version={version} height={height} />
  const {x, y} = thumbnail.hotspot ?? {x: 0.5, y: 0.5}
  return (
    <img
      src={`${thumbnail.url}?w=960&fit=max&auto=format`}
      alt=""
      draggable={false}
      className="block w-full bg-raised object-cover"
      style={{height, objectPosition: `${x * 100}% ${y * 100}%`}}
    />
  )
}
