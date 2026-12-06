import {fieldTypes} from '@instance/fields'
import {createSchema, defineType} from 'sanity'
import {describe, expect, it} from 'vitest'
import {schemaTypes} from '#instance/studio/schema/schema'

const errorsIn = (linkableTypes: string[]) => {
  const page = defineType({
    name: 'page',
    type: 'document',
    fields: [{name: 'pageBuilder', type: 'array', of: [{type: 'instance.block'}]}],
  })
  const schema = createSchema({name: 'test', types: [...fieldTypes({linkableTypes}), ...schemaTypes, page]})
  return schema._validation?.flatMap((group) =>
    group.problems
      .filter((problem) => problem.severity === 'error')
      .map((problem) => `${group.path.map((p) => p.name).join('.')}: ${problem.message}`),
  )
}

describe('Studio schema', () => {
  it('compiles with the shared field types and no linkable types', () => {
    expect(errorsIn([])).toEqual([])
  })
})
