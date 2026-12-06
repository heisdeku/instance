import {InstancePreview} from 'instance/react/preview'

export const metadata = {robots: {index: false}}

const STUDIO_ORIGINS = ['http://localhost:3333']

export default function Page() {
  return <InstancePreview studioOrigins={STUDIO_ORIGINS} />
}
