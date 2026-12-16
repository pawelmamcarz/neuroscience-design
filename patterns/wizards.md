# Wizards

Covers one long task split into ordered steps that ends in a single commit, such as an application, a claim, a booking or a configuration: step order, progress, Back, edit from review, branching, save and resume, validation timing and the final submit. Load [forms](forms.md) for field rules inside one step, [onboarding](onboarding.md) for first-run setup with optional steps and no single commit, [checkout](checkout.md) when the final step is a payment, and [settings](settings.md) for preferences saved one at a time.

## States to design

| What the system knows | What the person sees | What to verify |
| --- | --- | --- |
| The step list for the answers so far. Later steps may depend on answers not yet given. | Step names in order, the current step, and which steps are complete. A count only when it is known. Otherwise a plain note that later steps depend on answers. No percentage that is not derived from real steps. | The steps shown equal the steps the fixture requires for those answers. Current and complete are exposed in text, not by color or position alone. |
| Values are entered on the current step. A draft is stored, or it is not. | A save status that names what is stored and where. The continue control names the next step. Nothing says saved when nothing is stored. | Reload and compare field by field. A step the person only opened is not marked complete. |
| Continue was activated. The step's own rules passed, or the server rejected fields on this step. | On pass, the next step with focus at its heading. On rejection, the same step with errors in text linked to their fields. The step stays open, not complete. | Continue writes the draft only, never the final record. Valid values survive. A rule that needs a later answer does not fire on this step. |
| The person went Back, or opened an earlier step from review. | That step with its stored values. Later answers untouched. From review, a control that returns straight to review. | In-page Back and browser Back land on the same step and send no write. Returning to review does not re-walk the steps between. |
| An earlier answer changed. Steps are added or removed, or later answers no longer apply. | Before the change is applied, which steps and answers will be removed or need review. After it, an updated step list with affected steps marked as needing attention. | Answers from a removed branch are absent from the final payload. Complete marks are withdrawn from affected steps. Switching the answer back states whether the old answers return. |
| The person left and came back: reload, new session, expired session, another device or a resume link. Rules, prices or availability may have changed meanwhile. | The next unfinished step, the time the draft was saved, and a plain note on what was not kept or has changed. | Steps and values are read from the server, not local state. A draft never opens for another account. Stale values are flagged before review, not at commit. |
| Every step is valid. Nothing is committed. | Every answer grouped by step with an edit link per group, computed consequences such as totals or dates, and a commit control that names the outcome. | The review equals the payload the fixture would receive, including defaulted, hidden and derived values. See [error prevention](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html). |
| The final submit is sent. No answer yet, or the response was lost. | A stable activity label such as **Submitting application…**, then, if no answer arrives, **Submission status unknown** with a control that checks this submission. No success cue, no retry, no return to step one. | A second activation, Enter or reload sends no second request. Checking resolves the same submission. The fixture ledger holds one record or none, never two. |
| The server refused the final submit, naming a step, or the record is committed. | On refusal, that nothing was submitted, which step needs a change, a link to it, and every other step intact. On commit, a reference, the submitted values and what happens next. | After commit the draft is closed and cannot be resumed as open. Back from the confirmation writes nothing. The stored record equals the review. |

## Common failures

- **Duplicate submission at the final step.** Potential critical. Two activations, or a resubmit after a timeout, create two applications, bookings or claims. People may need support to withdraw one, and some effects cannot be withdrawn. Bind the whole wizard to one submission identity that the server deduplicates. Disabling the button is not enough.
- **Unknown shown as failure, or as a fresh start.** Potential critical. A lost response at the last step renders "Submission failed", or returns to an empty step one, while the record committed. A second pass may duplicate it. Show unknown status and reconcile that submission before offering retry.
- **Orphan answers submitted.** Potential critical where the record cannot be corrected, otherwise high. An early answer changes the branch and answers from the abandoned branch stay in the payload, unseen on review. People may submit statements they no longer made. Drop or re-confirm answers from removed steps and render review from the exact payload.
- **Branch change discards silently.** Potential high. Changing one early answer clears later steps with no notice. People may find the loss at review or not at all, and re-entry may add errors. State what will be removed before applying the change, and keep answers that still apply.
- **Back loses the step or the path.** Potential high. Browser Back leaves the wizard, resets the current step or shows a resubmission prompt, while the in-page Back behaves differently. People may avoid correcting earlier answers. Give each step its own address or restorable state and persist the step on leaving it.
- **Edit from review forces a re-walk.** Potential high where it leads people to leave a known error uncorrected, otherwise medium. Fixing one value sends the person forward through every later step again. Return to review after the edit unless the change alters later steps, and say when it does.
- **Progress that does not match the steps.** Potential medium. The bar starts partly filled, the count ignores branch steps, or "Step 3 of 4" becomes "Step 3 of 7" after an answer. People may misjudge the effort left and stop relying on later status. Derive progress from the real step list and say when the count depends on answers.
- **Errors held until the end.** Potential high. A wrong value on an early step is first rejected at final submit, with a message that names no step. People must hunt across steps to find it. Validate each step on Continue, keep cross-step rules for review, and link every late error to its step.
- **Resume restarts or resumes stale.** Potential high. A session expiry or a resume link opens an empty step one, or restores a draft whose price, slot or eligibility has changed without saying so. Work may be lost, or the person may commit to terms that no longer hold. Persist per step, state any time limit before entry starts, and re-check stored values on return.

## Probes

