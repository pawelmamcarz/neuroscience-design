# Field cases: Destructive actions and notifications

> Real fixes, anonymized. Each case is taken from a real change in a working codebase; where a defect was caught before release, the Evidence line says so. Systems, labels, data and wording are generalized so the source cannot be recognized. No number here is a measurement. Use the cases to recognize a defect and to choose a check, not as evidence that a fix works elsewhere.

Most cases are an action that cannot be taken back once it runs: a deletion, a merge, a charge, a message to a customer. In the rest a message did not go out or could not be read. Either the guard in front of it did not guard, or the message went to the wrong person, at the wrong moment, or not at all. Read this when reviewing confirmations, row actions, resend buttons, scheduled sends and anything that leaves the system.

## Cases

### 1. Confirmation dialog did not stop the deletion

- **System and surface:** back-office panel · inline forms in a table and an image gallery
- **Before:** Staff saw a confirmation, chose **Cancel**, and the deletion was sent anyway.
- **Cause:** The dialog cancelled the browser submit event. The framework's enhanced submit ignores that and stops only through its own cancel callback.
- **Fix:** A shared helper asks inside the framework's submit hook and calls its cancel function. The question can depend on form values, so it appears only when the chosen value means deletion.
- **Second attempt:** On the table form the dialog was itself an earlier fix for a deletion with no warning. It added the question without the block.
- **Evidence:** regression test added with the fix. Refusal cancels the submit; no question when no message applies.
- **Severity if unfixed:** critical · a declined confirmation could still delete a record.
- **Check to reuse:** Given a destructive form with a confirmation, when the person declines, then zero requests are sent.
- **See:** [data tables](../../patterns/data-tables.md), [forms](../../patterns/forms.md), [cognition](../../references/cognition.md)

### 2. Resend switched off a scheduled delivery and mailed the wrong person

- **System and surface:** online shop · staff action **Resend** on an order with a separate recipient and an optional send date
- **Before:** The action always mailed the buyer and marked the order delivered. An order with a future send date then left the scheduled job: nothing for the recipient, no alert.
- **Cause:** A manual action wrote the flag the scheduled job filters on and used its own addressee rule.
- **Fix:** Same addressee rule as fulfilment. The flag is set only after a real delivery. Sending to the recipient before the date is refused. The response names the addressee.
- **Second attempt:** An older panel, still reachable, kept a generic question and a success message without an addressee. A follow-up fixed both.
- **Evidence:** regression test added with the fix. Runs the resend, then the scheduled job; a second test covers the older panel.
- **Severity if unfixed:** high · a paid order could silently never reach the recipient.
- **Check to reuse:** Given an order scheduled for a future date, when staff resend, then the scheduled job still delivers and the message names who was mailed.
- **See:** [notifications](../../patterns/notifications.md), [feedback](../../references/feedback.md)

### 3. Enter in a text field fired another action that messages the customer

- **System and surface:** booking system · operator table with per-row buttons and inline text fields
- **Before:** Enter in a row text field triggered the first submit button of the row, which could change the status and send the customer a text message. Only **Delete** asked for confirmation.
- **Cause:** All row actions shared one form and implicit submission picks its first button. The server did not refuse start or done on a cancelled booking; only the buttons were hidden.
- **Fix:** One form per action. Confirmations name the customer and say that a message will be sent or that the step cannot be undone. Start and done on a cancelled booking are refused; it must be restored first.
- **Evidence:** no test in the change. The diff shows the split forms, confirmations and server guards.
- **Severity if unfixed:** high · a stray Enter could change a booking's status and text the customer; the message cannot be recalled.
- **Check to reuse:** Given focus in a row text field, when Enter is pressed, then no status changes and no message is queued.
- **See:** [data tables](../../patterns/data-tables.md), [forms](../../patterns/forms.md), [attention](../../references/attention.md)

### 4. Single-key shortcuts decided on whichever card was first

