# Field cases: Lost input and live refresh

> Real fixes, anonymized. Each case is taken from a real change in a working codebase; where a defect was caught before release, the Evidence line says so. Systems, labels, data and wording are generalized so the source cannot be recognized. No number here is a measurement. Use the cases to recognize a defect and to choose a check, not as evidence that a fix works elsewhere.

These defects share one gap: something other than the person replaced what they had entered or were looking at. A background reload, a sibling action, a dismissed dialog, a session check or a partial save wrote over values that were typed but not stored. Read this when a screen refreshes itself, holds several forms, or keeps entered values only in the page.

## Cases

### 1. A late reload replaced a typed value with the default, and the default was saved

- **System and surface:** back-office panel · evaluation form with a computed default value
- **Before:** Seen in an end-to-end run: a later reload replaced a typed value with the default, and **Save** stored it without warning.
- **Cause:** Loads of the same panel could overlap (the reload after save is one; Inferred: tab activation and address change are others). Each re-applied the default.
- **Fix:** A per-form dirty flag, set on input, blocks prefill until a successful save or a new item pick.
- **Second attempt:** The first fix only dropped stale loads. The newest load still overwrote the field.
- **Evidence:** regression test added with the fix. An existing end-to-end path now types a value, waits until the field still holds it, saves and reloads. It does not force overlapping loads.
- **Severity if unfixed:** high · a value the person did not enter could be stored as their decision; correctable only if noticed.
- **Check to reuse:** Given a typed value and two overlapping reloads, when the last resolves, then the field and the saved record hold the typed value.
- **See:** [forms](../../patterns/forms.md), [collaboration](../../patterns/collaboration.md)

### 2. Saving one section sent a stale copy of the others

- **System and surface:** back-office panel · record card with several separately saved forms
- **Before:** Saving one field sent an old snapshot of the others, so a value changed meanwhile by someone else was overwritten.
- **Cause:** Form state was a whole-record snapshot. The save response was cached while a read was in flight. Saves were not serialized.
- **Fix:** Drafts per field; untouched fields come from the latest read. The save response is not cached.
- **Second attempt:** Cancelling reads before a save was replaced by one save at a time with the card locked. A third change kept the lock after a failed refresh and made **Retry** read only.
- **Evidence:** regression test added with the fix. A stateful fake server covers reversed responses, a late read, a foreign edit and a failed refresh.
- **Severity if unfixed:** critical · another person's newer change could be overwritten without notice.
- **Check to reuse:** Given field A changed elsewhere while B is edited here, when B is saved, then A keeps the newer value.
- **See:** [collaboration](../../patterns/collaboration.md), [offline and sync](../../patterns/offline-and-sync.md)

### 3. A partial settings save produced a version without the other sections

- **System and surface:** back-office panel · settings in several sections, stored as one versioned document
- **Before:** A form that edits one section sent only its own keys. Read from the prior code: the save was accepted and the new version was stored without the other sections; a request lacking the one mandatory section was rejected instead.
- **Cause:** Each save built a whole new version from the request body.
- **Fix:** On save, keys absent from the request are copied from the current version before validation. Every stored version is complete.
- **Evidence:** regression test added with the fix. An API test saves one section and asserts two other sections are unchanged.
- **Severity if unfixed:** high · stored configuration could lose sections on an unrelated save; Inferred: earlier versions remain readable, so recovery is possible but manual.
- **Check to reuse:** Given a document with sections A, B and C, when a request carrying only A is saved, then the new version contains B and C unchanged.
- **See:** [settings](../../patterns/settings.md), [forms](../../patterns/forms.md)

### 4. Several ticked permissions were stored as the last one only

- **System and surface:** customer panel · form that creates an access key with permission checkboxes
- **Before:** Ticking two permissions created a key holding only the second. The form accepted the input and showed no error.
- **Cause:** The server-side form parser kept the last value when several fields shared one name, unless told to collect all of them.
- **Fix:** Parse the form collecting every value of a repeated name.
- **Evidence:** regression test added with the fix. Creates keys with two, three and one permission and compares the stored set; an empty selection is refused.
- **Severity if unfixed:** high · the stored permissions differed from the selection without any signal. Inferred: the gap could surface only when a later call was refused.
- **Check to reuse:** Given a form with checkboxes sharing one name, when two are ticked and submitted, then the stored record lists both.
- **See:** [forms](../../patterns/forms.md), [permissions and consent](../../patterns/permissions-and-consent.md)

### 5. Live panel refresh wiped a form in progress

- **System and surface:** B2B workflow tool · detail panel with an entry form and a list that refreshes itself
- **Before:** Inferred from the fix and its comment: each periodic refresh rebuilt the whole panel, clearing typed values, inline messages and keyboard focus. Found right after a change that made the form keyboard-usable.
- **Cause:** Polling replaced the panel markup wholesale, keeping no field state.
- **Fix:** Before a quiet rebuild, field values, messages and the focused control are captured, then restored. The refresh is skipped while a file is attached, because a file input cannot be restored.
- **Evidence:** regression test added with the fix. A browser test fills two fields, waits through a refresh and asserts values and focus.
- **Severity if unfixed:** high · a person, above all one using the keyboard, could be unable to finish an entry while the panel keeps refreshing.
- **Check to reuse:** Given typed values and focus in the form, when a background refresh lands, then values, messages and focus are unchanged.
- **See:** [forms](../../patterns/forms.md), [accessibility and ethics](../../references/accessibility.md)

