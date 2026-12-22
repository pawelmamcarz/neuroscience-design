# Field cases: Lost responses and double submit

> Real fixes, anonymized. Each case is taken from a real change in a working codebase; where a defect was caught before release, the Evidence line says so. Systems, labels, data and wording are generalized so the source cannot be recognized. No number here is a measurement. Use the cases to recognize a defect and to choose a check, not as evidence that a fix works elsewhere.

These defects share one gap: the interface treated "no answer" as "nothing happened", or let one intent be sent twice. Read this when a flow writes something consequential (order, payment, booking, message, record) and the response can be slow, lost or repeated.

## Cases

### 1. Checkout retry created a second order and payment session

- **System and surface:** online shop · cart and checkout form; a staff form that issues an item manually
- **Before:** Inferred from the removed code: every submit inserted a new order and opened a new payment session. A network error re-enabled the button. The cart stayed editable while payment was prepared.
- **Cause:** No attempt identity, no server deduplication. A disabled button was the only guard; the error path undid it.
- **Fix:** Client keeps one attempt identifier with the cart. Server hashes attempt and content, returns the existing order and payment link on a repeat, refuses changed content and claims the attempt atomically with the order. A read endpoint recovers the link. Form and cart go inert while pending.
- **Second attempt:** An earlier round added payment idempotency to other flows and left these two unprotected.
- **Evidence:** regression test added with the fix. Covers checkout and payment recovery.
- **Severity if unfixed:** critical · a retry could create a duplicate order and payment.
- **Check to reuse:** Given a checkout whose response is dropped, when the buyer submits the same cart again, then one order and one payment session exist.
- **See:** [checkout](../../patterns/checkout.md), [offline and sync](../../patterns/offline-and-sync.md)

### 2. A network failure at order placement was reported as a plain connection error

- **System and surface:** online shop · checkout form, order-and-pay button
- **Before:** A failed or timed-out request showed a generic connection message and re-enabled the button, although the order may have been stored.
- **Cause:** No idempotency key. Unknown outcome was not distinct from failure.
- **Fix:** Per-attempt key kept for the tab. On an ambiguous failure the client looks the attempt up by key and shows the saved order with payment recovery, or says the result cannot be confirmed and points to order status.
- **Second attempt:** A reload dropped the recovered-order view and showed the form again. The submit button stayed active beside the warning. Closed by marking the history entry and replacing submit with a read-only **Look up my order** action.
- **Evidence:** regression test added with the fix (unit). An end-to-end test added later aborts the request, reloads and asserts one order request.
- **Severity if unfixed:** critical · a blind retry could place and charge a duplicate order.
- **Check to reuse:** Given an order request aborted after sending, when the page recovers and reloads, then the saved order is shown and one order request was sent.
- **See:** [checkout](../../patterns/checkout.md), [feedback](../../references/feedback.md)

### 3. The pending-payment page offered paying again as its main action

- **System and surface:** online shop · order status page after return from the payment provider, payment unconfirmed
- **Before:** The page showed a primary **Start a new payment** button with advice to retry if something went wrong. Automatic checking stopped silently. No manual check, no warning about money already taken.
- **Cause:** Polling was a bare interval with a silent cap. The only visible action in the uncertain state started a second payment.
- **Fix:** A status component says how long it checks, announces when checking ended, offers a manual **Refresh status** button with busy and no-change feedback, shows a support contact and says not to pay again if money left the account. **Start a new payment** moved into a collapsed disclosure.
- **Evidence:** regression test added with the fix. Covers polling and the page.
- **Severity if unfixed:** critical · the page could lead a person to pay twice.
- **Check to reuse:** Given a pending payment, when the status page shows, then the primary action only reads status and a new payment needs an extra deliberate step.
- **See:** [checkout](../../patterns/checkout.md), [accessibility and ethics](../../references/accessibility.md)

### 4. Payment return and delete each trusted a single response

- **System and surface:** public self-service tool with paid plans · payment return page; saved-items list
- **Before:** On return from payment a person could start another purchase while activation was still unverified. A timed-out delete showed only an error; the write may have succeeded.
- **Cause:** State came from one request outcome with no reconciliation.
- **Fix:** A return state with distinct outcomes, bounded polling and **Refresh status** replacing the buy button. Delete uses a dialog naming the item and, after an unconfirmed response, reads the record to decide present, absent or unknown.
- **Second attempt:** The next change added a missing busy marker on a related save action and made its tests assert a changed result.
- **Evidence:** regression test added with the fix. End-to-end and backend tests, payment provider stubbed.
- **Severity if unfixed:** critical · a second purchase could start while the first was unconfirmed.
- **Check to reuse:** Given a delete whose response times out after the server removed the record, when the dialog resolves, then it reports the record as deleted and one read request followed the timeout. Given that read also fails, then it reports the outcome as unknown, not as a failed delete. Given a payment return still being verified, when the page loads, then **Refresh status** is offered and no buy action.
- **See:** [checkout](../../patterns/checkout.md), [data tables](../../patterns/data-tables.md)

