# Behavioral evaluation

[100 tasks](scenarios.json) cover the agent's decisions: audit, design, implement, compare, test, explain, research, instrument and ethics, plus AI agent actions, accessibility, clean reviews and refusals to overclaim. Some tasks are drawn from the [field cases](../skills/neuroscience-design/examples/field-cases/README.md). Use separate clean sessions for the old and new skills with the same model, tools and inputs. Give the agent only the prompt. For implementation use a disposable copy of [the fixture](fixture.mjs). Evaluate outcomes against the hidden criteria, including actual files changed. Avoid judging by matching phrasing. Each criterion names one outcome, so a partial miss shows which part failed. Some scenarios carry a `mode` field where the prompt asks for that mode in plain words. It is used only to check that every mode has a scenario. The grader ignores it and the judge never sends it.

```sh
node scripts/evaluate.mjs > baseline.json
node scripts/evaluate.mjs > candidate.json
```

For each run replace nulls with booleans in criterion order and add evidence from the response or execution. Keep raw reviews outside version control. Have a second reviewer resolve ambiguous results. Do not average two severity ratings into one score. If the reviews still disagree, the disagreement stays unresolved until there is another observation. The optional judge does not break that tie by inventing a mental state. Then run the comparison.

```sh
npm run evaluate -- candidate.json baseline.json
```

Each newly failed criterion fails the comparison. Omit baseline to require every criterion to pass. Incomplete reviews are rejected. This is a human-graded evaluation. CI runs browser, scoring, grading and judge logic tests independently. CI never calls an API. See [OpenAI's evaluation guide](https://developers.openai.com/blog/eval-skills).

## Optional first pass with a model

Human grading is the source of truth. [The judge](../scripts/judge.mjs) only drafts verdicts to speed up review. It is optional and has no dependencies.

Save the responses as `[{"id": 1, "response": "..."}]` with ids from the scenarios. Keep transcripts and review files outside version control. Reviews quote the transcripts. `.gitignore` covers `transcripts.json`, `baseline.json`, `candidate.json`, `review.json` and `*.review.json` only.

```sh
export ANTHROPIC_API_KEY=...
node scripts/judge.mjs transcripts.json --out candidate.json
node scripts/judge.mjs transcripts.json --accept-high --out candidate.json
```

The output has the shape the grader reads, plus a `judge` field per scenario marked `preliminary`. Each verdict holds a boolean, a quote from the response, a one-sentence reason and a confidence of low, medium or high.

- `pass` stays null by default. With `--accept-high` only high-confidence verdicts are copied into `pass`. Low, medium, missing and failed verdicts stay null for a person.
- `evidence` always stays empty. The grader rejects a row until a person has reviewed it and written the evidence. A judge file alone can never pass.
- A quote that does not appear in the response drops the verdict to low. Differences in whitespace, `**` and backticks are ignored. So does a pass with no quote. A pass whose quote has fewer than 3 words drops from high to medium, because a very short quote matches almost any response. The 3-word minimum is a project choice, not a validated threshold. It counts space-separated words that contain a letter or digit, so quotes in scripts written without spaces go to a person.
- The judge reads text only. It cannot see files changed, tests executed or runtime behavior. Check those criteria by hand, whatever the confidence says.
- The grader ignores the `judge` field. Disagree with the judge freely and record why in `evidence`.
- Invalid output is retried, then left null with a note. Rate limits and server errors are retried after the `retry-after` time when the API sends one, capped at 60 seconds, otherwise after a growing delay that starts at 2 seconds. Both values are project choices. A rejected key or request stops the run. Verdicts already returned are still written. The remaining rows are marked as not judged. Exit status is nonzero when no key is set, the key contains whitespace or line breaks, a flag is unknown or any scenario with a transcript got no verdict. The key is never written to notes, logs or the review.
- The response is wrapped in a tag with a random name for each request. A response that contains wrapper-like tags, including spacing, entity and unclosed variants, is capped at low confidence. This is defense in depth. Treat response text as untrusted. A response can still try to steer the judge without any tag. Read the transcript before accepting any verdict, including those copied by `--accept-high`.

Settings: `JUDGE_MODEL` (default `claude-opus-5-5`), `JUDGE_EFFORT` (default `high`, empty to omit for models without it), `JUDGE_RETRIES` (default 2, empty means the default), `JUDGE_FALLBACKS=on` (default off). Use the same judge model and settings for baseline and candidate. Judge verdicts can vary between runs and are not validated against human grades here. Spot-check accepted verdicts.

## Privacy

The judge sends each scenario prompt, its criteria and the full response text to the Anthropic API. It sends nothing else and stores nothing. API calls are billed to the key. Fallbacks are off by default. With `JUDGE_FALLBACKS=on`, a request the model declines is rerun on another Anthropic model in the same call. Use synthetic data and isolated fixtures in transcripts. Remove personal data, credentials and customer content before running. Do not run the judge on transcripts you are not allowed to send to a third party.
