import {useState} from 'react'
import {Add} from 'reicon-react'
import {
  type BlockNode,
  BREAKPOINTS,
  type Breakpoint,
  STYLE_STATES,
  type StyleProperty,
  type StyleState,
} from '#instance/core/types'
import {FlexLayout} from '#instance/studio/components/builder/flex-layout'
import {InspectorSection} from '#instance/studio/components/builder/inspector-section'
import {StyleControl} from '#instance/studio/components/builder/style-control'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '#instance/studio/components/ui/dropdown-menu'
import {inheritedStyle} from '#instance/studio/helpers/inherited-style'
import {STYLE_GROUPS, type StyleGroup} from '#instance/studio/helpers/labels'
import {useEditorStore} from '#instance/studio/hooks/use-editor-store'

const LAID_OUT = new Set<StyleProperty>([
  'display',
  'flexDirection',
  'flexWrap',
  'alignItems',
  'justifyContent',
  'gap',
  'gridTemplateColumns',
  'paddingTop',
  'paddingRight',
  'paddingBottom',
  'paddingLeft',
])

const TITLES: Record<string, string> = {
  Layout: 'Layout',
  Spacing: 'Spacing',
  Size: 'Size',
  Typography: 'Text',
  Position: 'Position',
  'Background and border': 'Fill and border',
}

export function StyleInspector({node, breakpoint}: {node: BlockNode; breakpoint: Breakpoint}) {
  const setStyle = useEditorStore((state) => state.setStyle)
  const [addedTo, setAddedTo] = useState<{nodeId: string; properties: ReadonlySet<StyleProperty>}>({
    nodeId: node.id,
    properties: new Set(),
  })
  const added = addedTo.nodeId === node.id ? addedTo.properties : new Set<StyleProperty>()
  const box = node.type === 'box' || node.type === 'repeater'
  const shown = (property: StyleProperty) => added.has(property) || BREAKPOINTS.some((bp) => node.style[bp]?.[property])

  return (
    <>
      {box ? (
        <InspectorSection title="Layout">
          <FlexLayout node={node} breakpoint={breakpoint} />
        </InspectorSection>
      ) : null}
      {STYLE_GROUPS.map((group) => {
        const fields = box ? group.properties.filter((field) => !LAID_OUT.has(field.property)) : group.properties
        if (fields.length === 0) return null
        const title = box && group.title === 'Layout' ? 'Alignment in parent' : TITLES[group.title]
        const rows = fields.filter((field) => shown(field.property))
        const hidden = fields.filter((field) => !shown(field.property))
        return (
          <InspectorSection
            key={group.title}
            title={title ?? group.title}
            action={
              hidden.length > 0 ? (
                <AddMenu
                  title={title ?? group.title}
                  fields={hidden}
                  onAdd={(property) => setAddedTo({nodeId: node.id, properties: new Set(added).add(property)})}
                />
              ) : null
            }
          >
            {rows.length > 0
              ? rows.map(({property, label, options, suggestions}) => (
                  <StyleControl
                    key={`${node.id}-${breakpoint}-${property}`}
                    label={label}
                    property={property}
                    options={options}
                    suggestions={suggestions}
                    value={node.style[breakpoint]?.[property]}
                    inherited={inheritedStyle(node, breakpoint, property)}
                    onChange={(value) => setStyle(node.id, property, value)}
                  />
                ))
              : null}
          </InspectorSection>
        )
      })}
      {STYLE_STATES.map((state) => (
        <StateSection key={`${node.id}-${state}`} node={node} state={state} />
      ))}
    </>
  )
}

const STATE_TITLES: Record<StyleState, string> = {hover: 'On hover', active: 'When open or selected'}
const STATE_HINTS: Record<StyleState, string> = {
  hover: 'Styles used while a pointer is over this layer.',
  active:
    'Styles used while this layer, or one around it, is open or selected: an accordion item, a tab, slide or dot.',
}
const ALL_FIELDS = STYLE_GROUPS.flatMap((group) => group.properties)

function StateSection({node, state}: {node: BlockNode; state: StyleState}) {
  const setStateStyle = useEditorStore((store) => store.setStateStyle)
  const [added, setAdded] = useState<ReadonlySet<StyleProperty>>(new Set())
  const style = node.states?.[state] ?? {}
  const rows = ALL_FIELDS.filter((field) => added.has(field.property) || style[field.property])
  const hidden = ALL_FIELDS.filter((field) => !rows.includes(field))
  return (
    <InspectorSection
      title={STATE_TITLES[state]}
      info={STATE_HINTS[state]}
      action={
        <AddMenu
          title={STATE_TITLES[state]}
          fields={hidden}
          onAdd={(property) => setAdded(new Set(added).add(property))}
        />
      }
    >
      {rows.map(({property, label, options, suggestions}) => (
        <StyleControl
          key={`${node.id}-${state}-${property}`}
          label={label}
          property={property}
          options={options}
          suggestions={suggestions}
          value={style[property]}
          onChange={(value) => setStateStyle(node.id, state, property, value)}
        />
      ))}
    </InspectorSection>
  )
}

function AddMenu({
  title,
  fields,
  onAdd,
}: {
  title: string
  fields: StyleGroup['properties']
  onAdd: (property: StyleProperty) => void
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Add ${title.toLowerCase()} style`}
        className="flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted hover:bg-hover hover:text-ink"
      >
        <Add size={14} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        {fields.map((field) => (
          <DropdownMenuItem key={field.property} onClick={() => onAdd(field.property)}>
            {field.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
