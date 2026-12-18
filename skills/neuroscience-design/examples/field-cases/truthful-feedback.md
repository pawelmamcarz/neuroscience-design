# Field cases: Feedback that tells the truth

> Real fixes, anonymized. Each case is taken from a real change in a working codebase; where a defect was caught before release, the Evidence line says so. Systems, labels, data and wording are generalized so the source cannot be recognized. No number here is a measurement. Use the cases to recognize a defect and to choose a check, not as evidence that a fix works elsewhere.

In each case the interface stated something the system did not know or that was no longer true: sent, saved, handed over, ready, unavailable, refreshing, a count. Nothing crashed, so nobody saw an error. Read this when reviewing confirmations, status labels, counters and any copy that describes the result of an asynchronous or third-party step.

## Cases

### 1. Result page said sent and offered another send on an unknown outcome

- **System and surface:** notification service · result page after sending messages
- **Before:** The heading said sent for messages only accepted or queued. With an unknown outcome the primary action was still **New message**.
- **Cause:** Accepted, queued, scheduled and unknown shared one success label. The primary action ignored the outcome.
- **Fix:** An unknown outcome gets its own heading, a note to check the history, and no **New message**.
- **Second attempt:** Accepted messages still read as sent. A later pass reworded the heading, added a line that final confirmation is pending, and made **View status** primary.
- **Evidence:** test added later. The second pass updates a test for the reworded heading and status action; the unknown-outcome branch has no test.
- **Severity if unfixed:** critical · an unknown outcome could prompt a duplicate send.
- **Check to reuse:** Given a send with an unknown outcome, when the result page renders, then no heading claims delivery and no action starts a new send.
- **See:** [notifications](../../patterns/notifications.md), [feedback](../../references/feedback.md)

### 2. Order list gave staff no basis to decide on a handover

- **System and surface:** back-office panel · read-only list of shop orders awaiting handover
- **Before:** The list showed order status and payment status. It did not say whether an order may be handed over.
- **Cause:** Handover depends on payment, order state and handover evidence together. The list left the combination to the reader. Unrecognized upstream values had no defined display.
- **Fix:** One instruction per row, derived from all facts: withhold until paid, paid but readiness unconfirmed, needs manual verification, ready, already handed over. Ready and handed over show as confirmed only when every fact agrees. Unrecognized values mean verify first.
- **Evidence:** regression test added with the fix. Covers an unpaid order and unknown evidence on a handed-over row.
- **Severity if unfixed:** critical · staff could hand over an unpaid order or issue one order twice.
- **Check to reuse:** Given a row that looks handed over with unrecognized handover evidence, when the list renders, then the row says verify and shows no confirmed state.
- **See:** [data tables](../../patterns/data-tables.md), [feedback](../../references/feedback.md)

### 3. Paid-but-not-ready notice could never appear

- **System and surface:** online shop · order page, paid-but-not-ready state and retry after failed payment
- **Before:** A paying customer kept seeing the preparing state; the notice meant to replace it after a waiting period never showed. After a failed payment, **Pay again** did not renew the item's hold.
- **Cause:** The period ran from a timestamp every background retry overwrote. The retry path skipped checks the checkout had.
- **Fix:** Measure from a marker written once at the first failure. The retry retakes its hold and passes the checkout's gate.
- **Second attempt:** The notice shipped one change earlier, with a page test, and never fired.
- **Evidence:** regression test added with the fix. The condition became a pure function with its own test.
- **Severity if unfixed:** high · a paying customer could wait with no way forward.
- **Check to reuse:** Given a paid order whose preparation keeps failing, when the waiting period passes, then the escalation notice shows a contact route.
- **See:** [checkout](../../patterns/checkout.md), [feedback](../../references/feedback.md)

### 4. Outbox marked messages as sent when nothing left the system

