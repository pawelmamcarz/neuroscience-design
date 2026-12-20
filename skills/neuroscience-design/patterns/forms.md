# Forms

Covers entering, validating, correcting and submitting one record, from first field to a saved record that matches the review. Where the record spans steps, this playbook covers field rules and preserved values only. Load [wizards](wizards.md) for step order, progress, branching, edit from review and resume, [checkout](checkout.md) for payment commitment, [enterprise ERP](enterprise-erp.md) for repeated expert entry or batches, [data tables](data-tables.md) for editing cells in place, and [onboarding](onboarding.md) for first-run setup.

For long or growing lists of valid values, use [searchable selects](searchable-selects.md). Verify the ID submitted after filtering, cancellation and validation errors.

## States to design

| What the system knows | What the person sees | What to verify |
| --- | --- | --- |
| Values are being entered. Some fields depend on others. | Dependent fields grouped. Reused information shown as reused, with its origin. Cross-field comparisons visible together. | No value is asked twice in the same process, respecting the exceptions to [redundant entry](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html). Labels stay visible while typing. |
| A draft exists locally or on the server, or it does not. | A save status that names what is stored and where. No status when nothing is stored. | Reload and compare field by field. Shared devices show no previous person's draft. |
| Submit was activated. No response yet. | One acknowledged attempt with a stable activity label. Entered values remain readable. | A second activation sends no second request. The change is announced without moving focus. See [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). |
| The server rejected specific fields or a cross-field rule. | A linked error summary before the form. Inline errors in text, connected to their fields. Valid values untouched. | Focus reaches the summary or first error. Each link lands on its field. Error text names the fix, not only the fault. |
| The write may have been committed. The response was lost. | **Status unknown** with a control that checks this submission. No success cue, no blank form, no retry yet. | Checking finds the same record. Resubmitting cannot create a second record in the fixture ledger. |
| The session expired or the person left and returned. | Values restored where appropriate, with the next unfinished step. A plain note when something could not be kept. | Back and return keep step, values and scroll context. Sensitive fields follow the product's retention rule. |
| The record is committed. | A confirmation that restates the saved values and a way to view or correct them. | The saved record equals the review screen, including formatted, defaulted and hidden values. |

## Common failures

- **Wipe on error.** Potential high. A rejected submit returns the form with some or all values cleared, for example passwords, files or selects. People may re-enter everything and introduce new errors, or abandon. Re-render with the submitted values and clear only fields that cannot be kept, saying which.
- **Duplicate record on retry.** Potential critical where the record is consequential, otherwise high. A slow or lost response invites a second submit and two records appear. People may be unable to tell accepted from unknown. Bind each attempt to one identity that the server deduplicates, and show unknown status with a check of that submission. Disabling the button is not enough.
- **Unlocatable error.** Potential high. Errors appear only as color, as a toast that disappears, or far above a long form. People may miss the message or attach it to the wrong field, especially at narrow widths. Put text errors adjacent to and programmatically associated with each field, plus a linked summary before the form.
- **Premature validation.** Potential medium. A field shows an error while the person is still typing or before they reach it. People may read the error as a rejection and lose their place in entry. Validate when the field is left or on submit, and clear the error once the value passes.
- **Hidden dependency.** Potential medium. Changing one field silently clears, disables or revalues another outside the visible area. The change may go unnoticed and the saved record may differ from intent. Keep dependents adjacent, state the change in text and show the old and new value.
- **Review mismatch.** Potential critical where the stored record cannot be corrected, otherwise high. The review step or confirmation shows values that differ from the stored record after trimming, rounding, defaults or timezone conversion. People may approve one thing and save another. Render review and confirmation from the same normalized values the server will store.
- **Back discards the step.** Potential high. Browser Back or an in-form Back resets the current or earlier step. People may avoid correcting earlier answers or lose work when they try. Persist each step on leaving it and restore on return.
- **Format guessing.** Potential medium. Required format, units or optionality appear only in a placeholder or only after rejection. People may meet avoidable rejections and repeat attempts. Use a persistent label and hint, accept common input variants, and mark required or optional the same way on every field.

## Probes

Run on an isolated fixture with synthetic records and a fixture ledger. The [runner](../scripts/README.md) covers one local POST with optional steps before it, Back and reload checks, a narrow touch viewport and forced colors. Steps may send only same-origin GETs. Branching, several writes, server-saved drafts or server validation per step need app-specific setup. Give the rest as manual steps and mark unexecuted probes.

