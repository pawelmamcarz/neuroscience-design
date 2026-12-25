// Drives a built gallery page in a real browser. The verification, the tests and the media script use the
// same few calls, so what is checked is what a visitor does.
const slots = ['a', 'b']
const exact = text => new RegExp('^\\s*' + text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$')

// Opens one page and keeps a record of every request it makes and of every answer that is not a file of the site.
export async function open(browser, url, viewport = {width: 1280, height: 900}, options = {}) {
  const context = await browser.newContext({viewport, ...options})
  const page = await context.newPage()
  const requests = [], missing = []
  page.on('request', request => requests.push(request.url()))
  page.on('response', response => { if (response.status() >= 400) missing.push(response.status() + ' ' + response.url()) })
  page.on('requestfailed', request => missing.push('failed ' + request.url()))
  await page.goto(url)
  return {context, page, requests, missing}
}

// Resolves when both examples are loaded, no save is on its way and the panels have stopped changing.
export const settled = page => page.waitForFunction(() => {
  const card = document.querySelector('.card[data-card]')
  return card?.dataset.quiet === 'true' && card.dataset.busy === 'false'
})

// Plays a card the way a person does: real clicks and keys in each example, and the card's own controls for a
// fault or a reload. pause is the wait after the last step, the one the runner uses after a key press.
export async function hand(page, steps, pause = 300) {
  await settled(page)
  const frames = slots.map(slot => page.frameLocator('iframe[data-slot=' + slot + ']'))
  for (const move of steps) {
    if (move.arm) await page.locator('[data-do=arm][data-fault=' + move.arm + ']').click()
    else if (move.reload) {
      await page.locator('[data-do=reload]').click()
      await settled(page)
    } else for (const frame of frames) {
      if (move.wait) await frame.locator(move.wait).filter({hasText: exact(move.text)}).waitFor()
      else if (move.fill) await frame.locator(move.fill).fill(move.value)
      else if (move.click) await frame.locator(move.click).click()
      // The same double click the runner makes: 40 ms after each press and each release.
      else if (move.double) await frame.locator(move.double).dblclick({delay: 40})
      else if (move.press) await frame.locator(move.in).press(move.press)
    }
  }
  await page.waitForTimeout(pause)
  await settled(page)
}

// Presses the card's own button and waits for the play to end.
export async function pressPlay(page) {
  await settled(page)
  await page.locator('[data-do=play]').click()
  await settled(page)
}

// What the result panels show, per version: the text of each row as read from the example, and what the
// simulated server counted.
export const view = page => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.card .version')].map(root => [
  root.classList.contains('broken') ? 'broken' : 'fixed', {
    ...Object.fromEntries([...root.querySelectorAll('.row[data-key]')].map(row => [row.dataset.key, row.querySelector('.value').dataset.raw])),
    writes: Number(root.dataset.writes), records: Number(root.dataset.records),
    loads: Number(root.dataset.loads), failed: Number(root.dataset.failed),
    sameKey: root.dataset.sameKey === '' ? null : root.dataset.sameKey === 'true',
    announced: JSON.parse(root.dataset.announced)
  }])))
