import {type DragEvent, useRef, useState} from 'react'
import {GalleryAdd} from 'reicon-react'
import {useClient, useDocumentOperation} from 'sanity'
import {InspectorSection} from '#instance/studio/components/builder/inspector-section'
import {Button} from '#instance/studio/components/ui/button'
import {Note} from '#instance/studio/components/ui/note'
import {API_VERSION, DEFINITION_TYPE} from '#instance/studio/schema-names'
import type {StoredImage} from '#instance/studio/types'
import {cn} from '#instance/studio/utils/cn'

function imageUrl(ref: string, projectId: string, dataset: string) {
  const [, id, size, ext] = ref.split('-')
  return `https://cdn.sanity.io/images/${projectId}/${dataset}/${id}-${size}.${ext}?w=600&fit=max&auto=format`
}

export function ThumbnailSection({id, thumbnail}: {id: string; thumbnail?: StoredImage}) {
  const client = useClient({apiVersion: API_VERSION})
  const {patch} = useDocumentOperation(id, DEFINITION_TYPE)
  const input = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const {projectId, dataset} = client.config()
  const ref = thumbnail?.asset?._ref

  const upload = async (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Choose an image file.')
      return
    }
    setError(null)
    setUploading(true)
    try {
      const asset = await client.assets.upload('image', file, {filename: file.name})
      patch.execute([{set: {thumbnail: {_type: 'image', asset: {_type: 'reference', _ref: asset._id}}}}])
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setUploading(false)
    }
  }

  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setDragging(false)
    void upload(event.dataTransfer.files[0])
  }

  return (
    <InspectorSection title="Thumbnail">
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => {
          void upload(event.currentTarget.files?.[0])
          event.currentTarget.value = ''
        }}
      />
      {ref && projectId && dataset ? (
        <>
          <img
            src={imageUrl(ref, projectId, dataset)}
            alt="Block thumbnail"
            className="h-32 w-full rounded-md bg-raised object-cover"
            style={{
              objectPosition: thumbnail?.hotspot
                ? `${thumbnail.hotspot.x * 100}% ${thumbnail.hotspot.y * 100}%`
                : undefined,
            }}
          />
          <div className="flex gap-2">
            <Button variant="secondary" className="flex-1" loading={uploading} onClick={() => input.current?.click()}>
              Replace
            </Button>
            <Button variant="critical" className="flex-1" onClick={() => patch.execute([{unset: ['thumbnail']}])}>
              Remove
            </Button>
          </div>
        </>
      ) : (
        <button
          type="button"
          disabled={uploading}
          onClick={() => input.current?.click()}
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            'flex h-28 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-md border border-dashed px-3 text-center font-[inherit]',
            dragging
              ? 'border-select bg-select/10 text-ink'
              : 'border-line-strong bg-transparent text-muted hover:text-ink',
          )}
        >
          <GalleryAdd size={18} />
          <span className="text-xs">{uploading ? 'Uploading…' : 'Upload a thumbnail or banner'}</span>
          <span className="text-[11px] leading-4 text-faint">Without one, the library shows a live preview.</span>
        </button>
      )}
      {error ? <Note tone="critical">{error}</Note> : null}
    </InspectorSection>
  )
}
