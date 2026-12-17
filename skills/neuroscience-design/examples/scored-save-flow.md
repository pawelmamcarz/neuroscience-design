# Task review

> Fictional example. "Fieldmark" is an invented inspection-notes app. The notes, runs and counts are synthetic and come from an imagined isolated fixture. Nothing here is a real measurement. The score below is the real output of the scoring script for the input file in this directory.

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

### Scoring

Run this command from the root of the [full repository](https://github.com/pawelmamcarz/neuroscience-design).

```sh
node scripts/score.mjs skills/neuroscience-design/examples/scored-save-flow.json
```

Output:

```json
{
  "critical": [
    "Second tap during pending created two note records in runs 2 and 5",
    "Try again after a committed save with a lost response created a second note record in 3 of 3 runs"
  ],
  "coverage": 82.5,
  "tested": [
    "accessibility.0",
    "feedback.0",
    "feedback.1",
    "load.0",
    "load.1",
    "predictability.0",
    "predictability.1",
    "recovery.0",
    "recovery.1",
    "sensory.0",
    "waiting.0",
    "waiting.1"
  ],
  "score": 67
}
```

How to read it:

- `critical` is listed first and is not folded into the number. Two critical findings are open.
- `coverage` is 82.5 of 100 rubric weight. Twelve of sixteen checks have evidence. The whole attention area and one check each in accessibility and sensory are `null`, meaning untested.
- `score` is 67. It is the share of tested weight that passed, rounded. Untested checks neither raise nor lower it.
- A `null` is not a pass. Do not report 67 without the coverage and the open critical findings.
- The score compares like tasks only: the same task, fixture and tested checks before and after a change. It is not a grade of the product and not a measure of accessibility.
- Four checks failed: `predictability.1`, `feedback.1`, `recovery.1`, `waiting.1`. Each maps to a finding above. The second critical finding surfaces in the rubric as `waiting.1`, so the `critical` list carries it explicitly.

Each entry in the input is `+ evidence`, `- evidence` or `null`. Evidence strings describe what was observed on the fixture, not an opinion.

Related: [forms](../patterns/forms.md), [mobile](../patterns/mobile.md), [feedback](../references/feedback.md), [accessibility and ethics](../references/accessibility.md), [instrumentation](../references/instrumentation.md), [scoring and runner guide](../scripts/README.md), [review template](../assets/audit-template.md).
