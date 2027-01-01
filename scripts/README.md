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

The rest of this page is written for a clone of the repository. Everything it says about `npm run demo` holds for `npx neuroscience-design demo`, and everything about `npm run check` and `npm run audit` holds for `npx neuroscience-design check`. The sample flow files, the tests and the scoring script are in the [repository](https://github.com/pawelmamcarz/neuroscience-design), not in the package. The package is on the npm registry as `neuroscience-design` since 2026-12-25, first as version 3.0.0, with 9 of the 12 files of this folder. `npx neuroscience-design --version` prints the version you run. `npm pack` in this folder builds a tarball from the same file list.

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

## Check your own page

The steps from a page on your machine to a verdict. Three things must hold before the first run.

- The page is served over HTTP on `localhost`, `127.0.0.1` or `[::1]`. No other address is loaded.
- The save is a `fetch` or XMLHttpRequest write to the page's own origin. A form that posts and loads a new page is not supported: the runner answers the write itself with JSON, and that answer would replace the page.
- The page is a fixture with made-up records. The runner answers every write to the endpoint and sends none on, but GET requests to the page's own origin reach your local server.

Then four steps.

1. Serve the page and leave it running. The example below assumes port 4311.
2. Save this as `flow.json` and put the selectors and texts of your page in it:

   ```json
   {
     "url": "http://localhost:4311/",
     "endpoint": "/save",
     "action": "#save",
     "status": "#status",
     "expected": {
       "pending": "Saving…",
       "normal": "Saved",
       "reject": "Not saved. Check the name.",
       "lost": "No answer. The save may not have arrived."
     }
   }
   ```

   `url` is the page. `endpoint` is the path the save writes to, with POST unless `method` names another. `action` is a CSS selector for the control that saves and `status` one for the element in which the page says how the save went. Each must match exactly one element, and the status element must be there when the page has loaded. The four texts are what that element holds, compared as whole texts without the spaces around them: `expected.pending` while the page waits for the answer, `expected.normal` after the answer, `expected.reject` after an answer with HTTP 422 and `expected.lost` when no answer comes.
3. Run the check from the folder that holds the file. With the package installed that is `npx neuroscience-design check flow.json`. In a clone it is `npm run check -- path/to/flow.json` at the root of the clone.
4. Read the rows. Eight scenarios run on every flow. The other seven read `untested` until the flow file declares them, which the sections below describe. The last line names the folder with report.html. Exit code 0 means nothing failed, 1 that the page failed a scenario, and 2 that the run did not start.

A failed text check prints what the flow file expected and what the page showed. Here the flow file said `Profile saved` and the page says `Saved`:

```text
  normal     FAIL      Terminal status text not shown
                       expected "Profile saved"
                       the page showed "Saved"
```

Each of the two texts is cut after 38 characters, and after 40 in report.html. Characters are counted, not columns, so a text in double-width characters, such as emoji, can pass column 80. Control characters in a text are printed as `�`. Two long texts that are equal up to the cut are printed from a little before their first difference, with `…` in front. When the flow file does not describe the page, `check` says so once, on the error stream, and runs nothing. Here the action selector was typed as `#sav`:

```text
flow.json: the flow file does not describe the page at http://localhost:4311/
  action "#sav" matches 0 elements after 5000 ms.
  It must match exactly one.
No scenario was run.
```

What a first run can print, in the order a run can meet it. Words in angle brackets stand for what the runner fills in.

| Message | What it means | What to do |
| --- | --- | --- |
| `Unknown flow key: <keys>` | The flow file holds a key the runner does not know. Exit code 2, before a browser starts. | Remove the key or correct its spelling. The sections below name every key. |
| `Use an isolated HTTP loopback fixture` | `url` is not an `http://` address on `localhost`, `127.0.0.1` or `[::1]`. Exit code 2. | Serve the page on loopback over HTTP and name that address. |
| `Provide same-origin endpoint, action and status selectors` | `endpoint`, `action` or `status` is missing or empty, or the endpoint is on another origin than the page. Exit code 2. | Give all three. Write the endpoint as a path, such as `/save`. |
| `Supply expected terminal text for normal, reject and lost` | `expected` lacks one of the three texts every run reads. Exit code 2. | Add the three texts as the page shows them. |
| `No answer from <url>` or `No answer within <ms> ms from <url>` | Nothing serves the page, or something holds the port and did not answer in time. Exit code 2. | Start the server of the page and check the port in `url`. For a slow page set `timeout`, up to 30000. |
| `<url> answered HTTP <status>` | The server answered the page address with status 400 or above. Exit code 2. | Check the path in `url` and that the server on that port is the one that serves the page. |
| `No Chromium for Playwright <version> on this machine. Nothing was downloaded.` | No browser that fits the installed Playwright. The runner downloads none. Exit code 2. | Run the install line printed under the message, or add `--channel chrome` or `--channel msedge` to use an installed browser. |
| `the flow file does not describe the page at <url>` with `No scenario was run.` as the last line | The runner opened the page once and found one of the faults in the next six rows. Exit code 2, no report folder. | Correct the flow file or the page as the lines between the two say, then run again. |
| `status "<selector>" matches <N> elements when the page has loaded.` | The status selector matches no element or more than one right after the page load. The runner does not wait for it. | Point `status` at one element that is in the page from the start. It can be empty until the save. |
| `action "<selector>" matches <N> elements after <timeout> ms.` | The action selector matches no element or more than one when the wait ends. Not checked for a flow with `steps`. | Point `action` at the one control that saves, by an id or another unique selector. |
| `<which> "<selector>" is not a valid selector.` | The browser could not read the status or action selector as CSS. | Correct the selector. |
| `The page asked for <origin>, which is outside the allowed set.` | While it loaded, the page asked another origin for a resource, such as a font, a script or a beacon. The runner drops such requests, and a dropped request fails every scenario. | Paste the `"ignore"` line printed under the message into the flow file, or remove the request from the fixture. |
| `The page sent <VERB /path> while it loaded.` | The page wrote to its own origin during the load. Only GET requests to the page's own origin are let through. | Remove the write from the load, or list its URL under `ignore` if it is not the save under test. |
| `The page did not load: it was redirected to another origin.` or `The page did not load within <ms> ms.` | The page address sent the browser to another origin, or the page did not finish loading in the flow's `timeout` and at least 5000 ms, for example because a script or stylesheet on the page's own origin did not answer. | Name the loopback address the page ends on. For a slow page set `timeout`. |
| `Terminal status text not shown`, then `expected "<text>"` and `the page showed "<text>"` | The status element did not hold the expected text at the end of the wait. The two lines set the texts side by side. | If the page is right, copy its text into `expected`. If the flow file is right, this is a finding about the page. |
| `the page showed it only after the wait had ended` | The text came, but later than the flow's `timeout`. | Set a longer `timeout` if the page is meant to take that long. |
| `Status selector must match exactly one element, matched <N>: <selector>` | The status element was in the page at the load and not when a scenario read it. With `matched 0` in every row, the save is most often a form that posts and loads a new page: the JSON answer of the runner took the place of the page. | Test a page that saves with `fetch` or XMLHttpRequest and keeps its status element. |
| `Pending status text not shown` | While the answer was held back, the status did not hold `expected.pending`. Without that key the line under the row reads `the flow file sets no expected.pending text`. | Set `expected.pending` to the text the page shows while it waits. A page that shows none fails the slow and double scenarios. |
| `Action "<selector>" matches 0 elements` or `Action "<selector>" could not be activated within <timeout> ms` | A scenario could not use a control at that moment: it was not in the page, or it was hidden, disabled or covered. The row starts with `Error:` and names the selector. | Check the selector, and that the control can be used when the page has loaded and again after an answer. |
| `Field "<selector>" could not be filled within <timeout> ms` | A step of the flow names a field that could not be filled. | Check the selector under `fill` and that the field is visible at that step. |
| `The page wrote: <VERB /path>`, then `The flow declares <METHOD> <path> as the endpoint.` | After the action the page wrote to a path on its own origin that is not the endpoint. The write was dropped, so the page shows its text for a save that failed. | If that path is the save, set `endpoint` to it. If not, list its URL under `ignore`. |
| `Blocked: <entries>` | After the load, the page asked for something outside the allowed set. The request was dropped and the run fails. | List the origin or URL prefix under `ignore` in the flow file. |
| `Write to the endpoint used <METHOD>, the flow declares <METHOD>` | The page saves with another method than the flow file says. POST is the default. | Set `method` to PUT, PATCH or DELETE. |
| `Expected <N> <METHOD> to the endpoint, counted <N>` | The page sent another number of writes than the scenario allows. `Expected 1 POST to the endpoint, counted 2` in the double row means a double click saved twice. | This is a finding about the page, not about the flow file. |

The run that stops before any scenario and the lines with the expected and the shown text are part of version 3.1.0. That run ends with exit code 2. In version 3.0.0 a flow file that does not describe the page gives a FAIL row for each of the eight scenarios that run and exit code 1, and a failed text check prints no expected and no shown text.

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

Exit codes: 0 when nothing failed, 1 when a scenario failed or axe found a violation, 2 for wrong usage, an unreadable or invalid flow file, a flow file that does not describe the page, a page that is not served, no browser, or a summary that could not be written. A `--summary` path that cannot be written ends the run before a browser starts. A summary that fails to write after the run is named after the report folder, and a run that failed keeps exit code 1. Before a browser starts, `check` sends one GET to the page URL. No answer, or an answer with HTTP status 400 or above, ends the run there. The wait for that answer is the flow's `timeout` and at least 5000 ms. A page that takes the connection and does not answer in that time is reported as `No answer within <ms> ms`, apart from a port where nothing listens. The runner downloads nothing. Without a browser it prints the install command for the Playwright version it found and stops. With a browser, `check` opens the page once before the scenarios. When the status or action selector does not match exactly one element, the page asks for something outside the allowed set while it loads, or the document does not load, the run ends there with one line per problem: no scenario runs and no report folder is made. [Check your own page](#check-your-own-page) lists these messages.

Ctrl+C, a cancelled job (SIGTERM) and a closed terminal (SIGHUP) stop the run. It prints one line, `Interrupted by SIGINT. The run did not finish, so there is no result.`, writes no report and no summary, and exits with 130, 143 or 129. Screenshots taken up to that point stay in the report folder.

The [package.json](package.json) of this folder names the files the package ships and the command `neuroscience-design`, which is [cli.mjs](cli.mjs) and takes `demo` and `check <flow.json>`.

## Adapt to a single local POST action

[Check your own page](#check-your-own-page) has the short path: a flow file to start from and the messages of a first run. This section and the next ones give the details. Copy [flow.json](https://github.com/pawelmamcarz/neuroscience-design/blob/main/evals/flow.json) and run `npm run audit -- path/to/flow.json`. Use a disposable HTTP loopback page with an immediately available action and a persistent status element. Use unique CSS selectors in the main document. A status selector must match exactly one element. Any other count when the page has loaded stops the run before a scenario starts. Later in a run it fails the scenario and the reason names the selector. Configure the exact endpoint including query, expected visible status text and optional success and failure JSON bodies. A write that goes to the endpoint's path with another query string fails the scenario as `Write to the endpoint path used another query string than the flow declares`. The reason does not copy the query string. `expected` needs the texts `normal`, `reject` and `lost`, because every run reads them. Without them `check` stops with exit code 2 before a browser starts. `expected.pending` is the text shown while the slow and double scenarios wait. The rejection response uses HTTP 422. For a status lookup on reload provide recovery with its own GET endpoint, response bodies and expected text. Omit recovery to skip this check. A null reconciled field means untested. Optional `timeout` sets the wait per check in ms. Use an integer from 100 to 30000. The default is 5000. Page loads, reloads and steps back and forward wait for that time and at least 5000 ms, so a short `timeout` does not cut a page load. The slow and double scenarios add their 900 ms response delay to the wait for the terminal text, so a timeout below the delay still works. The double click adds its own pauses to the wait for that action.

## Declare another write method and outside requests

Copy [flow-method.json](https://github.com/pawelmamcarz/neuroscience-design/blob/main/evals/flow-method.json) for a page that writes with another method or asks other origins for resources. The fixture serves it at `/outside`: the same Save page, writing with PUT and asking two other origins for a stylesheet, a script and a beacon. Their host names end in `.invalid`, which never resolves.

```sh
npm run check -- evals/flow-method.json
```

- `method`: the write method of the endpoint. `POST` when omitted. The other values are `PUT`, `PATCH` and `DELETE`. The runner answers exactly this method on the endpoint. A write to the endpoint with another of the four fails the scenario and the reason names both: `Write to the endpoint used PUT, the flow declares POST`. A browser sends a method written in lower case as `patch` unchanged, and that is named the same way: `Write to the endpoint used patch, the flow declares PATCH`. Where this page says POST, read the declared method. The reasons name it too.
- `ignore`: a list of absolute `http` or `https` URLs. A request whose URL starts with an entry is dropped and does not fail the run. An origin such as `https://cdn.example.invalid` covers that origin only. A longer entry is a URL prefix. It may lie on the page's own origin, for example the path of a beacon. Nothing is let through: an ignored request never reaches its target. Each result counts these requests in `ignored`. An entry cannot cover the page, the endpoint or a declared load or recovery endpoint. A redirect hop to an ignored URL is dropped the same way. For an HTTPS hop only an origin entry can match, because the hop shows no path.

Without `ignore`, every request outside the allowed set still fails the scenario. When the page makes such a request while it loads, the run stops before any scenario and the message holds the `ignore` line to paste. The result then lists what was blocked in `refused`: the origin, or the method and path on the page's own origin, without query string or body. A write to the endpoint's own path is never listed there and cannot be covered by `ignore`. It fails with one of the two reasons above. The axe scan asks once more for a stylesheet that comes from another origin. That request is dropped and counted like the page's own.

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

For a failed text check, the console and report.html say what the flow file expected and what the page showed, each cut to a short text: 38 characters on the console and 40 in report.html. That is page text, so the console output of a run is to be handled like the report.

The Markdown from `--summary` holds the scenario names, the results, the runner's reasons and axe rule ids. It copies no status text and no screenshot.

The report copies visible page text. Keep the folder together and redact before sharing.

## Limits

Use an isolated fixture with no side effects. Only HTTP loopback pages and a same-origin endpoint are accepted. Same-origin GET requests can reach the local server. They pass through a loopback proxy that the runner starts per scenario and that forwards only same-origin GETs. A redirect hop to another origin is dropped there, never reaches its target and counts as blocked. Same-origin redirects are followed. A configured URL that redirects off-origin stops the run before any scenario. Other HTTP requests are blocked unless mocked. Requests that match `ignore` are dropped as well and do not fail the run. WebSockets are closed. The scenario stops with an error if the browser ignores the per-context proxy. This is a test harness, not a network sandbox. It cannot prove backend idempotency, exact screen reader output, physical reach or real perception. Automated checks cannot establish accessibility. For several writes or branching workflows use app-specific setup and assertions in a dedicated test. Verify the record identity in a test ledger.

## Score a review

This part needs the clone: the scoring script is not in the package. Use [the rubric](https://github.com/pawelmamcarz/neuroscience-design/blob/main/skills/neuroscience-design/assets/scoring-rubric.json) in check order. Supply a critical findings array and two entries per included area. Prefix evidence with `+ ` for a pass or `- ` for a failure. Use null for unknowns or omit an entire untested area.

```sh
npm run score -- skills/neuroscience-design/assets/example-score.json
```

Each check receives half its area's weight. Coverage is the sum of tested weights out of 100. The rounded score is passed weight divided by tested weight times 100. No coverage yields null. Compare only matching tested lists, tasks and conditions. The example scores 79 at 35% coverage with a critical duplicate. This project-specific rubric has no clinical or psychometric validation. Never use a score to override a critical failure.
