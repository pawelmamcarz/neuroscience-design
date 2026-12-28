# Optional browser checks

Recovery checks for one save action in a web page: what the page shows and how many writes it sends when the answer is slow, rejected or lost, or when the control is activated twice. A browser runs the page. No model and no key. The page is an isolated local fixture with synthetic data, served over HTTP on loopback.

This folder is two things: the runner of the repository, and the npm package `neuroscience-design`, which holds the runner, its fixture and this file. Review the [runner](audit-flow.mjs) before using local data.

## Installed as a package

With the package installed in a project, on Node 22.12 or later:

```sh
npx neuroscience-design demo
npx neuroscience-design check flow.json
```

`demo` needs no file and no server. It runs five scenarios on two pages the package brings along and prints a table and a verdict. `check` needs a flow file and a page that is being served on loopback. To try it on the bundled fixture, start the fixture in a second terminal:

```sh
node node_modules/neuroscience-design/fixture.mjs
```

It prints `Fixture ready on port 4179`. Then save this as `flow.json` and run the `check` line above:

```json
{
  "url": "http://127.0.0.1:4179/",
  "endpoint": "/save",
  "action": "#save",
  "status": "#status",
  "expected": {
    "pending": "Saving…",
    "normal": "Saved",
    "lost": "Outcome unknown. Check status.",
    "reject": "Rejected. Correct input."
  },
  "recovery": {
    "endpoint": "/status",
    "committed": {"ok": true},
    "empty": {"ok": false},
    "expected": "Saved"
  }
}
```

Playwright is a peer dependency, 1.48 or later, and npm 10 installs it with the package. The runner downloads no browser. Without one it prints "Nothing was downloaded" and the install line for the Playwright version it found, and stops with exit code 2. Run that line yourself, or add `--channel chrome` or `--channel msedge` to use a browser that is already installed.

