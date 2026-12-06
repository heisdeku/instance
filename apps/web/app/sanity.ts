import type {InstanceBlockData} from 'instance/react'
import {instanceBlockProjection} from 'instance/react/projection'
import {createClient} from 'next-sanity'

export const STUDIO_URL = 'http://localhost:3333'

export const client = createClient({
  projectId: '1dyyk69c',
  dataset: 'production',
  apiVersion: '2025-02-19',
  useCdn: false,
  perspective: 'published',
  stega: {studioUrl: STUDIO_URL},
})

export const previewClient = client.withConfig({
  token: process.env.SANITY_API_READ_TOKEN,
  perspective: 'drafts',
  stega: {enabled: true, studioUrl: STUDIO_URL},
})

export type DemoPage = {_id: string; title: string; slug: string; pageBuilder: InstanceBlockData[] | null}

export const PAGE_QUERY = `*[_type == "instance.demoPage" && slug.current == $slug][0]{
  _id,
  title,
  "slug": slug.current,
  pageBuilder[]{
    _type == "instance.block" => {${instanceBlockProjection}}
  }
}`

export const PAGES_QUERY = `*[_type == "instance.demoPage" && defined(slug.current)] | order(title asc){title, "slug": slug.current}`