- **System and surface:** external-user portal · staff outbox list with **Resend**
- **Before:** With no mail-provider key configured the send was skipped, yet the message was stamped as sent. **Resend** always returned the same confirmation.
- **Cause:** The sent timestamp was set after an optional send. The retry confirmation was a constant.
- **Fix:** Sent is recorded only after the mail provider accepts the message. A missing key gives a queued, not sent state with the reason. Transient errors are retried. **Resend** reports sent or failed from the stored result.
- **Evidence:** regression test added with the fix. A message without a key is not marked sent and the retry reports failure.
- **Severity if unfixed:** high · staff could believe invitations and access codes had gone out when none had.
- **Check to reuse:** Given no mail-provider key, when a message is queued and resent, then its row never shows sent and the retry reports failure.
- **See:** [notifications](../../patterns/notifications.md), [feedback](../../references/feedback.md)

### 5. Login-link page confirmed the mail whatever the server answered

- **System and surface:** back-office panel · passwordless login page
- **Before:** The page said the mail was sent even when the server said it was not. The stated link validity was far too long.
- **Cause:** Success was set on any successful response without reading the sent flag. The validity was hard-coded.
- **Fix:** A not-sent answer is an error with **Send again**. The validity is corrected. Status blocks are announced; the label is bound to the field.
- **Second attempt:** Not a failure of this fix. The same defect class later turned up on another login page, fixed there with a browser test.
- **Evidence:** no test in the change. The diff adds the flag check and corrected copy.
- **Severity if unfixed:** high · a person could wait for a mail that was never sent.
- **Check to reuse:** Given the server answers accepted but not sent, when an address is submitted, then an error with a retry shows and no confirmation.
- **See:** [account recovery](../../patterns/account-recovery.md), [accessibility](../../references/accessibility.md)

### 6. Success screen said reserved while the request awaited confirmation

- **System and surface:** booking system · success screen, confirmation mails
- **Before:** The heading said the slot was reserved, though the body mentioned a call. No address or route if nobody confirmed. A failed operator notice aborted the customer's mail.
- **Cause:** The heading ignored the booking's real state. Both mails shared one error path.
- **Fix:** The heading says the request awaits confirmation and gives the address and contact links. Each mail handles its own errors and has a deliverable reply address.
- **Second attempt:** The mail split came first; mail could still drop after the response returned, so a following change keeps the send alive. The screen copy changed later.
- **Evidence:** no test in the change. The diffs show all three.
- **Severity if unfixed:** high · a customer could arrive for an unconfirmed slot.
- **Check to reuse:** Given a booking needing approval, when the form is submitted, then the screen names the pending state and a contact route, never reserved.
- **See:** [forms](../../patterns/forms.md), [feedback](../../references/feedback.md)

### 7. Confirmation said handed over when the report was only stored on the phone

- **System and surface:** field app for mobile workers · dialog and message after interrupting a job
- **Before:** After confirming, the worker was told the job had already passed to the office. Offline, an added sentence said the report would go out later. The report had only been written to the local queue.
- **Cause:** The copy described the end result of an offline-capable action at the local write.
- **Fix:** Dialog and message describe a report saved locally and not yet delivered, and point to the screen showing its delivery status.
- **Evidence:** regression test added with the fix. The existing interruption test was updated to assert the new wording and the absence of the old claim.
- **Severity if unfixed:** high · the worker could leave a job believing someone had taken it over.
- **Check to reuse:** Given no connection, when the worker confirms the interruption, then the message says stored on the device and claims no delivery.
- **See:** [offline and sync](../../patterns/offline-and-sync.md), [feedback](../../references/feedback.md)

### 8. App showed the worker as available while the server discarded the position

