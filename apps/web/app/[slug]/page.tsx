import {InstanceBlock} from 'instance/react'
import {notFound} from 'next/navigation'
import {PAGE_QUERY, client, type DemoPage} from '../sanity'

export const dynamic = 'force-dynamic'

export default async function Page({params}: {params: Promise<{slug: string}>}) {
  const {slug} = await params
  const page = await client.fetch<DemoPage | null>(PAGE_QUERY, {slug})
  if (!page) notFound()
  return (
    <main>
      {page.pageBuilder?.map((block) => (
        <InstanceBlock key={block._key} block={block} />
      ))}
    </main>
  )
}
