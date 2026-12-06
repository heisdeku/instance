import {useEffect, useState} from 'react'
import {
  type ApprovedDefinition,
  DEFINITION_FIELDS,
  type DefinitionRow,
} from '#instance/studio/helpers/approved-definition'
import {toDefinition} from '#instance/studio/helpers/to-definition'
import {usePublishedClient} from '#instance/studio/hooks/use-published-client'
import type {Loadable} from '#instance/studio/types'

export function useApprovedDefinition(id: string | undefined): Loadable<ApprovedDefinition | null> {
  const client = usePublishedClient()
  const [result, setResult] = useState<Loadable<ApprovedDefinition | null>>({state: 'loading'})

  useEffect(() => {
    if (!id) {
      setResult({state: 'ready', value: null})
      return
    }
    let cancelled = false
    setResult({state: 'loading'})
    client
      .fetch<DefinitionRow | null>(`*[_id == $id][0]{${DEFINITION_FIELDS}}`, {id})
      .then((row) => {
        if (!cancelled) setResult({state: 'ready', value: row ? toDefinition(row) : null})
      })
      .catch((error: Error) => {
        if (!cancelled) setResult({state: 'error', error})
      })
    return () => {
      cancelled = true
    }
  }, [client, id])
  return result
}
