import {linkProjection, richTextProjection} from '@instance/fields/react'

/**
 * GROQ for one "Hero · Photo with intro and buttons" block. Splice it into the page builder projection:
 * `pageBuilder[]{..., _type == "heroPhotoIntro" => {${heroPhotoIntroProjection}}}`
 */
export const heroPhotoIntroProjection = `_key, _type, eyebrow, heading, intro[]{${richTextProjection}}, primaryCta{label, link{${linkProjection}}}, primaryCtaVariant, secondaryCta{label, link{${linkProjection}}}, "image": select(defined(image.asset) => {"url": image.asset->url, "alt": select(image.decorative == true => "", image.alt), "width": image.asset->metadata.dimensions.width, "height": image.asset->metadata.dimensions.height})`