### 5. Order confirmation invited a blind retry after an unknown outcome

- **System and surface:** B2B workflow tool · confirmation step in a multi-step order wizard
- **Before:** The handler disabled the button but had no re-entry check of its own. A rejection replaced the panel with an error card. A network failure showed a bare error and re-enabled the button, although the order may have been saved.
- **Cause:** No busy check on entry. No distinction between "server refused" and "response never arrived".
- **Fix:** Early return when busy. On rejection keep the form and add an error card. On exception say the result is unconfirmed and offer a button to the order list. The button is still re-enabled after the unknown-outcome message.
- **Second attempt:** Each failed retry then stacked another error card. Closed by removing the previous card first.
- **Evidence:** no test in the change. No server deduplication was added.
- **Severity if unfixed:** critical · a retry after a lost response could save a duplicate order.
- **Check to reuse:** Given a confirmation request that throws after sending, when it fails three times, then one error card is shown, names the outcome unknown and links to the order list.
- **See:** [wizards](../../patterns/wizards.md), [enterprise ERP](../../patterns/enterprise-erp.md)

### 6. Booking form told people to resend after a lost response

- **System and surface:** booking system · public booking form, submit step
- **Before:** A request failure showed a generic connection error that advised retrying, and re-enabled the button, although the request may have arrived. A fast double click could start two submissions.
- **Cause:** No in-flight guard. The catch branch treated "response lost" as "not delivered".
- **Fix:** In-flight flag and a message saying the booking may have arrived, asking not to resend at once and offering direct contact channels.
- **Second attempt:** Partial. A later change added a client key with server deduplication to a sibling signup form only.
- **Evidence:** no test in the change. The later change tests the sibling form.
- **Severity if unfixed:** medium · a resend could be answered with a slot-taken conflict for the person's own stored booking, leaving them unsure whether they are booked.
- **Check to reuse:** Given a booking request that reaches the server and loses its response, when the error is shown, then it says the booking may have arrived, does not tell the person to resend, and a second click while the request is in flight sends nothing.
- **See:** [forms](../../patterns/forms.md), [empty and error states](../../patterns/empty-and-error-states.md)

### 7. Double-submit guard was opt-in, then locked people out after Back

- **System and surface:** back-office panel · server-rendered POST forms
- **Before:** Only forms carrying a marker attribute were guarded, and the guard disabled submit buttons. In its first version a failed submit plus Back returned the cached page still locked.
- **Cause:** Opt-in protection each new form had to remember. Lock state survived the back/forward cache.
- **Fix:** One shared guard on every full-page POST form by default; partial-request forms and forms opening another window are left out, and file-download forms opt out. It blocks only the second submit, shows busy without disabling, and unlocks on page show or by watchdog.
- **Second attempt:** Three earlier passes: unlock after Back for tagged forms, more forms tagged, a per-form copy for one form. Each left untagged forms unguarded.
- **Evidence:** regression test added with the fix. Source-level tests; none drives a real double click.
- **Severity if unfixed:** critical · an unguarded approval or payment form could be sent twice.
- **Check to reuse:** Given any full-page POST form without special markup, when submitted twice quickly, then one request is sent; after Back from a failed submit it can be sent again.
- **See:** [forms](../../patterns/forms.md), [enterprise ERP](../../patterns/enterprise-erp.md)

### 8. Paid orders stayed unpaid: notification matched on the wrong identifier

- **System and surface:** online shop · payment provider notification handler; visible on the order status page
- **Before:** Inferred from the diff: the handler compared the stored payment reference with a different identifier in the notification, so the check failed and a paid order stayed awaiting payment. The signature was not verified.
- **Cause:** One assumed identifier used for matching and for the status lookup.
- **Fix:** Look the transaction up by the stored reference. Compare order, currency and exact amounts from the provider with the notification. Verify the signature.
- **Second attempt:** The fix passed unit tests but used a request option the production runtime does not support. A follow-up change switched it and added a fixture that runs the handler in the real runtime.
- **Evidence:** regression test added with the fix. The runtime fixture came with the second change.
- **Severity if unfixed:** high · a paid order could stay awaiting payment until someone intervenes.
- **Check to reuse:** Given a signed notification for a paid order, when handled in the production runtime, then that order becomes paid once and no other order changes.
- **See:** [checkout](../../patterns/checkout.md), [notifications](../../patterns/notifications.md)

