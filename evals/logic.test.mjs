import test from 'node:test'
import assert from 'node:assert/strict'
import { score } from '../scripts/score.mjs'
import { grade } from '../scripts/evaluate.mjs'
import scenarios from './scenarios.json' with {type:'json'}
import rubric from '../assets/scoring-rubric.json' with {type:'json'}

test('scores only observed checks and preserves critical issues', () => {
  assert.equal(Object.values(rubric).reduce((a,r)=>a+r.weight,0),100)
  assert.equal(score({critical:[]}).score,null)
  const r = score({critical:['duplicate'],load:['+ visible',null],waiting:['- invented',null]})
  assert.equal(r.coverage,15)
  assert.equal(r.score,67)
  assert.deepEqual(r.critical,['duplicate'])
  assert.throws(()=>score({critical:[],load:[true,null]}))
})

test('incomplete reviews cannot pass and failures identify the criterion', () => {
  assert.ok(scenarios.length >= 20)
  assert.equal(new Set(scenarios.map(s=>s.id)).size,scenarios.length)
  assert.throws(()=>grade([]))
  const rows = scenarios.map(s=>({id:s.id,pass:s.criteria.map(()=>true),evidence:'test fixture'}))
  rows[0].pass[0]=false
  assert.deepEqual(grade(rows).failures,[{id:1,criterion:scenarios[0].criteria[0]}])
})
