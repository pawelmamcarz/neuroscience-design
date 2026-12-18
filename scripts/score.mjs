import rubric from '../skills/neuroscience-design/assets/scoring-rubric.json' with {type:'json'}
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export function score(input) {
  const {critical,...areas} = input
  if (!Array.isArray(critical) || critical.some(x => typeof x !== 'string' || !x.trim()))
    throw Error('List critical findings explicitly')
  let earned = 0, coverage = 0
  const tested = []
  for (const [area,values] of Object.entries(areas)) {
    const rule = Object.hasOwn(rubric,area) && rubric[area]
    if (!rule || !Array.isArray(values) || values.length !== rule.checks.length)
      throw Error('Invalid area or check count: ' + area)
    values.forEach((value,i) => {
      if (value === null) return
      if (typeof value !== 'string' || !/^[+-] .+/.test(value) || !value.slice(2).trim())
        throw Error('Use + evidence, - evidence or null')
      const weight = rule.weight / rule.checks.length
      coverage += weight
      tested.push(area+'.'+i)
      if (value.startsWith('+')) earned += weight
    })
  }
  return {critical, coverage, tested:tested.sort(), score:coverage ? Math.round(100*earned/coverage) : null}
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(score(JSON.parse(readFileSync(process.argv[2],'utf8'))),null,2))
