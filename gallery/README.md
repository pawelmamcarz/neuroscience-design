# Play the Bug

A static site with seven bugs a visitor can play in the browser. Each card puts a page with one defect next to the page without it and shows three things per version: what the screen says, what the simulated server received, and the line the runner prints for that page.

Published by `.github/workflows/pages.yml` at `https://pawelmamcarz.github.io/neuroscience-design/`.

## Commands

Run from the repository root. All but `serve.mjs` need the Chromium that belongs to Playwright.

```
npm run gallery:build     # writes gallery/dist/
npm run gallery:verify    # builds, then plays every card and compares it with the runner
node gallery/serve.mjs    # serves gallery/dist/ on http://127.0.0.1:4180/ for a look
npm run gallery:cases     # writes docs/cases.md; with -- --check it writes nothing and exits 1 when the file is out of date
npm run media             # writes docs/demo/hero.gif and docs/demo/social-preview.png; also needs ffmpeg
```

`gallery:build` exits 1 when the runner does not fail a broken page or does not pass a fixed one. `gallery:verify` also exits 1 when a played card differs from the runner, when a page asks for an address outside the site, or when it asks for a file the site does not have. Without a browser both print the install command and exit 2.

`gallery/dist/` is not committed. `docs/cases.md` is: run `npm run gallery:cases` after a change to a card's title or lede or to a reason the runner prints, and commit the file. `evals/cases.test.mjs` fails while it is out of date.

## What is real and what is simulated

- **The pages** under `dist/p/` are the pages `scripts/fixture.mjs` serves, byte for byte, with one script tag added after `<html lang="en">`. A test compares them. Only pages a card plays are copied.
- **That script**, `frame.js`, does nothing to the page's markup. Inside the gallery it hands the page's `fetch` to the simulated server, gives each example a draft store of its own, reports changes to the surrounding page and adds the text of `frame.css`. Outside the gallery it refuses every request, and a copied page opened on its own leads to the index.
- **The simulated server** lives in `shell.js`. It mirrors the mock in `scripts/audit-flow.mjs`: the same delay before a save is answered, HTTP 422 for a rejection, a stored write whose reply is lost, the same status for a failed list load. The delay, the status and the settle time are imported from the runner at build time. It stores one record per key. That is an assumption of the simulation, as it is in the runner.
- **The verdict lines** are printed by the real runner on the real fixture during the build. Nothing in `cards.mjs` or in the templates holds a verdict. `verify` also runs the `check` command once and compares its row with the line on the first card.

A second implementation of the mock can drift from the first. `verify` is the guard: it plays every card twice in the built site, once with real clicks and keys and once with the page's own button, reads the result panels, and compares them with what the runner observed on the fixture. It has to run on every change to the gallery, the fixture or the runner. The Pages workflow runs it before it uploads anything, and `evals/gallery.test.mjs` runs it as part of `npm test`.

## Files

| File | What it holds |
|---|---|
| `cards.mjs` | The seven cards: pair of fixture pages, scenario, wording, the play as a list of steps, the rows of the result panel, and how the same observation is read from a runner result and from the played page. Also the ten defects that are listed but not playable, and the one page that only looks wrong. |
| `build.mjs` | `build()` and `verify()`, the page templates, and the command line. |
| `shell.js`, `shell.css` | The page around the two examples and the simulated server. No dependency, no network call, no animation. |
| `frame.js`, `frame.css` | The script tag added to each copied page, and the look it gives an example inside the gallery. |
| `play.mjs` | Drives a built page with Playwright: `open`, `settled`, `hand`, `pressPlay`, `view`. Used by `verify`, by the tests, and meant for the script that makes the media. |
| `serve.mjs` | A file server for the built site: GET only, no backend. |
| `cases.mjs` | `render()` and the command line that write `docs/cases.md`: the cards as a numbered list, each with the line the runner printed for the page with the defect in a build made by that run, and a prompt to copy. The sentences around the list are written in this file. |
| `media.mjs` | Makes the README animation and the social preview from screenshots of the first card and from lines the demo printed in the same run. It builds the site into a temporary folder and writes nothing when a check fails. |

## Hooks for scripts

A page holds one card: `.card[data-card]`. `data-busy` is `true` while an example is loading, a save is on its way or a play is running. `data-quiet` turns `true` once the panels have stopped changing. `settled(page)` waits for both.

- Controls: `[data-do=play]`, `[data-do=reset]`, `[data-do=reload]`, `[data-do=arm][data-fault=reject|lost|load]`.
- Versions: `.version.broken` and `.version.fixed`, each with `iframe[data-slot=a|b]`, rows `.row[data-key] .value` (the raw text is in `data-raw`), the server head `.server .value`, its log `.log li`, and the runner's line `.printed code`.
- Counters on each version: `data-writes`, `data-records`, `data-loads`, `data-failed`, `data-same-key`, `data-announced`.

## Adding a card

1. Add an entry to `cards` in `cards.mjs` and remove the defect from `pending`. A test checks that every variant of the fixture is in exactly one of the two lists.
2. Describe the play with the steps that exist: `fill`, `click`, `double`, `press`, `wait`, `arm`, `reload`. A defect that needs something else, such as a phone-width frame or forced colours, needs that built first.
3. Write `facts.runner` and `facts.played` so that both return the same object when the page and the runner agree.
4. Run `npm run gallery:verify` and `node --test evals/gallery.test.mjs`.

## Limits

- The site needs a file server, any one that answers a directory with its `index.html`. Opened from disk the page shows, and the examples stay empty.
- The plays are verified in Chromium only. `frame.js` replaces `sessionStorage` on the example's window, which is standard behaviour and has not been checked in Firefox or Safari.
- The accessibility scan covers the page around the examples at 1280 and 390 pixels wide, with the examples left out. The broken examples are broken on purpose.
- The row "Changed inside a status region" is a fact about the markup. It is not screen reader output.
