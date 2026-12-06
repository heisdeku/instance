import {defineEnableDraftMode} from 'next-sanity/draft-mode'
import {previewClient} from '../../../sanity'

const enable = defineEnableDraftMode({client: previewClient})

export async function GET(request: Request) {
  if (!process.env.SANITY_API_READ_TOKEN) {
    return new Response('Draft mode needs SANITY_API_READ_TOKEN (a Viewer token from the Sanity project).', {
      status: 501,
    })
  }
  return enable.GET(request)
}
