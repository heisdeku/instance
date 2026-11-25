import {useEffect, useMemo, useState} from 'react'
import {useClient} from 'sanity'
import {parseDesign} from '../core/parse'
import type {Design} from '../core/types'
import {API_VERSION} from './config'

export type ApprovedDefinition = {
  _id: string
  title: string
  description?: string
  category?: string
  approvedVersion: number
  design: Design
}

type Row = {_id: string; title: string; description?: string; category?: string; approvedDesign: string; approvedVersion?: number}

const FIELDS = '_id, title, description, category, approvedDesign, approvedVersion'

/** Published definitions only: the published document is the approved one. */
function toDefinition(row: Row): ApprovedDefinition | null {
  const parsed = parseDesign(row.approvedDesign)
  if (!parsed.ok) return null
  return {...row, approvedVersion: row.approvedVersion ?? 0, design: parsed.design}
}

function usePublishedClient() {
  const client = useClient({apiVersion: API_VERSION})
  return useMemo(() => client.withConfig({perspective: 'published'}), [client])
}

export type Loadable<T> = {state: 'loading'} | {state: 'error'; error: Error} | {state: 'ready'; value: T}

export function useApprovedDefinitions(): Loadable<ApprovedDefinition[]> {
  const client = usePublishedClient()
  const [result, setResult] = useState<Loadable<ApprovedDefinition[]>>({state: 'loading'})
  useEffect(() => {
    let cancelled = false
    client
      .fetch<Row[]>(`*[_type == "instance.blockDefinition" && defined(approvedDesign)] | order(category asc, title asc){${FIELDS}}`)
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
      .fetch<Row | null>(`*[_id == $id][0]{${FIELDS}}`, {id})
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
