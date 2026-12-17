# Task review

> Fictional example. "Fieldmark" is an invented inspection-notes app. The notes, runs and counts are synthetic and come from an imagined isolated fixture. Nothing here is a real measurement.

Task and completion criterion: tap Save on a site note and see the same single note after reopening the app · audience: field inspectors on a phone, frequent use, often on a weak connection · environment: fixture build `fx-field-05`, synthetic notes, fixture ledger of note records, mobile viewport, touch and hardware keyboard · evidence supplied: reviewer runs on the fixture, request log, ledger rows · untested states: target distinguishability and discoverability of changes with people, screen reader announcements, reduced motion, real devices, offline queue, concurrent edit from a second device.

A score was requested. The input is [scored-save-flow.json](scored-save-flow.json). The rubric is [scoring-rubric.json](../assets/scoring-rubric.json).

## What works

- Note title and site name stay beside **Save**. No value was re-entered after a rejected save. Observed in all runs.
- **Saving…** appears on activation with no percentage and no stage. Observed in all runs.
- A rejected save keeps all valid field values. Observed in 3 of 3 runs.
- The task completes by keyboard with a visible focus ring. Observed in 3 of 3 runs.
- Status is readable as text with sound off. Observed.

## Findings ordered by consequence

| Screen / state | Severity and confidence | Observation and reproduction | Possible impact and alternative explanation | Smallest fix | Given / When / Then |
| --- | --- | --- | --- | --- | --- |
| Note · second tap during pending | Severity: critical (duplicate record). Confidence: medium. Reproduced in 2 of 6 runs. | Tap **Save**, then tap again while **Saving…** shows. The request log shows two POSTs and the ledger holds two note records in runs 2 and 5. Four runs produced one record. | Inferred: an inspector may file a duplicate note that someone must find and remove. Alternative: the duplicate depends on fixture delay. On a fast connection it may be rare. On a weak one it may be more common. Neither rate is known. | Give each save one attempt identity that the server deduplicates. Do not rely on disabling the button. | Given a pending save, when Save is activated again by touch or keyboard, then the request count and the ledger record count both stay at one. |
| Note · committed write, response lost, after reopen | Severity: critical (duplicate record). Confidence: medium. Reproduced in 3 of 3 runs, only under a fixture flag that forces the drop after commit. | Fixture commits the write and drops the response. After reopening, the list shows "1 note not confirmed" with **Try again** only. No status check exists. Try again sent a new POST and the ledger held two records in 3 of 3 runs. | Inferred: retry before reconciliation may duplicate the note. Alternative: server deduplication would remove the duplicate but not the missing status. | Offer **Check status** for the same attempt. Offer retry only after the check resolves to not saved. | Given an unknown outcome, when the screen renders, then Check status is available, retry is not, and checking resolves the same attempt. |
| Note · request dropped, nothing written | Severity: high (false confirmation, costly recovery). Confidence: high on the fixture. | Fixture drops the request before any write. After the timeout a **Saved** checkmark appears. The ledger holds no record. Reopening shows no note. Reproduced in 3 of 3 runs. | Inferred: an inspector may leave the site believing the note exists. Alternative: none found on the fixture. The checkmark fires on timeout, not on confirmation. | Tie the success cue to the confirmed record only. Show **Save status unknown** when no response arrives. | Given a save with no response, when the timeout passes, then no success cue is shown and the screen states that the save status is unknown. |
| Note · Back during pending | Severity: medium (recoverable friction). Confidence: high. | Back during **Saving…** returns to the list. The draft is gone. Whether the save committed varied by run. Reproduced in 3 of 3 runs. | Inferred: retyping, and uncertainty about whether a note exists. Alternative: inspectors may rarely go back mid-save. Not observed. | Keep the draft until the attempt resolves. Show its state in the list. | Given a pending save, when the inspector goes back and returns, then the draft and the state of the same attempt are shown. |

## Verification

- Build and fixture: `fx-field-05`, ledger reset before each run. Device: desktop browser at a mobile viewport, touch emulation and hardware keyboard.
- Attempts: normal 5, second tap 6, rejection 3, dropped request 3, committed with dropped response 3, Back during pending 3, keyboard-only 3.

| Check | Result |
| --- | --- |
| Normal save writes one record, shown after reopen | passed, 5 of 5 |
| Second tap during pending writes one record | failed, 2 of 6 wrote two |
| Rejection keeps valid values | passed, 3 of 3 |
| Success cue only after confirmed record | failed, 3 of 3 |
| Unknown outcome offers a status check | failed, absent. Try again wrote a second record in 3 of 3 |
| Back during pending keeps the draft | failed, 3 of 3 |
| Keyboard completion with visible focus | passed, 3 of 3 |
| State changes conveyed to assistive technology | untested |
| Target distinguishable from distractors | untested, needs people |
| Critical changes remain discoverable | untested, needs people |
| Reduced motion retains meaning | untested |

Unresolved critical risks: duplicate note on a second tap during pending, duplicate note after Try again on a committed save whose response was lost. Both stay first regardless of the score. Confidence is medium for each and does not lower the severity. Whether a live server deduplicates is unknown.

### Scoring by hand

**Two critical findings remain open.** Both a second tap during a save and a retry after a lost response created duplicate records. Keep these findings visible alongside **82.5% coverage and a score of 67/100**.

Match each area in the [evidence](scored-save-flow.json) to the same key in the [rubric](../assets/scoring-rubric.json). Each area has two checks in the same order in both files. Each check carries half the area's weight.

- `+` means the check passed. Count its weight in both the tested and passed columns.
- `-` means the check failed. Count its weight only in the tested column.
- `null` means untested. Leave its weight out of both columns.

| Area | Weight | Check 1 | Check 2 | Tested weight | Passed weight |
| --- | ---: | --- | --- | ---: | ---: |
| load | 20 | + | + | 20 | 20 |
| predictability | 15 | + | - | 15 | 7.5 |
| feedback | 15 | + | - | 15 | 7.5 |
| recovery | 15 | + | - | 15 | 7.5 |
| attention | 10 | null | null | 0 | 0 |
| accessibility | 10 | + | null | 5 | 5 |
| waiting | 10 | + | - | 10 | 5 |
| sensory | 5 | + | null | 2.5 | 2.5 |
| **Total** | **100** | | | **82.5** | **55** |

**Coverage** measures the share of rubric weight tested. Twelve of sixteen checks have evidence. Together they cover 82.5 ÷ 100 × 100 = **82.5%**.

**Score** measures the share of tested weight that passed. Eight checks passed and four failed. Round 55 ÷ 82.5 × 100 to the nearest whole number for **67/100**. If tested weight is zero, leave the score unset.

The failed second checks correspond to a discarded draft (predictability), a false confirmation (feedback), a duplicate after a second tap (recovery) and an unsafe retry (waiting). The `critical` list records the two duplicate risks independently of the weights.

Compare scores only for the same task, fixture and tested checks. The score describes this review and cannot establish accessibility conformance.

See [forms](../patterns/forms.md), [mobile](../patterns/mobile.md), [feedback](../references/feedback.md), [accessibility and ethics](../references/accessibility.md), [instrumentation](../references/instrumentation.md) and the [review template](../assets/audit-template.md).
