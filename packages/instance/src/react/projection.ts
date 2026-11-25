const scalarValues = `
  _key, _type, slot, value, label, href,
  _type == "instance.imageValue" => {
    "image": select(defined(image.asset) => {
      "url": image.asset->url,
      "alt": image.alt,
      "width": image.asset->metadata.dimensions.width,
      "height": image.asset->metadata.dimensions.height
    })
  }`

/**
 * GROQ projection for one `instance.block` array item. Splice it into the host's page builder
 * projection, e.g. `pageBuilder[]{ ..., _type == "instance.block" => {${instanceBlockProjection}} }`.
 * `approvedDesign` is only written by the Approve action, so pages render the last approved
 * version even when Presentation reads drafts.
 */
export const instanceBlockProjection = `
  _key,
  _type,
  "definition": definition->{_id, title, approvedDesign, approvedVersion},
  values[]{
    ${scalarValues},
    _type == "instance.listValue" => {
      items[]{_key, values[]{${scalarValues}}}
    }
  }
`
