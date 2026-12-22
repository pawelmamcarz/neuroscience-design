# Field cases: Dates, time zones and stale state

> Real fixes, anonymized. Each case is taken from a real change in a working codebase; where a defect was caught before release, the Evidence line says so. Systems, labels, data and wording are generalized so the source cannot be recognized. No number here is a measurement. Use the cases to recognize a defect and to choose a check, not as evidence that a fix works elsewhere.

These defects share one gap: the screen showed a moment that had already passed, or a day counted from the wrong clock or the wrong moment, so the person acted on one thing and the system on another. Read this when a rule depends on "today", when a page can stay open while the record changes, or when cached output can outlive the data. Cases are ordered by potential severity.

## Cases

### 1. Two near-simultaneous submissions could both take the same slot

- **System and surface:** booking system · public form with a time-slot picker
- **Before:** Availability was checked, then the booking was inserted with no constraint, so two submissions close together could both succeed.
- **Cause:** Check-then-insert with no uniqueness rule in the database.
- **Fix:** A unique index over active bookings per date and slot; a rejected insert returns a conflict response.
- **Second attempt:** The index made re-activating a cancelled booking fail with an unhandled server error; fixed in a follow-up change by catching it, hiding the action for cancelled rows and narrowing the error match. The form showed the server's slot-taken message but left the stale slot list on screen (inferred from the unchanged list code). A later change reloads the list on conflict and keeps the other entered data.
- **Evidence:** test added later. It stores the first booking and rejects a conflicting active one.
- **Severity if unfixed:** critical · two people could hold a confirmation for the same slot.
- **Check to reuse:** Given two simultaneous submissions for one free slot, when both resolve, then one is stored and the other sees a refreshed list without that slot.
- **See:** [forms](../../patterns/forms.md), [collaboration](../../patterns/collaboration.md), [empty and error states](../../patterns/empty-and-error-states.md)

### 2. A page left open acted on a booking state that had moved on

- **System and surface:** booking system · confirm or reject page opened from a notification link, and row actions in the operator panel
- **Before:** A quick-action page left open or resubmitted could change the status of a booking already decided. Operator tabs showing an old status could repeat a lifecycle action; the later test shows this could duplicate customer notifications.
- **Cause:** The write did not re-read the current status.
- **Fix:** The quick-action submit re-checks the status and answers with an "already handled" page.
- **Second attempt:** The operator panel kept the defect until a later change: each form carries the status it was rendered with, the update is conditional on it, and the operator is told the state changed.
- **Evidence:** test added later for the quick link; regression test added with the operator-panel fix.
- **Severity if unfixed:** critical · a status change, and in the operator panel its customer messages, could be repeated from an outdated screen.
- **Check to reuse:** Given a page rendered in state A and a record now in state B, when its action is submitted, then nothing changes, no message is sent and the person is told why.
- **See:** [collaboration](../../patterns/collaboration.md), [notifications](../../patterns/notifications.md)

### 3. Accept could confirm a revision the person had not seen

- **System and surface:** B2B workflow tool · order page with an **Accept terms** button
- **Before:** Inferred from the removed code: the accept request named no revision, so if the other party revised the terms while the page was open, the button accepted the latest revision, not the displayed terms.
- **Cause:** The server accepted whatever revision was current. The client sent nothing identifying what it had rendered.
- **Fix:** The button sends the revision it was rendered with. The server refuses if it is no longer current. The client says the terms changed and refreshes to the new terms.
- **Evidence:** regression test added with the fix. Unit tests cover the stale-revision outcome; no browser-level test.
- **Severity if unfixed:** critical · a binding acceptance could be recorded for terms the person never read.
- **Check to reuse:** Given a terms page showing revision 1 and a newer revision 2 on the server, when **Accept terms** is pressed, then nothing is accepted and the page shows revision 2 with a notice.
- **See:** [checkout](../../patterns/checkout.md), [collaboration](../../patterns/collaboration.md), [enterprise ERP](../../patterns/enterprise-erp.md)

### 4. The discount preview counted the day in UTC, the server in local time

- **System and surface:** online shop · purchase dialog with a date-limited discount
- **Before:** For a period after local midnight the dialog applied the previous day's rule, so the amount on the button could differ from the amount charged. After a promotion ended it still offered a discount the server rejected.
- **Cause:** The client took "today" from the UTC date. The server and the promotion banner used the business time zone.
- **Fix:** Each page that previews the discount now computes "today" in the business time zone, as the server and the banner do.
- **Evidence:** regression test added with the fix. It runs the real page functions under a fake clock against the server rule. A later, separate change moved another customer-facing date from the host time zone to the business time zone, with its own test.
- **Severity if unfixed:** high · a person could be charged an amount other than the one shown.
- **Check to reuse:** Given a clock just after local midnight on a day the discount changes, when the dialog opens, then the displayed amount equals the amount the server computes.
- **See:** [checkout](../../patterns/checkout.md), [deceptive patterns](../../references/deceptive-patterns.md)

