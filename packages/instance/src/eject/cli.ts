import {existsSync} from 'node:fs'
import {mkdir, writeFile} from 'node:fs/promises'
import {dirname, join, resolve} from 'node:path'
import {parseArgs} from 'node:util'
import {parseDesign} from '#instance/core/helpers/parse-design'
import {generateEject} from '#instance/eject/generate-eject'
import {camelName} from '#instance/eject/names'

const USAGE = `Usage: instance eject <definition-id> --project <id> --dataset <name> [--out <dir>] [--name <typeName>] [--force]

Reads the approved version of an Instance block and writes native code for it: a schema type,
a React component and CSS module, a GROQ projection and a content migration.
Set SANITY_API_READ_TOKEN when the dataset is private.`

type Definition = {_id: string; title: string; approvedDesign: string | null}

async function fetchDefinition(project: string, dataset: string, id: string): Promise<Definition> {
  const url = new URL(`https://${project}.api.sanity.io/v2025-02-19/data/query/${dataset}`)
  url.searchParams.set('query', '*[_id == $id][0]{_id, title, approvedDesign}')
  url.searchParams.set('$id', JSON.stringify(id))
  url.searchParams.set('perspective', 'published')
  const token = process.env.SANITY_API_READ_TOKEN
  const response = await fetch(url, {headers: token ? {authorization: `Bearer ${token}`} : {}})
  if (!response.ok) throw new Error(`Sanity responded ${response.status}: ${await response.text()}`)
  const {result} = (await response.json()) as {result: Definition | null}
  if (!result) throw new Error(`No published block definition with id "${id}"`)
  return result
}

async function main(argv: string[]): Promise<number> {
  const {values, positionals} = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      project: {type: 'string'},
      dataset: {type: 'string'},
      out: {type: 'string', default: '.'},
      name: {type: 'string'},
      force: {type: 'boolean', default: false},
      help: {type: 'boolean', default: false},
    },
  })
  const [command, id] = positionals
  if (values.help || command !== 'eject' || !id || !values.project || !values.dataset) {
    console.log(USAGE)
    return values.help ? 0 : 1
  }

  const definition = await fetchDefinition(values.project, values.dataset, id)
  if (!definition.approvedDesign) throw new Error(`"${definition.title}" has no approved design yet`)
  const parsed = parseDesign(definition.approvedDesign)
  if (!parsed.ok) throw new Error(`The approved design is invalid: ${parsed.issues[0]?.message}`)

  const typeName = values.name ?? camelName(definition.title)
  if (!/^[a-z][a-zA-Z0-9]*$/.test(typeName)) throw new Error(`"${typeName}" is not a valid camelCase type name`)
  const files = await generateEject({
    definitionId: definition._id,
    title: definition.title,
    design: parsed.design,
    typeName,
  })
  const out = resolve(values.out)

  const existing = files.filter((file) => existsSync(join(out, file.path)))
  if (existing.length && !values.force) {
    throw new Error(`Refusing to overwrite ${existing.map((f) => f.path).join(', ')}. Pass --force to replace them.`)
  }
  for (const file of files) {
    const path = join(out, file.path)
    await mkdir(dirname(path), {recursive: true})
    await writeFile(path, file.contents)
    console.log(`wrote ${path}`)
  }
  console.log(`\nNext: register ${typeName} in your schema, render it from your page builder, then run the migration.`)
  return 0
}

main(process.argv.slice(2)).then(
  (code) => process.exit(code),
  (error: Error) => {
    console.error(`instance: ${error.message}`)
    process.exit(1)
  },
)
