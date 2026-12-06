import {InstanceBlock} from 'instance/react'
import {draftMode} from 'next/headers'
import {notFound} from 'next/navigation'
import {createDataAttribute} from 'next-sanity'
import {client, type DemoPage, PAGE_QUERY, previewClient, STUDIO_URL} from '../sanity'

export const dynamic = 'force-dynamic'

export default async function Page({params}: {params: Promise<{slug: string}>}) {
  const {slug} = await params
  const {isEnabled: draft} = await draftMode()
  const page = await (draft ? previewClient : client).fetch<DemoPage | null>(PAGE_QUERY, {slug})
  if (!page) notFound()
  return (
    <main>
      {page.pageBuilder?.map((block) => (
        <InstanceBlock
          key={block._key}
          block={block}
          draft={draft}
          sanity={
            draft
              ? (path) =>
                  createDataAttribute({
                    baseUrl: STUDIO_URL,
                    id: page._id,
                    type: 'instance.demoPage',
                    path: `pageBuilder[_key=="${block._key}"].${path}`,
                  }).toString()
              : undefined
          }
        />
      ))}
    </main>
  )
}
