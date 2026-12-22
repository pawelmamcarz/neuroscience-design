# Field cases: Error states and recovery

> Real fixes, anonymized. Each case is taken from a real change in a working codebase; where a defect was caught before release, the Evidence line says so. Systems, labels, data and wording are generalized so the source cannot be recognized. No number here is a measurement. Use the cases to recognize a defect and to choose a check, not as evidence that a fix works elsewhere.

In each case something failed and the interface said something else: success, no data, no session, a conflict, a disabled feature. Or it left no way forward. In case 17 the message was in the wrong language. Read this when reviewing what a screen shows after a request fails, stalls, is refused or returns an unexpected shape, and what the person can do next.

## Cases

### 1. Failed submit hid the filled form; a failed save could be reported as sent

- **System and surface:** marketing site · contact request dialog
- **Before:** On any failure the dialog replaced the form with a result screen: a check mark in the error color and only **Close**. Reopening showed the old result, not the filled form. The server could answer success for a request it had not stored.
- **Cause:** One result state served success and failure, replaced the form and was never reset.
- **Fix:** On error the form stays filled, with an alert and **Try again**. Success shows only when the server says the request was kept; it returns an error when it could neither store it nor alert the owner.
- **Evidence:** test added later. Server storage test; browser test for not stored.
- **Severity if unfixed:** critical · a request could be lost while reported as sent.
- **Check to reuse:** Given a filled form, when the server answers not stored, then values stay, a retry shows, no success appears.
- **See:** [forms](../../patterns/forms.md), [feedback](../../references/feedback.md)

### 2. Refused completion left the mobile app showing the job as finished

- **System and surface:** field app for mobile workers · active job screen with a finish gesture and an offline queue
- **Before:** The worker made the finish gesture and the app showed finished at once. When the server later refused the queued command, the app stayed finished with no retry. Inferred: office staff still saw an open job.
- **Cause:** The local finished state was derived from any queued finish command, refused ones included.
- **Fix:** Refused finish commands no longer count; the finish control returns.
- **Second attempt:** The refusal text guessed one cause though the error code covered several; it was made neutral.
- **Evidence:** regression test added with the fix. Queue and screen tests.
- **Severity if unfixed:** high · the worker could be unable to close a job the server still held open.
- **Check to reuse:** Given a queued finish command, when the server refuses it, then the job shows as active with the finish control and no guessed cause.
- **See:** [offline and sync](../../patterns/offline-and-sync.md), [mobile](../../patterns/mobile.md)

### 3. Expired offer still asked the customer to pay

- **System and surface:** online shop for business customers · order page, status view, first login
- **Before:** An order with an expired offer still showed a payment action. With nothing orderable the form rendered empty. A first-time user arriving from an item link lost it at login.
- **Cause:** The payment step ignored whether the offer was accepted. The order page had no empty state. The login redirect dropped the entry intent.
- **Fix:** Unless the offer is accepted, payment actions are hidden and the next step names the seller. Empty and unavailable states offer contact and **Try again**. One redirect helper keeps the item.
- **Evidence:** regression test added with the fix. Unit tests: redirect, status view.
- **Severity if unfixed:** high · a customer could be asked to pay on terms no longer accepted.
- **Check to reuse:** Given an order with an expired offer, when the customer opens its status, then no payment action shows and the next step names the seller.
- **See:** [checkout](../../patterns/checkout.md), [empty and error states](../../patterns/empty-and-error-states.md)

### 4. Payment start failed unhandled, with no word on whether money moved

- **System and surface:** customer panel · form that starts a balance payment on a hosted payment page
- **Before:** Starting a balance payment could fail before the payment page opened. Inferred: a generic server error showed, silent on whether money moved.
- **Cause:** The request forced a fixed list of payment methods and had no error handling. Inferred from the change and its test: the payment provider rejects a session naming a method that is not enabled.
- **Fix:** The payment provider offers the enabled methods. On a failed start, return to billing, say nothing was charged, name another way to pay.
- **Evidence:** regression test added with the fix. No forced methods sent; on provider outage, return to billing, error message, nothing marked paid.
- **Severity if unfixed:** high · a payment could be blocked with no word on whether money moved.
- **Check to reuse:** Given the payment provider errors on session start, when the form is submitted, then billing says nothing was charged and how else to pay.
- **See:** [checkout](../../patterns/checkout.md), [feedback](../../references/feedback.md)

### 5. Token rejection sent a logged-in person to the login page

