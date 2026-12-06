import {type CSSProperties, createElement, type HTMLAttributes} from 'react'
import {ICONS} from '#instance/core/helpers/icons'
import type {IconRef} from '#instance/core/types'

export function IconSvg({icon, className, style, ...attrs}: {icon: IconRef} & HTMLAttributes<HTMLElement>) {
  if (icon.kind === 'upload')
    return (
      <span
        {...attrs}
        className={className ? `${className} instance-text-fill instance-icon` : 'instance-text-fill instance-icon'}
        style={{...style, '--instance-mask': `url(${JSON.stringify(icon.url)})`} as CSSProperties}
        aria-hidden
      />
    )
  const {viewBox, elements} = ICONS[icon.name]
  return createElement(
    'svg',
    {
      width: '1em',
      height: '1em',
      viewBox,
      fill: 'none',
      'aria-hidden': true,
      style: {flexShrink: 0, ...style},
      className,
      ...attrs,
    },
    ...elements.map(([tag, props]) => createElement(tag, props)),
  )
}