### 9. A paid balance payment stayed pending when the provider callback never came

- **System and surface:** self-service account area · balance page after return from hosted payment
- **Before:** After paying with a redirect method the person returned and the payment still showed pending, balance unchanged.
- **Cause:** Crediting depended only on an asynchronous callback. A case-sensitive currency comparison could reject a valid settlement.
- **Fix:** The balance page asks the provider about that account's pending payments on load and books paid ones. A scheduled job does the same for all accounts. Staff get a manual **Reconcile** action. A settlement failure in the callback returns an error so the provider retries.
- **Second attempt:** The fix covered only payments with a known provider reference. A later change extended it to automatic payments whose charge response and callback were both lost.
- **Evidence:** regression test added with the fix. The follow-up has no test in its change.
- **Severity if unfixed:** high · money could be taken with no credit shown; the balance stays unusable until reconciled.
- **Check to reuse:** Given a paid session and no callback, when the balance page opens, then the payment is booked once and a late callback does not book it again.
- **See:** [checkout](../../patterns/checkout.md), [offline and sync](../../patterns/offline-and-sync.md)

### 10. Save stayed active and incomplete rows vanished

- **System and surface:** external-user portal and back-office panel · create and edit forms, a multi-row request form
- **Before:** Save handlers had no busy state. Rows missing a name or category were dropped without notice, and an empty quantity became one. Leaving the page discarded edits silently. Inferred: duplicates from a double click follow from the code; none was reported.
- **Cause:** No re-entry guard. Client-side filtering and default coercion in place of validation. No dirty tracking.
- **Fix:** A shared save wrapper ignores re-entry per form, reads the form data first, then freezes controls until the response and restores them on failure. Invalid rows produce a validation message. Dirty tracking confirms on route change and unload.
- **Evidence:** regression test added with the fix. Duplicate saves share one busy scope.
- **Severity if unfixed:** high · entered rows could be lost silently; a double click could create duplicates.
- **Check to reuse:** Given a request with one incomplete row, when **Save** is pressed twice, then nothing is sent until the row is fixed, the row is named in a message, and one request follows.
- **See:** [forms](../../patterns/forms.md), [cognition](../../references/cognition.md)

### 11. An uncertain submit left the form locked with no way out

- **System and surface:** booking system · self-service booking form after a submit with unknown outcome
- **Before:** Inferred from the old code: the disabled form offered only a result lookup or an identical resend. If nothing was saved and the person did not want to resend, the attempt could not be closed.
- **Cause:** A persisted "unconfirmed" flag cleared only on a successful read or retry.
- **Fix:** A third action asks the server to settle the attempt under its key: an existing record opens; otherwise the server closes the key, the form unlocks and the page says nothing was saved. The key is stored before sending. Permission loading got its own failed-with-retry state.
- **Evidence:** regression test added with the fix. Interface, end-to-end and server tests cover recovery.
- **Severity if unfixed:** high · the task stays blocked unless the person resends a request they may not want.
- **Check to reuse:** Given an attempt the server never stored, when the person checks and closes it, then the form unlocks and the message says nothing was saved.
- **See:** [forms](../../patterns/forms.md), [offline and sync](../../patterns/offline-and-sync.md)

### 12. Resend was offered while the first message was still being sent

- **System and surface:** back-office panel · onboarding list with a **Send link again** action
- **Before:** While the first one-time-link message was in flight, the card already offered a resend. Pressing it issued a new token and invalidated the link about to arrive.
- **Cause:** Button visibility treated "pending" like "failed". The server issued a token without checking the age of the pending send.
- **Fix:** A pending send inside the gateway's worst-case retry window shows a disabled in-progress button. The server refuses a resend in that window. The list refreshes when the window ends.
- **Second attempt:** A later change blocked resending a second kind of link message while delivery of the previous one is uncertain, and tied delivery reports to the specific send.
- **Evidence:** regression test added with the fix. Unit tests on the button decision and the server guard.
- **Severity if unfixed:** high · the recipient could receive a dead link and be unable to sign in.
- **Check to reuse:** Given a link message pending inside the retry window, when a resend is requested by button or direct request, then no new token is issued.
- **See:** [notifications](../../patterns/notifications.md), [account recovery](../../patterns/account-recovery.md)

