# Field cases: Validation and input handling

> Real fixes, anonymized. Each case is taken from a real change in a working codebase; where a defect was caught before release, the Evidence line says so. Systems, labels, data and wording are generalized so the source cannot be recognized. No number here is a measurement. Use the cases to recognize a defect and to choose a check, not as evidence that a fix works elsewhere.

In each case the system accepted, rewrote or rejected input in a way the person could not see: a value was corrected silently, a rule was shown but not enforced, a control submitted something other than what was on screen, or a check failed without saying how to recover. Read this when reviewing numeric fields, pickers, confirmations, bot-protection steps and any rule that exists in the interface and on the server separately.

## Cases

### 1. Blocking check shown but not enforced

- **System and surface:** B2B workflow tool · request workflow: submit, approve, fulfil
- **Before:** A request with no counterparty selected showed a blocking check, yet submit, approve and the final step all succeeded. **Approve** recorded a ready-made note saying the check had passed. After the final step, picking another counterparty put the record back to draft.
- **Cause:** The check was display-only, not re-run on the server. Actions had no allowed-state guard. The interface hardcoded the note.
- **Fix:** The server enforces state transitions and re-runs the check before approval and the final step. Finished requests reject changes.
- **Evidence:** regression test added with the fix. Covers refusal at approval and at the final step.
- **Severity if unfixed:** high · a request could be completed against a failed check, with a record saying it passed.
- **Check to reuse:** Given a request with a failing blocking check, when approve and the final step are called directly on the server, then both are refused and no approval note exists.
- **See:** [permissions and consent](../../patterns/permissions-and-consent.md), [feedback](../../references/feedback.md)

### 2. Search box changed which record the form would submit

- **System and surface:** back-office panel · create form with a search-filtered select
- **Before:** When the search excluded the selected value, the selection moved to the first visible option. A duplicate warning's confirmation tick stayed in effect.
- **Cause:** Selection was derived from the filtered list. Confirmation state was global.
- **Fix:** Selection resolves against the full list. Confirmation is keyed to the submitted record.
- **Second attempt:** The first fix still let typing change the selection.
- **Evidence:** regression test added with the fix. Both passes extended it.
- **Severity if unfixed:** high · a record could be created for the wrong entity.
- **Check to reuse:** Given a selected option, when a search that excludes it is typed, then the control still shows that option and submitting with the search active sends it; after the search is cleared the submitted value is still the original selection.
- **See:** [search and filtering](../../patterns/search-and-filtering.md), [cognition](../../references/cognition.md)

### 3. Minimum applied on every keystroke rewrote the typed amount

- **System and surface:** public self-service tool · amount field in a wizard step
- **Before:** Typing a multi-digit amount gave a different number. The first digit was raised to the field minimum, later digits were appended, and the field ended at the upper limit. The result used that limit.
- **Cause:** The state store clamped to both limits on each change. The minimum was not stated.
- **Fix:** While typing only the upper limit applies. Below the minimum **Next** is disabled and an inline alert states the minimum.
- **Evidence:** regression test added with the fix. Drives the change handler key by key.
- **Severity if unfixed:** high · a result for an amount the person never entered.
- **Check to reuse:** Given an empty numeric field with a minimum, when a valid value is typed one digit at a time, then the stored value equals the typed value after every key.
- **See:** [forms](../../patterns/forms.md), [feedback](../../references/feedback.md)

### 4. Hidden bot check blocked payment; the error said to reload

- **System and surface:** online shop · checkout with a bot-protection widget
- **Before:** When the widget asked for interaction, its box sat under the sticky pay button. Pay without a token got a rejection that said to refresh the page, which empties the form.
- **Cause:** Submit was allowed without a token. Inferred: the sticky button hid the challenge.
- **Fix:** A guard holds the submit, scrolls the challenge into view and submits once solved. The server message now says to complete the check and submit again, and that entered data is kept.
- **Evidence:** regression test added with the fix. Covers the held submit.
- **Severity if unfixed:** high · a buyer could be stopped at payment and lose the form.
- **Check to reuse:** Given a challenge that needs interaction, when pay is pressed without a token, then the challenge is visible, the form keeps its values, and solving it submits.
- **See:** [checkout](../../patterns/checkout.md), [accessibility](../../references/accessibility.md)

### 5. Old shared links opened with unconfirmed values

