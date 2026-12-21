# Field cases: Validation and input handling

Anonymized examples. These are checks to reuse, not evidence about another product.
[Full cases and evidence](https://github.com/pawelmamcarz/neuroscience-design/blob/v2.4.0/skills/neuroscience-design/examples/field-cases/validation-and-input.md)

### 1. Blocking check shown but not enforced

- **Fix:** The server enforces state transitions and re-runs the check before approval and the final step. Finished requests reject changes.
- **Check to reuse:** Given a request with a failing blocking check, when approve and the final step are called directly on the server, then both are refused and no approval note exists.

### 2. Search box changed which record the form would submit

- **Fix:** Selection resolves against the full list. Confirmation is keyed to the submitted record.
- **Check to reuse:** Given a selected option, when a search that excludes it is typed, then the control still shows that option and submitting with the search active sends it; after the search is cleared the submitted value is still the original selection.

### 3. Minimum applied on every keystroke rewrote the typed amount

- **Fix:** While typing only the upper limit applies. Below the minimum **Next** is disabled and an inline alert states the minimum.
- **Check to reuse:** Given an empty numeric field with a minimum, when a valid value is typed one digit at a time, then the stored value equals the typed value after every key.

### 4. Hidden bot check blocked payment; the error said to reload

- **Fix:** A guard holds the submit, scrolls the challenge into view and submits once solved. The server message now says to complete the check and submit again, and that entered data is kept.
- **Check to reuse:** Given a challenge that needs interaction, when pay is pressed without a token, then the challenge is visible, the form keeps its values, and solving it submits.

### 5. Old shared links opened with unconfirmed values

- **Fix:** Migration fails closed. Every retained field is listed for confirmation. A value that cannot be carried over blocks calculation with a named error.
- **Check to reuse:** Given an old link with a blank numeric parameter, when it is opened, then no result is shown and the field is named as invalid.

### 6. Empty and out-of-range values silently replaced

- **Fix:** The raw value stays in state. While any field is invalid the result is replaced by a prompt to correct the invalid fields. A later change added non-blocking plausibility hints; counts stay whole numbers.
- **Check to reuse:** Given a valid form, when one numeric field is cleared, then the field shows an error, stays empty, and no result is displayed.

### 7. Bot-protection failure left forms failing silently

- **Fix:** Submit stays disabled until protection is ready. Loading times out. On failure each form shows an alert with a phone contact.
- **Check to reuse:** Given the widget script is blocked, when the form loads, then submit is disabled and a message names another way to complete the task.

### 8. Optional identifier read as required

- **Fix:** The label says optional. Not found is a non-blocking note.
- **Check to reuse:** Given a field the server does not require, when the form is submitted without it, then the task completes, the field is labelled optional, and no error-styled message about it appears.

### 9. Confirmation outlived the data it vouched for

- **Fix:** Editing the value or its source clears the confirmation. Partial scope needs its own.
- **Check to reuse:** Given a ticked confirmation, when any field it covers is edited, then the confirmation is cleared and the result withheld until it is renewed.

### 10. One error at a time in a banner; a phone rule accepting junk

- **Fix:** All errors show beside their fields and focus goes to the first. The phone rule is anchored on client and server and the message states the format.
- **Check to reuse:** Given three invalid fields, when the form is submitted, then three messages appear beside their fields and focus is on the first.

### 11. Enter in a custom date field submitted the whole form

- **Fix:** Enter in a picker-backed field is intercepted. With the picker open it commits the typed value, or closes the picker if unparsable.
- **Check to reuse:** Given a form whose other fields are all valid, when a date is typed in the date field and Enter is pressed, then the date is committed and no submit request is made.

### 12. Form offered with nothing left to enter

- **Fix:** The form renders only when at least one line has quantity left. The history of recorded entries stays visible.
- **Check to reuse:** Given a form whose fields are generated from remaining items, when no items remain, then the form is not rendered.
