import type {Binding, ImageValue} from '#instance/core/types'
import {lookup} from '#instance/react/helpers/lookup'
import type {ValueScope} from '#instance/react/types'

export type VideoValue = {
  src: string
  poster?: string
  captions?: string
  autoplay: boolean
  loop: boolean
}

export type Visual = {kind: 'image'; image: ImageValue} | {kind: 'video'; video: VideoValue}

export function visual(binding: Binding<ImageValue>, scope: ValueScope): {visual?: Visual; path?: string} {
  if (binding.kind === 'static') return {visual: {kind: 'image', image: binding.value}}
  const found = lookup(scope, binding.slot)
  if (!found) return {}
  const value = found.value
  if (value._type === 'instance.imageValue')
    return value.image ? {visual: {kind: 'image', image: value.image}, path: `${found.path}.image`} : {}
  if (value._type !== 'instance.mediaValue' || !value.media) return {}
  const path = `${found.path}.media`
  const {type, image, video} = value.media
  if (type === 'image') return image?.url ? {visual: {kind: 'image', image: {...image, url: image.url}}, path} : {}
  const src = video?.source === 'url' ? video.url : video?.fileUrl
  if (!video || !src) return {}
  return {
    visual: {
      kind: 'video',
      video: {
        src,
        poster: video.posterUrl,
        captions: video.captionsUrl,
        autoplay: video.autoplay ?? false,
        loop: video.loop ?? false,
      },
    },
    path,
  }
}
