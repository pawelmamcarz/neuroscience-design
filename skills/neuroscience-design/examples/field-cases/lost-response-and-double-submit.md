# Field cases: Lost responses and double submit

Anonymized examples. These are checks to reuse, not evidence about another product.
[Full cases and evidence](https://github.com/pawelmamcarz/neuroscience-design/blob/v2.4.0/skills/neuroscience-design/examples/field-cases/lost-response-and-double-submit.md)

### 1. Checkout retry created a second order and payment session

- **Fix:** Client keeps one attempt identifier with the cart. Server hashes attempt and content, returns the existing order and payment link on a repeat, refuses changed content and claims the attempt atomically with the order. A read endpoint recovers the link. Form and cart go inert while pending.
- **Check to reuse:** Given a checkout whose response is dropped, when the buyer submits the same cart again, then one order and one payment session exist.

### 2. A network failure at order placement was reported as a plain connection error

- **Fix:** Per-attempt key kept for the tab. On an ambiguous failure the client looks the attempt up by key and shows the saved order with payment recovery, or says the result cannot be confirmed and points to order status.
- **Check to reuse:** Given an order request aborted after sending, when the page recovers and reloads, then the saved order is shown and one order request was sent.

### 3. The pending-payment page offered paying again as its main action

- **Fix:** A status component says how long it checks, announces when checking ended, offers a manual **Refresh status** button with busy and no-change feedback, shows a support contact and says not to pay again if money left the account. **Start a new payment** moved into a collapsed disclosure.
- **Check to reuse:** Given a pending payment, when the status page shows, then the primary action only reads status and a new payment needs an extra deliberate step.

### 4. Payment return and delete each trusted a single response

- **Fix:** A return state with distinct outcomes, bounded polling and **Refresh status** replacing the buy button. Delete uses a dialog naming the item and, after an unconfirmed response, reads the record to decide present, absent or unknown.
- **Check to reuse:** Given a delete whose response times out after the server removed the record, when the dialog resolves, then it reports the record as deleted and one read request followed the timeout. Given that read also fails, then it reports the outcome as unknown, not as a failed delete. Given a payment return still being verified, when the page loads, then **Refresh status** is offered and no buy action.

### 5. Order confirmation invited a blind retry after an unknown outcome

- **Fix:** Early return when busy. On rejection keep the form and add an error card. On exception say the result is unconfirmed and offer a button to the order list. The button is still re-enabled after the unknown-outcome message.
- **Check to reuse:** Given a confirmation request that throws after sending, when it fails three times, then one error card is shown, names the outcome unknown and links to the order list.

### 6. Booking form told people to resend after a lost response

- **Fix:** In-flight flag and a message saying the booking may have arrived, asking not to resend at once and offering direct contact channels.
- **Check to reuse:** Given a booking request that reaches the server and loses its response, when the error is shown, then it says the booking may have arrived, does not tell the person to resend, and a second click while the request is in flight sends nothing.

### 7. Double-submit guard was opt-in, then locked people out after Back

- **Fix:** One shared guard on every full-page POST form by default; partial-request forms and forms opening another window are left out, and file-download forms opt out. It blocks only the second submit, shows busy without disabling, and unlocks on page show or by watchdog.
- **Check to reuse:** Given any full-page POST form without special markup, when submitted twice quickly, then one request is sent; after Back from a failed submit it can be sent again.

### 8. Paid orders stayed unpaid: notification matched on the wrong identifier

- **Fix:** Look the transaction up by the stored reference. Compare order, currency and exact amounts from the provider with the notification. Verify the signature.
- **Check to reuse:** Given a signed notification for a paid order, when handled in the production runtime, then that order becomes paid once and no other order changes.

### 9. A paid balance payment stayed pending when the provider callback never came

- **Fix:** The balance page asks the provider about that account's pending payments on load and books paid ones. A scheduled job does the same for all accounts. Staff get a manual **Reconcile** action. A settlement failure in the callback returns an error so the provider retries.
- **Check to reuse:** Given a paid session and no callback, when the balance page opens, then the payment is booked once and a late callback does not book it again.

### 10. Save stayed active and incomplete rows vanished

- **Fix:** A shared save wrapper ignores re-entry per form, reads the form data first, then freezes controls until the response and restores them on failure. Invalid rows produce a validation message. Dirty tracking confirms on route change and unload.
- **Check to reuse:** Given a request with one incomplete row, when **Save** is pressed twice, then nothing is sent until the row is fixed, the row is named in a message, and one request follows.

### 11. An uncertain submit left the form locked with no way out

- **Fix:** A third action asks the server to settle the attempt under its key: an existing record opens; otherwise the server closes the key, the form unlocks and the page says nothing was saved. The key is stored before sending. Permission loading got its own failed-with-retry state.
- **Check to reuse:** Given an attempt the server never stored, when the person checks and closes it, then the form unlocks and the message says nothing was saved.

### 12. Resend was offered while the first message was still being sent

- **Fix:** A pending send inside the gateway's worst-case retry window shows a disabled in-progress button. The server refuses a resend in that window. The list refreshes when the window ends.
- **Check to reuse:** Given a link message pending inside the retry window, when a resend is requested by button or direct request, then no new token is issued.

### 13. Retry after a slow response stored a second entry and used up the quota

- **Fix:** One client-generated id per entry, reused on retry. A client timeout aborts and says the text is kept. The server stores a hashed unique key: a repeat returns the stored result with no new row, upstream call or slot; an in-flight repeat gets an in-progress conflict; an abandoned reservation is taken over.
- **Check to reuse:** Given one entry id sent twice while the first is processing, when both complete, then one entry, one upstream call and one slot exist.

### 14. Fallback gateway could deliver the same message twice

- **Fix:** Fall back only when the primary rejects the key or refuses for an account-level reason, or when the request provably never left. Treat server errors and timeouts as unknown and stop retrying. Mark uncertain acceptance on the backup as unknown, not failed.
- **Check to reuse:** Given a primary gateway that times out after accepting, when the queue processes the message, then the backup is not called and the state is unknown.

### 15. Quick-add created the same record twice and hid an existing match

- **Fix:** Lock in the dialog. The server returns the existing record for the same name from the same user within a short window. A hint lists similar records to pick from. The duplicate message names the existing record only if the user may see it.
- **Check to reuse:** Given the same quick-add sent twice, when both return, then one record exists and both responses carry its id.
