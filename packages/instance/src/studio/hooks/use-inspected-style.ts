import {findNode} from '#instance/core/helpers/find-node'
import type {BlockNode, BoxNode, BoxVariant, ButtonVariant} from '#instance/core/types'
import {useEditorStore} from '#instance/studio/hooks/use-editor-store'

export function useEditedState(root: BlockNode, node: BlockNode): {box: BoxNode; state: BoxVariant} | null {
  const target = useEditorStore((store) => store.stateTarget)
  const box = target ? findNode(root, target.box) : undefined
  if (box?.type !== 'box' || !findNode(box, node.id)) return null
  const state = box.variants?.find((variant) => variant.name === target?.variant)
  return state ? {box, state} : null
}

export function useInspectedStyle(root: BlockNode, node: BlockNode): {styled: BlockNode; variant?: ButtonVariant} {
  const variantTarget = useEditorStore((store) => store.variantTarget)
  const edited = useEditedState(root, node)
  if (edited) return {styled: {...node, style: edited.state.overrides[node.id] ?? {}}}
  const variant = node.type === 'button' ? node.variants.find((v) => v._key === variantTarget) : undefined
  return {styled: variant ? {...node, style: variant.style} : node, variant}
}