### 5. The sender's clock set the received time; generated text showed UTC hours

- **System and surface:** back-office panel · records created from incoming email, with a response deadline; text written by server code
- **Before:** A message with no date header got a placeholder date from the distant past; a wrong sender clock could move the received time into the future or years back. Server code wrote hours into text in UTC while templates showed local time.
- **Cause:** A sender-supplied value was trusted as the arrival time. Server-side formatting bypassed the template layer's local-time conversion.
- **Fix:** The arrival time anchors on the mail server's timestamp. The sender header is accepted only inside a bounded window around it. One helper converts timestamps to local time before formatting.
- **Evidence:** regression test added with the fix, for both defects.
- **Severity if unfixed:** high · a deadline clock could start at a wrong moment.
- **Check to reuse:** Given a message with no date header, when it is imported, then its received time is the server arrival time. Given a time stored in UTC, when server code writes its hour into text, then the hour equals the one the page template shows.
- **See:** [enterprise ERP](../../patterns/enterprise-erp.md), [notifications](../../patterns/notifications.md)

### 6. A date range without a year was split across two years

- **System and surface:** B2B workflow tool · AI chat assistant that drafts a dated record from natural language
- **Before:** A range whose start had passed and whose end was still ahead got a start in next year and an end in this year. The draft then failed the start-before-end check and could not be created.
- **Cause:** Each yearless date was rolled forward on its own when it was not in the future.
- **Fix:** Two yearless dates are resolved as one window: the end rolls forward if it falls before the start, both roll if the whole window is past.
- **Evidence:** regression test added with the fix, covering a range that straddles today. The defect surfaced through a test that began failing on a particular date.
- **Severity if unfixed:** high · the task was blocked on certain days for correct input.
- **Check to reuse:** Given today falls inside a date range typed without a year, when the assistant parses it, then start is before end, both are in the current year, and the draft can be created.
- **See:** [AI interfaces](../../patterns/ai-interfaces.md), [human-AI interaction](../../references/human-ai-interaction.md), [forms](../../patterns/forms.md)

### 7. Three places each computed "today" and the booking horizon

- **System and surface:** scheduling form · promoted next-free-slot link and date picker
- **Before:** The teaser could advertise a slot today while the form's earliest date was tomorrow. The form derived its earliest date through a UTC conversion, so it could be off by a day around midnight.
- **Cause:** Teaser, form script and server validation each derived today and the horizon separately.
- **Fix:** The teaser scan starts from tomorrow, matching the form.
- **Second attempt:** A later change altered the rule in the form: today in the business time zone, same-day booking with passed hours hidden, earliest and latest date on the picker. The teaser still started from tomorrow. A third change made the teaser include today and the server enforce the same latest date.
- **Evidence:** test added later, with the third change. It asserts one horizon across booking channels.
- **Severity if unfixed:** medium · the advertised slot could not be selected; another slot could still be booked.
- **Check to reuse:** Given the slot the teaser advertises, when its link is followed, then the form allows that date and slot and the server accepts them.
- **See:** [forms](../../patterns/forms.md), [search and filtering](../../patterns/search-and-filtering.md)

### 8. A failed re-run left the previous results under the new input

- **System and surface:** reporting tool · batch analysis page where rows are pasted, analysed and shown as a table and cards
- **Before:** After one successful run, changing the input and running again with a failure showed the error message and kept the old table and cards. Inferred: the old results could be read as belonging to the new input.
- **Cause:** The error branch only set the status text. The results area was never cleared or hidden.
- **Fix:** On failure the results section is hidden and the table and cards are emptied before the error is shown.
- **Evidence:** no test in the change. The diff clears the results in the failure branch.
- **Severity if unfixed:** medium · results from other input could be read as current; a re-run recovers.
- **Check to reuse:** Given results from input A on screen, when a run on input B fails, then no result from A is visible beside the error.
- **See:** [empty and error states](../../patterns/empty-and-error-states.md), [feedback](../../references/feedback.md)

### 9. The process stepper did not move after the action that advances it

- **System and surface:** external-user portal back office · record page with a process stepper and a next-action line
- **Before:** Found in review: after an action the stepper and next action kept the old stage until reload. Every step before the current one was drawn as done, whether or not it had happened.
- **Cause:** The actions did not invalidate the cached process query. Done steps were derived from position, not from recorded facts.
- **Fix:** The server returns the steps actually passed and only those render as done. Each action invalidates the process query.
- **Second attempt:** One entry point was missed. A follow-up added the invalidation there.
- **Evidence:** regression test added with the fix for passed steps; the refresh after an action was not tested until the follow-up, which added a UI test that the stepper moves after the click.
- **Severity if unfixed:** medium · the person could repeat an action or trust a step that had not happened.
- **Check to reuse:** Given a record at step N, when each action that advances it is performed, then the stepper shows the new step without a reload.
- **See:** [dashboards](../../patterns/dashboards.md), [feedback](../../references/feedback.md), [wizards](../../patterns/wizards.md)

