# Worked examples

Complete reviews that follow [the report template](../assets/audit-template.md). Every product, team, record and number in the reviews in this directory is fictional. No worked review reports a real study, a real product or a real measurement. Use them to see the shape of a review, not to quote results.

Each review separates what was observed from what was inferred, reports potential severity and evidence confidence separately, and lists what was not tested.

## Index

| Example | Mode | What it shows |
| --- | --- | --- |
| [Checkout with a lost response](checkout-lost-response.md) | audit | A critical duplicate-payment risk, before and after states, acceptance tests. |
| [ERP order entry for trained operators](erp-order-entry-experts.md) | audit | A proposed simplification that would likely hurt experts. The Limit side of a heuristic. |
| [AI draft and Regenerate](ai-draft-regenerate.md) | audit | Manual edits lost on regenerate in an AI writing surface. |
| [Clean review of a settings page](clean-review-settings.md) | audit | No actionable finding. Limitations and untested states still reported. |
| [Order disclosure](order-disclosure.md) | design | Choose phone and desktop defaults for approval. |
| [Failed recommendation: progressive disclosure](failed-recommendation-progressive-disclosure.md) | compare | A recommendation that was tried and measured worse on the fixture task. Illustrative only. |
| [Scored save flow](scored-save-flow.md) with [input](scored-save-flow.json) | audit with score | A hand calculation using the included rubric, with coverage and both critical findings beside the score. |

## Field cases

[Field cases](field-cases/README.md) are kept apart in `field-cases/`. They are real fixes, anonymized: one defect, its cause, the change and a check to reuse. A worked review is invented and shows the shape of a report. A field case is real and shows one defect class. Neither is evidence about the product under review. For how the fixes themselves fell short, see [how first fixes fail](../references/fix-pitfalls.md).

## Read an example

1. Read the header line first: task, audience, environment, evidence, untested states.
2. In each finding, the third column is observation. The fourth column is inference and names another explanation.
3. Severity is the potential consequence. Confidence is how well the evidence supports the observation. A critical finding with low confidence stays critical.
4. Check Verification for what passed, failed or stayed untested before trusting any conclusion.

## Contribute a case

Open an issue or a pull request with one file in this directory. For a real fix, follow [contribute a field case](field-cases/README.md) instead.

- Use [the report template](../assets/audit-template.md) headings unchanged. Add subsections only below them.
- State the task, the completion criterion, the audience and their experience level.
- Give reproduction steps another person can run on a fixture.
- Keep observation and inference in separate columns. Name one alternative explanation for each inference.
- Give one Given / When / Then per finding. It must be able to fail.
- List untested states. Mark every check passed, failed or untested.
- Cases where a recommendation failed, or where simplifying hurt trained users, are wanted. Say what was recommended, what was compared, what got worse and what you concluded. Do not soften the result.
- A clean review is a valid case. Do not add a finding to fill the table.
- Link to files in [references](../references/scientific-sources.md) and [patterns](../patterns/forms.md) at file level. Include the provenance of any supplied excerpt and flag missing primary evidence.
- Do not present a single case as a general rule. Do not derive thresholds or percentages from it.

## Privacy and data rules

These rules cover the worked reviews in this directory. Field cases follow the anonymization and truthfulness rules in [their own README](field-cases/README.md).

- Fictional product and organization names only. Do not describe a recognizable real product.
- Synthetic data only. No real names, emails, account numbers, order numbers, card data, health data or free-text user content.
- No screenshots, logs or recordings from production. Rebuild the state on an isolated fixture.
- Never run a probe against a live payment, a live record or another person's account.
- Do not include participant quotes that could identify a person. Report counts from fixture runs, not from people, unless the participants consented and the data is aggregated.
- If a worked review draws on real work, change the domain, numbers and wording until the source cannot be recognized, and label it as an illustrative reconstruction. A real fix reported as real goes to field cases, anonymized under their rules.
- State plainly when numbers are invented for illustration.
