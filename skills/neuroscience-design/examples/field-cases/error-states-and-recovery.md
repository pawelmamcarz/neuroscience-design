# Field cases: Error states and recovery

Anonymized examples. These are checks to reuse, not evidence about another product.
[Full cases and evidence](https://github.com/pawelmamcarz/neuroscience-design/blob/v2.4.0/skills/neuroscience-design/examples/field-cases/error-states-and-recovery.md)

### 1. Failed submit hid the filled form; a failed save could be reported as sent

- **Fix:** On error the form stays filled, with an alert and **Try again**. Success shows only when the server says the request was kept; it returns an error when it could neither store it nor alert the owner.
- **Check to reuse:** Given a filled form, when the server answers not stored, then values stay, a retry shows, no success appears.

### 2. Refused completion left the mobile app showing the job as finished

- **Fix:** Refused finish commands no longer count; the finish control returns.
- **Check to reuse:** Given a queued finish command, when the server refuses it, then the job shows as active with the finish control and no guessed cause.

### 3. Expired offer still asked the customer to pay

- **Fix:** Unless the offer is accepted, payment actions are hidden and the next step names the seller. Empty and unavailable states offer contact and **Try again**. One redirect helper keeps the item.
- **Check to reuse:** Given an order with an expired offer, when the customer opens its status, then no payment action shows and the next step names the seller.

### 4. Payment start failed unhandled, with no word on whether money moved

- **Fix:** The payment provider offers the enabled methods. On a failed start, return to billing, say nothing was charged, name another way to pay.
- **Check to reuse:** Given the payment provider errors on session start, when the form is submitted, then billing says nothing was charged and how else to pay.

### 5. Token rejection sent a logged-in person to the login page

- **Fix:** With a valid session the page says the form was not sent, links back, and says the draft remains but files must be re-picked. A client guard fills a missing token.
- **Check to reuse:** Given a logged-in person, when a token rejection occurs, then the page links back, states what is kept and asks for no login.

### 6. Failed loads shown as "nothing here"

- **Fix:** Each overview card loads alone with loading, error and **Try again** states. Profile sections show their own errors. Validation errors become a safe list shown at the matching field.
- **Check to reuse:** Given one data source fails, when the overview loads, then that card shows an error with a retry and no zero or empty message.

### 7. Failed lookup had no retry; stale list stayed submittable

- **Fix:** **Refresh** and a permission-gated link show on error, empty and truncated results. After a failed refresh the draft stays but submit is disabled. The cached list is scoped to the current operator, so a failed read cannot fall back to someone else's list.
- **Check to reuse:** Given a lookup that succeeded once, when its refresh fails, then typed values stay, submit is disabled and a retry shows.

### 8. Any data error rendered as "no session"

- **Fix:** One explicit state: loading, unauthenticated, error, ready. Only an unauthorized answer means no session. Other failures say the session is fine and offer **Try again**.
- **Check to reuse:** Given a logged-in person, when the data request fails with a server error, then the screen offers a retry and no login.

### 9. Failed or stalled job hid the button and blocked a new run

- **Fix:** Running jobs emit a heartbeat; without one for a much shorter period the job counts as stalled and a new one may start. In end states the poll replaces the screen.
- **Check to reuse:** Given a running job whose worker dies, when the stall period passes, then a failure message and the button show without reload.

### 10. Rate limit locked out a shared network, blamed the device

- **Fix:** A per-browser limit beside a looser per-address limit.
- **Check to reuse:** Given many browsers behind one address, when the shared limit is hit, then the message names the network; when the upstream fails, then no attempt counts.

### 11. One record with a missing amount collapsed the whole list

- **Fix:** Guard the mutual call with a current-view check. Coerce missing amounts to zero before formatting. The shipped fix shows a missing amount as zero; that is a false zero and stays open.
- **Check to reuse:** Given a list where one record lacks an amount, when it renders, then every other record shows and the incomplete one is marked incomplete, not zero.

### 12. Detail tab crashed when the server sent objects where text was expected

- **Fix:** Formatter functions turn each known object shape into readable text, with a fallback for unknown shapes. Types were widened.
- **Check to reuse:** Given a displayed field arrives as an object of unknown shape, when the tab renders, then the page stays up and the field shows a readable fallback.

### 13. Every conflict answer shown as an edit conflict with a useless reload prompt

- **Fix:** The forms recognize the reason, show the server's sentence and suppress the reload banner.
- **Check to reuse:** Given a save refused by a business rule with a conflict status, when the error shows, then it states the rule's instruction and offers no reload.

### 14. Any not-found shown as "module is disabled"

- **Fix:** Read the module's state from the module list; query only when on.
- **Check to reuse:** Given the module is on, when an endpoint answers not-found, then the page shows that error, never the disabled message.

### 15. Slot list could show another date's times; no retry

- **Fix:** Only the latest request's answer renders. A non-success status shows an error with **Try again**.
- **Check to reuse:** Given a date picker that loads slots, when the date changes twice and the first answer arrives last, then the second date's list shows; when the server answers with an error status, then an error with a retry shows, not an empty day.

### 16. Status page showed zero when the server was unreachable

- **Fix:** A start panel shows until the first successful answer: connecting, then no connection and retrying. Counters start blank with a waiting label. The poll has a timeout.
- **Check to reuse:** Given the server is unreachable from page load, when the first poll fails, then no counter shows a number and the page says it is retrying.