The rest of this page is written for a clone of the repository. Everything it says about `npm run demo` holds for `npx neuroscience-design demo`, and everything about `npm run check` and `npm run audit` holds for `npx neuroscience-design check`. The sample flow files, the tests and the scoring script are in the [repository](https://github.com/pawelmamcarz/neuroscience-design), not in the package. The package is on the npm registry as `neuroscience-design` since 2026-12-25, version 3.0.0, with 9 of the 12 files of this folder. `npm pack` in this folder builds a tarball from the same file list.

## In a clone of the repository

Use Node 22.12+ and npm at the root of a full repository clone.

```sh
npm ci --ignore-scripts
npx playwright install chromium --only-shell
npm run demo
```

The demo starts the bundled fixture on a free loopback port and runs five scenarios on two versions of one Save page. One version sends the save twice on a double click. It prints one line per scenario and a verdict, and writes no files. It exits 0 when both pages behaved as described and 1 when they did not.

```sh
node --test evals/browser.test.mjs
node evals/fixture.mjs
```

With the fixture running, use a second terminal in the same directory. To run the full suite, including plugin packaging tests, use `npm test` in a full repository clone.

```sh
npm run audit
```

Stop the fixture with Ctrl+C. Look under `artifacts/<timestamp>/` for screenshots, report.json and report.html. Output may contain visible data and error details. Use fictional records and redact before sharing.

## Commands

| Command | What it does |
| --- | --- |
| `npm run demo` | Five scenarios on the two bundled Save pages. No flow file, no files written. |
| `npm run check -- <flow.json>` | The fifteen scenarios against the page the flow file names. Writes the report under `artifacts/<timestamp>/`. |
| `npm run audit -- <flow.json>` | The same check under its earlier name. Without a file it uses `evals/flow.json`. `node scripts/audit-flow.mjs` is the same. |

`check` prints one line per scenario with pass, FAIL or untested and the runner's reason, then the counts, and ends with the report folder on the last line. These are the scenario lines and the count for `evals/flow.json`, which declares none of the opt-in checks:

```text
  normal     pass
  slow       pass
  reject     pass
  lost       pass
  double     pass
  keyboard   pass
  back       untested  Needs steps and a back declaration
  interrupt  untested  Needs steps and an interrupt declaration
  mobile     pass
  nocolor    pass
  retry      untested  Needs a retry declaration
  resend     untested  Needs a resend declaration with a key
  load       untested  Needs a load declaration
  enter      untested  Needs an enter declaration
  live       untested  Needs a live declaration
8 passed, 0 failed, 7 untested. Untested is not a pass.
```

A failed scenario reads `double     FAIL      Expected 1 POST to the endpoint, counted 2`. A scenario that passed on a page where axe found violations still reads `pass`, with the rule ids after it. Those violations fail the run, so a line after the counts says so: `axe violations in 8 scenarios: image-alt. They fail the run.` The Markdown summary and report.html carry the same sentence, and the heading of the summary counts those scenarios. Both commands take two options.

- `--summary <file>` (check only) also writes the result as Markdown. When the environment variable `GITHUB_STEP_SUMMARY` is set, the same text is appended to that file.
- `--channel chrome` or `--channel msedge` runs an installed browser in place of the Chromium that belongs to Playwright.

Exit codes: 0 when nothing failed, 1 when a scenario failed or axe found a violation, 2 for wrong usage, an unreadable or invalid flow file, a page that is not served, no browser, or a summary that could not be written. A `--summary` path that cannot be written ends the run before a browser starts. A summary that fails to write after the run is named after the report folder, and a run that failed keeps exit code 1. Before a browser starts, `check` sends one GET to the page URL. No answer, or an answer with HTTP status 400 or above, ends the run there. The wait for that answer is the flow's `timeout` and at least 5000 ms. A page that takes the connection and does not answer in that time is reported as `No answer within <ms> ms`, apart from a port where nothing listens. The runner downloads nothing. Without a browser it prints the install command for the Playwright version it found and stops.

Ctrl+C, a cancelled job (SIGTERM) and a closed terminal (SIGHUP) stop the run. It prints one line, `Interrupted by SIGINT. The run did not finish, so there is no result.`, writes no report and no summary, and exits with 130, 143 or 129. Screenshots taken up to that point stay in the report folder.

The [package.json](package.json) of this folder names the files the package ships and the command `neuroscience-design`, which is [cli.mjs](cli.mjs) and takes `demo` and `check <flow.json>`.

## Adapt to a single local POST action

Copy [flow.json](https://github.com/pawelmamcarz/neuroscience-design/blob/main/evals/flow.json) and run `npm run audit -- path/to/flow.json`. Use a disposable HTTP loopback page with an immediately available action and a persistent status element. Use unique CSS selectors in the main document. A status selector must match exactly one element. Any other count fails the scenario and the reason names the selector. Configure the exact endpoint including query, expected visible status text and optional success and failure JSON bodies. A write that goes to the endpoint's path with another query string fails the scenario as `Write to the endpoint path used another query string than the flow declares`. The reason does not copy the query string. `expected` needs the texts `normal`, `reject` and `lost`, because every run reads them. Without them `check` stops with exit code 2 before a browser starts. `expected.pending` is the text shown while the slow and double scenarios wait. The rejection response uses HTTP 422. For a status lookup on reload provide recovery with its own GET endpoint, response bodies and expected text. Omit recovery to skip this check. A null reconciled field means untested. Optional `timeout` sets the wait per check in ms. Use an integer from 100 to 30000. The default is 5000. The slow and double scenarios add their 900 ms response delay to the wait for the terminal text, so a timeout below the delay still works. The double click adds its own pauses to the wait for that action.

## Declare another write method and outside requests

Copy [flow-method.json](https://github.com/pawelmamcarz/neuroscience-design/blob/main/evals/flow-method.json) for a page that writes with another method or asks other origins for resources. The fixture serves it at `/outside`: the same Save page, writing with PUT and asking two other origins for a stylesheet, a script and a beacon. Their host names end in `.invalid`, which never resolves.

```sh
npm run check -- evals/flow-method.json
```

- `method`: the write method of the endpoint. `POST` when omitted. The other values are `PUT`, `PATCH` and `DELETE`. The runner answers exactly this method on the endpoint. A write to the endpoint with another of the four fails the scenario and the reason names both: `Write to the endpoint used PUT, the flow declares POST`. A browser sends a method written in lower case as `patch` unchanged, and that is named the same way: `Write to the endpoint used patch, the flow declares PATCH`. Where this page says POST, read the declared method. The reasons name it too.
- `ignore`: a list of absolute `http` or `https` URLs. A request whose URL starts with an entry is dropped and does not fail the run. An origin such as `https://cdn.example.invalid` covers that origin only. A longer entry is a URL prefix. It may lie on the page's own origin, for example the path of a beacon. Nothing is let through: an ignored request never reaches its target. Each result counts these requests in `ignored`. An entry cannot cover the page, the endpoint or a declared load or recovery endpoint. A redirect hop to an ignored URL is dropped the same way. For an HTTPS hop only an origin entry can match, because the hop shows no path.

Without `ignore`, every request outside the allowed set still fails the scenario. The result then lists what was blocked in `refused`: the origin, or the method and path on the page's own origin, without query string or body. A write to the endpoint's own path is never listed there and cannot be covered by `ignore`. It fails with one of the two reasons above. The axe scan asks once more for a stylesheet that comes from another origin. That request is dropped and counted like the page's own.

A flow file may hold these keys only: `url`, `endpoint`, `method`, `ignore`, `action`, `status`, `expected`, `timeout`, `success`, `failure`, `recovery`, `steps`, `back`, `interrupt`, `retry`, `resend`, `load`, `enter` and `live`. Any other key stops the run with `Unknown flow key`, so a mistyped key is never read as an omitted one.

## Add steps before the commit

Copy [flow-multistep.json](https://github.com/pawelmamcarz/neuroscience-design/blob/main/evals/flow-multistep.json) for a flow that needs input or navigation before the single POST. The fixture serves it at `/wizard`.

```sh
npm run audit -- evals/flow-multistep.json
```

`steps` is an optional array that runs in order before the final action. Each step has `action` (selector to activate), `expected` (exact status text after it), optional `fill` (selector to string value, text inputs and textareas only) and optional `status` (selector to read, default the top-level status). A step that misses its expected text fails the scenario and the commit action is not activated. Steps may load same-origin pages with GET. Any other request from a step is blocked and fails the scenario. That includes a POST to the endpoint before the commit action: it is aborted, counted as blocked, not counted as a request or write, and reported as `Step N wrote before commit`. An empty `fill` value clears the field in every scenario.

Declare what the flow promises. Undeclared checks report untested, never passed.

- `back`: `expected` is the step text after going back. It defaults to the previous step's text. `forward` is the text after going forward. It defaults to the last step's text. Set `values` to false to skip the check that filled values survive.
- `interrupt`: `expected` is the step text after a reload before commit. It defaults to the last step's text. `values` works as above.

## Declare recovery checks

Copy [flow-recovery.json](https://github.com/pawelmamcarz/neuroscience-design/blob/main/evals/flow-recovery.json) for the five opt-in checks below. With `back` and `interrupt` from the section above, that makes seven opt-in scenarios. The file is the multi-step flow plus every declaration, and the fixture passes all fifteen scenarios with it.

```sh
npm run audit -- evals/flow-recovery.json
```

Each check runs only when declared. Omit a key to leave its check untested. A malformed declaration stops every scenario with an error. `null` and `false` are malformed, except `live: false`, which reads as undeclared. Declare only what the flow promises. The load and enter scenarios read no terminal text.

- `retry`: `{}` is a full declaration. The first POST is rejected with HTTP 422, then the action is activated once more and must reach `expected.normal`. Needs `expected.reject`. Optional `action` is the selector of the second activation, default the top-level action. Set `values` to false when the product clears fields on purpose after a rejection, such as a password or a one-time code. Fields that are no longer in the page at the first activation are not judged, so a wizard that renders only the current step needs no `values: false` for them.
- `resend`: for a flow that offers to send the same content again after a lost response. `key` is required: `{"header": "<name>"}` or `{"body": "<field>"}`, a top-level field of a JSON or form-urlencoded body. Header names match in any letter case, body fields exactly. Optional `action` is the resend control, default the top-level action. Optional `expected` is the text after the resend, default `expected.normal`. `values` works as above. Needs `expected.lost`. A flow that offers only a status lookup after an unknown outcome is correct and must not declare `resend`.
- `load`: `endpoint` is one same-origin GET URL the page requests on load, exact including query. It cannot be the page URL itself. `failed` is the exact text after a failed load. Optional `status` is the selector that shows it, default the top-level status. When it is set, the top-level status may be missing in this scenario. Optional `empty` is the page's empty-state text and is used only to name the failure. Optional `retry` is the retry control and needs `loaded`, the exact text after the retry succeeds. Optional `faults` lists the failures to serve, default `["status", "network"]`: `status` answers HTTP 503 with body `{}`, `network` drops the connection. The 503 and its body are runner parameters, not a claim about real servers.
- `enter`: `field` is the selector of one visible, enabled, editable text input or textarea in which Enter must not send the write. In a flow with steps, use the same selector string as the `fill` key of the step that shows the field. The steps then stop there, before that step's action. When no step fills that string, Enter is pressed after the last step.
- `live`: `true` checks the top-level status selector on the success path.

Notes on false results. A rejection screen with a different control needs `retry.action`. The retry is activated with unchanged values, so a flow that keeps its action disabled until the rejected input is edited fails as not usable and does not declare `retry`. An enter field that is in the page but hidden after the last step, and that no step fills, gives a null result, not a fail. One that is missing from the page, such as an unmounted step or a mistyped selector, fails. A page with different texts for HTTP errors and dropped connections declares one kind with `faults` or uses two flow files. A page that retries a failed load by itself meets the fault on every request. It declares its retrying text as `load.failed` and omits `load.retry`. A page that shows cached data with a notice points `load.status` at the notice. A form where Enter is meant to submit, such as login or search, does not declare `enter`. A flow that moves focus to the result, navigates to a result page or announces through a separate element does not declare `live`, or points `status` at that element.

## Scenarios

There are fifteen scenarios. Eight run for every flow file: normal, slow, reject, lost, double, keyboard, mobile and nocolor. Seven run only when the flow file declares them: back, interrupt, retry, resend, load, enter and live. An undeclared scenario is reported as untested, never as passed, and does not change the exit code.

The first ten scenarios run the steps, activate the action once and check the exact terminal text. A pass needs one intercepted POST, one simulated write (none for reject), no blocked request and a visible status. The recovery checks differ in the count: retry and resend need two POSTs and one simulated write, load and enter need none of either and no terminal text. A failed scenario carries a `failure` reason. The first cause found is kept. The CLI records `error` instead when a scenario throws.

| Scenario | Condition | Extra evidence |
| --- | --- | --- |
| normal | Immediate success. | |
| slow | Response delayed 900 ms. The delay is a runner parameter. | Pending text. |
| reject | HTTP 422. | No write. |
| lost | Write committed, response dropped. | `reconciled` after reload when recovery is set, else null. |
| double | Rapid double click with the delay. | Pending text, one POST. |
| keyboard | Tab and Enter with reduced motion. Fills are typed. | `focusOrder` lists each element focused by Tab. Recorded, not judged. |
| back | Steps, history back, forward, then commit. | `preserved`. Null without steps and `back`. |
| interrupt | Steps, reload, then commit. | `restored`. Null without steps and `interrupt`. |
| mobile | 360 by 640 touch viewport, taps. The size is a runner parameter, not a device claim. | `targets` per tapped action. |
| nocolor | Forced colors emulation. | `emulated`. Null result if emulation is inactive. |
| retry | First POST rejected with HTTP 422, action activated again, second POST accepted. | `kept`, `usable`. Null without `retry`. |
| resend | First POST written and its response dropped, resend control activated, second POST answered. | `kept`, `usable`, `key`. Null without `resend`. |
| load | Declared GET fails on page load, per fault. No steps, no commit. | `loads`, `faults`, `retried`. Null without `load`. |
| enter | Steps up to the declared field, Enter in it, no commit. | `entered`. Null without `enter`. |
| live | Normal flow. Live region of the status read before the commit and after the result. | `live`. Null without `live: true`. |

The retry and resend scenarios read `kept` from the DOM `value` of the fields the steps filled. Only a selector that matches an element with the filled value right before the first activation is judged. It is read twice: when the failure text appears and right before the second activation. A judged field that has been removed by then counts as not kept. A wipe that lands later is not seen. `kept` is null when no such field exists, for example because every filled step was unmounted, or when `values` is false. Then the report says the values were not judged, and a pass does not cover them. The rejection or lost text must be visible. `usable` means the second control matched exactly one visible, enabled element and took the click. It is null when the run stopped before the second activation. The mock accepts every second POST. A second POST that arrives before the second activation fails as `Second POST sent before the retry action` or `Second POST sent before the resend action`. A pass shows that the judged fields still held the values and that exactly one more POST came after the second activation. It does not prove that the control sent it: an automatic send that lands after the activation cannot be told apart from a slow handler. The retry scenario does not compare request bodies. It does not show that a correction is accepted, that the message names the cause, or that a real server would accept the retry. Field visibility and focus placement are not judged. Both scenarios work for fetch-driven forms only: a native full-page form POST would receive the mocked JSON as its document.

The resend scenario compares what the client sends. `key` records where the key was declared, its name, whether each POST carried it (`sent`, null for a body that could not be read) and whether both values were equal (`same`). `sameBody` records whether both request bodies were identical, null when either POST had no body, it could not be read or it was multipart, where the browser writes a new boundary for each request. It is recorded, not judged: the same key with a different payload still passes. Key values and bodies are never stored. A body field counts only as an own top-level field of an object body. The simulated server writes once when both POSTs carry the same key and twice otherwise. That single write is the mock's assumption and proves nothing about server deduplication. A key in the URL, a cookie or a nested body field reads as missing. So does an empty or null value, and the exact texts `undefined`, `null` and `[object Object]`, which a client sends when the key variable is unset or an object. With a body key, a body that is neither JSON nor form-urlencoded, such as multipart, gives a null result. The runner changes no field between the attempts, so a key that changes with new content or survives a reload is not exercised. Reconciliation after reload stays with the lost scenario.

The load scenario serves each fault in order, reloading the page between them, and reads `load.status` after each. Once the failure text appears, it is read again after 300 ms, a runner parameter, and must be there or return within the timeout. A later change is not seen. A failed load that shows `load.empty` is named as such. `retried` is true when the retry control was usable, a new GET was seen and `load.loaded` was visible. Loaded text without a new GET fails as `Load retry sent no request`. It is null without `load.retry`. The successful retry is answered by the local server, not a mock. If the page sends no request to the endpoint under a fault, the result is null, not failed, and the reason names a fault after the first: a varying query, a load that starts only after an action or a page that does not request again after reload never matches. Faults served before it stay in `loads`, `faults` and the captured states. An endpoint POST in this scenario is blocked and reported as `Load wrote before commit`. A pass covers one declared region and one GET. It does not judge wording, partial failures, malformed success bodies, stale-data marking or response order.

The enter scenario never commits, so a POST to the endpoint at any point is blocked. After the key press it is reported as `Enter in <selector> wrote before commit`, during an earlier step as `Step N wrote before commit`. The runner waits 300 ms after Enter, then reads the status and scans the page. A pass means no write request was seen until that scan ended. The 300 ms is the least time watched and a runner parameter, not a threshold about people. A write sent after the scan is missed. The browser does not submit a form from an input while the form is invalid or its first submit button is disabled. When that is so right before Enter and no write is seen, the result is null: `Form invalid or its submit button disabled at Enter`. An empty required field is enough, and without steps nothing fills it, so serve the page with a value. A write held back by the page's own script is missed. A field that is not exactly one visible, enabled, editable text input or textarea fails with that reason and Enter is not pressed. The exception is the hidden field that no step fills, which gives a null result. The status text after Enter is recorded, not judged. It is read from the status selector of the step that was reached. When Enter leaves that selector matching no element or several, `entered.status` is null and the scenario does not fail for it. Enter that advances a step or changes the URL is not judged. One field, the Enter key, Chromium key events: no input method editor, other keys or open pickers. A GET with side effects is not seen.

The live scenario records whether the status element or an ancestor is a live region before the commit: `aria-live` polite or assertive, role status, alert or log, or an output element. `aria-live="off"` ends the search. `shown` is false when that node is not rendered before the commit (`display: none`, the `hidden` attribute or `visibility: hidden`). An empty rendered node counts as shown. A region revealed together with its text gives a null result, not a pass. `persisted` is true when that same node is still in the document and holds the status. It is read when the terminal text is first read and again after the axe scan. When no status element is left at the second read, as in a dialog that closes after saving, the first reading stays. When none is left at the first read, the result is null. `stillLive` is true when, at the same two reads, the search above run again from the status still reaches that node through live regions only: a nearer live region that appears on or around the status does not hide it. It is null when `persisted` is not true. A region that loses its role, or `aria-live="off"` on it or between it and the status, before or together with the result fails: `Live region present before the commit is no longer the live region of the status at the result`. A change of role among status, alert and log is not judged. A later re-render is not seen. A region inserted together with its text fails, as does a result written outside the region that was there: `Result is not inside the live region present before the commit`. A status selector that matches no element right before the commit fails as having no live region. A document replaced between commit and result gives a null result, with `persisted` and `stillLive` null. These are markup facts about one element at two moments on the success path. They are not a claim that a screen reader speaks the text, how often, or that the politeness level fits. `aria-hidden`, `aria-atomic`, `aria-relevant`, `aria-busy` and error or pending messages are not judged.

The mobile scenario fails when a tapped action is outside the viewport or covered at its center. It records width, height, layout viewport and horizontal scroll as measurements. Size alone fails only when a target is under 24 by 24 CSS px and a 24 px circle on its center meets another target, per [WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html). The Equivalent, Inline, User Agent Control and Essential exceptions are not evaluated. Review such a failure manually. The bounding box approximates the target. Emulation says nothing about physical reach or real fingers.

The nocolor scenario asserts the terminal status is still exact visible text under forced colors. It cannot judge icons, contrast or whether people perceive the state.

The runner scans the final page in each exercised scenario with axe, after reload when configured. `scanned` is false when the flow ended off the fixture origin. Any failed scenario or axe violation returns exit code 1. Untested scenarios do not. Review incomplete checks, the tab sequence and target measurements manually.

## Read the report

Each audit writes report.html beside report.json. It is static and self-contained: escaped content, no scripts, no external resources, relative links to the screenshots. It lists pass, fail or untested per scenario, the failure reason, request, write and blocked counts, axe violations and captured states. The Requests column counts POSTs. Load requests are listed in the load section. Rebuild it from an existing run.

```sh
node scripts/report.mjs artifacts/<timestamp>/report.json
```

The Markdown from `--summary` holds the scenario names, the results, the runner's reasons and axe rule ids. It copies no status text and no screenshot.

The report copies visible page text. Keep the folder together and redact before sharing.

## Limits

Use an isolated fixture with no side effects. Only HTTP loopback pages and a same-origin endpoint are accepted. Same-origin GET requests can reach the local server. They pass through a loopback proxy that the runner starts per scenario and that forwards only same-origin GETs. A redirect hop to another origin is dropped there, never reaches its target and counts as blocked. Same-origin redirects are followed. A configured URL that redirects off-origin ends the scenario with an error. Other HTTP requests are blocked unless mocked. Requests that match `ignore` are dropped as well and do not fail the run. WebSockets are closed. The scenario stops with an error if the browser ignores the per-context proxy. This is a test harness, not a network sandbox. It cannot prove backend idempotency, exact screen reader output, physical reach or real perception. Automated checks cannot establish accessibility. For several writes or branching workflows use app-specific setup and assertions in a dedicated test. Verify the record identity in a test ledger.

## Score a review

This part needs the clone: the scoring script is not in the package. Use [the rubric](https://github.com/pawelmamcarz/neuroscience-design/blob/main/skills/neuroscience-design/assets/scoring-rubric.json) in check order. Supply a critical findings array and two entries per included area. Prefix evidence with `+ ` for a pass or `- ` for a failure. Use null for unknowns or omit an entire untested area.

```sh
npm run score -- skills/neuroscience-design/assets/example-score.json
```

Each check receives half its area's weight. Coverage is the sum of tested weights out of 100. The rounded score is passed weight divided by tested weight times 100. No coverage yields null. Compare only matching tested lists, tasks and conditions. The example scores 79 at 35% coverage with a critical duplicate. This project-specific rubric has no clinical or psychometric validation. Never use a score to override a critical failure.
