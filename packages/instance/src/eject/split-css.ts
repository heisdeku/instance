export function splitCss(css: string, typeName: string): {module: string; global: string} {
  const module: string[] = []
  const global: string[] = []
  let depth = 0
  let start = 0
  for (let i = 0; i < css.length; i++) {
    if (depth === 0 && css.startsWith('/*', i)) {
      const end = css.indexOf('*/', i) + 2
      global.push(css.slice(i, end))
      i = end - 1
      start = end
      continue
    }
    const char = css[i]
    if (char === '{') depth++
    if (char === '}') depth--
    const ends = depth === 0 && (char === '}' || char === ';')
    if (!ends) continue
    const statement = css.slice(start, i + 1).trim()
    start = i + 1
    if (!statement) continue
    ;(statement.includes(`.${typeName}`) ? module : global).push(statement)
  }
  return {module: `${module.join('\n')}\n`, global: `${global.join('\n')}\n`}
}
