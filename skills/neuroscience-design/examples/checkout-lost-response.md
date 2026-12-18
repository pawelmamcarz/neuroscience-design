# Task review

> Fictional example. "Larkspur Tickets" is an invented product. All orders, amounts, run counts and ledger records are synthetic and come from an imagined isolated fixture. Nothing here is a real measurement.

Task and completion criterion: buy one event ticket and see a receipt that matches exactly one ledger charge · audience: occasional buyers on a phone, first or second purchase · environment: local fixture build `fx-checkout-14`, synthetic card, fixture ledger, no live processor, mobile viewport, touch and keyboard · evidence supplied: fixture runs by the reviewer, request log, ledger rows, screenshots of each state · untested states: bank authentication step, wallet sheet, real screen reader output, real network conditions, session expiry, discount codes.

## What works

- The commit control reads **Pay 48.00 EUR** and sits beside the total, event name and masked card. Observed in all runs.
- A confirmed rejection keeps the cart and the address, states "Card declined. No charge was made." and moves focus to the message. Observed in 3 of 3 rejection runs.
- Pending shows a stable **Sending payment…** label with no percentage. Observed in all runs.
- The receipt on the normal path shows amount, event and reference, and matches the ledger row. Observed in 5 of 5 normal runs.

## Findings ordered by consequence

| Screen / state | Severity and confidence | Observation and reproduction | Possible impact and alternative explanation | Smallest fix | Given / When / Then |
| --- | --- | --- | --- | --- | --- |
| Pay · committed write, response dropped | Severity: critical (duplicate consequential action). Confidence: high on the fixture, unknown for the live processor. | Fixture commits the charge and drops the response. After the timeout the screen shows "Payment failed. Try again." with an active **Try again**. Tapping it sends a second POST with a new attempt identity. Ledger holds two charges of 48.00 EUR. Reproduced in 4 of 4 runs. | Inferred: a buyer may pay twice and need support to recover. Alternative: the live processor may deduplicate by card and amount within a window. Not verified. The fixture has no such rule. | Show **Payment status unknown** with **Check status**. Reuse one attempt identity that the server deduplicates. Offer retry only after the check resolves to not charged. | Given a committed charge whose response was lost, when the buyer reloads or activates Check status, then the screen shows the receipt for the same attempt and the ledger holds exactly one charge. |
| Pay · pending, second activation | Severity: critical (duplicate consequential action). Confidence: medium. Reproduced only by keyboard. | During pending the button looks disabled to touch. Second tap sent no request in 5 of 5 runs. Pressing Enter in the card field during pending sent a second POST in 2 of 5 runs. Ledger held two charges in both. | Inferred: keyboard and assistive technology users may be exposed where touch users are not. Alternative: the timing may depend on fixture delay. The live form may differ. | Deduplicate on the server by attempt identity. Do not rely on the disabled button. Ignore form submit while an attempt is open. | Given a pending attempt, when the buyer activates the commit control again by pointer or by Enter, then request count and ledger charge count both stay at one. |
| Pay · request dropped, nothing written | Severity: high (costly recovery). Confidence: high on the fixture. | Fixture drops the request before any write. Screen shows the same "Payment failed. Try again." It does not say whether a charge was made. Reproduced in 3 of 3 runs. | Inferred: the buyer cannot tell this state from the committed case above and may abandon or contact support. Alternative: some buyers may check their bank app instead. Not observed. | After the status check resolves, state "No charge was made" in text, then offer retry. | Given a dropped request with no ledger row, when the status check completes, then the screen states that no charge was made and retry creates one new attempt. |
| Confirmation · Back | Severity: medium (recoverable friction). Confidence: high. | Back from the receipt returns to the review screen with an active **Pay 48.00 EUR**. No request was sent on Back itself. Activating Pay there was not tested, to keep the finding separate. | Inferred: the buyer may believe the order is unpaid. Alternative: the buyer may recognize the receipt email first. Not observed. | Route Back from the receipt to the committed state for that attempt. | Given a confirmed payment, when the buyer presses Back, then the screen shows the paid state for the same attempt and no commit control for that order. |
| Unknown and pending · announcement | Severity: medium. Confidence: low. Code and accessibility tree only. | The status text changes in a `div` with no live region role in the fixture markup. No screen reader was run. | Inferred: the change may not be announced. Alternative: focus placement may cause it to be read anyway. Needs a person with a screen reader. | Put the status in a status region present in the accessibility tree at load. Do not move focus on pending. | Given a pending or unknown state, when it renders, then the status text is exposed in a status region and focus stays where it was. |

### Before and after

Before, as observed on the fixture:

| System knows | Buyer sees | Next control |
| --- | --- | --- |
| Charge committed, response lost | "Payment failed. Try again." | **Try again** creates a new attempt |
| Request lost, nothing written | "Payment failed. Try again." | **Try again** creates a new attempt |
| Attempt pending | **Sending payment…**, button dimmed | Enter in a field submits again |

After, proposed and not yet built:

| System knows | Buyer sees | Next control |
| --- | --- | --- |
| Outcome unknown | **Payment status unknown.** "We are not sure whether your card was charged. Do not pay again yet." | **Check status** reads the same attempt |
| Check resolved: committed | **Paid 48.00 EUR** with event and reference from the ledger record | **View ticket** |
| Check resolved: not charged | "No charge was made." | **Pay 48.00 EUR** opens one new attempt |
| Check itself failed | **Payment status still unknown.** | **Check again**. No retry. |
| Attempt pending | **Sending payment…** | Repeat activation by any input sends nothing |

The after table is a specification. No success is claimed for it.

## Verification

- Build and fixture: `fx-checkout-14`, synthetic card ending 0000, fixture ledger reset before every run. Device: desktop browser at a narrow viewport, touch emulation and hardware keyboard.
- Attempts: normal 5, second tap 5, Enter during pending 5, rejection 3, committed with dropped response 4, dropped request 3, Back from receipt 3.

| Check | Result |
| --- | --- |
| Normal payment writes one charge and the receipt matches it | passed, 5 of 5 |
| Second tap during pending sends no request | passed, 5 of 5 |
| Enter during pending sends no request | failed, 2 of 5 sent a second request |
| Committed with lost response resolves to one charge | failed, 4 of 4 produced two charges after Try again |
| Dropped request states that no charge was made | failed, 3 of 3 |
| Rejection preserves cart and states no charge | passed, 3 of 3 |
| Back from receipt shows the paid state | failed, 3 of 3 |
| Status changes are announced by a screen reader | untested |
| Bank authentication cancel and timeout | untested |
| Reduced motion, zoom, sound off | untested |
| Proposed after states | untested, not built |

Unresolved critical risks: duplicate charge after a lost response, duplicate charge by Enter during pending. Whether the live processor deduplicates is unknown. Do not test that on a live account. Ask the payment owner and verify on the processor sandbox.

No score was requested. Automated checks were not run and could not establish accessibility.

Related: [checkout](../patterns/checkout.md), [forms](../patterns/forms.md), [mobile](../patterns/mobile.md), [feedback](../references/feedback.md), [accessibility and ethics](../references/accessibility.md), [instrumentation](../references/instrumentation.md), [manual checks](../scripts/README.md).
