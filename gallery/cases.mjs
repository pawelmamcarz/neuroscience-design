#!/usr/bin/env node
// Writes docs/cases.md, the cards of the gallery as a numbered list with a prompt to copy:
//   node gallery/cases.mjs [--check]
//
// Titles and ledes come from cards.mjs. The line under each case is the line the runner printed for the page
// with the defect in a build made by this run, into a temporary folder. The sentences around them are written
// here. The output holds no commit id, no date and no tool version, so it changes only when a card or a reason
// of the runner changes.
// --check writes nothing and exits 1 when the committed file differs from a fresh build.
// Needs the Chromium that belongs to Playwright. Exit codes: 0 written or up to date, 1 the file differs or the
// build failed, 2 wrong usage or no browser.
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { launch } from '../scripts/launch.mjs'
import { isMain } from '../scripts/main.mjs'

const target = fileURLToPath(new URL('../docs/cases.md', import.meta.url))
// Where .github/workflows/pages.yml publishes the built gallery.
const site = 'https://pawelmamcarz.github.io/neuroscience-design/'
const words = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve']

// The Markdown of docs/cases.md. manifest is what build() returns, cards is the list in cards.mjs.
// Entry i takes its title and lede from cards[i] and its address and runner line from manifest.cards[i].
export function render(manifest, cards) {
  if (manifest.cards.length !== cards.length || cards.some((card, index) => manifest.cards[index].id !== card.id))
    throw Error('The manifest and the cards list do not hold the same cards in the same order')
  const count = words[cards.length] ?? String(cards.length)
  const noun = cards.length === 1 ? 'case' : 'cases'
  return [
    '# ' + count + ' ' + noun + ' to try on a form',
    '',
    'Each case is a pair of pages in the [gallery](' + site + '): one with the defect, one without. The line under each case is what `npm run check` printed for the page with the defect when this file was generated. The pages are fixtures with synthetic data.',
    '',
    ...cards.flatMap((card, index) => [
      (index + 1) + '. **' + card.title + '.** ' + card.lede + ' [Play it](' + site + manifest.cards[index].path + ')',
      '',
      // A paragraph of its own inside the list item, so that the line does not run on after the link.
      '   `' + manifest.cards[index].versions.broken.line + '`',
      '']),
    '## A prompt to copy',
    '',
    'Paste this into a coding agent that is opened on a project with a form. It asks for a review and for no edits.',
    '',
    '```text',
    'Review one form in this project for the ' + count.toLowerCase() + ' ' + noun + ' below. Do not edit any file.',
    '',
    ...cards.map((card, index) => (index + 1) + '. ' + card.title),
    '',
    'For each case, read the code that handles it and answer in one of three ways:',
    '- handled: quote the lines that handle it;',
    '- not handled: say what a person would see on the screen and what would be sent;',
    '- cannot be told from the code: say what to run to find out.',
    '',
    // Three short lines: a long line in a fenced block is cut off at the edge of the page.
    'Keep what you observed in the code apart from what you assume.',
    'Mark everything you did not run as untested.',
    'End with a table: case, what the code shows, what is not known.',
    '```',
    '',
    'The [neuroscience-design skill](../skills/neuroscience-design/SKILL.md) is not needed for this prompt. To run the same cases in a browser on a local page, see [Check your own page](../scripts/README.md#check-your-own-page).',
    ''
  ].join('\n')
}

if (isMain(import.meta.url)) {
  const args = process.argv.slice(2)
  if (args.some(arg => arg !== '--check')) {
    console.error('Usage: node gallery/cases.mjs [--check]')
    process.exit(2)
  }
  let env = null
  try { env = await launch() } catch (error) {
    // The launcher's message ends with a line about an option of the runner. This script has no such option.
    console.error(error.message.replace(/\nOr use an installed browser.*$/, ''))
    process.exit(2)
  }
  const {browser} = env
  const out = await mkdtemp(join(tmpdir(), 'nd-cases-'))
  let code = 0
  try {
    // Loaded here so that a test can import render() without loading the build.
    const [{build}, {cards}] = await Promise.all([import('./build.mjs'), import('./cards.mjs')])
    const text = render(await build({out, browser}), cards)
    const committed = await readFile(target, 'utf8').catch(() => null)
    if (committed === text) console.log('docs/cases.md is up to date: ' + cards.length + ' cases.')
    else if (args.includes('--check')) {
      console.error(committed === null ? 'docs/cases.md does not exist. Run npm run gallery:cases.'
        : 'docs/cases.md differs from a fresh build. Run npm run gallery:cases and commit the file.')
      code = 1
    } else {
      await writeFile(target, text)
      console.log('Wrote docs/cases.md: ' + cards.length + ' cases.')
    }
  } catch (error) {
    console.error(error.message)
    code = 1
  } finally {
    await browser.close()
    await rm(out, {recursive: true, force: true})
  }
  process.exitCode = code
}
