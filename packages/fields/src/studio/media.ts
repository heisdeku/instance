import {defineField, defineType, type FieldDefinition, type PreviewValue} from 'sanity'
import type {FieldPlacement} from './link'

type MediaParent = {type?: 'image' | 'video'}
type VideoParent = {source?: 'upload' | 'url'}

const ASPECTS = [
  {title: 'Original', value: 'auto'},
  {title: '16:9', value: '16/9'},
  {title: '4:3', value: '4/3'},
  {title: '1:1', value: '1/1'},
  {title: '4:5', value: '4/5'},
  {title: '9:16', value: '9/16'},
]

export const videoType = defineType({
  name: 'fields.video',
  title: 'Video',
  type: 'object',
  options: {collapsible: true, collapsed: false},
  fields: [
    defineField({
      name: 'source',
      title: 'Source',
      type: 'string',
      initialValue: 'upload',
      options: {
        list: [
          {title: 'Upload', value: 'upload'},
          {title: 'URL (YouTube, Vimeo or a video file)', value: 'url'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'file',
      title: 'Video file',
      type: 'file',
      options: {accept: 'video/*'},
      hidden: ({parent}: {parent?: VideoParent}) => parent?.source !== 'upload',
    }),
    defineField({
      name: 'url',
      title: 'URL',
      type: 'url',
      hidden: ({parent}: {parent?: VideoParent}) => parent?.source !== 'url',
      validation: (rule) => rule.uri({scheme: ['https']}),
    }),
    defineField({name: 'poster', title: 'Poster image', type: 'fields.image'}),
    defineField({
      name: 'captions',
      title: 'Captions (.vtt)',
      type: 'file',
      options: {accept: '.vtt,text/vtt'},
      description: 'Needed for any video with speech.',
    }),
    defineField({
      name: 'aspect',
      title: 'Aspect ratio',
      type: 'string',
      initialValue: 'auto',
      options: {list: ASPECTS},
    }),
    defineField({name: 'autoplay', title: 'Autoplay, muted', type: 'boolean', initialValue: false}),
    defineField({name: 'loop', title: 'Loop', type: 'boolean', initialValue: false}),
  ],
  validation: (rule) =>
    rule.custom((value: (VideoParent & {file?: {asset?: unknown}; url?: string}) | undefined) => {
      if (!value?.source) return true
      if (value.source === 'upload' && !value.file?.asset) return {message: 'Upload a video.', path: ['file']}
      if (value.source === 'url' && !value.url) return {message: 'Add the video URL.', path: ['url']}
      return true
    }),
})

export const mediaType = defineType({
  name: 'fields.media',
  title: 'Media',
  type: 'object',
  options: {collapsible: true, collapsed: false},
  fields: [
    defineField({
      name: 'type',
      title: 'Type',
      type: 'string',
      initialValue: 'image',
      options: {
        list: [
          {title: 'Image', value: 'image'},
          {title: 'Video', value: 'video'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'image',
      title: 'Image',
      type: 'fields.image',
      hidden: ({parent}: {parent?: MediaParent}) => parent?.type !== 'image',
    }),
    defineField({
      name: 'mobileImage',
      title: 'Mobile image',
      type: 'fields.image',
      description: 'Optional. Shown on small screens instead of the image above.',
      hidden: ({parent}: {parent?: MediaParent}) => parent?.type !== 'image',
    }),
    defineField({
      name: 'video',
      title: 'Video',
      type: 'fields.video',
      hidden: ({parent}: {parent?: MediaParent}) => parent?.type !== 'video',
    }),
  ],
  validation: (rule) =>
    rule.custom((value: (MediaParent & {image?: {asset?: unknown}; video?: unknown}) | undefined) => {
      if (value?.type === 'image' && !value.image?.asset) return {message: 'Add an image.', path: ['image']}
      if (value?.type === 'video' && !value.video) return {message: 'Add a video.', path: ['video']}
      return true
    }),
  preview: {
    select: {type: 'type', media: 'image'},
    prepare: ({type, media}: {type?: string; media?: PreviewValue['media']}) => ({
      title: type === 'video' ? 'Video' : 'Image',
      media,
    }),
  },
})

export function mediaField({name = 'media', title = 'Media', group, fieldset}: FieldPlacement = {}): FieldDefinition {
  return defineField({name, title, group, fieldset, type: 'fields.media'})
}
