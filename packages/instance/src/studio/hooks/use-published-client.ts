import {useMemo} from 'react'
import {useClient} from 'sanity'
import {API_VERSION} from '#instance/studio/schema-names'

export function usePublishedClient() {
  const client = useClient({apiVersion: API_VERSION})
  return useMemo(() => client.withConfig({perspective: 'published'}), [client])
}