Run on an isolated fixture with synthetic applicants, a branch that adds and removes steps, a fixture clock for session expiry and a fixture ledger. Never submit a real application, claim or booking. The [runner](../scripts/README.md) covers steps before a single local POST, with Back and reload checks, using its multi-step flow. Branching, review and resume across sessions need app-specific setup. Give the rest as manual steps and mark unexecuted probes.

1. Complete the shortest and the longest branch. Record the steps shown, the step list and count at each step, and the stored record. Count values asked more than once.
2. Compare the progress display with the fixture's required steps at every step, before and after a branching answer. Record each mismatch.
3. Enter one invalid value on an early step and continue. Record whether the step blocks, where focus lands and whether the step is marked complete.
4. Leave an early step valid on its own but in conflict with a later one, such as dates out of order. Record where the conflict is first reported and whether the message links to a step.
5. From a late step, press in-page Back and browser Back in separate runs, then go forward. Record the step shown, surviving values and any request sent.
6. From review, edit a value that changes no branch. Count the steps walked before review is shown again.
7. From review, change the branching answer. Record what the screen states before applying, what the step list shows after, and the final payload. Switch the answer back and record which earlier answers return.
8. Close mid-step. Reopen in the same session, in a new session, on a second fixture device and as a second synthetic account. Record the step shown, values restored, values asked again and any draft shown to the wrong account.
9. Advance the fixture clock past the session limit mid-step. Record any warning, how to extend, and what survives re-authentication. See [timing adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html).
10. Change a fixture price, slot or rule while a draft is stored, then resume. Record where the change is first stated.
11. Activate the final submit twice, then press Enter during pending. Count requests and ledger records.
12. Commit the final write and drop the response. Record whether retry or a restart is offered before a status check. Check status, count ledger records, then press Back from the confirmation and count again. Repeat with a refusal that names an early step.
13. Before the final control, ask the person what will happen and whether they can still change it. Record wrong predictions. A wrong prediction is a finding even when the task completes.
14. Keyboard only through steps, Back, edit links and submit. Then a screen reader pass on step position, step change, errors, branch change, unknown and confirmation. Repeat at narrow width, at zoom and with reduced motion. Record what is announced and how often, and whether the step list and status stay visible. A person must judge whether it is understandable.

## Acceptance checks

- Given any set of answers, when the step list or count renders, then it equals the steps the fixture requires for those answers, and every step marked complete has stored valid values.
- Given completed earlier steps, when the person goes Back by the in-page control or the browser and then forward, then the same steps and values are restored, no final write is sent and no value is asked again.
- Given a review step, when the person edits a value that changes no branch, then the review is shown again without passing through other steps, and it shows the new value.
- Given a changed branching answer, when the person reaches review, then the screen stated what was removed before it was applied, and the payload the fixture receives holds no answer from a removed step.
- Given a draft closed mid-step, when the same synthetic account returns in a new session, then the next unfinished step opens with stored values read from the server, and a second synthetic account sees no draft.
- Given a final submit whose response was lost, when the person reloads and checks status, then the screen shows the committed confirmation for the same submission, no retry or empty first step was offered before the check, and the fixture ledger holds exactly one record equal to the review.

## Limits and counterexamples

- Trained and frequent users may be slower in a wizard than on one dense page. Steps hide context, block out-of-order entry and add lookups. See [enterprise ERP](enterprise-erp.md). Compare wrong submissions, corrections and completion for new and frequent users separately before splitting or merging steps. There is no universal step count or fields-per-step number.
- Regulated flows may fix step order, wording, re-confirmation or a declaration that cannot be edited after signing. A required order or repetition is not a finding. Record the requirement and its source.
- Saved drafts and resume links can expose personal data on shared devices and in forwarded messages. Some flows must expire rather than restore. Then state the limit before entry starts and say what was discarded.
- A linear order suits dependent steps. Where steps are independent, a task list that can be done in any order is a valid design, and a forced sequence adds effort. Validating on Continue comes too late for a constraint that depends on a later step, and too early for an answer the person does not have yet. Decide per rule and allow saving an incomplete step where the domain permits.
- A screenshot shows one step only. It cannot show branching, what Back restores, what a draft keeps or what the final payload holds. Code can suggest but not prove deduplication or draft isolation. Neither shows real screen reader output or whether people understood how much work was left. The [runner](../scripts/README.md) and automated checks cannot establish accessibility.

## Related

- [Cognition](../references/cognition.md) for resuming at the next unfinished step, keeping earlier answers visible at review, and the goal gradient limit on progress displays.
- [Attention and action](../references/attention.md) for grouping review answers with their edit links and change blindness when the step list changes.
- [Feedback](../references/feedback.md) for control labels that name the outcome, waiting, premature success cues and endings.
- [Accessibility and ethics](../references/accessibility.md) for leaving and returning at each step, [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), [redundant entry](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html), [error prevention](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html) and [timing adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html).
- [Deceptive patterns](../references/deceptive-patterns.md) for costs that first appear at the last step and preselected consequential options inside a step.
- [Instrumentation](../references/instrumentation.md) for attempted, accepted, committed, rejected, unknown and reconciled events under one submission identity, with per-step exits and a stated denominator.
- [Evidence guide](../references/scientific-sources.md) for source types and transfer limits.
- Sibling playbooks: [forms](forms.md) for field rules inside a step, [onboarding](onboarding.md) for first-run setup with optional steps, [checkout](checkout.md) for a payment as the final step, [permissions and consent](permissions-and-consent.md) for consent as a step, [offline and sync](offline-and-sync.md) for drafts saved without a connection, [empty and error states](empty-and-error-states.md) for a step that fails to load, [mobile](mobile.md) for return after leaving the app, [enterprise ERP](enterprise-erp.md) for expert entry that a wizard may slow.
