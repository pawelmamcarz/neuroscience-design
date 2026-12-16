# Task review

> Fictional example. "Quillbench" is an invented AI writing assistant. Drafts, prompts, run counts and model behavior are synthetic and come from an imagined fixture with a stubbed model. Nothing here is a real measurement.

Task and completion criterion: generate a customer reply draft, correct two facts by hand, improve the tone of one paragraph, and send a reply that still contains both corrections · audience: support agents who use the assistant many times a day, mixed keyboard and pointer · environment: fixture build `fx-quill-22` with a stubbed model that returns fixed text per call, synthetic ticket, desktop browser, no real send · evidence supplied: reviewer runs on the fixture, DOM snapshots before and after each action, request log · untested states: real model variability, long drafts, concurrent editing by two agents, mobile, screen reader output, real send, memory across sessions.

## What works

- Generated text is editable in place. No mode switch is needed to correct a word. Observed.
- While a response streams, **Stop** is available and the partial text is marked "Stopped. Draft is incomplete." Observed in 3 of 3 runs.
- **Send** opens a preview that shows the recipient and the exact text to be sent. The sent text matched the preview on the stub in 3 of 3 runs.
- No confidence number, no staged "thinking" sequence. Pending shows **Drafting…** only. Observed.

## Findings ordered by consequence

| Screen / state | Severity and confidence | Observation and reproduction | Possible impact and alternative explanation | Smallest fix | Given / When / Then |
| --- | --- | --- | --- | --- | --- |
| Draft · Regenerate after manual edits | Severity: high (lost work, costly recovery). Could become critical if an uncorrected fact is sent, which was not demonstrated. Confidence: high on the fixture. | Generate a draft. Change the refund amount from "40" to "45" and the date from "Monday" to "Tuesday" by hand. Activate **Regenerate**. The whole draft is replaced. Both edits are gone. No warning, no diff. Reproduced in 5 of 5 runs. | Inferred: an agent may send a reply with the original wrong facts, or stop correcting output and retype instead. Alternative: agents may learn to regenerate first and edit last. That shifts the cost to them and was not observed. | Track manual edits as distinct from generated text. Before replacing, show what will change and keep edited spans unless the agent chooses to discard them. | Given a draft with two manual edits, when the agent activates Regenerate, then both edits are still present, or a diff lists them as about to be replaced and nothing changes until the agent confirms. |
| Draft · undo after Regenerate | Severity: high. Confidence: high. | After the replacement above, Ctrl+Z restores nothing. The editor history starts at the new draft. There is no version list. Reproduced in 5 of 5 runs. | Inferred: the loss is not recoverable inside the product. Alternative: none found. The previous text is absent from the DOM and the request log shows no stored version. Server-side retention is unknown. | Keep the previous draft as one undo step and as a named prior version. | Given a regenerated draft, when the agent presses undo once, then the prior draft returns with its manual edits intact. |
| Draft · "Improve tone" on a selection | Severity: medium (recoverable friction). Confidence: high. | Select paragraph 2 only. Choose **Improve tone**. The request log shows the whole draft sent and the whole draft replaced. Paragraphs 1 and 3 changed wording. Reproduced in 3 of 3 runs. | Inferred: correcting one part costs a re-read of everything. Alternative: the stub may ignore the selection where the real model honors it. The request body carried no selection range, which suggests the client drops it. | Send the selection range. Replace only the selected span. Mark changed text until the agent accepts it. | Given a selection of one paragraph, when Improve tone completes, then text outside the selection is byte-identical to before. |
| Draft · changed text not marked | Severity: medium. Confidence: medium. Visual inspection only. | After any regeneration the new text looks the same as the old. Nothing indicates which sentences differ. Observed. | Inferred: a changed fact may go unnoticed. See change blindness. Alternative: short drafts may be re-read in full. Whether agents notice was not tested with people. | Mark changed spans until dismissed, with a non-color cue as well as color. | Given a regenerated draft, when it renders, then changed spans are identifiable without color and the count of changes is stated in text. |
| Draft · Regenerate during streaming | Severity: low. Confidence: medium. | Activating **Regenerate** while a response streams starts a second request. The first stream keeps writing for a moment. Text interleaved in 1 of 4 runs. | Inferred: confusing but self-correcting once the second response completes. Alternative: a fixture timing artifact. | Cancel the open request before starting the next, or disable Regenerate until Stop is confirmed. | Given a streaming response, when Regenerate is activated, then exactly one request is open and the draft contains text from one response only. |

### Before and after

Before, observed: Regenerate → whole draft replaced → manual edits lost → undo empty.

After, proposed and not built: Regenerate → proposal shown beside the current draft with manual edits labeled "Your edit, kept" → **Apply** replaces only generated spans → one undo restores the prior draft → changed spans marked until dismissed.

The proposal adds a review step. For agents who regenerate often and never edit, it may slow them. Skip the diff when the draft has no manual edits. Compare lost-edit count and time to send for frequent and occasional users separately.

## Verification

- Build and fixture: `fx-quill-22`, stubbed model with three fixed responses, synthetic ticket `T-0001`, send endpoint stubbed. Device: desktop browser, keyboard and pointer.
- Attempts: regenerate after edits 5, undo after regenerate 5, selection rewrite 3, regenerate during stream 4, stop during stream 3, send preview 3.

| Check | Result |
| --- | --- |
| Manual edits survive Regenerate or are listed before replacement | failed, 5 of 5 lost both edits |
| One undo restores the prior draft | failed, 5 of 5 |
| Selection rewrite leaves other text unchanged | failed, 3 of 3 |
| Changed spans are marked | failed, absent |
| One open request during streaming | failed, 1 of 4 interleaved |
| Stopped output is marked partial | passed, 3 of 3 |
| Sent text matches preview | passed, 3 of 3 on the stub |
| A wrong fact reaches a sent reply | untested, not attempted |
| Behavior with a real model | untested |
| Screen reader announcement of replacement | untested |
| Keyboard-only completion | untested |
| Proposed after states | untested, not built |

Unresolved critical risks: none demonstrated. Whether an overwritten correction reaches a customer is unknown and was not probed. It needs a fixture send check, not a live ticket.

Limits: a stub returns fixed text. Real output varies between calls, so span tracking may behave differently. Whether agents notice the replacement is a perception claim and needs people. No score was requested.

Related: [AI interfaces](../patterns/ai-interfaces.md), [human–AI interaction](../references/human-ai-interaction.md), [attention and action](../references/attention.md), [cognition](../references/cognition.md), [accessibility and ethics](../references/accessibility.md).
