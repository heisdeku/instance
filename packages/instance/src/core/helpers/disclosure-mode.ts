import type {Interaction} from '#instance/core/types'

type Disclosure = Extract<Interaction, {kind: 'disclosure'}>

export const disclosureMode = (interaction: Disclosure) =>
  interaction.openOnHover ? 'hover' : interaction.popup ? 'popup' : 'inline'
