import {useState} from 'react'
import {
  Add,
  ArrowCircleDown,
  CloseSquare,
  Gallery,
  type IconComponent,
  Layer,
  Link,
  MouseCircle,
  PlayCircle,
  Repeat,
  ToggleOnCircle,
  Trash,
  Window,
} from 'reicon-react'
import {newId} from '#instance/core/helpers/new-id'
import {SAFE_HREF} from '#instance/core/helpers/parse-design'
import {
  type Action,
  type ActionKind,
  type BlockNode,
  type BoxNode,
  type NodeAction,
  TRIGGERS,
  type Trigger,
} from '#instance/core/types'
import {Check, Choose} from '#instance/studio/components/builder/inspector-fields'
import {ICON_BUTTON, InspectorSection} from '#instance/studio/components/builder/inspector-section'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '#instance/studio/components/ui/dropdown-menu'
import {Field} from '#instance/studio/components/ui/field'
import {Input} from '#instance/studio/components/ui/input'
import {flattenLayers} from '#instance/studio/helpers/flatten-layers'
import {nodeLabel} from '#instance/studio/helpers/node-label'
import {useEditorStore} from '#instance/studio/hooks/use-editor-store'

const TRIGGER_LABELS: Record<Trigger, string> = {
  tap: 'On tap',
  hoverStart: 'Hover starts',
  hoverEnd: 'Hover ends',
  inView: 'Scrolls into view',
  load: 'Page loads',
}

const ACTIONS: {kind: ActionKind; label: string; icon: IconComponent}[] = [
  {kind: 'setVariant', label: 'Change state', icon: Layer},
  {kind: 'toggleVariant', label: 'Toggle state', icon: ToggleOnCircle},
  {kind: 'nextVariant', label: 'Next state', icon: Repeat},
  {kind: 'scrollTo', label: 'Scroll to', icon: ArrowCircleDown},
  {kind: 'toggleVideo', label: 'Play or pause video', icon: PlayCircle},
  {kind: 'openLink', label: 'Open link', icon: Link},
  {kind: 'openOverlay', label: 'Open overlay', icon: Window},
  {kind: 'closeOverlay', label: 'Close overlay', icon: CloseSquare},
  {kind: 'openLightbox', label: 'Open in lightbox', icon: Gallery},
]
const ACTION_GROUPS: ActionKind[][] = [
  ['setVariant', 'toggleVariant', 'nextVariant'],
  ['openOverlay', 'closeOverlay'],
  ['scrollTo', 'openLink'],
  ['toggleVideo', 'openLightbox'],
]
const ACTION_LABELS = Object.fromEntries(ACTIONS.map((action) => [action.kind, action.label])) as Record<
  ActionKind,
  string
>

const isVariantAction = (kind: ActionKind) =>
  kind === 'setVariant' || kind === 'toggleVariant' || kind === 'nextVariant'
const isOverlayAction = (kind: ActionKind) => kind === 'openOverlay' || kind === 'closeOverlay'

const hasStates = (box: BoxNode) => Boolean(box.variants?.length)
const isOverlay = (box: BoxNode) => Boolean(box.overlay)

function nearestBoxes(root: BlockNode, node: BlockNode, wanted: (box: BoxNode) => boolean): BoxNode[] {
  const all = flattenLayers(root)
    .map((row) => row.node)
    .filter((layer): layer is BoxNode => layer.type === 'box' && wanted(layer))
  const holds = (box: BoxNode) => flattenLayers(box).some((row) => row.node.id === node.id)
  return [...all.filter(holds).reverse(), ...all.filter((box) => !holds(box))]
}

const images = (root: BlockNode) => flattenLayers(root).filter((row) => row.node.type === 'image')