- **System and surface:** internal operations tool · long wizard with uploads; rejected-submit page
- **Before:** After long work, a save was rejected for a missing security token. The error page told the logged-in person to log in and start again; nothing led back.
- **Cause:** The error page assumed the login form. Inferred: the token field was absent or empty at submit; the change could not tell this from an unread request body and adds logging.
- **Fix:** With a valid session the page says the form was not sent, links back, and says the draft remains but files must be re-picked. A client guard fills a missing token.
- **Evidence:** regression test added with the fix. Save with token; both page variants.
- **Severity if unfixed:** high · long work could be abandoned on false advice.
- **Check to reuse:** Given a logged-in person, when a token rejection occurs, then the page links back, states what is kept and asks for no login.
- **See:** [wizards](../../patterns/wizards.md), [forms](../../patterns/forms.md)

### 6. Failed loads shown as "nothing here"

- **System and surface:** B2B workflow tool · overview tiles, profile sections, new request form
- **Before:** When a module did not respond, the overview showed zero open items and a profile showed no records. A request with no lines produced a generic server error.
- **Cause:** Failed requests were caught and replaced with empty lists, so failure looked like empty. The validation handler returned error objects it could not serialize.
- **Fix:** Each overview card loads alone with loading, error and **Try again** states. Profile sections show their own errors. Validation errors become a safe list shown at the matching field.
- **Evidence:** regression test added with the fix. Client and server tests cover validation output. Nothing targets the per-card retry.
- **Severity if unfixed:** high · a false zero could lead someone to skip waiting work.
- **Check to reuse:** Given one data source fails, when the overview loads, then that card shows an error with a retry and no zero or empty message.
- **See:** [dashboards](../../patterns/dashboards.md), [empty and error states](../../patterns/empty-and-error-states.md)

### 7. Failed lookup had no retry; stale list stayed submittable

- **System and surface:** back-office panel · detail form with a dropdown fed by a lookup
- **Before:** A failed lookup showed an error line but no form, retry or link to where those records are managed. After a failed refresh the form stayed submittable with the old list.
- **Cause:** The retained previous result was treated as current. The cache was not operator-scoped.
- **Fix:** **Refresh** and a permission-gated link show on error, empty and truncated results. After a failed refresh the draft stays but submit is disabled. The cached list is scoped to the current operator, so a failed read cannot fall back to someone else's list.
- **Evidence:** regression test added with the fix. Component tests: retry, link, locked submit, other operator.
- **Severity if unfixed:** high · an operator could submit from a stale or foreign list.
- **Check to reuse:** Given a lookup that succeeded once, when its refresh fails, then typed values stay, submit is disabled and a retry shows.
- **See:** [forms](../../patterns/forms.md)

### 8. Any data error rendered as "no session"

- **System and surface:** external-account panel · landing view after login
- **Before:** A validation error, server error or network failure on the data requests showed the no-session screen with a login link to a logged-in person. Inferred: logging in again could not help.
- **Cause:** The render checked a logged-in flag before the error flag, and the flag was set only when data requests succeeded.
- **Fix:** One explicit state: loading, unauthenticated, error, ready. Only an unauthorized answer means no session. Other failures say the session is fine and offer **Try again**.
- **Evidence:** no test in the change. The diff replaces the boolean with the four-state model and a retry handler.
- **Severity if unfixed:** high · any data failure could show a logged-in person a login prompt; Inferred: logging in again would not help.
- **Check to reuse:** Given a logged-in person, when the data request fails with a server error, then the screen offers a retry and no login.
- **See:** [empty and error states](../../patterns/empty-and-error-states.md), [account recovery](../../patterns/account-recovery.md)

### 9. Failed or stalled job hid the button and blocked a new run

- **System and surface:** back-office panel · bulk import with a polled progress card
- **Before:** If the job failed, stalled or was not found, the card ended with no result and the **Validate** or **Run** button stayed hidden until a reload. A worker restart left the job marked running, blocking new runs for a long fixed period.
- **Cause:** Polling replaced only the card, which lacked an end state without a result. Liveness meant job age.
- **Fix:** Running jobs emit a heartbeat; without one for a much shorter period the job counts as stalled and a new one may start. In end states the poll replaces the screen.
- **Evidence:** regression test added with the fix. Heartbeat, stall boundary, button back.
- **Severity if unfixed:** high · a dead job could block retrying the import.
- **Check to reuse:** Given a running job whose worker dies, when the stall period passes, then a failure message and the button show without reload.
- **See:** [feedback](../../references/feedback.md)

### 10. Rate limit locked out a shared network, blamed the device

- **System and surface:** public form · request limit per network address
- **Before:** Several people behind one network address could exhaust a small shared limit for everyone. The refusal blamed the person's device.
- **Cause:** The limit was keyed on address only, with one refusal message.
- **Fix:** A per-browser limit beside a looser per-address limit.
- **Second attempt:** The address limit was still too low for a shared network. A second change made reservation atomic and with it began counting attempts whose upstream call failed, and tested that. A third raised the limit, named the limit hit, and returned the slot on upstream silence.
- **Evidence:** regression test added with the fix. The last change's test asserts the slot returns.
- **Severity if unfixed:** high · a shared network could be blocked with a wrong reason.
- **Check to reuse:** Given several browsers behind one address, when the shared limit is hit, then the message names the network; when the upstream fails, then no attempt counts.
- **See:** [forms](../../patterns/forms.md), [instrumentation](../../references/instrumentation.md)

