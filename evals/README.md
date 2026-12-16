# Behavioral evaluation

[22 tasks](scenarios.json) cover the agent's decisions. Use separate clean sessions for the old and new skills with the same model, tools and inputs. Give the agent only the prompt. For implementation use a disposable copy of [the fixture](fixture.mjs). Evaluate outcomes against the hidden criteria, including actual files changed. Avoid judging by matching phrasing.

```sh
node scripts/evaluate.mjs > baseline.json
node scripts/evaluate.mjs > candidate.json
```

For each run replace nulls with booleans in criterion order and add evidence from the response or execution. Keep raw reviews outside version control. Have a second reviewer resolve ambiguous results. Then run the comparison.

```sh
npm run evaluate -- candidate.json baseline.json
```

Each newly failed criterion fails the comparison. Omit baseline to require every criterion to pass. Incomplete reviews are rejected. This is a human-graded evaluation. CI runs browser, scoring and grading logic tests independently. See [OpenAI's evaluation guide](https://developers.openai.com/blog/eval-skills).
