import {REICON_ICONS} from '#instance/core/helpers/reicon-icons'

type SvgTag = 'path' | 'circle' | 'line' | 'rect' | 'polyline'

export type IconDrawing = {viewBox: string; elements: [SvgTag, Record<string, string>][]}

const stroke = (d: string): [SvgTag, Record<string, string>][] => [
  [
    'path',
    {d, fill: 'none', stroke: 'currentColor', strokeWidth: '1.5', strokeLinecap: 'round', strokeLinejoin: 'round'},
  ],
]

const ORIGINAL_BUTTON_ICONS = {
  arrowRight: {viewBox: '0 0 16 16', elements: stroke('M3.33 8h9.34M8 12.67 12.67 8 8 3.33')},
  arrowUpRight: {viewBox: '0 0 16 16', elements: stroke('M4.67 11.33 11.33 4.67M5.33 4.67h6v6')},
  chevronRight: {viewBox: '0 0 16 16', elements: stroke('m6 3.33 4.67 4.67L6 12.67')},
  plus: {viewBox: '0 0 16 16', elements: stroke('M8 3.33v9.34M3.33 8h9.34')},
} satisfies Record<string, IconDrawing>

export const ICONS = {
  ...ORIGINAL_BUTTON_ICONS,
  ...REICON_ICONS,
} satisfies Record<string, IconDrawing>

export type IconName = keyof typeof ICONS

export const ICON_NAMES = Object.keys(ICONS) as [IconName, ...IconName[]]

export const isIconName = (name: string): name is IconName => Object.hasOwn(ICONS, name)
