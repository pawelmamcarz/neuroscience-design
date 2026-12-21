# Field cases: Destructive actions and notifications

Anonymized examples. These are checks to reuse, not evidence about another product.
[Full cases and evidence](https://github.com/pawelmamcarz/neuroscience-design/blob/v2.4.0/skills/neuroscience-design/examples/field-cases/destructive-actions-and-notifications.md)

### 1. Confirmation dialog did not stop the deletion

- **Fix:** A shared helper asks inside the framework's submit hook and calls its cancel function. The question can depend on form values, so it appears only when the chosen value means deletion.
- **Check to reuse:** Given a destructive form with a confirmation, when the person declines, then zero requests are sent.

### 2. Resend switched off a scheduled delivery and mailed the wrong person

- **Fix:** Same addressee rule as fulfilment. The flag is set only after a real delivery. Sending to the recipient before the date is refused. The response names the addressee.
- **Check to reuse:** Given an order scheduled for a future date, when staff resend, then the scheduled job still delivers and the message names who was mailed.

### 3. Enter in a text field fired another action that messages the customer

- **Fix:** One form per action. Confirmations name the customer and say that a message will be sent or that the step cannot be undone. Start and done on a cancelled booking are refused; it must be restored first.
- **Check to reuse:** Given focus in a row text field, when Enter is pressed, then no status changes and no message is queued.

### 4. Single-key shortcuts decided on whichever card was first

- **Fix:** Shortcuts and their hint removed. Approved items are listed, each with **Take down** behind a confirmation that says the stored text is deleted; a note by the list says this cannot be undone.
- **Check to reuse:** Given the queue with focus on the page body, outside any field or button, when any single key is pressed, then no item changes state.

### 5. Payment taken for an item the fulfilment vendor would refuse

- **Fix:** The gate reads the vendor's live per-item status, rejects what the vendor would reject, and refuses when the read fails. An own reservation for the same order and items is reused. The deadline message carries the first cause.
- **Check to reuse:** Given an item the vendor marks as held but with no live reservation, when the customer proceeds to pay, then payment does not start and the reason is shown.

### 6. Customer calendar kept the old time after a move or cancellation

- **Fix:** Approval and move send an update, cancellation sends a cancel, all with one identifier and a rising sequence. A failure building the file no longer blocks the email.
- **Check to reuse:** Given an approved booking, when staff move then cancel it, then each email carries the same identifier, a higher sequence and the matching method.

### 7. Mail without visible text had no readable body; some replies could not be sent

- **Fix:** Markup without visible text falls back to a plain body listing attachment names, and keeps the original for the detail view. A reply needs only a verified recipient; the threading header is optional.
- **Check to reuse:** Given an inbound mail with markup, no text, one attachment and no message identifier, when it is received, then the list shows the attachment name and **Reply** sends to the verified sender.

### 8. Unticked confirmation sent an irreversible merge back to an empty first step

- **Fix:** A missing confirmation re-renders the comparison step with target, edited values and choices kept, and an inline error above the button.
- **Check to reuse:** Given the comparison step with choices made, when it is submitted without the confirmation, then the same step renders with choices intact and nothing is merged.

### 9. Second notice dropped when two landed on the same day

- **Fix:** The function returns every due notice and the job iterates over them. The idempotency key is unchanged, so a rerun does not duplicate.
- **Check to reuse:** Given two notices that shift onto the same day, when the job runs twice that day, then each is sent exactly once.

### 10. Messaging-app window opened after the save, outside the click

- **Fix:** A blank tab opens in the click handler and is pointed at the messaging link once the save succeeds. Every failure path closes it. The success state shows a fallback link.
- **Check to reuse:** Given a browser that blocks windows opened outside a user action, when the form is submitted with the messaging option, then the app opens or a visible link to it is shown.