- **System and surface:** back-office panel · review queue for submitted text before publication
- **Before:** One bare letter approved the first card, another rejected it and deleted its text. An approved item could not be unpublished from the page.
- **Cause:** A page-wide key handler acted on the first visible card of a list that refreshes in the background. The page listed pending items only. Inferred: a stray key could hit an item other than the one being read.
- **Fix:** Shortcuts and their hint removed. Approved items are listed, each with **Take down** behind a confirmation that says the stored text is deleted; a note by the list says this cannot be undone.
- **Evidence:** regression test added with the fix. Source-level assertions: no key handlers or hints, take-down control present; a server test covers listing approved items.
- **Severity if unfixed:** critical · one keypress could publish an unread text or delete one for good.
- **Check to reuse:** Given the queue with focus on the page body, outside any field or button, when any single key is pressed, then no item changes state.
- **See:** [collaboration](../../patterns/collaboration.md), [accessibility](../../references/accessibility.md)

### 5. Payment taken for an item the fulfilment vendor would refuse

- **System and surface:** online shop · availability gate before payment
- **Before:** The shop offered an item, the customer paid, the vendor refused the reservation and the order could not be fulfilled. Staff saw only that the fulfilment deadline had passed. Retries collided with the order's own leftover reservation, and each cleared the first stored error.
- **Cause:** The gate read the list of live reservations; the vendor decides on its own per-item status.
- **Fix:** The gate reads the vendor's live per-item status, rejects what the vendor would reject, and refuses when the read fails. An own reservation for the same order and items is reused. The deadline message carries the first cause.
- **Evidence:** regression test added with the fix. Covers the live gate and payment finalization.
- **Severity if unfixed:** high · a customer could pay and receive nothing until staff step in.
- **Check to reuse:** Given an item the vendor marks as held but with no live reservation, when the customer proceeds to pay, then payment does not start and the reason is shown.
- **See:** [checkout](../../patterns/checkout.md), [empty and error states](../../patterns/empty-and-error-states.md), [feedback](../../references/feedback.md)

### 6. Customer calendar kept the old time after a move or cancellation

- **System and surface:** booking system · approval, reschedule and cancellation emails with a calendar attachment
- **Before:** A calendar file went out only on approval, so after a move or cancellation the customer's entry kept the old time. A repeated approval reused the event identifier without a sequence number.
- **Cause:** The invite was treated as a one-off attachment, not as an event with update and cancel messages.
- **Fix:** Approval and move send an update, cancellation sends a cancel, all with one identifier and a rising sequence. A failure building the file no longer blocks the email.
- **Second attempt:** Moving a booking still awaiting approval attached a confirmed invite that a later rejection could not withdraw. Pending bookings now get no invite.
- **Evidence:** regression test added with the fix. Covers invite contents and which decision attaches which method.
- **Severity if unfixed:** high · a customer could arrive at a time that no longer exists.
- **Check to reuse:** Given an approved booking, when staff move then cancel it, then each email carries the same identifier, a higher sequence and the matching method.
- **See:** [notifications](../../patterns/notifications.md), [feedback](../../references/feedback.md)

### 7. Mail without visible text had no readable body; some replies could not be sent

- **System and surface:** back-office panel · shared inbox receiving and answering customer email
- **Before:** A message whose markup had no visible text (blank or attachment-only) kept that markup as its body. Inferred: it was rejected or shown blank, since the store requires a non-empty body. A reply was routed only when the original carried a message identifier.
- **Cause:** Emptiness was tested on raw markup, not visible text. Reply routing treated a threading header as required.
- **Fix:** Markup without visible text falls back to a plain body listing attachment names, and keeps the original for the detail view. A reply needs only a verified recipient; the threading header is optional.
- **Evidence:** regression test added with the fix. Asserts the fallback body and a sent reply without an identifier.
- **Severity if unfixed:** high · a customer request could sit unread or unanswered.
- **Check to reuse:** Given an inbound mail with markup, no text, one attachment and no message identifier, when it is received, then the list shows the attachment name and **Reply** sends to the verified sender.
- **See:** [empty and error states](../../patterns/empty-and-error-states.md), [notifications](../../patterns/notifications.md)

