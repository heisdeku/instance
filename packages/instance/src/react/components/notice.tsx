import type {ReactNode} from 'react'

export function Notice({children}: {children: ReactNode}) {
  return (
    <div
      role="note"
      style={{padding: 16, border: '1px dashed #c33', color: '#c33', fontFamily: 'system-ui', fontSize: 14}}
    >
      {children}
    </div>
  )
}