1. Complete the form with valid data. Record the values entered, the review values and the stored record. Count mismatched fields and values asked more than once.
2. Enter one invalid value among valid ones and submit. Count fields that lost their value. Record where focus lands and whether the summary link reaches the field.
3. Trigger a cross-field rule, such as an end date before a start date. Record which field carries the error and whether both values stay visible together.
4. Correct the value and resubmit. Record whether stale errors clear, the time from rejection to a committed record and the attempts needed.
5. Activate submit twice in quick succession. Count requests sent and records written.
6. Delay the response. Record what the screen states has happened, whether values stay readable and any additional activations.
7. Commit the write and drop the response. Reload. Record the status shown, then resubmit and count records in the fixture ledger.
8. Go Back from a later step and from the confirmation. Record surviving values, the step shown and whether a resubmission prompt appears.
9. Leave mid-form, switch tasks and return. Then let the fixture session expire. Record what is restored and what the person is told.
10. Complete the task by keyboard only: Tab, Shift+Tab, select and date controls, error links, submit. Record focus order breaks and focus hidden under sticky surfaces.
11. Screen reader pass on required state, inline errors, the summary and the pending and final status. Record what is announced and how often. A person must judge whether it is understandable.
12. Repeat the error probe at narrow width, at zoom, with reduced motion and with color removed. Record errors that detach from their fields or depend on color or animation alone.
13. Use browser autofill and paste. Record fields that reject, reformat or lose the value.

## Acceptance checks

- Given a form with one invalid field among valid ones, when it is submitted, then every valid value is preserved, the error is stated in text and associated with its field, and focus moves to the summary or that field.
- Given an error summary, when a summary link is activated, then focus lands on the named field and its inline error is exposed to assistive technology.
- Given a pending submit, when submit is activated again by pointer or keyboard, then exactly one request is sent and exactly one record exists in the fixture ledger.
- Given a committed write whose response was lost, when the page is reloaded, then the page shows that submission as committed, or as unknown with a check that resolves to the same record, and a resubmission leaves exactly one record in the fixture ledger.
- Given completed earlier steps, when the person goes Back and returns, then all previously entered values and the current step are restored without re-entry.
- Given a confirmed submission, when the stored record is read back, then every field equals the value shown on the review step.

## Limits and counterexamples

- Grouping, progressive disclosure and inline help can slow trained operators who rely on stable field order, direct entry and keyboard rhythm. Observe repeated entry before restructuring. See [enterprise ERP](enterprise-erp.md).
- Preserving and prefilling values conflicts with privacy on shared devices and with rules for credentials, payment details and some regulated fields. Restore only where appropriate and check sign-out and draft isolation.
- Regulated flows may require re-entry, explicit re-confirmation or a fixed question order. A required repetition is not a finding. Record the requirement and its source.
- Platform controls for dates, selects and autofill differ. A custom control that looks consistent can remove familiar keyboard and assistive behavior. An error summary that takes focus adds a step on a short form with a single error. Validation on leaving a field comes too late for constraints that need feedback during entry, such as a character limit. Decide timing per field and test it.
- A screenshot supports layout and wording findings only. Code can suggest validation timing and focus handling but cannot show what is announced, what survives a real reload, or whether the server deduplicates. Automated checks cannot establish accessibility or that errors are understandable. There is no universal field count or step limit. Compare error rate, completion, repeated entry and correction time on like tasks before speed.

## Related

- [Cognition](../references/cognition.md) for working memory, recognition and resuming after interruption.
- [Attention and action](../references/attention.md) for grouping labels, controls and errors.
- [Feedback](../references/feedback.md) for acknowledgement, waiting and endings.
- [Accessibility and ethics](../references/accessibility.md) for error identification, focus, [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) and [redundant entry](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html).
- [Deceptive patterns](../references/deceptive-patterns.md) for preselected consequential options and asymmetric accept and decline.
- [Instrumentation](../references/instrumentation.md) for attempted, accepted, committed, rejected, unknown and reconciled events under one attempt identity.
- [Evidence guide](../references/scientific-sources.md) for source types and transfer limits.
- Sibling playbooks: [wizards](wizards.md) for step order, branching, review and resume, [checkout](checkout.md) for payment commitment, [onboarding](onboarding.md) for first-run setup, [enterprise ERP](enterprise-erp.md) for repeated expert entry and batches, [data tables](data-tables.md) for editing cells in place, [settings](settings.md) for preferences saved one at a time, [offline and sync](offline-and-sync.md) for drafts and submissions made without a connection, [mobile](mobile.md) for on-screen keyboards and touch, [voice and conversational](voice-and-conversational.md) for values given by speech, [AI interfaces](ai-interfaces.md) for generated or suggested values.
- Field cases, real fixes anonymized: [validation and input](../examples/field-cases/validation-and-input.md), [lost input and live refresh](../examples/field-cases/data-loss-and-live-refresh.md), [lost responses and double submit](../examples/field-cases/lost-response-and-double-submit.md). Reuse the checks, not the cases as evidence.

Reveal invalid optional fields on submission and preserve drafts when closing sections. See [progressive disclosure](progressive-disclosure.md).