### 11. One record with a missing amount collapsed the whole list

- **System and surface:** B2B workflow tool · order list and detail inside a wizard step
- **Before:** Opening the order list from the step never rendered. Once fixed, the list collapsed into one error card whenever one order lacked a total.
- **Cause:** Two view functions called each other with no guard. Number formatting ran on possibly missing fields, so one bad row threw for the whole render.
- **Fix:** Guard the mutual call with a current-view check. Coerce missing amounts to zero before formatting. The shipped fix shows a missing amount as zero; that is a false zero and stays open.
- **Second attempt:** The recursion fix exposed the missing-amount crash behind it; a second change closed it.
- **Evidence:** no test in the change. Diffs show view check and coercion. The shipped fix does not pass the check below.
- **Severity if unfixed:** high · one incomplete record could block every order in that step.
- **Check to reuse:** Given a list where one record lacks an amount, when it renders, then every other record shows and the incomplete one is marked incomplete, not zero.
- **See:** [data tables](../../patterns/data-tables.md), [empty and error states](../../patterns/empty-and-error-states.md)

### 12. Detail tab crashed when the server sent objects where text was expected

- **System and surface:** reporting tool · calculation detail tab on a record page
- **Before:** Opening the tab failed with a framework render error for records where two of the displayed fields held structured values. The person saw a broken view.
- **Cause:** The server returned those fields as objects or null. The client declared them as text and rendered them directly. Test fixtures never had the real shape.
- **Fix:** Formatter functions turn each known object shape into readable text, with a fallback for unknown shapes. Types were widened.
- **Evidence:** regression test added with the fix. Formatter unit tests and a page test with a production-shaped payload.
- **Severity if unfixed:** high · the calculation detail could not be read for affected records.
- **Check to reuse:** Given a displayed field arrives as an object of unknown shape, when the tab renders, then the page stays up and the field shows a readable fallback.
- **See:** [empty and error states](../../patterns/empty-and-error-states.md), [instrumentation](../../references/instrumentation.md)

### 13. Every conflict answer shown as an edit conflict with a useless reload prompt

- **System and surface:** staff console and client portal · record edit forms
- **Before:** Saving a change after the assigned person had already ended their stage of the work produced the generic changed-in-parallel message and a banner offering to reload. Reloading could never make the save succeed. The server's actual instruction was hidden.
- **Cause:** The client mapped every conflict status to the concurrent-edit message. The specific refusal differed only in a reason field.
- **Fix:** The forms recognize the reason, show the server's sentence and suppress the reload banner.
- **Evidence:** regression test added with the fix. A unit test covers the recognizer used by both edit pages.
- **Severity if unfixed:** high · a save could stay blocked while the only offered recovery leads nowhere.
- **Check to reuse:** Given a save refused by a business rule with a conflict status, when the error shows, then it states the rule's instruction and offers no reload.
- **See:** [collaboration](../../patterns/collaboration.md), [feedback](../../references/feedback.md)

### 14. Any not-found shown as "module is disabled"

- **System and surface:** external-user portal back office · pages of a switchable module
- **Before:** Pages called the module's endpoints unconditionally and showed every not-found as module-disabled, even with the module on.
- **Cause:** An error status stood in for feature state.
- **Fix:** Read the module's state from the module list; query only when on.
- **Second attempt:** The state came from a cached list, so a stale enabled entry still fired the failing calls; the mapping remained. A second change split state to display (may be cached) from permission to query (needs a fresh read) and shows the server's error.
- **Evidence:** regression test added with the fix. The second change covers stale cache and not-found with the module on.
- **Severity if unfixed:** medium · an error read as a setting could send someone to the wrong fix.
- **Check to reuse:** Given the module is on, when an endpoint answers not-found, then the page shows that error, never the disabled message.
- **See:** [settings](../../patterns/settings.md), [empty and error states](../../patterns/empty-and-error-states.md)

### 15. Slot list could show another date's times; no retry

- **System and surface:** booking system · slot list for a picked date
- **Before:** Inferred from the missing guard: on a quick date change a slower, older answer could overwrite the new date's list. A failed load showed one line, no action. An error status rendered as a day with no slots.
- **Cause:** No request sequencing. The response status was not checked.
- **Fix:** Only the latest request's answer renders. A non-success status shows an error with **Try again**.
- **Evidence:** no test in the change. Diff shows counter, status check, retry.
- **Severity if unfixed:** medium · a person could read the wrong day's slots or take an error for a full day.
- **Check to reuse:** Given a date picker that loads slots, when the date changes twice and the first answer arrives last, then the second date's list shows; when the server answers with an error status, then an error with a retry shows, not an empty day.
- **See:** [forms](../../patterns/forms.md), [empty and error states](../../patterns/empty-and-error-states.md)

