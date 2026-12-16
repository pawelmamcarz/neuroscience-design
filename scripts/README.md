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

Stop the fixture with Ctrl+C. Look under `artifacts/<timestamp>/` for screenshots and report.json. Output may contain visible data and error details. Use fictional records and redact before sharing.

## Adapt to a single local POST action

Copy [flow.json](../evals/flow.json) and run `npm run audit -- path/to/flow.json`. Use a disposable HTTP loopback page with an immediately available action and a persistent status element. Use unique CSS selectors in the main document. Configure the exact endpoint including query, expected visible status text and optional success and failure JSON bodies. The rejection response uses HTTP 422. For a status lookup on reload provide recovery with its own GET endpoint, response bodies and expected text. Omit recovery to skip this check. A null reconciled field means untested.

The runner exercises normal, delayed (900 ms), rejected, committed with lost response, rapid double click and keyboard activation with reduced motion. The delay is a fixture parameter. It counts intercepted POSTs and simulated writes, captures pending state for delayed actions and checks exact terminal text. The runner scans the final page in each scenario with axe, after reload when configured. Any failed scenario or axe violation returns a nonzero exit code. Review incomplete checks manually.

Use an isolated fixture with no side effects. Same-origin GET requests can reach the local server. Other HTTP requests are blocked unless mocked. This is a test harness, not a network sandbox. It cannot prove backend idempotency, exact screen reader output, physical reach or real perception. For a larger workflow use app-specific setup and assertions in a dedicated test. Verify the record identity in a test ledger.

## Score a review

Use [the rubric](../assets/scoring-rubric.json) in check order. Supply a critical findings array and two entries per included area. Prefix evidence with `+ ` for a pass or `- ` for a failure. Use null for unknowns or omit an entire untested area.

```sh
npm run score -- assets/example-score.json
```

Each check receives half its area's weight. Coverage is the sum of tested weights out of 100. The rounded score is passed weight divided by tested weight times 100. No coverage yields null. Compare only matching tested lists, tasks and conditions. The example scores 79 at 35% coverage with a critical duplicate. This project-specific rubric has no clinical or psychometric validation. Never use a score to override a critical failure.