- **System and surface:** public self-service tool · opening a shared link created by an earlier version
- **Before:** Inferred: an old link could open with only some fields put up for confirmation.
- **Cause:** Inferred: migration checked only a subset of parameters. Shown by the diffs: blank input converted to zero, and the confirmation was a truthiness test.
- **Fix:** Migration fails closed. Every retained field is listed for confirmation. A value that cannot be carried over blocks calculation with a named error.
- **Second attempt:** The rewrite left the blank-input and truthiness holes; each got its own fix.
- **Evidence:** regression test added with the fix. All three changes carry tests.
- **Severity if unfixed:** high · a result could differ from what the link's author entered.
- **Check to reuse:** Given an old link with a blank numeric parameter, when it is opened, then no result is shown and the field is named as invalid.
- **See:** [forms](../../patterns/forms.md), [feedback](../../references/feedback.md)

### 6. Empty and out-of-range values silently replaced

- **System and surface:** public self-service tool · numeric fields feeding a live result
- **Before:** Clearing a field turned it into the field's lower limit. Out-of-range entries were limited without notice. The result kept updating.
- **Cause:** The state updater coerced every change to a number and clamped it.
- **Fix:** The raw value stays in state. While any field is invalid the result is replaced by a prompt to correct the invalid fields. A later change added non-blocking plausibility hints; counts stay whole numbers.
- **Evidence:** regression test added with the fix. Covers accepted zeros.
- **Severity if unfixed:** high · a figure from substituted inputs could be read as the person's own.
- **Check to reuse:** Given a valid form, when one numeric field is cleared, then the field shows an error, stays empty, and no result is displayed.
- **See:** [forms](../../patterns/forms.md), [cognition](../../references/cognition.md)

### 7. Bot-protection failure left forms failing silently

- **System and surface:** booking system · public forms with a bot-protection widget
- **Before:** If the widget failed to load, the loader returned silently. Inferred: buttons stayed enabled and the server rejected the submit without a usable reason.
- **Cause:** Silent early returns, no timeouts, a token reset that could race the submit handler.
- **Fix:** Submit stays disabled until protection is ready. Loading times out. On failure each form shows an alert with a phone contact.
- **Second attempt:** This change was the second pass: it repairs the earlier integration.
- **Evidence:** no test in the change. Earlier tests cover server-side verification only; nothing exercises the client fallback or the token reset.
- **Severity if unfixed:** high · every public form could be unusable, unexplained.
- **Check to reuse:** Given the widget script is blocked, when the form loads, then submit is disabled and a message names another way to complete the task.
- **See:** [empty and error states](../../patterns/empty-and-error-states.md), [accessibility](../../references/accessibility.md)

### 8. Optional identifier read as required

- **System and surface:** customer panel · account details form that must be complete before a payment
- **Before:** Nothing marked the registration identifier as optional. A failed external lookup showed as an error. Inferred: a person whose identifier is not found could read the error as blocking payment.
- **Cause:** The server never required the identifier; the interface implied it did.
- **Fix:** The label says optional. Not found is a non-blocking note.
- **Evidence:** regression test added with the fix. A person with no identifier reaches the payment step; a not-found lookup shows the non-blocking message and records no verification.
- **Severity if unfixed:** high · an acceptable customer could stop before paying.
- **Check to reuse:** Given a field the server does not require, when the form is submitted without it, then the task completes, the field is labelled optional, and no error-styled message about it appears.
- **See:** [forms](../../patterns/forms.md), [cognition](../../references/cognition.md)

### 9. Confirmation outlived the data it vouched for

- **System and surface:** public self-service tool · step where the person enters an externally obtained value and confirms it
- **Before:** After ticking, the person could change the value and the tick stayed valid. A value that applied to only part of what the other inputs describe needed no confirmation.
- **Cause:** The confirmation flag did not depend on the fields it covers.
- **Fix:** Editing the value or its source clears the confirmation. Partial scope needs its own.
- **Second attempt:** The first change still gave a partial value the same label as a full one.
- **Evidence:** regression test added with the fix. Asserts renewal after edits.
- **Severity if unfixed:** medium · a result could read as confirmed when it was not.
- **Check to reuse:** Given a ticked confirmation, when any field it covers is edited, then the confirmation is cleared and the result withheld until it is renewed.
- **See:** [permissions and consent](../../patterns/permissions-and-consent.md), [feedback](../../references/feedback.md)

### 10. One error at a time in a banner; a phone rule accepting junk

