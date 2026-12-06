import type {Breakpoint} from '#instance/core/types'
import type {Drop} from '#instance/studio/helpers/drop-target'
import type {Box, Edges} from '#instance/studio/helpers/viewport'

export type Measured = {
  hover: Box | null
  selection: {frame: Breakpoint; box: Box}[]
  active: {box: Box; padding: Edges; margin: Edges; touchesFrameTop: boolean} | null
}

const at = (box: Box) => ({left: box.x, top: box.y, width: box.width, height: box.height})

export function SelectionOverlay({
  measured,
  activeFrame,
  label,
  zoom,
  drop,
  editing,
}: {
  measured: Measured
  activeFrame: Breakpoint
  label: string
  zoom: number
  drop: Drop | null
  editing: boolean
}) {
  const {hover, selection, active} = measured
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {active && !editing && !drop ? (
        <Spacing box={active.box} padding={active.padding} margin={active.margin} />
      ) : null}

      {hover ? <div className="absolute border border-select" style={at(hover)} /> : null}

      {selection.map(({frame, box}) =>
        frame === activeFrame ? (
          <div key={frame} className="absolute border-2 border-select" style={at(box)} />
        ) : (
          <div key={frame} className="absolute border border-dashed border-select/60" style={at(box)} />
        ),
      )}

      {active && !drop ? (
        <>
          <span
            className="absolute max-w-60 truncate rounded-sm bg-select px-1.5 py-0.5 text-[11px] leading-4 font-medium text-white"
            style={{
              left: active.box.x - 1,
              top: active.touchesFrameTop || active.box.y < 22 ? active.box.y + 2 : active.box.y - 22,
            }}
          >
            {label}
          </span>
          <span
            hidden={editing}
            className="absolute -translate-x-1/2 rounded-sm bg-select px-1.5 py-0.5 text-[11px] leading-4 font-medium text-white tabular-nums"
            style={{left: active.box.x + active.box.width / 2, top: active.box.y + active.box.height + 6}}
          >
            {Math.round(active.box.width / zoom)} × {Math.round(active.box.height / zoom)}
          </span>
        </>
      ) : null}

      {drop ? <DropIndicator drop={drop} /> : null}
    </div>
  )
}

function Spacing({box, padding, margin}: {box: Box; padding: Edges; margin: Edges}) {
  const strips = (edges: Edges, outside: boolean): (Box & {side: string})[] => {
    const o = outside ? -1 : 0
    const left = box.x + o * edges.left
    const top = box.y + o * edges.top
    const width = box.width + (outside ? edges.left + edges.right : 0)
    const height = box.height + (outside ? edges.top + edges.bottom : 0)
    return [
      {side: 'top', x: left, y: top, width, height: edges.top},
      {side: 'bottom', x: left, y: top + height - edges.bottom, width, height: edges.bottom},
      {side: 'left', x: left, y: top + edges.top, width: edges.left, height: height - edges.top - edges.bottom},
      {
        side: 'right',
        x: left + width - edges.right,
        y: top + edges.top,
        width: edges.right,
        height: height - edges.top - edges.bottom,
      },
    ].filter((strip) => strip.width > 0 && strip.height > 0)
  }
  return (
    <>
      {strips(padding, false).map((strip) => (
        <div
          key={`p-${strip.side}`}
          className="absolute bg-[repeating-linear-gradient(-45deg,var(--color-select)_0_1px,transparent_1px_6px)] opacity-50"
          style={at(strip)}
        />
      ))}
      {strips(margin, true).map((strip) => (
        <div
          key={`m-${strip.side}`}
          className="absolute bg-[repeating-linear-gradient(-45deg,var(--color-margin)_0_1px,transparent_1px_6px)] opacity-60"
          style={at(strip)}
        />
      ))}
    </>
  )
}

function DropIndicator({drop}: {drop: Drop}) {
  if (!drop.line) return <div className="absolute border-2 border-select bg-select/10" style={at(drop.container)} />
  return (
    <>
      <div className="absolute border border-select/50" style={at(drop.container)} />
      <div className="absolute rounded-full bg-select" style={at(drop.line)} />
    </>
  )
}
