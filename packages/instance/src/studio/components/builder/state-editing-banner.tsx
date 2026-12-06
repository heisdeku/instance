import type {BlockNode} from '#instance/core/types'
import {nodeLabel} from '#instance/studio/helpers/node-label'
import {useEditorStore} from '#instance/studio/hooks/use-editor-store'
import {useEditedState} from '#instance/studio/hooks/use-inspected-style'

export function StateEditingBanner({root, node}: {root: BlockNode; node: BlockNode}) {
  const setStateTarget = useEditorStore((store) => store.setStateTarget)
  const edited = useEditedState(root, node)
  if (!edited) return null
  return (
    <div className="flex items-center gap-2 border-b border-line bg-accent/10 px-3 py-2 text-[11px] text-ink">
      <span className="min-w-0 flex-1">
        Styling the <strong>{edited.state.title}</strong> state of {nodeLabel(edited.box)}. Changes apply only in that
        state.
      </span>
      <button
        type="button"
        onClick={() => setStateTarget(null)}
        className="cursor-pointer rounded-md border-0 bg-accent px-2 py-1 text-[11px] font-medium text-on-accent"
      >
        Done
      </button>
    </div>
  )
}
