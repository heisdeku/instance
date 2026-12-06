import type {ImageValue} from '#instance/core/types'

const WIDTH = 1200
const HEIGHT = 800
const LABEL_SIZE_THAT_SURVIVES_CROPPING = 180
const LABEL = `<text x="${WIDTH / 2}" y="${HEIGHT / 2}" text-anchor="middle" dominant-baseline="central" font-family="system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif" font-size="${LABEL_SIZE_THAT_SURVIVES_CROPPING}" font-weight="700"`

const LABEL_CUT_OUT_OF_THE_FILL = `<mask id="m"><rect width="${WIDTH}" height="${HEIGHT}" fill="#fff"/>${LABEL} fill="#000">Image</text></mask>`

const SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">${LABEL_CUT_OUT_OF_THE_FILL}<rect width="${WIDTH}" height="${HEIGHT}" fill="#e5e7eb" mask="url(#m)"/>${LABEL} fill="#1f2937" fill-opacity="0.4">Image</text></svg>`

export const PLACEHOLDER_IMAGE: ImageValue = {
  url: `data:image/svg+xml,${encodeURIComponent(SVG)}`,
  alt: '',
  width: WIDTH,
  height: HEIGHT,
}