### 6. Attaching a file reset the unsaved values around it

- **System and surface:** external-user portal · expandable cards with fields and per-field attachments
- **Before:** After a file was attached, the open card collapsed and unsaved input was gone.
- **Cause:** The upload success handler fetched and rebuilt the whole section. There was no local draft.
- **Fix:** After upload only the affected cell is updated in place. No reload.
- **Second attempt:** The first fix covered one form. A later review found the same reload in two sibling forms, and that saving one card could reset another. Closed with a reload scoped to one card, dirty tracking per card and a confirmation before leaving.
- **Evidence:** test added later. None in the first change; the second adds script tests for per-card dirty tracking and file selection.
- **Severity if unfixed:** high · a long set of values could need re-entry after each attachment.
- **Check to reuse:** Given unsaved values in an open card, when a file is attached to one field, then the card stays open and the other values are unchanged.
- **See:** [forms](../../patterns/forms.md)

### 7. Session expiry during a request form discarded the draft

- **System and surface:** online shop · customer form for a new support request tied to an order
- **Before:** Read from the removed code: on an expired session the form only ended the session, unmounting the text and selected items.
- **Cause:** Form state lived only in a component removed by the sign-in gate. An unconfirmed save had no state of its own.
- **Fix:** The draft is kept briefly in tab memory, scoped to the signed-in identity, and restored after sign-in. An unconfirmed save blocks the form behind a read-only **View existing requests** action; returning reuses the same attempt.
- **Evidence:** regression test added with the fix. Unit tests cover draft scope, single-use restore and attempt reuse; an end-to-end recovery spec was added.
- **Severity if unfixed:** high · the whole request could need re-entry after signing in again.
- **Check to reuse:** Given a filled form, when the session expires and the same person signs in again, then the draft is restored; a different identity sees none.
- **See:** [forms](../../patterns/forms.md), [empty and error states](../../patterns/empty-and-error-states.md)

### 8. A multi-line document form kept its values only in the page

- **System and surface:** back-office panel · form that issues a document with several lines
- **Before:** Inferred from the removed markup: fields had static defaults and no bound state, so a reload, an unconfirmed save or a failed session check left nothing to restore.
- **Cause:** No draft state. A storage error during the session check was treated as signed out.
- **Fix:** The form binds to a per-user draft in tab storage, restored with a visible note. The attempt identifier stays stable across retries. An unconfirmed save shows a message that the data is kept and the same attempt can be sent again. A failed session check returns a retryable error, not a redirect.
- **Evidence:** regression test added with the fix. Covers draft restore rules, the request hook and the document service.
- **Severity if unfixed:** high · all lines could need re-entry after a transient failure.
- **Check to reuse:** Given several filled lines, when the session check fails once during submit, then the values remain and a retry sends the same attempt.
- **See:** [forms](../../patterns/forms.md), [enterprise ERP](../../patterns/enterprise-erp.md)

### 9. Opening the dashboard erased a setup draft still being edited

- **System and surface:** customer panel · dashboard setup card and a setup wizard with a locally stored draft
- **Before:** After one configuration was applied on the server, each dashboard visit cleared the wizard draft kept in the browser. A new draft begun later was lost the next time the dashboard loaded.
- **Cause:** A cleanup step reset the local draft whenever the server copy was applied. It did not check whether the local draft was a new one in progress.
- **Fix:** The local draft is cleared only when its own status is not in progress.
- **Evidence:** no test in the change. The diff adds the status guard; the scenario is stated in the change description.
- **Severity if unfixed:** high · a multi-step draft could vanish after visiting another page.
- **Check to reuse:** Given an applied configuration and a second draft in progress, when the dashboard is opened, then the wizard resumes the second draft.
- **See:** [wizards](../../patterns/wizards.md), [onboarding](../../patterns/onboarding.md)

### 10. A one-click status button reset the form next to it

- **System and surface:** back-office panel · detail page with quick status buttons beside an editable form
- **Before:** Inferred from the removed code: after a quick action the form took every field from the new server snapshot, replacing unsaved edits. Only the draft note survived.
- **Cause:** On a new revision the form state was replaced wholesale, keeping one field.
- **Fix:** The form keeps a baseline snapshot. On a newer revision it takes server values for the listed editable fields only where they are unchanged since the baseline.
- **Second attempt:** The first version, shipped with the quick actions, deliberately kept the note only.
- **Evidence:** regression test added with the fix. Changes one field, applies a newer snapshot and asserts the status updates while the edit remains.
- **Severity if unfixed:** medium · a few fields could need re-entry; Inferred: nothing wrong is stored.
- **Check to reuse:** Given an unsaved edit, when a quick action raises the record revision, then the edit remains and the status shows the new value.
- **See:** [forms](../../patterns/forms.md), [collaboration](../../patterns/collaboration.md)

