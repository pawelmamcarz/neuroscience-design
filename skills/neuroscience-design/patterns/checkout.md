# Checkout

Covers the path from reviewing an order to a verified receipt for one consequential payment or order. Load [forms](forms.md) for address and card field entry, and [mobile](mobile.md) for touch reach, on-screen keyboards and return after leaving the app.

## States to design

| What the system knows | What the person sees | What to verify |
| --- | --- | --- |
| Order is priced. Nothing is sent. | Total, currency, recipient and payment method next to the commit control. The label names the outcome and amount. | The shown total equals the amount the fixture would charge after tax, shipping and discount. |
| One attempt is sent. No answer yet. | A stable activity label such as **Sending payment…**. No percentage, no success cue. | A second tap, Enter or reload sends no second request. The status change is announced without moving focus. |
| The processor rejected the attempt. Nothing was charged. | What was refused in plain text, that no charge was made, and the next safe action. | Cart, address and non-sensitive input survive. Retry creates a new attempt only after the rejection is confirmed. |
| The response was lost. Outcome is unknown. | **Payment status unknown** with a control that checks this attempt. No retry yet. | Checking resolves the same attempt. The fixture ledger holds one effect, or none, never two. |
| An extra step is pending outside the page, such as bank authentication or a wallet sheet. | Where the person is, what is waiting, and how to return or cancel. | Cancel, timeout and Back from the external step each land on a labeled state with the order intact. |
| The person left and came back: reload, closed tab, restored app or expired session. | The current state of the same attempt, or the unsent order. | Reopening recovers attempt identity from the server. A repeated submission of the confirmation page writes nothing. |
| Payment is committed and confirmed. | **Paid** with amount, recipient, reference and next action. | Receipt values match the fixture ledger record. Confirmation is clear with sound, vibration and motion off. |

## Common failures

- **Double charge on repeat action.** Potential critical. Two taps, or a retry after a timeout, produce two ledger effects. People may pay twice and need support to recover. Bind each attempt to one identity that the server deduplicates. Disabling the button is not enough.
- **Unknown shown as failure.** Potential critical. A dropped response renders "Payment failed, try again" while the write committed. A retry may then duplicate the charge. Show unknown status and reconcile that attempt before offering retry.
- **Success before confirmation.** Potential high. A checkmark, haptic or redirect fires on request sent or accepted. People may leave believing an uncommitted payment succeeded. Tie success cues to the confirmed state only.
- **Total changes at commitment.** Potential high. Shipping, tax or a fee appears after the last review, or the button amount differs from the summary. People may commit to an amount they did not check. Recompute and show the final total before the commit control becomes active, and name what changed.
- **Rejection wipes the order.** Potential high. A declined method returns an empty form or an emptied cart. Re-entry may cause abandonment or new entry errors. Keep the order and valid non-sensitive input, and move focus to the error text.
- **Dead end after the external step.** Potential high. Cancelling bank authentication or pressing Back lands on a blank or expired page. People cannot tell whether they were charged. Route every return to a state from the table above.
- **Vague decline copy.** Potential medium. "Something went wrong" with no statement about the charge. People may repeat the same failing action. Say what was refused, whether anything was charged, and one next step.
- **Receipt mismatch.** Potential medium. The confirmation shows a rounded amount, another currency format or no reference. People may be unable to reconcile it with a bank statement. Render the receipt from the committed record.

## Probes

Run on an isolated fixture with synthetic cards, a fixture ledger and no live processor. The [runner](../scripts/README.md) covers one local POST with optional steps before it, Back and reload checks, a narrow touch viewport and forced colors. Steps may send only same-origin GETs. Give the rest as manual steps and mark unexecuted probes.

