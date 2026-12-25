// The pure parts of gallery/media.mjs, and the two committed images. No browser and no ffmpeg here.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { captions, demoLines, differences, gifInfo } from '../gallery/media.mjs'

const stdout = `Recovery checks demo. One Save button on two versions of a page, served by
the bundled fixture on loopback with synthetic data.

  scenario  how the runner answers the save  correct   double-submit
  normal    at once                          pass      pass
  slow      after 900 ms                     pass      pass
  reject    with HTTP 422                    pass      pass
  lost      not at all, after the write      pass      pass
  double    after 900 ms, to a double click  pass      FAIL

FAIL double on the double-submit page:
  Expected 1 POST to the endpoint, counted 2

Verdict: after the double click both pages showed "Saved".
The correct page sent 1 write, the double-submit page sent 2.

10 runs in 5.0 s. Chromium 158.0.8127.88, Playwright 1.66.0.
No model, no key. Every write was answered by the runner, not by a server.
`
const played = {broken: {status: 'Saved', writes: 2, records: 2}, fixed: {status: 'Saved', writes: 1, records: 1}}
const reason = 'Expected 1 POST to the endpoint, counted 2'

test('demoLines takes four lines from the output as printed', () => {
  const lines = demoLines(stdout)
  assert.deepEqual(lines, ['FAIL double on the double-submit page:', '  Expected 1 POST to the endpoint, counted 2',
    'Verdict: after the double click both pages showed "Saved".', 'The correct page sent 1 write, the double-submit page sent 2.'])
  for (const line of lines) assert.ok(stdout.split('\n').includes(line))
})

test('demoLines refuses output without a verdict', () => {
  assert.throws(() => demoLines(stdout.replace(/Verdict:.*\n.*\n/, 'The demo did not behave as expected: x.\n')), /Verdict/)
  assert.throws(() => demoLines(''), /FAIL double/)
})

test('differences is empty when drawn text, demo output and the played pages agree', () => {
  const lines = demoLines(stdout)
  assert.deepEqual(differences({lines, drawn: lines.join('\n'), played, reason}), [])
})

test('differences names a drawn line that is not the printed one', () => {
  const lines = demoLines(stdout)
  const drawn = lines.join('\n').replace('counted 2', 'counted 3')
  const found = differences({lines, drawn, played, reason})
  assert.equal(found.length, 1)
  assert.match(found[0], /drawn/)
  // An escaped quote is a difference as well.
  assert.equal(differences({lines, drawn: lines.join('\n').replaceAll('"', '&quot;'), played, reason}).length, 1)
})

test('differences compares a picture that shows only the verdict with those two lines', () => {
  const lines = demoLines(stdout)
  assert.deepEqual(differences({lines, shown: lines.slice(2), drawn: lines.slice(2).join('\n'), played, reason}), [])
  assert.equal(differences({lines, shown: lines.slice(2), drawn: lines.join('\n'), played, reason}).length, 1)
})

test('differences names a count the played page does not show', () => {
  const lines = demoLines(stdout)
  const drawn = lines.join('\n')
  assert.match(differences({lines, drawn, played: {...played, broken: {...played.broken, writes: 1}}, reason})[0], /double-submit page sent 2.*received 1/)
  assert.match(differences({lines, drawn, played: {...played, fixed: {...played.fixed, writes: 2}}, reason})[0], /correct page sent 1.*received 2/)
  assert.match(differences({lines, drawn, played: {...played, fixed: {...played.fixed, status: 'Saving…'}}, reason})[0], /showed/)
  assert.match(differences({lines, drawn, played, reason: 'Expected 1 POST to the endpoint, counted 3'})[0], /gallery/)
})

test('captions are written from what the played pages showed', () => {
  const text = captions(played)
  assert.equal(text.said, 'Both screens say Saved.')
  assert.equal(text.stored, 'One server stored 2 records. The other stored 1.')
  assert.throws(() => captions({...played, fixed: {...played.fixed, status: 'Saving…'}}), /same/)
  assert.throws(() => captions({...played, broken: {...played.broken, records: 1}}), /differ/)
})

test('gifInfo reads size, frame delays and the loop count', () => {
  const frame = delay => [0x21, 0xf9, 4, 0, delay & 255, delay >> 8, 0, 0, 0x2c, 0, 0, 0, 0, 1, 0, 1, 0, 0, 2, 2, 0x44, 1, 0]
  const bytes = Buffer.from([...Buffer.from('GIF89a'), 3, 0, 2, 0, 0x80, 0, 0, 0, 0, 0, 255, 255, 255,
    0x21, 0xff, 11, ...Buffer.from('NETSCAPE2.0'), 3, 1, 2, 0, 0, ...frame(60), ...frame(420), 0x3b])
  assert.deepEqual(gifInfo(bytes), {width: 3, height: 2, frames: 2, delays: [0.6, 4.2], seconds: 4.8, loop: 2})
  const once = Buffer.from([...Buffer.from('GIF89a'), 1, 0, 1, 0, 0, 0, 0, ...frame(10), 0x3b])
  assert.equal(gifInfo(once).loop, null)
  assert.throws(() => gifInfo(Buffer.from('not a gif')), /GIF/)
})

test('the committed animation and social preview keep the promised shape', async () => {
  const gif = await readFile(new URL('../docs/demo/hero.gif', import.meta.url))
  const info = gifInfo(gif)
  assert.deepEqual([info.width, info.height, info.frames, info.loop], [1640, 1174, 7, 2])
  assert.ok(gif.length < 600_000, 'hero.gif is ' + gif.length + ' bytes')
  // The file opens with a short poster frame and rests longest on the last one.
  assert.ok(info.delays[0] < 1 && info.delays.at(-1) >= 4)
  const png = await readFile(new URL('../docs/demo/social-preview.png', import.meta.url))
  assert.equal(png.subarray(1, 4).toString(), 'PNG')
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1280, 640])
  assert.ok(png.length < 1_000_000)
})
