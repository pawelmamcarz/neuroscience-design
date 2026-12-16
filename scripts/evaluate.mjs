import scenarios from '../evals/scenarios.json' with {type:'json'}
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export function grade(rows) {
  if (!Array.isArray(rows) || rows.length !== scenarios.length) throw Error('Grade every scenario')
  const failures = []
  let checks = 0
  for (const {id,criteria} of scenarios) {
    const row = rows.find(r => r.id === id)
    if (!row || !Array.isArray(row.pass) || row.pass.length !== criteria.length ||
      typeof row.evidence !== 'string' || !row.evidence.trim()) throw Error('Incomplete review '+id)
    criteria.forEach((criterion,i) => {
      if (typeof row.pass[i] !== 'boolean') throw Error('Expected boolean for '+id)
      checks++
      if (!row.pass[i]) failures.push({id,criterion})
    })
  }
  return {checks,passed:checks-failures.length,failures}
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [file,baseline] = process.argv.slice(2)
  const read = path => grade(JSON.parse(readFileSync(path,'utf8')))
  if (!file) console.log(JSON.stringify(scenarios.map(({id,criteria}) => ({id,pass:criteria.map(()=>null),evidence:''})),null,2))
  else {
    const result = read(file)
    const previous = baseline ? read(baseline).failures : []
    const regressions = result.failures.filter(f => !previous.some(p => p.id===f.id && p.criterion===f.criterion))
    console.log(JSON.stringify({...result,regressions},null,2))
    if (regressions.length) process.exitCode = 1
  }
}
