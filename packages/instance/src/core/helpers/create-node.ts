import {newId} from '#instance/core/helpers/new-id'
import {PLACEHOLDER_IMAGE} from '#instance/core/helpers/placeholder-image'
import type {BlockNode, NodeType} from '#instance/core/types'

export function createNode(type: NodeType): BlockNode {
  const base = {id: newId(), style: {}}
  switch (type) {
    case 'box':
      return {
        ...base,
        type,
        tag: 'div',
        style: {
          base: {
            display: {kind: 'raw', value: 'flex'},
            flexDirection: {kind: 'raw', value: 'column'},
            gap: {kind: 'raw', value: '12px'},
          },
        },
        children: [],
      }
    case 'heading':
      return {...base, type, level: 2, text: {kind: 'static', value: 'Heading'}}
    case 'text':
      return {...base, type, text: {kind: 'static', value: 'Some text that explains the section.'}}
    case 'richText':
      return {...base, type, slot: ''}
    case 'image':
      return {
        ...base,
        type,
        image: {kind: 'static', value: PLACEHOLDER_IMAGE},
        style: {base: {width: {kind: 'raw', value: '100%'}}},
      }
    case 'button':
      return {
        ...base,
        type,
        link: {kind: 'static', value: {label: 'Learn more', href: '#'}},
        variants: [],
        style: {
          base: {
            display: {kind: 'raw', value: 'inline-flex'},
            alignItems: {kind: 'raw', value: 'center'},
            gap: {kind: 'raw', value: '0.5em'},
            alignSelf: {kind: 'raw', value: 'flex-start'},
            paddingTop: {kind: 'raw', value: '12px'},
            paddingBottom: {kind: 'raw', value: '12px'},
            paddingLeft: {kind: 'raw', value: '20px'},
            paddingRight: {kind: 'raw', value: '20px'},
            backgroundColor: {kind: 'raw', value: '#111111'},
            color: {kind: 'raw', value: '#ffffff'},
            borderRadius: {kind: 'raw', value: '6px'},
          },
        },
      }
    case 'icon':
      return {
        ...base,
        type,
        icon: {kind: 'static', value: {kind: 'set', name: 'sparkle'}},
        style: {base: {width: {kind: 'raw', value: '24px'}, height: {kind: 'raw', value: '24px'}}},
      }
    case 'rating':
      return {
        ...base,
        type,
        value: {kind: 'static', value: 5},
        max: 5,
        style: {base: {fontSize: {kind: 'raw', value: '18px'}, gap: {kind: 'raw', value: '2px'}}},
      }
    case 'divider':
      return {
        ...base,
        type,
        style: {
          base: {
            borderWidth: {kind: 'raw', value: '1px 0 0'},
            borderStyle: {kind: 'raw', value: 'solid'},
            borderColor: {kind: 'raw', value: '#dddddd'},
          },
        },
      }
    case 'repeater':
      return {
        ...base,
        type,
        slot: '',
        tag: 'div',
        style: {base: {display: {kind: 'raw', value: 'grid'}, gap: {kind: 'raw', value: '16px'}}},
        children: [],
      }
    case 'control':
      return {
        ...base,
        type,
        action: 'next',
        label: 'Next',
        style: {
          base: {
            display: {kind: 'raw', value: 'inline-flex'},
            alignItems: {kind: 'raw', value: 'center'},
            justifyContent: {kind: 'raw', value: 'center'},
            width: {kind: 'raw', value: '44px'},
            height: {kind: 'raw', value: '44px'},
            borderWidth: {kind: 'raw', value: '1px'},
            borderStyle: {kind: 'raw', value: 'solid'},
            borderColor: {kind: 'raw', value: 'currentColor'},
            borderRadius: {kind: 'raw', value: '999px'},
          },
        },
        children: [
          {id: newId(), type: 'icon', icon: {kind: 'static', value: {kind: 'set', name: 'arrowRight'}}, style: {}},
        ],
      }
    case 'counter':
      return {...base, type, style: {base: {fontSize: {kind: 'raw', value: '14px'}}}}
    case 'component':
      return {...base, type, component: '', props: []}
  }
}
