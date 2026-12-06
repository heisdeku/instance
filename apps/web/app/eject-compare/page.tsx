import {InstanceBlock, type InstanceBlockData, type SlotValue} from 'instance/react'
import {instanceBlockProjection} from 'instance/react/projection'
import {HeroPhotoIntro, type HeroPhotoIntroValue} from '../ejected/heroPhotoIntro/site/heroPhotoIntro'
import {client} from '../sanity'

const EJECTED_DEFINITION_ID = '2d53c91a-6547-49ed-8bfb-831c20c28c84'

const EJECTED_BLOCK_QUERY = `*[_type == "instance.demoPage" && references($definition)][0]
  .pageBuilder[_type == "instance.block" && definition._ref == $definition][0]{${instanceBlockProjection}}`

export const dynamic = 'force-dynamic'

function nativeValue(key: string, values: SlotValue[]): HeroPhotoIntroValue {
  const find = (slot: string) => values.find((value) => value.slot === slot)
  const str = (slot: string) => {
    const v = find(slot)
    return v?._type === 'instance.stringValue' ? (v.value ?? null) : null
  }
  const link = (slot: string) => {
    const v = find(slot)
    return v?._type === 'instance.linkValue' ? {label: v.label ?? null, link: v.link ?? null} : null
  }
  const intro = find('intro')
  const primary = find('primaryCta')
  const image = find('image')
  return {
    _key: key,
    _type: 'heroPhotoIntro',
    eyebrow: str('eyebrow'),
    heading: str('heading'),
    intro: intro?._type === 'instance.textValue' ? (intro.content ?? null) : null,
    primaryCta: link('primaryCta'),
    primaryCtaVariant: primary?._type === 'instance.linkValue' ? (primary.variant ?? null) : null,
    secondaryCta: link('secondaryCta'),
    image: image?._type === 'instance.imageValue' ? (image.image ?? null) : null,
  }
}

export default async function Page() {
  const block = await client.fetch<InstanceBlockData | null>(EJECTED_BLOCK_QUERY, {definition: EJECTED_DEFINITION_ID})
  if (!block) return <p>No demo page uses the ejected block yet.</p>
  return (
    <main>
      <div data-compare="instance">
        <InstanceBlock block={block} />
      </div>
      <div data-compare="ejected">
        <HeroPhotoIntro block={nativeValue(block._key, block.values ?? [])} />
      </div>
    </main>
  )
}
