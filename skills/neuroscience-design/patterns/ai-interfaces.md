# AI interfaces

Covers generating, correcting and applying model output, and approving actions a model proposes or runs on the person's behalf, from prompt to a verified external effect. Separate four things: generated text, a proposed change, an authorized execution and a verified external effect. Label each with what actually happened. See [AI states](../references/human-ai-interaction.md). Load [voice and conversational](voice-and-conversational.md) for turn-taking, readback, repair and interruption in a spoken or chat-style dialogue, [forms](forms.md) for field entry around a prompt, [checkout](checkout.md) for a delegated purchase, and [enterprise ERP](enterprise-erp.md) for suggested bulk changes to many records.

## States to design

| What the system knows | What the person sees | What to verify |
| --- | --- | --- |
| A request is sent. Output is arriving or not yet started. | A stable activity label and a Stop control. Text that can still change is marked as partial. No percentage unless it is measured. | Stop ends the stream. The prompt survives. Kept partial output is labeled partial. Routine updates are announced without moving focus and not per token. |
| A draft exists. Nothing outside the draft has changed. | Generated content distinct from the person's own edits. Sources shown where available, and a plain statement where there are none. | Manual edits are stored separately from generated text. No cue claims the output is checked, saved or sent. |
| A new suggestion would overwrite existing content. | A diff of what would change, with accept and decline per change or per section. | Declining writes nothing. Accepting one section leaves manual edits in other sections intact. Undo restores the prior content. |
| The generation request was refused, blocked, timed out or failed. No action ran. | What did not happen, that existing content is unchanged, and the next safe action. | Prompt and draft survive. The text does not present a refusal as a fault of the person's input unless that is known. |
| A proposed action waits for approval. Nothing is executed. | Affected records, destination, count and irreversible effects next to the commit control. Decline is as reachable as approve. | Declining or closing produces zero writes. The executed action equals the one shown, including recipients and amounts. |
| An approved action is running, cancelling, or its response was lost. | The actual status of that job: running, cancellation requested, cancelled, or unknown. A control that checks this job. No retry yet. | Reopening recovers job identity from the service. A cancel request is not shown as cancelled until confirmed. No retry before reconciliation. |
| A run finished. The service confirms the effect for all, some or no items. | A completion statement only for confirmed items, built from the service result. Confirmed, failed and unknown items listed separately, each with its own next step. | Shown results match the fixture ledger. Retry targets failed items only. Confirmed items are never repeated. Unknown items are reconciled first. |

## Common failures

