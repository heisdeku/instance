import {type InternalTarget, LongText, linkHref, type ResolvedLink} from '@instance/fields/react'
import './heroPhotoIntro.tailwind.css'
import styles from './heroPhotoIntro.module.css'

type LongTextValue = Parameters<typeof LongText>[0]['value']

/** The shape `heroPhotoIntroProjection` returns. */
export type HeroPhotoIntroValue = {
  _key: string
  _type: 'heroPhotoIntro'
  eyebrow?: string | null
  heading?: string | null
  intro?: LongTextValue | null
  primaryCta?: {label?: string | null; link?: ResolvedLink | null} | null
  primaryCtaVariant?: string | null
  secondaryCta?: {label?: string | null; link?: ResolvedLink | null} | null
  image?: {url: string; alt?: string | null; width?: number; height?: number} | null
}

export type HeroPhotoIntroProps = {
  block: HeroPhotoIntroValue
  /** Route for an internal link. Defaults to `/slug`. */
  pathFor?: (target: InternalTarget) => string
}

/** Ejected from the Instance block "Hero · Photo with intro and buttons". Same markup and CSS as the approved design. */
export function HeroPhotoIntro({block, pathFor = (target) => `/${target.slug ?? ''}`}: HeroPhotoIntroProps) {
  return (
    <div className={styles.heroPhotoIntro}>
      <section className={styles['heroPhotoIntro-s0jldg16']}>
        {block.image ? (
          <img
            className={styles['heroPhotoIntro-ysyps1u8']}
            src={block.image.url}
            alt={block.image.alt ?? ''}
            width={block.image.width}
            height={block.image.height}
            loading="lazy"
          />
        ) : null}
        <p className={styles['heroPhotoIntro-duoq9n1p']}>{block.eyebrow}</p>
        <h1 className={styles['heroPhotoIntro-9c3klwef']}>{block.heading}</h1>
        <LongText className={styles['heroPhotoIntro-a3embjk8']} value={block.intro ?? []} pathFor={pathFor} />
        <div className={styles['heroPhotoIntro-ms0i2dkp']}>
          {block.primaryCta?.label ? (
            <a
              className={styles['heroPhotoIntro-rpwertsj']}
              data-variant={block.primaryCtaVariant ?? undefined}
              {...linkHref(block.primaryCta.link ?? undefined, pathFor)}
            >
              {block.primaryCta.label}
            </a>
          ) : null}
          {block.secondaryCta?.label ? (
            <a
              className={styles['heroPhotoIntro-gtd97enn']}
              {...linkHref(block.secondaryCta.link ?? undefined, pathFor)}
            >
              {block.secondaryCta.label}
            </a>
          ) : null}
        </div>
      </section>
    </div>
  )
}
