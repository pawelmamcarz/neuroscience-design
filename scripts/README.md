# Optional browser checks

Use Node 22.12+ and npm in the skill directory. Review the [runner](audit-flow.mjs) before using local data.

```sh
npm ci --ignore-scripts
npx playwright install chromium --only-shell
npm test
node evals/fixture.mjs
```

With the fixture running, use a second terminal in the same directory.

```sh
npm run audit
```

Stop the fixture with Ctrl+C. Look under `artifacts/<timestamp>/` for screenshots, report.json and report.html. Output may contain visible data and error details. Use fictional records and redact before sharing.

## Adapt to a single local POST action

Copy [flow.json](../evals/flow.json) and run `npm run audit -- path/to/flow.json`. Use a disposable HTTP loopback page with an immediately available action and a persistent status element. Use unique CSS selectors in the main document. Configure the exact endpoint including query, expected visible status text and optional success and failure JSON bodies. The rejection response uses HTTP 422. For a status lookup on reload provide recovery with its own GET endpoint, response bodies and expected text. Omit recovery to skip this check. A null reconciled field means untested. Optional `timeout` sets the wait per check in ms. The default is 5000.

## Add steps before the commit

Copy [flow-multistep.json](../evals/flow-multistep.json) for a flow that needs input or navigation before the single POST. The fixture serves it at `/wizard`.

```sh
npm run audit -- evals/flow-multistep.json
```

`steps` is an optional array that runs in order before the final action. Each step has `action` (selector to activate), `expected` (exact status text after it), optional `fill` (selector to string value, text inputs and textareas only) and optional `status` (selector to read, default the top-level status). A step that misses its expected text fails the scenario before any write. Steps may load same-origin pages with GET. Any other request from a step is blocked and fails the scenario.

Declare what the flow promises. Undeclared checks report untested, never passed.

- `back`: `expected` is the step text after going back. It defaults to the previous step's text. `forward` is the text after going forward. It defaults to the last step's text. Set `values` to false to skip the check that filled values survive.
- `interrupt`: `expected` is the step text after a reload before commit. It defaults to the last step's text. `values` works as above.

## Scenarios

Every scenario runs the steps, activates the action once and checks the exact terminal text. A pass needs one intercepted POST, one simulated write (none for reject), no blocked request and a visible status.

| Scenario | Condition | Extra evidence |
| --- | --- | --- |
| normal | Immediate success. | |
| slow | Response delayed 900 ms. The delay is a fixture parameter. | Pending text. |
| reject | HTTP 422. | No write. |
| lost | Write committed, response dropped. | `reconciled` after reload when recovery is set, else null. |
| double | Rapid double click with the delay. | Pending text, one POST. |
| keyboard | Tab and Enter with reduced motion. Fills are typed. | `focusOrder` lists each element focused by Tab. Recorded, not judged. |
| back | Steps, history back, forward, then commit. | `preserved`. Null without steps and `back`. |
| interrupt | Steps, reload, then commit. | `restored`. Null without steps and `interrupt`. |
| mobile | 360 by 640 touch viewport, taps. The size is a runner parameter, not a device claim. | `targets` per tapped action. |
| nocolor | Forced colors emulation. | `emulated`. Null result if emulation is inactive. |

The mobile scenario fails when a tapped action is outside the viewport or covered at its center. It records width, height, layout viewport and horizontal scroll as measurements. Size alone fails only when a target is under 24 by 24 CSS px and a 24 px circle on its center meets another target, per [WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html). The Equivalent, Inline, User Agent Control and Essential exceptions are not evaluated. Review such a failure manually. The bounding box approximates the target. Emulation says nothing about physical reach or real fingers.

The nocolor scenario asserts the terminal status is still exact visible text under forced colors. It cannot judge icons, contrast or whether people perceive the state.

The runner scans the final page in each exercised scenario with axe, after reload when configured. `scanned` is false when the flow ended off the fixture origin. Any failed scenario or axe violation returns a nonzero exit code. Untested scenarios do not. Review incomplete checks, the tab sequence and target measurements manually.

## Read the report

Each audit writes report.html beside report.json. It is static and self-contained: escaped content, no scripts, no external resources, relative links to the screenshots. It lists pass, fail or untested per scenario, request and write counts, axe violations and captured states. Rebuild it from an existing run.

```sh
node scripts/report.mjs artifacts/<timestamp>/report.json
```

The report copies visible page text. Keep the folder together and redact before sharing.

## Limits

Use an isolated fixture with no side effects. Only HTTP loopback pages and a same-origin endpoint are accepted. Same-origin GET requests can reach the local server. Other HTTP requests are blocked unless mocked. This is a test harness, not a network sandbox. It cannot prove backend idempotency, exact screen reader output, physical reach or real perception. Automated checks cannot establish accessibility. For several writes or branching workflows use app-specific setup and assertions in a dedicated test. Verify the record identity in a test ledger.

## Score a review

Use [the rubric](../assets/scoring-rubric.json) in check order. Supply a critical findings array and two entries per included area. Prefix evidence with `+ ` for a pass or `- ` for a failure. Use null for unknowns or omit an entire untested area.

```sh
npm run score -- assets/example-score.json
```

Each check receives half its area's weight. Coverage is the sum of tested weights out of 100. The rounded score is passed weight divided by tested weight times 100. No coverage yields null. Compare only matching tested lists, tasks and conditions. The example scores 79 at 35% coverage with a critical duplicate. This project-specific rubric has no clinical or psychometric validation. Never use a score to override a critical failure.
