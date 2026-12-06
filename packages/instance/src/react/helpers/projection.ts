import {linkProjection, richTextProjection} from '@instance/fields/react'

const scalarValues = `
  _key, _type, slot, value, label, level, size, variant,
  _type == "instance.linkValue" => {link{${linkProjection}}},
  _type == "instance.textValue" => {content[]{${richTextProjection}}},
  _type == "instance.richTextValue" => {value[]{${richTextProjection}}},
  _type == "instance.iconValue" => {source, "upload": upload.asset->url},
  _type == "instance.mediaValue" => {
    "media": media{
      _type,
      type,
      "image": image{
        "url": asset->url,
        "alt": select(decorative == true => "", alt),
        "width": asset->metadata.dimensions.width,
        "height": asset->metadata.dimensions.height
      },
      "video": video{
        source, url, autoplay, loop, aspect,
        "fileUrl": file.asset->url,
        "posterUrl": poster.asset->url,
        "captionsUrl": captions.asset->url
      }
    }
  },
  _type == "instance.imageValue" => {
    "image": select(defined(image.asset) => {
      "url": image.asset->url,
      "alt": select(image.decorative == true => "", image.alt),
      "width": image.asset->metadata.dimensions.width,
      "height": image.asset->metadata.dimensions.height
    })
  }`

export const instanceBlockProjection = `
  _key,
  _type,
  anchorId,
  hidden,
  hideOnMobile,
  hideOnDesktop,
  "definition": definition->{_id, title, approvedDesign, approvedVersion},
  values[]{
    ${scalarValues},
    _type == "instance.listValue" => {
      items[]{_key, values[]{${scalarValues}}}
    }
  }
`
