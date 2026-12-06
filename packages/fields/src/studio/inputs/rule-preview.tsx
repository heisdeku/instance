import type {BlockStyleProps} from 'sanity'

export function RulePreview(props: BlockStyleProps) {
  return (
    <div style={{position: 'relative', padding: '0.75em 0'}}>
      <hr style={{border: 0, borderTop: '1px solid var(--card-border-color)', margin: 0}} />
      <span style={{position: 'absolute', inset: 0, opacity: 0, overflow: 'hidden'}}>{props.children}</span>
    </div>
  )
}
