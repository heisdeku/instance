import type {Breakpoint, ContainerNode, StyleProperty, StyleValue} from '#instance/core/types'
import {Segmented} from '#instance/studio/components/builder/segmented'
import {StyleControl} from '#instance/studio/components/builder/style-control'
import {inheritedStyle} from '#instance/studio/helpers/inherited-style'
import {STYLE_FIELDS} from '#instance/studio/helpers/labels'
import {useEditorStore} from '#instance/studio/hooks/use-editor-store'
import {cn} from '#instance/studio/utils/cn'

type Mode = 'row' | 'column' | 'wrap' | 'grid'
const POSITIONS = ['flex-start', 'center', 'flex-end'] as const
const PADDING = [
  {property: 'paddingTop', label: 'Top'},
  {property: 'paddingRight', label: 'Right'},
  {property: 'paddingBottom', label: 'Bottom'},
  {property: 'paddingLeft', label: 'Left'},
] as const

export function FlexLayout({node, breakpoint}: {node: ContainerNode; breakpoint: Breakpoint}) {
  const setStyles = useEditorStore((state) => state.setStyles)
  const setStyle = useEditorStore((state) => state.setStyle)
  const own = node.style[breakpoint] ?? {}
  const effective = (property: StyleProperty) => (own[property] ?? inheritedStyle(node, breakpoint, property))?.value

  const want = (property: StyleProperty, value: string, initial: string): StyleValue | null => {
    const inherited = inheritedStyle(node, breakpoint, property)?.value
    return value === initial && (inherited === undefined || inherited === initial) ? null : {kind: 'raw', value}
  }

  const display = effective('display')
  let mode: Mode | null = null
  if (display === 'grid') mode = 'grid'
  else if (display === 'flex' && effective('flexWrap') === 'wrap') mode = 'wrap'
  else if (display === 'flex') mode = effective('flexDirection') === 'column' ? 'column' : 'row'

  const setMode = (next: Mode) => {
    if (next === mode) {
      setStyles(node.id, {
        display: want('display', 'block', 'block'),
        flexDirection: want('flexDirection', 'row', 'row'),
        flexWrap: want('flexWrap', 'nowrap', 'nowrap'),
      })
      return
    }
    setStyles(node.id, {
      display: want('display', next === 'grid' ? 'grid' : 'flex', 'block'),
      flexDirection: want('flexDirection', next === 'column' ? 'column' : 'row', 'row'),
      flexWrap: want('flexWrap', next === 'wrap' ? 'wrap' : 'nowrap', 'nowrap'),
    })
  }

  const justify = effective('justifyContent') ?? 'flex-start'
  const align = effective('alignItems') ?? 'stretch'
  const vertical = mode === 'column'
  const place = (x: (typeof POSITIONS)[number], y: (typeof POSITIONS)[number]) =>
    setStyles(node.id, {
      justifyContent: want('justifyContent', vertical ? y : x, 'flex-start'),
      alignItems: want('alignItems', vertical ? x : y, 'stretch'),
    })
  const spaced = justify === 'space-between'

  const control = (property: StyleProperty, label: string, className?: string) => (
    <StyleControl
      key={`${node.id}-${breakpoint}-${property}`}
      label={label}
      property={property}
      options={STYLE_FIELDS[property]?.options}
      suggestions={STYLE_FIELDS[property]?.suggestions}
      className={className}
      value={own[property]}
      inherited={inheritedStyle(node, breakpoint, property)}
      onChange={(value) => setStyle(node.id, property, value)}
    />
  )

  return (
    <>
      <Segmented<Mode>
        label="Layout direction"
        value={mode}
        onChange={setMode}
        items={[
          {value: 'row', label: 'Row'},
          {value: 'column', label: 'Column'},
          {value: 'wrap', label: 'Wrap'},
          {value: 'grid', label: 'Grid'},
        ]}
      />
      {mode === null ? (
        <p className="text-[11px] leading-4 text-faint">Children stack as blocks. Pick a direction to lay them out.</p>
      ) : null}

      {mode && mode !== 'grid' ? (
        <div className="flex gap-2">
          <fieldset className="m-0 grid size-[72px] shrink-0 grid-cols-3 rounded-md border-0 bg-raised p-1">
            <legend className="sr-only">Alignment</legend>
            {POSITIONS.map((y) =>
              POSITIONS.map((x) => {
                const active = !spaced && justify === (vertical ? y : x) && align === (vertical ? x : y)
                return (
                  <button
                    key={`${x}-${y}`}
                    type="button"
                    aria-label={`Align ${y.replace('flex-', '')} ${x.replace('flex-', '')}`}
                    aria-pressed={active}
                    onClick={() => place(x, y)}
                    className="group/dot flex cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 hover:bg-hover"
                  >
                    <span
                      className={cn(
                        'rounded-full',
                        active ? 'size-2 bg-select' : 'size-1 bg-faint group-hover/dot:bg-muted',
                      )}
                    />
                  </button>
                )
              }),
            )}
          </fieldset>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            {control('gap', 'Gap', 'grid-cols-[28px_minmax(0,1fr)]')}
            <button
              type="button"
              aria-pressed={spaced}
              onClick={() => setStyle(node.id, 'justifyContent', spaced ? null : {kind: 'raw', value: 'space-between'})}
              className={cn(
                'h-6 cursor-pointer rounded-md border-0 px-2 font-[inherit] text-[11px]',
                spaced ? 'bg-active text-ink' : 'bg-raised text-muted hover:text-ink',
              )}
            >
              Space between
            </button>
          </div>
        </div>
      ) : null}

      {mode === 'grid' ? (
        <>
          {control('gridTemplateColumns', 'Columns')}
          {control('gap', 'Gap')}
          {control('alignItems', 'Align items')}
        </>
      ) : null}

      <p className="mt-1 text-[11px] text-muted">Padding</p>
      <div className="flex flex-col gap-2">
        {PADDING.map(({property, label}) => control(property, label, 'grid-cols-[40px_minmax(0,1fr)]'))}
      </div>
    </>
  )
}