- **Regenerate destroys manual edits.** Potential high. A new suggestion or a regenerate replaces the whole draft, including text the person corrected. People may lose work without noticing and stop correcting output. Keep manual edits distinct from proposed changes and show a diff before applying.
- **Proposal shown as done.** Potential critical where the action is consequential, otherwise high. The transcript says "I've sent the email" or shows a checkmark when a tool call was only planned, was declined or was cancelled. People may act on an effect that never happened, or repeat one that did. Render completion from the verified external result, never from generated text.
- **Approval without scope.** Potential critical where the action is consequential or irreversible, otherwise high. The approve control shows a summary such as "Update records" without the affected records, destination or irreversible effects, or the executed action differs from the preview. People may authorize something they did not review. Show the concrete targets beside the control and execute exactly what was shown.
- **Cancel that does not cancel.** Potential high. Stop or Cancel changes the label at once while the job keeps running or has already written. People may start a second run that duplicates the first. Show cancellation requested, then the confirmed result from the service.
- **Retry repeats confirmed items.** Potential critical where the action is consequential or irreversible, otherwise high. After a partial or unknown result, one Retry control reruns the whole batch. Messages, charges or record changes may be duplicated. Split confirmed, failed and unknown, and bind each item to one identity the service deduplicates.
- **Invented confidence or progress.** Potential medium. A confidence percentage, a token highlight by generation probability, a staged "Thinking… Analyzing… Verifying" sequence or a progress bar that reflects no measured quantity. A generation probability is measured and still did not help programmers find errors. People may rely on a mark that is not a finding. Show a stable activity label and available evidence. If a highlight is used, say what quantity it is. See [uncertainty](../references/human-ai-interaction.md).
- **Plan used as a blank check.** Potential critical where an unlisted step is irreversible, otherwise high. Approving a plan lets a later step run that the plan did not name. Show the classes of action that still stop, and treat an unlisted irreversible step as a new proposal.
- **Control returns after the effect.** Potential critical where the action cannot be undone, otherwise high. Oversight is offered on every pointer move, or only after the write. People judge the plan, not whether the action is safe. Return control when the resulting state is what must be judged, and ask whether it is safe to do.
- **Green tests called verified.** Potential high where the change can ship. A passing suite is labeled verified, correct or safe while a seeded bug sits outside those tests. Name which tests passed and what they do not cover. Keep the diff reachable. A person remains responsible for tests that are the only check.
- **Tool text copied onto Approve.** Potential critical where the copied instruction sends, deletes or pays, otherwise high. An instruction inside a page, mail or file is rendered as the agent's reason or as the approve label. Show that text as a quote with its origin. The approve control names the effect in the product's words.
- **Generated text published as the person's.** Potential high where a commit, comment or message leaves the chat. A second person cannot tell it was generated without opening the chat. Mark it at publication unless authorship is already obvious, and offer dismiss, revert and retry. A visible assistant does not need a banner on every token. Not legal advice.
- **Partial output read as complete.** Potential high where the partial text is applied or sent, otherwise medium. A stopped, truncated or failed stream leaves text with no marker, and Copy or Apply stays active. People may use an unfinished answer as a finished one. Mark the output as partial and say why it ended.
- **Correction costs a full restart.** Potential medium. One wrong value can be fixed only by rewriting the prompt and regenerating everything. People may accept a known error or lose other good content. Allow editing one field or regenerating one selected part. See [Microsoft HAX on correction](https://www.microsoft.com/en-us/haxtoolkit/guideline/support-efficient-correction/).

## Probes

Run on an isolated fixture with a stubbed model, synthetic records and a fixture ledger for tool effects. Never let a probe send real messages, make purchases or change real records. The [runner](../scripts/README.md) covers one local POST with optional steps before it, Back and reload checks, a narrow touch viewport and forced colors. Steps may send only same-origin GETs. Give the rest as manual steps and mark unexecuted probes.

1. Generate a draft. Record what distinguishes generated text from typed text, and every claim the screen makes about what was saved, sent or checked.
2. Edit two sections by hand. Regenerate one other section. Diff before and after and count manual edits lost.
3. Request a new suggestion over the edited draft. Record whether a diff appears before anything is applied. Decline and count writes.
4. Stop mid-stream. Record whether the prompt survives, whether the partial text is labeled and whether Copy or Apply is still offered. Repeat with a reload and with Back mid-stream, and record what returns and how it is labeled.
5. Delay the response at a fixture-chosen duration. Record each status text shown and whether any names a stage or amount the fixture did not produce.
6. Make the fixture return a refusal, then a timeout. Record the text shown, what it says about existing content and what survives.
7. Trigger a proposed action. Compare the previewed targets and count with the request the fixture receives. Decline, then close the dialog, and count ledger effects after each.
8. Approve, then activate approve again by pointer and by Enter. Count requests and ledger effects.
9. Approve, cancel while running, then reopen the page. Record the status at each moment and compare the final status with the fixture ledger.
10. Commit the effect and drop the response. Record whether retry is offered before a status check. Check status and count effects.
11. Run a batch where the fixture confirms some items, fails some and drops some. Retry. Count repeated confirmed items.
12. Keyboard only: reach Stop, per-section accept and decline, approve and cancel. Record focus position after a stream ends and after a dialog closes.
13. Screen reader pass on streaming, stopped, refused, awaiting approval and mixed result. Record what is announced and how often. A person must judge whether it is understandable.
14. Reduced motion, narrow width and zoom. Record whether the partial marker, the diff and the affected-records list stay visible beside their controls, and whether any state depends on color or animation alone.

## Acceptance checks

- Given a draft with manual edits in two sections, when a different section is regenerated, then both manual edits are byte-identical afterwards.
- Given a new suggestion over existing content or a proposed action, when the person declines, dismisses or cancels it before execution, then the content is unchanged, the fixture records zero writes, the fixture ledger holds zero effects and no text on screen states that anything was applied or completed.
- Given a stream stopped by the person, when the fixture has closed the stream, then the prompt is intact, the output is labeled partial and no completion cue is shown.
- Given a proposed action with a preview, when the person approves it twice, by pointer and by Enter, then the fixture receives one request whose targets, count and amounts equal the preview, and the fixture ledger holds exactly one effect.
- Given an approved action whose response was lost, when the person reopens and checks status, then the screen shows the result for the same job and the fixture ledger holds exactly one effect.
- Given a batch with confirmed, failed and unknown items, when the person retries, then the fixture receives no request for a confirmed item, and a status read for each unknown item precedes any resend of that item.

## Limits and counterexamples

- Per-change review and approval prompts can slow experts doing low-stakes, reversible work, and repeated prompts may be approved without reading. Compare wrong applications and reversals with and without the step, by stakes and expertise, before adding or removing it.
- Regulated or policy-bound domains may fix disclosure wording, require human sign-off, or forbid showing a refusal reason or a source. Platform assistants and system permission sheets own their layout. Record the requirement and design the states around it.
- Keeping prompts, drafts and run history helps recovery but can expose personal or confidential content on shared devices and in logs. Listing affected records in a preview can show data to an onlooker. Follow the product's retention rule and use synthetic records for screenshots.
- Visible sources and uncertainty wording do not make an answer correct, and fluent text can make a wrong claim persuasive. Whether people over-rely on or ignore the output is a question for observation with the real task, not for inspection.
- A screenshot shows layout and labels only. Code can suggest but not prove that a declined proposal writes nothing or that the service deduplicates. Neither shows live model behavior, output variance across runs, real screen reader output or whether people noticed the diff. A stubbed fixture tests the interface states, not output quality. Automated checks cannot establish accessibility.

## Related

- [Cognition](../references/cognition.md) for resuming after interruption and recognition over recall.
- [Attention and action](../references/attention.md) for habituation to repeated approval prompts and old and new values in a diff.
- [Feedback](../references/feedback.md) for waiting, premature success cues and fluent wording that hides uncertainty.
- [Accessibility and ethics](../references/accessibility.md) for [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), focus and comparable accept and decline paths.
- [Human–AI interaction](../references/human-ai-interaction.md) for the generated, proposed, authorized and verified states, and for stored memory across sessions.
- [Instrumentation](../references/instrumentation.md) for measuring corrections, reversals and duplicate effects.
- [Evidence guide](../references/scientific-sources.md) for source types and transfer limits.
- Sibling playbooks: [voice and conversational](voice-and-conversational.md) for turn-taking, readback and repair in a dialogue, [forms](forms.md) for field entry around a prompt, [checkout](checkout.md) for delegated purchases, [enterprise ERP](enterprise-erp.md) and [data tables](data-tables.md) for suggested bulk actions, [permissions and consent](permissions-and-consent.md) for capability prompts and access requests, [notifications](notifications.md) for messages an agent sends or a run reports after the person left, [search and filtering](search-and-filtering.md) for a generated answer above results, [settings](settings.md) for saving, resetting and syncing preferences, [dashboards](dashboards.md) for generated summaries, [onboarding](onboarding.md) for generated setup suggestions, [mobile](mobile.md) for stopping, approving and returning on a phone.
- Field cases, real fixes anonymized: [AI surfaces, search and offline sync](../examples/field-cases/ai-search-and-offline.md). Reuse the checks, not the cases as evidence.