### 10. The undo button pointed at an older change after a refresh

- **System and surface:** back-office panel · record detail screen with an **Undo** button for the last schedule change
- **Before:** After **Refresh**, or a change made in another tab, the button could still offer to revert an older change, which the server refused, or it could miss the newest change.
- **Cause:** The component loaded its undo entry only when the record identifier changed, not when the record was re-read or saved.
- **Fix:** The parent screen raises a data revision counter on every successful read and after every save. The undo component reloads its entry when the counter changes.
- **Evidence:** no test in the change. The diff adds the revision to the reload condition. Found in review of the change that introduced the button.
- **Severity if unfixed:** medium · undo could fail or be missing for the latest change.
- **Check to reuse:** Given a change made in another tab, when **Refresh** is pressed here, then **Undo** refers to that newest change.
- **See:** [collaboration](../../patterns/collaboration.md), [data tables](../../patterns/data-tables.md)

### 11. Back showed the checklist as it was before saving

- **System and surface:** field app for mobile workers · server-rendered checklist pages on a tablet browser
- **Before:** Reported with the fix, not reproducible from the diff: after saving and moving on, pressing Back showed the old version of the checklist. Inferred: saved answers could look unsaved.
- **Cause:** Inferred: HTML responses carried no cache directive, so the browser restored the earlier copy of the page.
- **Fix:** Every HTML page is served with a no-store directive. Caching of stylesheets and scripts is unchanged.
- **Evidence:** regression test added with the fix. It asserts the header on an HTML page and its absence on a stylesheet. It does not exercise Back in a browser.
- **Severity if unfixed:** medium · the person could doubt a save and enter answers again.
- **Check to reuse:** Given answers saved on a checklist page, when the person navigates away and presses Back, then the page shows the saved answers.
- **See:** [mobile](../../patterns/mobile.md), [forms](../../patterns/forms.md), [feedback](../../references/feedback.md)

### 12. Returning visitors got new pages with the old stylesheet and script

- **System and surface:** marketing site · every page after a redesign release
- **Before:** Stated with the fix: returning browsers and the delivery network kept serving the old stylesheet and script against the new markup. Inferred: pages could render broken or mixed.
- **Cause:** Asset file names carried no version and were served with a long-lived immutable cache policy.
- **Fix:** Stylesheets and scripts are revalidated on every request. A one-time version parameter on asset addresses escapes copies already cached as immutable. Fonts and images keep long caching.
- **Evidence:** no test in the change. The diff changes the cache policy and the asset addresses. The token format was changed in a later release for an unrelated reason.
- **Severity if unfixed:** medium · pages could render wrongly for returning visitors until their cache was cleared.
- **Check to reuse:** Given a browser that loaded the previous release, when it opens a page after the new release, then it fetches the new stylesheet and script.
- **See:** [feedback](../../references/feedback.md)

### 13. "Tomorrow" counted from the day of upload

- **System and surface:** web panel · due dates proposed from relative date words in an entry that may be uploaded later
- **Before:** Inferred: an entry saying "tomorrow", uploaded two days after it was made, got a due date counted from the day it was processed.
- **Cause:** Inferred: relative date words were resolved against the server's processing day.
- **Fix:** The entry carries the time it was made. Relative dates are resolved from that day in local time; the day the server stored the entry is only a fallback.
- **Evidence:** regression test added with the fix. It processes an entry with an earlier capture time and asserts the due dates follow that day. The delayed upload itself is not exercised. The defect was caught before release.
- **Severity if unfixed:** medium · a wrong date could be confirmed unnoticed and the task done late; it can be corrected at confirmation.
- **Check to reuse:** Given an entry saying "tomorrow" made offline on day one, when it is uploaded and processed on day three, then the proposed due date is day two.
- **See:** [offline and sync](../../patterns/offline-and-sync.md), [forms](../../patterns/forms.md)

## What repeats

- Cases 4 and 7: one rule about "today" was computed in several places, and one of them used UTC. Case 5: hours were formatted in two layers and one of them skipped the local-time conversion.
- Cases 5 and 13: a time was taken from the wrong moment: the sender's clock instead of arrival (5), the processing day instead of the day the entry was made (13, inferred).
- Cases 2 and 3: the write trusted what the page showed at render time. The fix sent the rendered state with the action (case 2 in the operator panel, case 3 on the button) and the server refused a mismatch. Case 1: the database rule refused the second write.
- Cases 2 and 9: the first fix covered one surface or entry point and the same defect was closed on another in a later change.
- Cases 1 and 7: the first fix needed a follow-up, in case 1 for a failure the new rule caused and for the missing refresh on conflict, in case 7 because the rule itself was changed later.
- Cases 8, 9, 10, 11 and 12: output from an earlier state stayed visible after the state changed, because nothing cleared, reloaded or revalidated it.
- Cases 1 and 3: the server's refusal was paired with a refreshed view and a message naming what changed, in case 1 only in a later change.