### 8. Unticked confirmation sent an irreversible merge back to an empty first step

- **System and surface:** back-office panel · two-step record merge: pick target, compare, confirm
- **Before:** Submitting without ticking the irreversible-action checkbox redirected to the first step, target gone. The warning was a transient message after the redirect. Inferred: away from the checkbox.
- **Cause:** Every error path redirected to the bare form address, dropping target and per-field choices.
- **Fix:** A missing confirmation re-renders the comparison step with target, edited values and choices kept, and an inline error above the button.
- **Second attempt:** The first change also carried the target in the address on other refusals. A follow-up switched that off, so those still return to an empty first step.
- **Evidence:** regression test added with the fix. Asserts the re-rendered step keeps the target and nothing is merged. A follow-up corrected the test, which read the wrong form.
- **Severity if unfixed:** high · the person could loop back to an empty first step and never finish.
- **Check to reuse:** Given the comparison step with choices made, when it is submitted without the confirmation, then the same step renders with choices intact and nothing is merged.
- **See:** [wizards](../../patterns/wizards.md), [forms](../../patterns/forms.md), [cognition](../../references/cognition.md)

### 9. Second notice dropped when two landed on the same day

- **System and surface:** external-user portal · scheduled notice emails
- **Before:** With notice dates shifted to an allowed sending day, two notices could fall on one day. Only the first was sent.
- **Cause:** The function answering what is due today returned the first match, not all. Collisions became possible only with date shifting.
- **Fix:** The function returns every due notice and the job iterates over them. The idempotency key is unchanged, so a rerun does not duplicate.
- **Evidence:** regression test added with the fix. Covers collisions and a rerun that sends nothing new.
- **Severity if unfixed:** medium · a contact could miss one of the notices.
- **Check to reuse:** Given two notices that shift onto the same day, when the job runs twice that day, then each is sent exactly once.
- **See:** [notifications](../../patterns/notifications.md), [instrumentation](../../references/instrumentation.md)

### 10. Messaging-app window opened after the save, outside the click

- **System and surface:** marketing site · contact form with a continue-in-messaging-app option
- **Before:** The enquiry was saved, then the page tried to open the messaging app in a new tab. Inferred: browsers that block windows not tied to a user action suppressed it. The success state offered no other way to continue.
- **Cause:** The window was opened only after the awaited request resolved.
- **Fix:** A blank tab opens in the click handler and is pointed at the messaging link once the save succeeds. Every failure path closes it. The success state shows a fallback link.
- **Evidence:** regression test added with the fix. Source-level assertions only; no browser test reproduces the block.
- **Severity if unfixed:** medium · the person could believe a conversation had started when only the form was saved.
- **Check to reuse:** Given a browser that blocks windows opened outside a user action, when the form is submitted with the messaging option, then the app opens or a visible link to it is shown.
- **See:** [forms](../../patterns/forms.md), [mobile](../../patterns/mobile.md), [feedback](../../references/feedback.md)

## What repeats

- Cases 1, 3, 4: the action was reachable by an input no guard covered: a submit the dialog could not cancel, an implicit Enter, a page-wide key.
- Cases 1, 2, 6: the first fix was partial. A dialog that did not block, a second panel left behind, a pending state that still got an invite.
- Cases 2, 9: a scheduled send depended on state that another change touched. A manual action wrote the job's flag; a date shift created collisions the job could not express.
- Cases 2, 3: after the fix the confirmation or the response names the person a message goes to. Case 4: the confirmation says what is deleted.
- Cases 5, 6, 7: an outside party applied rules the code had not mirrored: the vendor's item status, the calendar client's identifier and sequence, mail with no visible text or no message identifier.
- Cases 8, 10: the write was handled correctly, but the way forward was lost: choices dropped when the confirmation was missing, a next step that depended on a window that may never open.
