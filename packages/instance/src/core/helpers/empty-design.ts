import {newId} from '#instance/core/helpers/new-id'
import {DESIGN_VERSION, type Design} from '#instance/core/types'

export function emptyDesign(): Design {
  return {
    version: DESIGN_VERSION,
    root: {
      id: newId(),
      name: 'Block',
      type: 'box',
      tag: 'section',
      style: {
        base: {
          display: {kind: 'raw', value: 'flex'},
          flexDirection: {kind: 'raw', value: 'column'},
          gap: {kind: 'raw', value: '16px'},
          paddingTop: {kind: 'raw', value: '48px'},
          paddingBottom: {kind: 'raw', value: '48px'},
          paddingLeft: {kind: 'raw', value: '16px'},
          paddingRight: {kind: 'raw', value: '16px'},
        },
      },
      children: [],
    },
    slots: [],
  }
}
