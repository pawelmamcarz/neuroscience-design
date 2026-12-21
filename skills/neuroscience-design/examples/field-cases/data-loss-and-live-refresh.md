# Field cases: Lost input and live refresh

Anonymized examples. These are checks to reuse, not evidence about another product.
[Full cases and evidence](https://github.com/pawelmamcarz/neuroscience-design/blob/v2.4.0/skills/neuroscience-design/examples/field-cases/data-loss-and-live-refresh.md)

### 1. A late reload replaced a typed value with the default, and the default was saved

- **Fix:** A per-form dirty flag, set on input, blocks prefill until a successful save or a new item pick.
- **Check to reuse:** Given a typed value and two overlapping reloads, when the last resolves, then the field and the saved record hold the typed value.

### 2. Saving one section sent a stale copy of the others

- **Fix:** Drafts per field; untouched fields come from the latest read. The save response is not cached.
- **Check to reuse:** Given field A changed elsewhere while B is edited here, when B is saved, then A keeps the newer value.

### 3. A partial settings save produced a version without the other sections

- **Fix:** On save, keys absent from the request are copied from the current version before validation. Every stored version is complete.
- **Check to reuse:** Given a document with sections A, B and C, when a request carrying only A is saved, then the new version contains B and C unchanged.

### 4. Several ticked permissions were stored as the last one only

- **Fix:** Parse the form collecting every value of a repeated name.
- **Check to reuse:** Given a form with checkboxes sharing one name, when two are ticked and submitted, then the stored record lists both.

### 5. Live panel refresh wiped a form in progress

- **Fix:** Before a quiet rebuild, field values, messages and the focused control are captured, then restored. The refresh is skipped while a file is attached, because a file input cannot be restored.
- **Check to reuse:** Given typed values and focus in the form, when a background refresh lands, then values, messages and focus are unchanged.

### 6. Attaching a file reset the unsaved values around it

- **Fix:** After upload only the affected cell is updated in place. No reload.
- **Check to reuse:** Given unsaved values in an open card, when a file is attached to one field, then the card stays open and the other values are unchanged.

### 7. Session expiry during a request form discarded the draft

- **Fix:** The draft is kept briefly in tab memory, scoped to the signed-in identity, and restored after sign-in. An unconfirmed save blocks the form behind a read-only **View existing requests** action; returning reuses the same attempt.
- **Check to reuse:** Given a filled form, when the session expires and the same person signs in again, then the draft is restored; a different identity sees none.

### 8. A multi-line document form kept its values only in the page

- **Fix:** The form binds to a per-user draft in tab storage, restored with a visible note. The attempt identifier stays stable across retries. An unconfirmed save shows a message that the data is kept and the same attempt can be sent again. A failed session check returns a retryable error, not a redirect.
- **Check to reuse:** Given several filled lines, when the session check fails once during submit, then the values remain and a retry sends the same attempt.

### 9. Opening the dashboard erased a setup draft still being edited

- **Fix:** The local draft is cleared only when its own status is not in progress.
- **Check to reuse:** Given an applied configuration and a second draft in progress, when the dashboard is opened, then the wizard resumes the second draft.

### 10. A one-click status button reset the form next to it

- **Fix:** The form keeps a baseline snapshot. On a newer revision it takes server values for the listed editable fields only where they are unchanged since the baseline.
- **Check to reuse:** Given an unsaved edit, when a quick action raises the record revision, then the edit remains and the status shows the new value.

### 11. A click outside a quick-add dialog discarded what was typed

- **Fix:** The backdrop is inert for dialogs marked to keep content. Escape with any non-empty text field asks for confirmation first. Applied to all quick-add dialogs through one shared handler.
- **Check to reuse:** Given a dialog with one field filled, when the person clicks outside, then the dialog stays open with the value intact; when they press Escape, then a confirmation appears and declining keeps the value.

### 12. A silent refresh took focus from the field being typed in

- **Fix:** The silent refresh has its own target. A newer change aborts the pending request and sends current state.
- **Check to reuse:** Given focus in a text field, when a background refresh completes, then the active element and scroll position are unchanged.

### 13. Controls accepted input before the page could keep it

- **Fix:** Controls stay disabled until a ready flag flips on the client.
- **Check to reuse:** Given scripts delayed after first paint, when the form is visible, then every control is disabled, and after release a typed value survives.

### 14. Editing any input removed the last result from view

- **Fix:** A second copy of the last result survives edits, pinned at the bottom of the workspace and marked as out of date, with **Recalculate** beside it. The primary result is still cleared, so exports never carry outdated figures.
- **Check to reuse:** Given a computed result, when one input changes, then the previous result stays visible, marked as out of date.
