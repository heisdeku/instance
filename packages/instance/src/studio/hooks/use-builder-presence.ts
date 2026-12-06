import {useEffect} from 'react'
import {type DocumentPresence, useDocumentPresence, usePresenceStore} from 'sanity'

export function useBuilderPresence(id: string, selectedId: string): DocumentPresence[] {
  const presence = usePresenceStore()
  const everyone = useDocumentPresence(id)

  useEffect(() => {
    presence.setLocation([
      {
        type: 'document',
        documentId: `drafts.${id}`,
        path: ['design', selectedId],
        lastActiveAt: new Date().toISOString(),
      },
    ])
  }, [presence, id, selectedId])

  useEffect(() => () => presence.setLocation([]), [presence])

  return everyone.filter((entry) => entry.path[0] === 'design')
}
