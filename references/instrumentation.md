# Instrumentation

Turn a finding or design hypothesis into a measurement plan. Specify events. Do not ship tracking code unless asked. A plan without data is a plan. Never report an expected result as an observed one.

## Write the plan

1. **Hypothesis.** One sentence: change, population, task, expected direction. Example form: "Showing a pending state after Save reduces repeat submissions for people on slow connections."
2. **Events and properties.** Name what the system observes, not what the person feels. Record the action, the outcome and the context needed to split results (input method, platform, connection class, new or returning).
3. **Denominator.** State who could have triggered the event. Count attempts, sessions or people, and say which. A rate without a stated denominator is not evidence.
4. **Guardrails.** Track what must not get worse: errors, reversals and undo, support contacts, duplicate effects, abandonment, accessibility-path completion.
5. **Comparison.** Prefer a concurrent randomized comparison. Otherwise name the baseline period and the known confounds. Fix the metric, split and stopping point before reading results.
6. **Falsifier.** State the result that would reject the hypothesis. Include "no detectable difference" and "guardrail worsened" as outcomes.
7. **Decision.** Say what ships, reverts or needs more evidence for each outcome.

## Outcome events for consequential actions

One client event cannot describe a write. Emit separate events for each state the system can actually know.

| State | Emit when | Never emit when |
| --- | --- | --- |
| `attempted` | The person activates the control | The control was disabled or blocked |
| `accepted` | The server acknowledged receipt | Only the request left the client |
| `committed` | The durable result is confirmed by the server or a status read | The UI showed an optimistic success |
| `rejected` | The server returned an explicit refusal | The request timed out |
| `unknown` | No response arrived, or the response was ambiguous | A retry is still in flight under the same attempt |
| `reconciled` | A status check resolved an earlier `unknown` | The person simply navigated away |

- Pending is the interval between `attempted` and a terminal state (`committed`, `rejected` or a resolved `unknown`). Record its duration as a bucket. Do not emit a success event to close it.
- Give every attempt one `attempt_id`. Reuse it across retries, status checks and reopen. Without it, duplicates and recoveries cannot be counted.
- Emit `committed` from the server or from a confirmed status read. A client-only success event measures the animation.
- Count `unknown` as its own outcome. Folding it into failure or success hides the case this skill cares about most.
- Derive duplicate effects server-side: more than one committed result for one intent. Client click counts are not duplicates.

## Event spec template

| Field | Entry |
| --- | --- |
| Hypothesis | |
| Event name | `object_action` in past tense, one meaning |
| Trigger | Exact condition and emitting side (client or server) |
| Properties | Name, type, allowed values. Enumerations over free text |
| Identifier | `attempt_id`, pseudonymous subject id, no raw personal data |
| Denominator | Who or what could have emitted it |
| Primary metric | Numerator / denominator, unit of analysis |
| Guardrails | Metric and the direction that counts as harm |
| Comparison | Randomized, concurrent, or before/after with confounds listed |
| Falsifier | Result that rejects the hypothesis |
| Privacy | Purpose, retention, consent basis, excluded fields |
| Verification | How the event was checked on a fixture with synthetic data |

## Worked example: Save with a lost response

Finding: after Save, a dropped connection leaves the form idle. People tap Save again. Some records are written twice.

Hypothesis: showing "Save status unknown · Check status" and reusing one idempotent attempt reduces duplicate committed saves without raising abandonment.

Both variants send the same `attempt_id` for one save intent, so the baseline can be counted the same way. Only the new variant uses it to deduplicate.

| Event | Side | Trigger | Properties |
| --- | --- | --- | --- |
| `save_attempted` | client | Save activated | `attempt_id`, `variant`, `input_method`, `is_retry` |
| `save_accepted` | server | Request received | `attempt_id` |
| `save_committed` | server | Record durably written | `attempt_id`, `was_duplicate_intent` |
| `save_rejected` | server | Validation or permission refusal | `attempt_id`, `reason_code` |
| `save_response_lost` | client | Timeout or lost response detected, in both variants | `attempt_id`, `elapsed_bucket` |
| `save_unknown_shown` | client | Unknown state rendered, new variant only | `attempt_id` |
| `save_status_checked` | client | Check status activated or run on reopen | `attempt_id`, `trigger` |
| `save_reconciled` | server | Status read resolved the attempt | `attempt_id`, `resolved_as` |