- **System and surface:** field app for mobile workers · availability status card
- **Before:** The server accepted the periodic signal but skipped a location reading that was too inaccurate or too old. The app cleared its missing-position warning on any successful response and waited the full idle interval before sending again.
- **Cause:** The client ignored the response field saying whether the position was stored.
- **Fix:** The client reads the field, shows the warning and retries after the short interval used for failures.
- **Evidence:** regression test added with the fix. Asserts the warning, the short retry, and that a stored position clears the warning.
- **Severity if unfixed:** high · the worker could look available yet be left out of job assignment, with no hint why.
- **Check to reuse:** Given the server accepts a signal but reports the position as not stored, when the card renders, then the warning shows and the retry is not delayed to the idle interval.
- **See:** [offline and sync](../../patterns/offline-and-sync.md), [feedback](../../references/feedback.md)

### 9. Success banner reported a replayed old result as the current save

- **System and surface:** back-office panel · saving a record into a versioned store
- **Before:** A success banner showed the status the request returned. When the request replayed an earlier submission, that status belonged to an old version of a since-corrected record.
- **Cause:** The interface equated what this request confirmed with the record's current state, ignoring the returned history.
- **Fix:** A neutral banner with separate lines: the record exists, which version this request acknowledged, and which version is current with its status. The detail opens the current version.
- **Evidence:** regression test added with the fix. Simulates a replay and asserts the wording and absence of the stale status.
- **Severity if unfixed:** medium · staff could read a closed record as open and correct it needlessly.
- **Check to reuse:** Given a save that replays an earlier version of a corrected record, when the banner shows, then it states the current status and marks this request's result as an earlier version.
- **See:** [enterprise ERP](../../patterns/enterprise-erp.md), [feedback](../../references/feedback.md)

### 10. Pending-payment page kept promising a refresh after checking had stopped

- **System and surface:** online shop · return page in the payment-in-progress state
- **Before:** A warning box said the status was being checked and the page would refresh itself. Checking stopped after a fixed time; the text stayed.
- **Cause:** Static copy described a time-limited background process.
- **Fix:** After the give-up time the note says automatic checking has stopped and points to **Check again**. The wording depends on time since checking started, so it stays true after a manual check.
- **Evidence:** regression test added with the fix. Runs the page script with a fake clock before and after the limit.
- **Severity if unfixed:** medium · a buyer on a slow payment could wait for an update that would not come.
- **Check to reuse:** Given a pending payment, when automatic checking ends, then no text promises a refresh and a manual check is offered.
- **See:** [checkout](../../patterns/checkout.md), [feedback](../../references/feedback.md)

### 11. Feed outage displayed as unavailable instead of not confirmed

- **System and surface:** online shop · availability label on item cards and item page
- **Before:** When the external availability feed was stale or had no row for an item, the item was labelled not available, like an item known to be out of stock.
- **Cause:** Missing data was coerced to the explicit not-available value when the feed was merged.
- **Fix:** Missing or stale data gives an undefined availability, shown as not confirmed with a prompt to ask. Known withdrawals still show as such.
- **Second attempt:** The first response to the outage paused the feed, making every affected item read as unavailable. This fix followed.
- **Evidence:** regression test added with the fix. Feed unit tests cover stale and missing rows.
- **Severity if unfixed:** medium · shoppers could give up on orderable items.
- **Check to reuse:** Given a stale feed, when an item without a known withdrawal renders, then its label says not confirmed, not unavailable.
- **See:** [empty and error states](../../patterns/empty-and-error-states.md), [feedback](../../references/feedback.md)

### 12. Recipient picker searched fine but clicking a result did nothing

- **System and surface:** messaging tool · compose form, pick-from-contacts dialog
- **Before:** The person could open the picker and search. Clicking a row added nothing to the recipients field and showed no message.
- **Cause:** The browser script was a server-side function serialized to text. It called a helper missing in the browser, so the click handler threw. The feature's tests ran the function on the server only.
- **Fix:** A self-contained browser script with one click listener for all rows. Each pick shows an added confirmation and refreshes the recipient counter.
- **Evidence:** regression test added with the fix. A DOM-level test runs the shipped script and clicks a row.
- **Severity if unfixed:** medium · the picker was unusable; recipients could still be typed by hand.
- **Check to reuse:** Given the script as delivered to the browser, when a result row is clicked, then the recipient field gains the entry and a confirmation shows.
- **See:** [forms](../../patterns/forms.md), [feedback](../../references/feedback.md)

