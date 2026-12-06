import {type DocumentPresence, UserAvatar} from 'sanity'
import {findNode} from '#instance/core/helpers/find-node'
import type {BoxNode} from '#instance/core/types'
import {nodeLabel} from '#instance/studio/helpers/node-label'

export function Collaborators({others, root}: {others: DocumentPresence[]; root: BoxNode}) {
  if (others.length === 0) return null
  return (
    <ul className="pointer-events-auto m-0 flex list-none items-center gap-1 rounded-full bg-paper p-1 shadow-(--shadow-menu)">
      {others.map((entry) => {
        const node = findNode(root, String(entry.path[1]))
        const where = node ? nodeLabel(node) : 'this block'
        return (
          <li key={entry.sessionId} title={`${entry.user.displayName ?? 'Someone'} is editing ${where}`}>
            <UserAvatar user={entry.user} size={0} />
          </li>
        )
      })}
    </ul>
  )
}
