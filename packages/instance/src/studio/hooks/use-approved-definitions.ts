import {useEffect, useState} from 'react'
import {
  type ApprovedDefinition,
  DEFINITION_FIELDS,
  type DefinitionRow,
} from '#instance/studio/helpers/approved-definition'
import {toDefinition} from '#instance/studio/helpers/to-definition'
import {usePublishedClient} from '#instance/studio/hooks/use-published-client'
import type {Loadable} from '#instance/studio/types'

export function useApprovedDefinitions(): Loadable<ApprovedDefinition[]> {
  const client = usePublishedClient()
  const [result, setResult] = useState<Loadable<ApprovedDefinition[]>>({state: 'loading'})
  useEffect(() => {
    let cancelled = false
    client
      .fetch<DefinitionRow[]>(
        `*[_type == "instance.blockDefinition" && defined(approvedDesign)] | order(category asc, title asc){${DEFINITION_FIELDS}}`,
      )
      .then((rows) => {
        if (!cancelled) setResult({state: 'ready', value: rows.flatMap((row) => toDefinition(row) ?? [])})
      })
      .catch((error: Error) => {
        if (!cancelled) setResult({state: 'error', error})
      })
    return () => {
      cancelled = true
    }
  }, [client])
  return result
}
