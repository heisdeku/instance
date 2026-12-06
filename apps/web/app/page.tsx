import Link from 'next/link'
import {client, PAGES_QUERY} from './sanity'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const pages = await client.fetch<{title: string; slug: string}[]>(PAGES_QUERY)
  return (
    <main style={{maxWidth: 720, margin: '0 auto', padding: '48px 16px'}}>
      <h1>Instance demo</h1>
      {pages.length === 0 ? <p>No demo pages yet. Create one in the demo Studio.</p> : null}
      <ul>
        {pages.map((page) => (
          <li key={page.slug}>
            <Link href={`/${page.slug}`}>{page.title}</Link>
          </li>
        ))}
      </ul>
    </main>
  )
}