- **System and surface:** booking system · booking form and a signup form
- **Before:** Validation stopped at the first problem and wrote it to one unannounced alert box. The phone rule matched digits anywhere in the input, so over-long input passed.
- **Cause:** Early-return validation, unanchored pattern, no per-field error slots.
- **Fix:** All errors show beside their fields and focus goes to the first. The phone rule is anchored on client and server and the message states the format.
- **Second attempt:** The first pass kept the banner. Inline errors replaced it; the sibling form followed.
- **Evidence:** test added later. It rejects malformed phone input on the server; inline errors have no test.
- **Severity if unfixed:** medium · repeated submit cycles.
- **Check to reuse:** Given three invalid fields, when the form is submitted, then three messages appear beside their fields and focus is on the first.
- **See:** [forms](../../patterns/forms.md), [accessibility](../../references/accessibility.md)

### 11. Enter in a custom date field submitted the whole form

- **System and surface:** back-office panel · any form using the custom date and time picker
- **Before:** Inferred from the missing handler: typing a date and pressing Enter to accept it submitted the entire form.
- **Cause:** The picker handled Escape but not Enter, so the browser's implicit form submission fired.
- **Fix:** Enter in a picker-backed field is intercepted. With the picker open it commits the typed value, or closes the picker if unparsable.
- **Evidence:** regression test added with the fix. It only asserts the handler text exists in the source; it presses no key.
- **Severity if unfixed:** medium · a form could be sent before the person meant to send it.
- **Check to reuse:** Given a form whose other fields are all valid, when a date is typed in the date field and Enter is pressed, then the date is committed and no submit request is made.
- **See:** [forms](../../patterns/forms.md), [accessibility](../../references/accessibility.md)

### 12. Form offered with nothing left to enter

- **System and surface:** back-office panel · job detail, form for recording completed work against accepted quote lines
- **Before:** After every accepted line had its full quantity recorded, the form still appeared with a date field and no quantity lines. Any submission was invalid.
- **Cause:** Visibility depended on quote state and permission. Lines with nothing remaining were filtered out, but the form was not hidden when that list was empty.
- **Fix:** The form renders only when at least one line has quantity left. The history of recorded entries stays visible.
- **Evidence:** regression test added with the fix. With all quantities recorded, the history is shown and the entry form is absent.
- **Severity if unfixed:** low · a dead-end form; inferred: wasted attempts, no data damage.
- **Check to reuse:** Given a form whose fields are generated from remaining items, when no items remain, then the form is not rendered.
- **See:** [empty and error states](../../patterns/empty-and-error-states.md), [cognition](../../references/cognition.md)

### 13. Linked record missing from a shortened option list

- **System and surface:** back-office panel · review form with a pre-filled related record
- **Before:** Inferred: when the linked record fell outside the options the select loaded, or had been deactivated, it was not in the list. Saving without touching the field could drop or replace the link.
- **Cause:** Inferred: the options came from a limited, active-only query, and the current value was not added to them.
- **Fix:** The form holds the current value apart from the options and shows it by name, with a note when it is inactive. A search field replaces the select. Saving accepts the value already linked.
- **Evidence:** regression test added with the fix. The linked record is both inactive and past the earlier option limit: the page names it, and a save that sends it keeps the link. No browser is driven. Found before release, not reported from use.
- **Severity if unfixed:** high · a record could be saved with no link or the wrong one, unnoticed.
- **Check to reuse:** Given one form linked to a record past the option limit and one linked to an inactive record, when each is opened and saved untouched, then both links are unchanged and the inactive one is marked.
- **See:** [searchable selects](../../patterns/searchable-selects.md), [forms](../../patterns/forms.md)

## What repeats

- Cases 3, 5, 6: input was converted instead of rejected. A clamp or a number conversion produced a valid-looking value that the person did not enter.
- Cases 1, 8: the rule in the interface and the rule on the server disagreed: one was display-only, one was implied but did not exist. Case 3: the rule was applied on every key and never stated.
- Cases 2, 13: the submitted record depended on the options the control listed, so one missing from the list could be changed without the person choosing it. In case 13 that is inferred.
- Cases 2, 9: a confirmation stayed in effect after the thing it covered changed.
- Cases 4, 7: a third-party check stood between the person and submit, and its failure path gave no usable way forward.
- Cases 2, 5, 7, 9, 10: the first fix was partial or opened a new hole and needed another pass.
- Cases 7, 10, 11: the evidence is weaker than a behavioral test of the fixed path. Treat the check as still to be run.
