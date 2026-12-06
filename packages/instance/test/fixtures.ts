import type {Design} from '#instance/core/types'

export const cardGrid: Design = {
  version: 1,
  slots: [
    {_key: 'heading', name: 'heading', title: 'Heading', kind: 'string', required: true},
    {
      _key: 'cards',
      name: 'cards',
      title: 'Cards',
      kind: 'list',
      required: false,
      itemSlots: [
        {_key: 'title', name: 'title', title: 'Title', kind: 'string', required: true},
        {_key: 'photo', name: 'photo', title: 'Photo', kind: 'image', required: false},
      ],
    },
  ],
  root: {
    id: 'root',
    type: 'box',
    tag: 'section',
    style: {
      base: {
        paddingTop: {kind: 'token', group: 'space', token: '8', value: '2rem', cssVar: '--spacing-8'},
        color: {kind: 'raw', value: '#222'},
      },
      md: {paddingTop: {kind: 'raw', value: '64px'}},
    },
    children: [
      {id: 'h', type: 'heading', level: 2, text: {kind: 'slot', slot: 'heading'}, style: {}},
      {
        id: 'grid',
        type: 'repeater',
        slot: 'cards',
        tag: 'ul',
        style: {
          base: {display: {kind: 'raw', value: 'grid'}},
          lg: {gridTemplateColumns: {kind: 'raw', value: 'repeat(3, 1fr)'}},
        },
        children: [
          {id: 'ct', type: 'heading', level: 3, text: {kind: 'slot', slot: 'title'}, style: {}},
          {id: 'cp', type: 'image', image: {kind: 'slot', slot: 'photo'}, style: {}},
        ],
      },
    ],
  },
}
