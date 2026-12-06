import {parseDesign} from '#instance/core/helpers/parse-design'
import type {ApprovedDefinition, DefinitionRow} from '#instance/studio/helpers/approved-definition'

export function toDefinition(row: DefinitionRow): ApprovedDefinition | null {
  const parsed = parseDesign(row.approvedDesign)
  if (!parsed.ok) return null
  return {...row, approvedVersion: row.approvedVersion ?? 0, design: parsed.design}
}