### 16. Overview showed zero when the server was unreachable

- **System and surface:** dashboard · auto-refreshing counters with an empty state
- **Before:** The counter was zero in the markup. If the first poll failed, the page rendered the empty state. The poll had no timeout.
- **Cause:** The failure path of the first request rendered a zero-total payload. Not loaded, failed and empty were one state.
- **Fix:** Until the first successful answer the page says it is connecting, then that there is no connection and it is retrying. Counters stay blank until then. The poll has a timeout.
- **Evidence:** regression test added with the fix. A static page test asserts no zero before the server answers; no failed poll runs in a browser.
- **Severity if unfixed:** medium · a viewer could read an outage as no activity.
- **Check to reuse:** Given the server is unreachable from page load, when the first poll fails, then no counter shows a number and the page says it is retrying.
- **See:** [dashboards](../../patterns/dashboards.md), [empty and error states](../../patterns/empty-and-error-states.md)

### 17. Panel language followed the browser; delivery errors stayed in fixed technical English

- **System and surface:** back-office panel · login, record lists and message-delivery failures
- **Before:** Without an explicit language choice, a browser set to another language got login and the panel in that language, not the team's. Some lists showed dates in the browser's format and time zone. Delivery failures were recorded as fixed technical English sentences.
- **Cause:** The default came from the browser's language header. Those dates were formatted without a locale or time zone. Error text was hard-coded in the sending layer.
- **Fix:** Staff pages and the requests they make prefer the team's language; an explicit choice still wins.
- **Second attempt:** The default did not reach the hard-coded errors or those dates. A follow-up moved the errors to the translation table and gave the dates the active language and a fixed business time zone. The background worker inferred whether to retry from the English wording, so the temporary failure now carries an explicit retry flag.
- **Evidence:** regression test added with the fix, for the default and a kept explicit choice. The follow-up adds a test that a translated temporary failure is still retryable; no test covers the dates.
- **Severity if unfixed:** medium · staff could misread a date or a delivery failure.
- **Check to reuse:** Given a browser in another language and no saved choice, when a staff list opens, then its text and dates use the team's language. Given a translated temporary failure, when the worker classifies it, then it is still retried.
- **See:** [empty and error states](../../patterns/empty-and-error-states.md), [settings](../../patterns/settings.md), [feedback](../../references/feedback.md)

### 18. Optional picker offered a retry to people who had no right to its data

- **System and surface:** back-office panel · new-record form with an optional link to a customer
- **Before:** Staff allowed to create records but not to view customers still saw the customer picker. Its lookup was refused, so its selection list was disabled, with a could-not-load message and **Try again**. Retrying could not succeed while the permission was missing. The form could still be sent without the field, but nothing said so.
- **Cause:** The form checked the permission to create, not the separate permission its lookup needed. The picker turned every failure, refusal included, into the same temporary-error message.
- **Fix:** The picker shows only to people who may view customers; without that permission the submission carries no customer link. The picker's generic failure message is unchanged.
- **Evidence:** regression test added with the fix. Component tests submit the form without the permission, confirm no customer lookup is sent, and keep the picker for permitted roles.
- **Severity if unfixed:** medium · staff could keep retrying, or take an optional field for a fault that blocks the form.
- **Check to reuse:** Given a role that may submit the form but not read one optional field's source, when the form opens, then that field is absent, no request for it is sent and the form submits.
- **See:** [forms](../../patterns/forms.md), [searchable selects](../../patterns/searchable-selects.md), [empty and error states](../../patterns/empty-and-error-states.md)

## What repeats

- Cases 6, 15, 16: a failed load was rendered as an empty or zero result, so "we do not know" read as "there is nothing".
- Cases 8, 13, 14, 18: one status, flag or message stood in for a specific cause and the screen named the wrong one. In cases 13 and 18 the offered recovery could not work; in case 8 that is inferred.
- Cases 1, 5: the error path cut the person off from what they had typed. Case 1 kept the form filled with a retry beside it; case 5 linked back to the form and said what survives.
- Cases 2, 10, 11, 14, 17: the first fix was partial. The follow-ups were a refusal text that guessed its cause (2), a limit still too low and a counted failed attempt (10), the next bad record behind the first crash (11), a stale cache (14), and error texts and dates the language default did not reach (17).
- Cases 2, 9: client state outlived the server-side failure, and the control needed to retry stayed hidden.
- Cases 8, 11, 15 shipped without a test; the tests in cases 6 and 16 do not exercise the failing path in a browser.