- **Denominator.** Save attempts that reached `save_response_lost`, by distinct `attempt_id`, in each variant. `save_unknown_shown` cannot be the denominator. The baseline never emits it.
- **Primary metric.** Share of those attempts with more than one committed record for the same intent.
- **Guardrails.** Attempts never reconciled. Forms abandoned after the unknown state. Support contacts tagged to saving. Edits lost on reopen. Keyboard and screen-reader completion of Check status.
- **Comparison.** Concurrent randomized split by account. If only before/after is possible, list releases, traffic mix and outage periods in the same window.
- **Falsifier.** Duplicate share does not fall, or unreconciled attempts or abandonment rise.
- **Privacy.** No field contents, no record titles, no free-text error strings. `reason_code` is an enumeration.
- **Verification.** On the fixture, drop the response once. Confirm one `attempt_id` spans attempt, lost response, unknown, check and reconcile, and that exactly one committed record exists. Confirm the queued client events arrive after the connection returns, or count the loss.

The numbers come from the product. Do not quote an expected effect size.

## Privacy

- Collect the minimum the stated hypothesis needs. Drop properties no metric uses. GDPR Article 5(1)(c) states this as data minimisation for personal data where that regulation applies. [Source, unofficial copy of the text](https://gdpr-info.eu/art-5-gdpr/)
- Keep free text, field values, search queries, file names and message bodies out of events. Use enumerations and buckets.
- Do not log health, financial, identity or location values as properties. Do not derive sensitive traits from behavior.
- Do not infer assistive-technology use to segment people without their agreement. Measure whether the accessible path works instead.
- Use pseudonymous identifiers. State retention. Honor consent and opt-out where required. Requirements vary by jurisdiction. This is not legal advice. Involve the privacy owner.
- Test instrumentation with synthetic records on an isolated fixture. Inspect a real payload before trusting a schema.

## Limits

- Effectiveness is accuracy and completeness, reported separately. Accuracy is wrong outcomes among attempts. Completeness is attempts that reached the goal. Report time, steps or effort only after errors, completion and recovery, and only with the denominator. This is the ISO 9241-11 split. The wording here comes from a [public extract](https://www.iso.org/obp/ui/en/?_escaped_fragment_=iso:std:63500:en), not from the standard opened in full.
- Record satisfaction only when a stated question was asked of people. Otherwise say it was not measured. Do not fill the answer in.
- There is no single usability score. Do not collapse completion, errors, time and a survey into one number. HEART task success is that same trio and must not be averaged. Engagement, adoption, retention, happiness, likelihood to recommend, page views and seven-day active users are not evidence that an interface change worked. Latency and uptime can be engineering facts. They are not usability results. [Source](https://static.googleusercontent.com/media/research.google.com/en//pubs/archive/36299.pdf)
- Before/after cannot isolate causality. Seasonality, releases, traffic mix and outages change at the same time.
- Novelty and learning effects fade or reverse. Read the early window and the later window separately.
- Small samples produce wide uncertainty. Report the interval or say the sample cannot decide. Do not repeat peeks until a difference appears.
- Many splits produce chance differences. Declare splits in advance.
- Events show behavior, not cause, emotion or brain state. A design change acts through what people see and do in the interface. Explain a result with observation or interviews, not with the metric alone.
- Completion is not success. A faster flow with more reversals, wrong choices or support contacts is worse.
- Missing events bias the result. Lost connections lose client events too. Prefer server-side outcome events for the cases under study.
- Metrics can be met by manipulation. Pair conversion metrics with the checks in [deceptive patterns](deceptive-patterns.md).
- Analytics cannot establish accessibility. Test with people and assistive technology.
