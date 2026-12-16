import { chromium } from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export const cases = ['normal', 'slow', 'reject', 'lost', 'double', 'keyboard']

export async function audit(browser, config, scenario, output) {
  if (!cases.includes(scenario)) throw Error('Unknown scenario')
  const url = new URL(config.url)
  if (url.protocol !== 'http:' || !['localhost','127.0.0.1','[::1]'].includes(url.hostname))
    throw Error('Use an isolated HTTP loopback fixture')
  const endpoint = new URL(config.endpoint, url)
  if (!config.endpoint || endpoint.origin !== url.origin || !config.action || !config.status)
    throw Error('Provide same-origin endpoint, action and status selectors')
  const context = await browser.newContext({
    reducedMotion: scenario === 'keyboard' ? 'reduce' : 'no-preference',
    serviceWorkers: 'block'
  })
  let reconciled = null, attempts = 0, writes = 0, blocked = 0
  const states = []
  try {
    await context.routeWebSocket('**/*', socket => socket.close())
    await context.route('**/*', async route => {
      const request = route.request()
      const target = new URL(request.url())
      if (config.recovery && request.method() === 'GET' &&
          target.href === new URL(config.recovery.endpoint,url).href && target.origin === url.origin)
        return route.fulfill({ json: writes ? config.recovery.committed : config.recovery.empty })
      if (target.href === endpoint.href && request.method() === 'POST') {
        attempts++
        if (scenario === 'slow' || scenario === 'double')
          await new Promise(done => setTimeout(done, 900))
        if (scenario === 'reject') return route.fulfill({ status: 422, json: config.failure ?? {ok:false} })
        writes++
        if (scenario === 'lost') return route.abort('failed')
        return route.fulfill({ json: config.success ?? {ok:true} })
      }
      if (target.origin === url.origin && request.method() === 'GET')
        return route.continue()
      blocked++
      return route.abort()
    })
    const page = await context.newPage()
    page.setDefaultTimeout(5000)
    await page.goto(url.href)
    const button = page.locator(config.action)
    const status = page.locator(config.status)
    const capture = async label => {
      states.push({label, text: await status.innerText(), visible: await status.isVisible()})
      if (output) await page.screenshot({path:resolve(output, scenario + '-' + label + '.png')})
    }
    await capture('initial')
    if (scenario === 'keyboard') {
      for (let i=0; i<30 && !await button.evaluate(el => document.activeElement === el); i++)
        await page.keyboard.press('Tab')
      if (!await button.evaluate(el => document.activeElement === el)) throw Error('Action unreachable in 30 tabs')
      await page.keyboard.press('Enter')
    } else if (scenario === 'double') {
      await button.dblclick({delay:40})
    } else await button.click()
    if (['slow','double'].includes(scenario)) await capture('pending')
    const expected = config.expected?.[scenario] ?? config.expected?.normal
    if (!expected || (['lost','reject'].includes(scenario) && !config.expected[scenario]))
      throw Error('Supply expected terminal text for normal, reject and lost')
    await page.waitForFunction(([selector,text]) => document.querySelector(selector)?.innerText.trim() === text,
      [config.status,expected])
    await capture('final')
    const terminal = states.at(-1)
    if (scenario === 'lost' && config.recovery) {
      await page.reload()
      await page.waitForFunction(([selector,text]) => document.querySelector(selector)?.innerText.trim() === text,
        [config.status, config.recovery.expected])
      await capture('reopened')
      reconciled = states.at(-1).visible && states.at(-1).text.trim() === config.recovery.expected
    }
    const scan = await new AxeBuilder({page}).analyze()
    const violations = scan.violations.map(v => ({id:v.id, impact:v.impact, count:v.nodes.length, help:v.helpUrl}))
    const pending = states.find(s => s.label === 'pending')
    const passed = attempts === 1 && writes === (scenario === 'reject' ? 0 : 1)
      && !blocked && reconciled !== false && terminal.visible && terminal.text.trim() === expected
      && (!pending || (pending.visible && pending.text.trim() === config.expected.pending))
    return {scenario, attempts, writes, reconciled, blocked, states, passed, violations, incomplete:scan.incomplete.length}
  } finally { await context.close() }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const config = JSON.parse(await readFile(process.argv[2] ?? 'evals/flow.json','utf8'))
  const dir = resolve('artifacts', String(Date.now()))
  await mkdir(dir,{recursive:true})
  const browser = await chromium.launch()
  const results = []
  try {
    for (const scenario of cases) {
      try { results.push(await audit(browser,config,scenario,dir)) }
      catch (error) { results.push({scenario, passed:false, error:error.message}) }
    }
  } finally { await browser.close() }
  await writeFile(resolve(dir,'report.json'),JSON.stringify(results,null,2))
  console.table(results.map(r => ({scenario:r.scenario, passed:r.passed, violations:r.violations?.length})))
  console.log(dir)
  if (results.some(r => !r.passed || r.violations.length)) process.exitCode = 1
}
