# Field cases: Dates, time zones and stale state

Anonymized examples. These are checks to reuse, not evidence about another product.
[Full cases and evidence](https://github.com/pawelmamcarz/neuroscience-design/blob/v2.4.0/skills/neuroscience-design/examples/field-cases/time-and-stale-state.md)

### 1. Two near-simultaneous submissions could both take the same slot

- **Fix:** A unique index over active bookings per date and slot; a rejected insert returns a conflict response.
- **Check to reuse:** Given two simultaneous submissions for one free slot, when both resolve, then one is stored and the other sees a refreshed list without that slot.

### 2. A page left open acted on a booking state that had moved on

- **Fix:** The quick-action submit re-checks the status and answers with an "already handled" page.
- **Check to reuse:** Given a page rendered in state A and a record now in state B, when its action is submitted, then nothing changes, no message is sent and the person is told why.

### 3. Accept could confirm a revision the person had not seen

- **Fix:** The button sends the revision it was rendered with. The server refuses if it is no longer current. The client says the terms changed and refreshes to the new terms.
- **Check to reuse:** Given a terms page showing revision 1 and a newer revision 2 on the server, when **Accept terms** is pressed, then nothing is accepted and the page shows revision 2 with a notice.

### 4. The discount preview counted the day in UTC, the server in local time

- **Fix:** Each page that previews the discount now computes "today" in the business time zone, as the server and the banner do.
- **Check to reuse:** Given a clock just after local midnight on a day the discount changes, when the dialog opens, then the displayed amount equals the amount the server computes.

### 5. The sender's clock set the received time; generated text showed UTC hours

- **Fix:** The arrival time anchors on the mail server's timestamp. The sender header is accepted only inside a bounded window around it. One helper converts timestamps to local time before formatting.
- **Check to reuse:** Given a message with no date header, when it is imported, then its received time is the server arrival time. Given a time stored in UTC, when server code writes its hour into text, then the hour equals the one the page template shows.

### 6. A date range without a year was split across two years

- **Fix:** Two yearless dates are resolved as one window: the end rolls forward if it falls before the start, both roll if the whole window is past.
- **Check to reuse:** Given today falls inside a date range typed without a year, when the assistant parses it, then start is before end, both are in the current year, and the draft can be created.

### 7. Three places each computed "today" and the booking horizon

- **Fix:** The teaser scan starts from tomorrow, matching the form.
- **Check to reuse:** Given the slot the teaser advertises, when its link is followed, then the form allows that date and slot and the server accepts them.

### 8. A failed re-run left the previous results under the new input

- **Fix:** On failure the results section is hidden and the table and cards are emptied before the error is shown.
- **Check to reuse:** Given results from input A on screen, when a run on input B fails, then no result from A is visible beside the error.

### 9. The process stepper did not move after the action that advances it

- **Fix:** The server returns the steps actually passed and only those render as done. Each action invalidates the process query.
- **Check to reuse:** Given a record at step N, when each action that advances it is performed, then the stepper shows the new step without a reload.

### 10. The undo button pointed at an older change after a refresh

- **Fix:** The parent screen raises a data revision counter on every successful read and after every save. The undo component reloads its entry when the counter changes.
- **Check to reuse:** Given a change made in another tab, when **Refresh** is pressed here, then **Undo** refers to that newest change.

### 11. Back showed the checklist as it was before saving

- **Fix:** Every HTML page is served with a no-store directive. Caching of stylesheets and scripts is unchanged.
- **Check to reuse:** Given answers saved on a checklist page, when the person navigates away and presses Back, then the page shows the saved answers.

### 12. Returning visitors got new pages with the old stylesheet and script

- **Fix:** Stylesheets and scripts are revalidated on every request. A one-time version parameter on asset addresses escapes copies already cached as immutable. Fonts and images keep long caching.
- **Check to reuse:** Given a browser that loaded the previous release, when it opens a page after the new release, then it fetches the new stylesheet and script.
