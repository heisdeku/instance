import {isContainer} from '#instance/core/helpers/is-container'
import type {BlockNode, SlotValue} from '#instance/core/types'

export type MaskSources = Record<string, string>

const LIMIT = 500

type Tracked = Promise<MaskSources> & {status?: 'fulfilled' | 'rejected'; value?: MaskSources; reason?: unknown}

const svgs = new Map<string, Promise<string>>()
const sets = new Map<string, Tracked>()

function dataUri(url: string): Promise<string> {
  let found = svgs.get(url)
  if (!found) {
    found = fetch(url)
      .then(async (response) => (response.ok ? `data:image/svg+xml,${encodeURIComponent(await response.text())}` : url))
      .catch(() => url)
    svgs.set(url, found)
    if (svgs.size > LIMIT) svgs.delete(svgs.keys().next().value as string)
  }
  return found
}

const isSvg = (url: string) => /\.svg(\?|$)/i.test(url)

function designUrls(node: BlockNode, urls: Set<string>) {
  if (node.type === 'button' && node.icon?.kind === 'upload') urls.add(node.icon.url)
  if (node.type === 'icon' && node.icon.kind === 'static' && node.icon.value.kind === 'upload')
    urls.add(node.icon.value.url)
  if (node.type === 'image' && node.fillWithTextColor && node.image.kind === 'static') urls.add(node.image.value.url)
  if (isContainer(node)) for (const child of node.children) designUrls(child, urls)
}

function valueUrls(values: SlotValue[], urls: Set<string>) {
  for (const value of values) {
    if (value._type === 'instance.iconValue' && value.upload) urls.add(value.upload)
    if (value._type === 'instance.imageValue' && value.image && isSvg(value.image.url)) urls.add(value.image.url)
    if (value._type === 'instance.listValue') for (const item of value.items ?? []) valueUrls(item.values ?? [], urls)
  }
}

export function maskSources(root: BlockNode, values: SlotValue[]): Promise<MaskSources> {
  const urls = new Set<string>()
  designUrls(root, urls)
  valueUrls(values, urls)
  const key = [...urls].sort().join('\n')
  let found = sets.get(key)
  if (!found) {
    const tracked: Tracked = Promise.all([...urls].map(async (url) => [url, await dataUri(url)] as const)).then(
      (entries): MaskSources => Object.fromEntries(entries),
    )
    tracked.then((value) => Object.assign(tracked, {status: 'fulfilled', value}))
    found = tracked
    sets.set(key, found)
    if (sets.size > LIMIT) sets.delete(sets.keys().next().value as string)
  }
  return found
}