### 11. A click outside a quick-add dialog discarded what was typed

- **System and surface:** back-office panel · quick-add dialogs opened from inside other forms
- **Before:** Clicking outside the dialog closed it and discarded the entered values. Escape did the same without asking.
- **Cause:** The backdrop was the submit button of a form that closes the dialog. Cancel had no check for entered data.
- **Fix:** The backdrop is inert for dialogs marked to keep content. Escape with any non-empty text field asks for confirmation first. Applied to all quick-add dialogs through one shared handler.
- **Evidence:** regression test added with the fix. It reads the templates and asserts the closing backdrop is gone and the handler is loaded; no browser run.
- **Severity if unfixed:** medium · a short form could need retyping after a stray click.
- **Check to reuse:** Given a dialog with one field filled, when the person clicks outside, then the dialog stays open with the value intact; when they press Escape, then a confirmation appears and declining keeps the value.
- **See:** [forms](../../patterns/forms.md), [attention and action](../../references/attention.md)

### 12. A silent refresh took focus from the field being typed in

- **System and surface:** back-office panel · record card with a silent partial refresh
- **Before:** While a note was typed, a silent refresh moved focus to a status message. The page jumped to the top. In a sibling form, a selection made right after another change was undone without trace.
- **Cause:** The no-swap request inherited the parent form's target, so the after-update hook ran its focus logic. The second change was queued on an element that the first response replaced, and was dropped.
- **Fix:** The silent refresh has its own target. A newer change aborts the pending request and sends current state.
- **Evidence:** regression test added with the fix. A browser test, stated as failing before the change, plus two view tests.
- **Severity if unfixed:** medium · typing could be interrupted and a selection could revert silently; both recoverable.
- **Check to reuse:** Given focus in a text field, when a background refresh completes, then the active element and scroll position are unchanged.
- **See:** [accessibility and ethics](../../references/accessibility.md), [feedback](../../references/feedback.md)

### 13. Controls accepted input before the page could keep it

- **System and surface:** public site · server-rendered forms before the client script attaches
- **Before:** Inferred from the fix and its comments: fields accepted typing and clicks before handlers were attached. Values entered then could be erased when client state took over, or the submit was not handled.
- **Cause:** Server-rendered controls were live before the client could hold their state.
- **Fix:** Controls stay disabled until a ready flag flips on the client.
- **Second attempt:** The guard was added to one form, then to others in two later changes.
- **Evidence:** regression test added with the fix. End-to-end tests hold back the scripts, assert the controls are disabled, release them and check that typed input takes effect; a later one also submits.
- **Severity if unfixed:** medium · early input could need retyping; Inferred: the window is longer when scripts load slowly.
- **Check to reuse:** Given scripts delayed after first paint, when the form is visible, then every control is disabled, and after release a typed value survives.
- **See:** [forms](../../patterns/forms.md), [mobile](../../patterns/mobile.md)

### 14. Editing any input removed the last result from view

- **System and surface:** public self-service tool · multi-stage workspace with a result stage
- **Before:** Any edit to the inputs blanked the computed result. Comparing two variants meant recomputing and finding the result again, with the earlier one gone.
- **Cause:** One state field held the result and was cleared on every edit.
- **Fix:** A second copy of the last result survives edits, pinned at the bottom of the workspace and marked as out of date, with **Recalculate** beside it. The primary result is still cleared, so exports never carry outdated figures.
- **Second attempt:** The pinned copy first linked to the result by in-page anchor. An action that opens the result stage and moves focus replaced it.
- **Evidence:** regression test added with the fix. The change shipped as a feature; tests cover the pinned result and the guided flow.
- **Severity if unfixed:** medium · comparison could take extra steps; nothing entered is lost.
- **Check to reuse:** Given a computed result, when one input changes, then the previous result stays visible, marked as out of date.
- **See:** [wizards](../../patterns/wizards.md), [cognition](../../references/cognition.md)

## What repeats

- Cases 1, 5, 6, 10: a reload replaced the form or panel with server state. Fixes differed: track edited fields and refresh the rest (1, 10), capture and restore values around the rebuild (5), drop the reload and update one cell (6). Case 2 is the reverse: a save sent the page's stale copy over newer server state. In 5 and 12 the refresh also moved or dropped keyboard focus; in 12 typed values were intact.
- Cases 1, 2: the first fix discarded stale or cancelled responses and was changed in a follow-up. In 1 the newest load still overwrote the field until a dirty flag was added; in 2 cancelling was replaced by one save at a time with the card locked.
- Cases 6, 13: the guard went onto one form first and the same defect was found on sibling forms later.
- Cases 7, 8, 9: the draft lived in one place only (a component, the page, local storage) and an unrelated event removed it: session expiry (7), a failed session check or unconfirmed save (8), a visit to another page (9).
- Cases 3, 4: the loss happened on the server. In 3 a partial request replaced the whole document; in 4 the parser kept one of several repeated values. Nothing on screen showed it.
- Cases 6, 9, 11: the user-visible behavior is not exercised in a browser (9 has no test, 11 reads templates, 6 tests the tracking helper only), so a manual check is still owed.
