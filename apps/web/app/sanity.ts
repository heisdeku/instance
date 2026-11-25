import {createClient} from '@sanity/client'
import type {InstanceBlockData} from 'instance/react'
import {instanceBlockProjection} from 'instance/react/projection'

export const client = createClient({
  projectId: '1dyyk69c',
  dataset: 'production',
  apiVersion: '2025-02-19',
  useCdn: false,
  perspective: 'published',
})

export type DemoPage = {title: string; slug: string; pageBuilder: InstanceBlockData[] | null}

export const PAGE_QUERY = `*[_type == "instance.demoPage" && slug.current == $slug][0]{
  title,
  "slug": slug.current,
  pageBuilder[]{
    _type == "instance.block" => {${instanceBlockProjection}}
  }
}`

export const PAGES_QUERY = `*[_type == "instance.demoPage" && defined(slug.current)] | order(title asc){title, "slug": slug.current}`
