import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

// Starts a Chromium that is already on the machine. It never downloads one.
// Playwright is looked up from this package first, then from the project in the working directory.
// For each copy only its own Chromium is tried, so results come from the browser that copy was released with.
// An installed Chrome or Edge is used only when the caller names it with channel.

const channels = ['chrome', 'msedge']
// The oldest Playwright the runner was run with. Older versions lack calls it makes.
const floor = [1, 48]
const old = version => {
  const [major, minor] = version.split('.').map(Number)
  return major < floor[0] || (major === floor[0] && minor < floor[1])
}

// The command that installs the Chromium of one Playwright version. The headless shell and its option
// arrived with Playwright 1.49. Version 1.48 has neither and runs headless from its full Chromium.
export const installLine = version => {
  const [major, minor] = version.split('.').map(Number)
  return 'npx playwright@' + version + ' install chromium' + (major > 1 || minor >= 49 ? ' --only-shell' : '')
}

function load(from) {
  try {
    const require = createRequire(from)
    const entry = require.resolve('playwright')
    const { version } = require(join(dirname(entry), 'package.json'))
    return {entry, version, chromium: require(entry).chromium}
  } catch { return null }
}

export async function launch({channel, cwd = process.cwd()} = {}) {
  if (channel !== undefined && !channels.includes(channel)) throw Error('--channel needs ' + channels.join(' or '))
  const copies = [load(import.meta.url), load(join(cwd, 'package.json'))]
    .filter((copy, index, all) => copy && all.findIndex(other => other?.entry === copy.entry) === index)
  if (!copies.length)
    throw Error('Playwright is not installed next to this package. Nothing was downloaded.\nInstall it:\n  npm install playwright')
  const usable = copies.filter(copy => !old(copy.version))
  if (!usable.length)
    throw Error('Playwright ' + copies[0].version + ' is older than ' + floor.join('.') + ', the oldest version the runner works with. Nothing was changed.')
  const reasons = []
  for (const copy of usable) {
    try {
      const browser = await copy.chromium.launch(channel ? {channel} : {})
      return {browser, playwright: copy.version, chromium: browser.version(), channel: channel ?? null}
    } catch (error) { reasons.push(String(error.message).split('\n')[0]) }
  }
  const {version} = usable[0]
  // Playwright words a missing executable in these two ways. Anything else is a browser that is there and did not start.
  const missing = reasons.every(reason => /Executable doesn't exist|is not found at/.test(reason))
  const why = missing ? [] : ['Playwright reported:', ...new Set(reasons.map(reason => '  ' + reason))]
  if (channel) throw Error([
    (missing ? 'No installed ' + channel + ' found by Playwright ' : 'The installed ' + channel + ' did not start with Playwright ')
      + version + '. Nothing was downloaded.',
    ...why,
    'Leave out --channel to use the Chromium that belongs to Playwright.'].join('\n'))
  throw Error([
    (missing ? 'No Chromium for Playwright ' : 'Chromium did not start with Playwright ') + version
      + ' on this machine. Nothing was downloaded.',
    ...why,
    'Install it yourself:',
    '  ' + installLine(version),
    'Or use an installed browser: add --channel chrome or --channel msedge.'].join('\n'))
}