1. Normal payment. Record requests sent, ledger effects and the exact terminal text.
2. Second tap and Enter during pending. Count requests and ledger effects.
3. Slow response at a fixture-chosen delay. Record what the screen claims at each moment and whether any claim outruns the evidence.
4. Explicit rejection. Record preserved fields, focus position, error text and whether it states that no charge was made.
5. Committed write with a dropped response. Reload, check status and count ledger effects. Record whether retry was offered before reconciliation. Repeat with a dropped request that wrote nothing, and record whether the screen then states that no charge was made.
6. Back during pending and Back from the confirmation page. Record the state shown and any new request.
7. Cancel or time out the simulated external authentication step. Record the landing state and cart contents.
8. Change address or apply a discount, then return to review. Compare the summary total, the button amount and the fixture charge.
9. Keyboard only, with visible focus. Then a screen reader pass on pending, rejection, unknown and success. Record what is announced and how often. A person must judge whether it is understandable.
10. Reduced motion, sound and vibration off, narrow width and zoom. Record whether total, status and error stay visible beside the commit control.

## Acceptance checks

- Given a pending attempt, when the person activates the commit control again by pointer or keyboard, then the request count and the fixture ledger effect count both stay at one.
- Given a committed write whose response was lost, when the person reloads and checks status, then the screen shows the committed receipt for the same attempt and the fixture ledger holds exactly one effect.
- Given an unknown outcome, when the screen renders, then it shows neither a success cue nor a failure message, and retry is unavailable until a status check resolves that attempt.
- Given a confirmed rejection, when the error appears, then cart, address and non-sensitive input are intact, the text states that no charge was made, and the error either holds focus or sits in a status region present in the accessibility tree.
- Given a change to shipping, tax or discount, when the person reaches the commit control, then the summary total, the control label and the charged amount are equal.
- Given confirmed success, when sound, vibration and motion are off, then amount, recipient and reference are readable as text and match the fixture ledger record.

## Limits and counterexamples

- Repeat buyers and trained operators may prefer a one-step purchase. Adding a review screen can slow them without reducing errors. Compare wrong orders and reversals for new and frequent buyers separately before changing a familiar flow.
- Regulated and processor-hosted steps can dictate wording, redirects, authentication and how much decline detail may be shown. Platform wallet sheets own their layout and feedback. Design the states around them, and do not restyle them.
- Pinning recipient, address or saved method details can expose personal data on shared or public screens. Preserving card input after rejection may conflict with security rules. Prefer masked values and re-entry of sensitive fields.
- A precise decline reason can help an attacker test stolen cards. Agree the level of detail with the fraud and domain owners.
- A screenshot shows layout only. Code can suggest but not prove idempotency. Neither shows backend deduplication, processor behavior, real screen reader output or whether people noticed the total. The [fixture runner](../scripts/README.md) and automated checks cannot establish accessibility or perception.

## Related

- [Cognition](../references/cognition.md) for keeping amounts visible and fee definitions beside prices.
- [Attention and action](../references/attention.md) for grouping totals with the commit control and separating neighboring targets.
- [Feedback](../references/feedback.md) for waiting, premature success cues and endings.
- [Accessibility and ethics](../references/accessibility.md) for [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), [redundant entry](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html), and comparable accept and decline paths.
- [Deceptive patterns](../references/deceptive-patterns.md) for hidden costs, drip pricing and preselected paid options.
- [Instrumentation](../references/instrumentation.md) for attempted, accepted, committed, rejected, unknown and reconciled events under one attempt identity.
- [Evidence guide](../references/scientific-sources.md) for source types and transfer limits.
- Sibling playbooks: [forms](forms.md) for address and card field entry, [mobile](mobile.md) for touch, on-screen keyboards and return after leaving the app, [wizards](wizards.md) for a long sequence that ends in a payment, [enterprise ERP](enterprise-erp.md) for batch payments with mixed results, [settings](settings.md) for plan changes and cancelling a renewal, [notifications](notifications.md) for a payment started from a notification, [offline and sync](offline-and-sync.md) for why a payment may not be queued without a connection, [voice and conversational](voice-and-conversational.md) for readback before a spoken payment, [AI interfaces](ai-interfaces.md) for delegated purchases.
- Field cases, real fixes anonymized: [lost responses and double submit](../examples/field-cases/lost-response-and-double-submit.md), [sessions, login and one-time links](../examples/field-cases/sessions-login-and-links.md). Reuse the checks, not the cases as evidence.
