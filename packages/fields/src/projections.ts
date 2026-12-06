export const linkProjection = `..., internal->{_id, _type, "slug": slug.current}`

export const ctaProjection = `..., link{${linkProjection}}`

export const richTextProjection = `...,
  markDefs[]{..., _type == "link" => {${linkProjection}}},
  _type == "fields.media" => {
    "image": image{..., "url": asset->url, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height},
    "video": video{..., "fileUrl": file.asset->url, "posterUrl": poster.asset->url, "captionsUrl": captions.asset->url}
  }`
