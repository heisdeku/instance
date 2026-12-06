import {defineType, type FieldDefinition} from 'sanity'
import {requiredIfSlotIs} from '#instance/studio/schema/required-if-slot-is'
import {slotFields} from '#instance/studio/schema/slot-fields'

export function valueType(
  name: string,
  title: string,
  field: FieldDefinition,
  preview: (v: Record<string, unknown>) => string | undefined,
) {
  return defineType({
    name,
    title,
    type: 'object',
    fields: [
      ...slotFields,
      {
        ...field,
        validation: (rule: {custom: (fn: typeof requiredIfSlotIs) => unknown}) => rule.custom(requiredIfSlotIs),
      } as FieldDefinition,
    ],
    preview: {
      select: {
        slotTitle: 'slotTitle',
        slot: 'slot',
        value: field.name,
        media: name === 'instance.imageValue' ? 'image' : 'slot',
      },
      prepare: (selection) => ({
        title: (selection.slotTitle as string | undefined) ?? (selection.slot as string),
        subtitle: preview(selection) ?? 'Empty',
        media: name === 'instance.imageValue' ? selection.media : undefined,
      }),
    },
  })
}
