import {isContainer} from '#instance/core/helpers/is-container'
import type {BlockNode, DrawerSide} from '#instance/core/types'

export function usesOverlays(node: BlockNode): boolean {
  if (node.type === 'box' && node.overlay) return true
  if (node.actions?.some(({action}) => action.kind === 'openLightbox')) return true
  return isContainer(node) && node.children.some(usesOverlays)
}

const DRAWER_EDGE: Record<DrawerSide, string> = {
  left: 'margin:0 auto 0 0;height:100dvh;max-height:100dvh;--instance-from:-100% 0',
  right: 'margin:0 0 0 auto;height:100dvh;max-height:100dvh;--instance-from:100% 0',
  top: 'margin:0 auto auto;width:100%;max-width:100%;--instance-from:0 -100%',
  bottom: 'margin:auto auto 0;width:100%;max-width:100%;--instance-from:0 100%',
}

const OPEN = '[data-instance-overlay]:is([open],:popover-open)'
const LIGHTBOX = '[data-instance-lightbox]'

export const OVERLAY_CSS = (scope: string) => {
  const overlay = `:where(.${scope} [data-instance-overlay])`
  const open = `:where(.${scope} ${OPEN})`
  return [
    `${overlay}{padding:0;border:0;max-width:calc(100% - 32px);max-height:calc(100dvh - 32px);overflow:auto;overscroll-behavior:contain;--instance-from:0 12px}`,
    `.${scope} :is(dialog[data-instance-overlay]:not([open]),[data-instance-overlay=popover]:not(:popover-open)){display:none!important}`,
    `${overlay}::backdrop{background:rgb(0 0 0/.5)}`,
    `:where(.${scope} [data-instance-overlay=popover]){--instance-from:0 -4px}`,
    `@supports (position-area:block-end){:where(.${scope} [data-instance-overlay=popover]){margin:8px 0;inset:auto;position-area:block-end span-inline-end;position-try-fallbacks:flip-block,flip-inline}}`,
    ...Object.entries(DRAWER_EDGE).map(
      ([side, css]) => `:where(.${scope} [data-instance-overlay=drawer][data-side=${side}]){${css}}`,
    ),
    `:where(${LIGHTBOX}){padding:0;border:0;background:none;max-width:100vw;max-height:100dvh;width:100vw;height:100dvh;margin:0;display:grid;place-items:center;cursor:zoom-out;--instance-from:0 0}`,
    `:where(${LIGHTBOX}:not([open])){display:none}`,
    `:where(${LIGHTBOX})::backdrop{background:rgb(0 0 0/.85)}`,
    `:where(${LIGHTBOX} img){max-width:calc(100vw - 32px);max-height:calc(100dvh - 32px);width:auto;height:auto;object-fit:contain}`,
    `:where(${LIGHTBOX} button){position:fixed;top:12px;right:12px;width:40px;height:40px;border:0;border-radius:999px;background:rgb(255 255 255/.15);color:#fff;font:inherit;font-size:24px;line-height:1;cursor:pointer}`,
    `:root:has(:is([data-instance-overlay],${LIGHTBOX}):modal){overflow:hidden}`,
    `@media (prefers-reduced-motion:no-preference){${overlay},:where(${LIGHTBOX}){opacity:0;translate:var(--instance-from);transition:opacity .2s ease-out,translate .3s cubic-bezier(.32,.72,0,1),display .3s allow-discrete,overlay .3s allow-discrete}${open},:where(${LIGHTBOX}[open]){opacity:1;translate:0 0}@starting-style{${open},:where(${LIGHTBOX}[open]){opacity:0;translate:var(--instance-from)}}${overlay}::backdrop,:where(${LIGHTBOX})::backdrop{opacity:0;transition:opacity .2s,display .3s allow-discrete,overlay .3s allow-discrete}:where(.${scope} [data-instance-overlay][open])::backdrop,:where(${LIGHTBOX}[open])::backdrop{opacity:1}@starting-style{:where(.${scope} [data-instance-overlay][open])::backdrop,:where(${LIGHTBOX}[open])::backdrop{opacity:0}}}`,
  ].join('\n')
}