### 13. Actions enabled with nothing to act on, and silent no-ops

- **System and surface:** B2B workflow tool · review and reviewer-group panes
- **Before:** With no record selected or no submissions received, review controls were enabled and did nothing visible. After creating a reviewer group the selector jumped to the first entry.
- **Cause:** Enablement followed server permissions, not whether a target existed. Reloads reset the selection. Handlers returned silently.
- **Fix:** Enablement also requires a selected record and opened submissions. The selection survives reloads. Blank input returns required-field errors.
- **Second attempt:** The empty state still left some controls enabled, unexplained. A follow-up disabled them with a note.
- **Evidence:** regression test added with the fix. Server tests cover required-field errors; interface guards are checked only by matching script source, not by rendering.
- **Severity if unfixed:** medium · a person could repeat an action unsure whether anything happened.
- **Check to reuse:** Given no selected record, when the pane renders, then every review control is disabled with a note saying why.
- **See:** [empty and error states](../../patterns/empty-and-error-states.md), [feedback](../../references/feedback.md)

### 14. Dashboard tiles showed counts that did not match the list they opened

- **System and surface:** internal operations tool · dashboard with count tiles linking to a filtered list
- **Before:** A tile counted records in two states, but its link filtered by one. Counters for a second record type overwrote those of the first.
- **Cause:** Count query and link filter were defined independently. Two sets of counters shared keys.
- **Fix:** The list filter accepts the grouped states the tiles count, and shows a matching filter chip. The second record type's counters got their own fields.
- **Evidence:** regression test added with the fix. Tests assert the tile links to the grouped filter, a second-state record appears there, and the two record types show separate numbers.
- **Severity if unfixed:** medium · a person could look for records the tile promised, or act on another record type's number.
- **Check to reuse:** Given a tile showing a count, when its link is followed, then the list holds that many records and names the same filter.
- **See:** [dashboards](../../patterns/dashboards.md), [feedback](../../references/feedback.md)

### 15. Percentage scaled twice on one screen

- **System and surface:** back-office panel · dashboard table of highest-priority records
- **Before:** A percentage column on the dashboard showed values a hundred times too large. The detail page showed the same metric correctly.
- **Cause:** The server already returned the value on a percent scale; the dashboard multiplied it again. Two screens formatted one field under different assumptions.
- **Fix:** The dashboard formats the value the same way as the detail page.
- **Evidence:** regression test added with the fix. A dashboard test asserts the formatted cell and the absence of the inflated value.
- **Severity if unfixed:** low · the value was visibly impossible. Inferred: it could lower trust in the other columns.
- **Check to reuse:** Given one record, when it shows on the dashboard and on its detail page, then the percentage reads the same on both.
- **See:** [dashboards](../../patterns/dashboards.md), [feedback](../../references/feedback.md)

## What repeats

- Cases 5, 8: a successful response was read as a successful outcome; the response carried a flag the client did not read. Case 4: the sent stamp was written although the send step had been skipped.
- Cases 1, 6, 7: the confirmation named the end result (sent, reserved, handed over) at the moment of an intermediate one (accepted, pending approval, stored locally). Case 9: the banner showed a replayed request's old status as the current one.
- Cases 2, 11: unknown had no state of its own, so it was left to the reader or shown as a definite value.
- Cases 3, 10: a notice depended on elapsed time, and the clock behind it did not behave as the text assumed.
- Cases 1, 6, 13: the first fix was partial and needed a second pass. Case 11: the first response to an outage made every affected item read as unavailable. Case 5: the defect returned on a neighbouring surface. Case 3: the first version of the notice never fired.
- Cases 3, 12: tests existed and passed while the behaviour was broken, because they did not exercise the path the person takes.
