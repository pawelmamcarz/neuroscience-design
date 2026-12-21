# Field cases: Feedback that tells the truth

Anonymized examples. These are checks to reuse, not evidence about another product.
[Full cases and evidence](https://github.com/pawelmamcarz/neuroscience-design/blob/v2.4.0/skills/neuroscience-design/examples/field-cases/truthful-feedback.md)

### 1. Result page said sent and offered another send on an unknown outcome

- **Fix:** An unknown outcome gets its own heading, a note to check the history, and no **New message**.
- **Check to reuse:** Given a send with an unknown outcome, when the result page renders, then no heading claims delivery and no action starts a new send.

### 2. Order list gave staff no basis to decide on a handover

- **Fix:** One instruction per row, derived from all facts: withhold until paid, paid but readiness unconfirmed, needs manual verification, ready, already handed over. Ready and handed over show as confirmed only when every fact agrees. Unrecognized values mean verify first.
- **Check to reuse:** Given a row that looks handed over with unrecognized handover evidence, when the list renders, then the row says verify and shows no confirmed state.

### 3. Paid-but-not-ready notice could never appear

- **Fix:** Measure from a marker written once at the first failure. The retry retakes its hold and passes the checkout's gate.
- **Check to reuse:** Given a paid order whose preparation keeps failing, when the waiting period passes, then the escalation notice shows a contact route.

### 4. Outbox marked messages as sent when nothing left the system

- **Fix:** Sent is recorded only after the mail provider accepts the message. A missing key gives a queued, not sent state with the reason. Transient errors are retried. **Resend** reports sent or failed from the stored result.
- **Check to reuse:** Given no mail-provider key, when a message is queued and resent, then its row never shows sent and the retry reports failure.

### 5. Login-link page confirmed the mail whatever the server answered

- **Fix:** A not-sent answer is an error with **Send again**. The validity is corrected. Status blocks are announced; the label is bound to the field.
- **Check to reuse:** Given the server answers accepted but not sent, when an address is submitted, then an error with a retry shows and no confirmation.

### 6. Success screen said reserved while the request awaited confirmation

- **Fix:** The heading says the request awaits confirmation and gives the address and contact links. Each mail handles its own errors and has a deliverable reply address.
- **Check to reuse:** Given a booking needing approval, when the form is submitted, then the screen names the pending state and a contact route, never reserved.

### 7. Confirmation said handed over when the report was only stored on the phone

- **Fix:** Dialog and message describe a report saved locally and not yet delivered, and point to the screen showing its delivery status.
- **Check to reuse:** Given no connection, when the worker confirms the interruption, then the message says stored on the device and claims no delivery.

### 8. App showed the worker as available while the server discarded the position

- **Fix:** The client reads the field, shows the warning and retries after the short interval used for failures.
- **Check to reuse:** Given the server accepts a signal but reports the position as not stored, when the card renders, then the warning shows and the retry is not delayed to the idle interval.

### 9. Success banner reported a replayed old result as the current save

- **Fix:** A neutral banner with separate lines: the record exists, which version this request acknowledged, and which version is current with its status. The detail opens the current version.
- **Check to reuse:** Given a save that replays an earlier version of a corrected record, when the banner shows, then it states the current status and marks this request's result as an earlier version.

### 10. Pending-payment page kept promising a refresh after checking had stopped

- **Fix:** After the give-up time the note says automatic checking has stopped and points to **Check again**. The wording depends on time since checking started, so it stays true after a manual check.
- **Check to reuse:** Given a pending payment, when automatic checking ends, then no text promises a refresh and a manual check is offered.

### 11. Feed outage displayed as unavailable instead of not confirmed

- **Fix:** Missing or stale data gives an undefined availability, shown as not confirmed with a prompt to ask. Known withdrawals still show as such.
- **Check to reuse:** Given a stale feed, when an item without a known withdrawal renders, then its label says not confirmed, not unavailable.

### 12. Recipient picker searched fine but clicking a result did nothing

- **Fix:** A self-contained browser script with one click listener for all rows. Each pick shows an added confirmation and refreshes the recipient counter.
- **Check to reuse:** Given the script as delivered to the browser, when a result row is clicked, then the recipient field gains the entry and a confirmation shows.

### 13. Actions enabled with nothing to act on, and silent no-ops

- **Fix:** Enablement also requires a selected record and opened submissions. The selection survives reloads. Blank input returns required-field errors.
- **Check to reuse:** Given no selected record, when the pane renders, then every review control is disabled with a note saying why.

### 14. Dashboard tiles showed counts that did not match the list they opened

- **Fix:** The list filter accepts the grouped states the tiles count, and shows a matching filter chip. The second record type's counters got their own fields.
- **Check to reuse:** Given a tile showing a count, when its link is followed, then the list holds that many records and names the same filter.

### 15. Percentage scaled twice on one screen

- **Fix:** The dashboard formats the value the same way as the detail page.
- **Check to reuse:** Given one record, when it shows on the dashboard and on its detail page, then the percentage reads the same on both.
