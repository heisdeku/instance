import {draftMode} from 'next/headers'
import {VisualEditing} from 'next-sanity/visual-editing'
import type {ReactNode} from 'react'
import {FONT_STYLESHEET} from './fonts'
import './globals.css'

export const metadata = {title: 'Instance demo'}

export default async function RootLayout({children}: {children: ReactNode}) {
  const {isEnabled: draft} = await draftMode()
  return (
    <html lang="en">
      <head>
        {/* react-doctor-disable-next-line react-doctor/nextjs-no-css-link */}
        <link rel="stylesheet" href={FONT_STYLESHEET} />
      </head>
      <body>
        {children}
        {draft ? <VisualEditing /> : null}
      </body>
    </html>
  )
}
