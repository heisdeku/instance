import {defineArrayMember} from 'sanity'
import {BLOCK_TYPE} from '#instance/studio/schema-names'

export function instanceBlock() {
  return defineArrayMember({type: BLOCK_TYPE})
}
