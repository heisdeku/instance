import {compileCss} from '#instance/core/helpers/compile-css'
import {componentSource} from '#instance/eject/component-source'
import {migrationSource} from '#instance/eject/migration-source'
import {projectionSource} from '#instance/eject/projection-source'
import {schemaSource} from '#instance/eject/schema-source'
import {splitCss} from '#instance/eject/split-css'
import type {EjectFile, EjectInput} from '#instance/eject/types'

export async function generateEject(input: EjectInput): Promise<EjectFile[]> {
  const {typeName} = input
  const css = splitCss(await compileCss(input.design, typeName), typeName)
  return [
    {path: `${typeName}/studio/${typeName}.schema.ts`, contents: schemaSource(input)},
    {path: `${typeName}/site/${typeName}.tsx`, contents: componentSource(input)},
    {path: `${typeName}/site/${typeName}.module.css`, contents: css.module},
    {path: `${typeName}/site/${typeName}.tailwind.css`, contents: css.global},
    {path: `${typeName}/site/${typeName}.projection.ts`, contents: projectionSource(input)},
    {path: `${typeName}/studio/migration.ts`, contents: migrationSource(input)},
  ]
}