function defaultAction(kind: ActionKind, root: BlockNode, node: BlockNode): Action {
  const box = nearestBoxes(root, node, hasStates)[0]
  const target = box?.id ?? node.id
  const first = box?.variants?.[0]?.name ?? ''
  switch (kind) {
    case 'setVariant':
      return {kind, target, variant: first || null}
    case 'toggleVariant':
      return {kind, target, variant: first}
    case 'nextVariant':
      return {kind, target}
    case 'scrollTo':
    case 'toggleVideo':
      return {kind, target: node.id}
    case 'openLink':
      return {kind, href: '/', newTab: false}
    case 'openOverlay':
    case 'closeOverlay':
      return {kind, target: nearestBoxes(root, node, isOverlay)[0]?.id ?? node.id}
    case 'openLightbox':
      return {kind, target: node.type === 'image' ? node.id : (images(root)[0]?.node.id ?? node.id)}
  }
}

export function InteractionsSection({root, node}: {root: BlockNode; node: BlockNode}) {
  const update = useEditorStore((state) => state.update)
  const actions = node.actions ?? []
  const write = (next: NodeAction[]) =>
    update(node.id, (n) => {
      const {actions: _, ...rest} = n
      return (next.length ? {...rest, actions: next} : rest) as BlockNode
    })
  const change = (key: string, next: Partial<NodeAction>) =>
    write(actions.map((entry) => (entry._key === key ? {...entry, ...next} : entry)))

  const boxes = nearestBoxes(root, node, hasStates)
  const overlays = nearestBoxes(root, node, isOverlay)
  const layers = flattenLayers(root).map((row) => row.node)
  const available = (kind: ActionKind) => {
    if (isVariantAction(kind)) return boxes.length > 0
    if (isOverlayAction(kind)) return overlays.length > 0
    if (kind === 'openLightbox') return images(root).length > 0
    return true
  }

  return (
    <InspectorSection
      title="Interactions"
      info="Do something when this layer is tapped, hovered, scrolled to or loaded: change a box's state, open an overlay or lightbox, scroll, play a video or open a link."
      action={
        <DropdownMenu>
          <DropdownMenuTrigger aria-label="Add an interaction" className={ICON_BUTTON}>
            <Add size={14} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuGroup>
              <DropdownMenuLabel>When</DropdownMenuLabel>
              {TRIGGERS.map((trigger) => (
                <DropdownMenuSub key={trigger}>
                  <DropdownMenuSubTrigger>
                    <MouseCircle size={16} />
                    {TRIGGER_LABELS[trigger]}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="w-52">
                    {ACTION_GROUPS.map((group, index) => (
                      <DropdownMenuGroup key={group.join()}>
                        {index > 0 ? <DropdownMenuSeparator /> : null}
                        {ACTIONS.filter(({kind}) => group.includes(kind)).map(({kind, label, icon: Icon}) => (
                          <DropdownMenuItem
                            key={kind}
                            disabled={!available(kind)}
                            onClick={() =>
                              write([...actions, {_key: newId(), trigger, action: defaultAction(kind, root, node)}])
                            }
                          >
                            <Icon size={16} />
                            {label}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuGroup>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      }
    >
      {actions.map((entry) => {
        const {action} = entry
        const targetBox = 'target' in action ? boxes.find((box) => box.id === action.target) : undefined
        const states = targetBox?.variants ?? []
        return (
          <div key={entry._key} className="flex flex-col gap-2 rounded-md border border-line p-2">
            <div className="flex items-center justify-between gap-2">
              <span className="min-w-0 truncate text-xs font-medium text-ink">
                {TRIGGER_LABELS[entry.trigger]} · {ACTION_LABELS[action.kind]}
              </span>
              <button
                type="button"
                aria-label="Remove this interaction"
                onClick={() => write(actions.filter((other) => other._key !== entry._key))}
                className={ICON_BUTTON}
              >
                <Trash size={13} />
              </button>
            </div>
            <Choose
              label="When"
              value={entry.trigger}
              choices={TRIGGERS.map((trigger) => ({value: trigger, label: TRIGGER_LABELS[trigger]}))}
              onChange={(trigger) => change(entry._key, {trigger})}
            />
            <Choose
              label="Do"
              value={action.kind}
              choices={ACTIONS.filter(({kind}) => available(kind)).map(({kind, label}) => ({value: kind, label}))}
              onChange={(kind) => change(entry._key, {action: defaultAction(kind, root, node)})}
            />
            {isVariantAction(action.kind) && 'target' in action ? (
              <Choose
                label="On the box"
                value={action.target}
                choices={boxes.map((box) => ({value: box.id, label: nodeLabel(box)}))}
                onChange={(target) => {
                  const box = boxes.find((candidate) => candidate.id === target)
                  const first = box?.variants?.[0]?.name ?? ''
                  if (action.kind === 'setVariant')
                    change(entry._key, {action: {...action, target, variant: first || null}})
                  if (action.kind === 'toggleVariant') change(entry._key, {action: {...action, target, variant: first}})
                  if (action.kind === 'nextVariant') change(entry._key, {action: {...action, target}})
                }}
              />
            ) : null}
            {action.kind === 'setVariant' ? (
              <Choose
                label="State"
                value={action.variant ?? 'default'}
                choices={[
                  {value: 'default', label: 'Default'},
                  ...states.map((state) => ({value: state.name, label: state.title})),
                ]}
                onChange={(variant) =>
                  change(entry._key, {action: {...action, variant: variant === 'default' ? null : variant}})
                }
              />
            ) : null}
            {action.kind === 'toggleVariant' ? (
              <Choose
                label="Between Default and"
                value={action.variant}
                choices={states.map((state) => ({value: state.name, label: state.title}))}
                onChange={(variant) => change(entry._key, {action: {...action, variant}})}
              />
            ) : null}
            {action.kind === 'scrollTo' || action.kind === 'toggleVideo' ? (
              <Choose
                label={action.kind === 'scrollTo' ? 'Scroll to' : 'Video in'}
                value={action.target}
                choices={layers.map((layer) => ({value: layer.id, label: nodeLabel(layer)}))}
                onChange={(target) => change(entry._key, {action: {...action, target}})}
              />
            ) : null}
            {isOverlayAction(action.kind) && 'target' in action ? (
              <Choose
                label={action.kind === 'openOverlay' ? 'Open' : 'Close'}
                value={action.target}
                choices={overlays.map((box) => ({value: box.id, label: nodeLabel(box)}))}
                onChange={(target) => change(entry._key, {action: {...action, target}})}
              />
            ) : null}
            {action.kind === 'openLightbox' ? (
              <Choose
                label="Image"
                value={action.target}
                choices={images(root).map(({node: image}) => ({value: image.id, label: nodeLabel(image)}))}
                onChange={(target) => change(entry._key, {action: {...action, target}})}
              />
            ) : null}
            {action.kind === 'openLink' ? (
              <>
                <LinkField href={action.href} onCommit={(href) => change(entry._key, {action: {...action, href}})} />
                <Check
                  label="Open in a new tab"
                  checked={action.newTab}
                  onChange={(newTab) => change(entry._key, {action: {...action, newTab}})}
                />
              </>
            ) : null}
          </div>
        )
      })}
    </InspectorSection>
  )
}

function LinkField({href, onCommit}: {href: string; onCommit: (href: string) => void}) {
  const [draft, setDraft] = useState(href)
  const valid = SAFE_HREF.test(draft.trim())
  return (
    <Field label="Link" hint={valid ? undefined : 'Use a /path, #anchor, https, mailto or tel link.'}>
      <Input
        value={draft}
        placeholder="/page, #section or https://"
        aria-invalid={!valid || undefined}
        onChange={(event) => {
          const next = event.currentTarget.value
          setDraft(next)
          if (SAFE_HREF.test(next.trim())) onCommit(next.trim())
        }}
      />
    </Field>
  )
}