### 13. Retry after a slow response stored a second entry and used up the quota

- **System and surface:** mobile web form · submit that waits on a slow third-party service
- **Before:** No client timeout, so a stalled request kept the button busy. A resend after a lost response was stored as a second entry and counted against a submission limit. Errors did not say whether the typed values survived.
- **Cause:** No idempotency key, no client abort, no timeout on the third-party call.
- **Fix:** One client-generated id per entry, reused on retry. A client timeout aborts and says the typed values are kept. The server stores a hashed unique key: a repeat returns the stored result with no new row, third-party call or counted attempt; an in-flight repeat gets an in-progress conflict; an abandoned attempt is taken over.
- **Evidence:** regression test added with the fix. Covers replay, double send in flight, takeover and timeout.
- **Severity if unfixed:** high · retries could exhaust the limit and block further entries.
- **Check to reuse:** Given one entry id sent twice while the first is processing, when both complete, then one entry, one third-party call and one counted attempt exist.
- **See:** [mobile](../../patterns/mobile.md), [AI interfaces](../../patterns/ai-interfaces.md)

### 14. Fallback gateway could deliver the same message twice

- **System and surface:** back-office panel · outbound message queue with a primary and a backup message gateway
- **Before:** A server error or ambiguous refusal from the primary sent the message again through the backup. Inferred: a recipient could get duplicate codes or notices; no report shows it.
- **Cause:** Idempotency keys are per gateway and cannot deduplicate across them. Fallback fired where the primary's acceptance was unknown.
- **Fix:** Fall back only when the primary rejects the key or refuses for an account-level reason, or when the request provably never left. Treat server errors and timeouts as unknown and stop retrying. Mark uncertain acceptance on the backup as unknown, not failed.
- **Second attempt:** The first change stopped fallback after a server error. The second narrowed it and handled uncertain backup results.
- **Evidence:** regression test added with the fix. Gateway tests rewritten in both changes.
- **Severity if unfixed:** medium · a recipient could get the same code or notice twice.
- **Check to reuse:** Given a primary gateway that times out after accepting, when the queue processes the message, then the backup is not called and the state is unknown.
- **See:** [notifications](../../patterns/notifications.md), [instrumentation](../../references/instrumentation.md)

### 15. Quick-add created the same record twice and hid an existing match

- **System and surface:** back-office panel · quick-add dialog backed by a JSON endpoint
- **Before:** Inferred from the removed lines: no submit lock and no replay check, so a double click on a slow connection could create two identical records. Inferred: a repeated registration number failed without pointing to the existing record.
- **Cause:** No client lock, no server replay check, uniqueness enforced only at save with the race unhandled.
- **Fix:** Lock in the dialog. The server returns the existing record for the same name from the same user within a short window. A hint lists similar records to pick from. The duplicate message names the existing record only if the user may see it.
- **Second attempt:** A follow-up skips the new duplicate check on an invalid country code or control characters, where it could itself fail.
- **Evidence:** regression test added with the fix. Covers replay, another user's replay and visibility.
- **Severity if unfixed:** high · a double click could create duplicate records that need manual merging.
- **Check to reuse:** Given the same quick-add sent twice, when both return, then one record exists and both responses carry its id.
- **See:** [forms](../../patterns/forms.md), [attention and action](../../references/attention.md)

## What repeats

- Cases 1, 2, 5, 6: the error path re-enabled submit although the request may have arrived; in case 6 the message also told the person to try again.
- Cases 1, 2, 13: the fix was an attempt identity created on the client and deduplicated on the server; cases 1 and 2 add a read endpoint to ask what happened, case 11 adds a way to settle and close an attempt.
- Cases 3, 4, 9: after return from a payment provider the screen depended on one callback or one response; a read against the provider or the record closed the gap. Case 8: the callback arrived but was matched on the wrong identifier.
- Cases 2, 3, 4: while the outcome is unknown, the primary action became a check that writes nothing.
- Cases 1, 7, 9: the first fix covered some flows, tagged forms or one payment path, and a later change had to extend it. Case 6: server deduplication reached a sibling form only. Case 14: the first rule was too broad and was narrowed.
- Cases 5, 6, 7: no test exercises the guard itself, so a browser check is still owed.
