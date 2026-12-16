# Task review

> Fictional example. "Brackwater ERP" and the distributor are invented. Operators, orders, counts and timings are synthetic. Nothing here is a real measurement. The case shows the Limit side of a heuristic: a simplification that would likely hurt trained users.

Task and completion criterion: enter a multi-line sales order from a paper or emailed purchase order and post it with the correct customer, items and quantities · audience: trained order-entry operators who key orders for most of a shift, keyboard only, numeric keypad · environment: fixture tenant `fx-erp-07` with synthetic customers and items, desktop, hardware keyboard · evidence supplied: reviewer walk-through on the fixture, a design proposal for a three-step wizard and a customer picker (static mockups and a clickable prototype), four scripted orders keyed by the reviewer in the grid and in the prototype, following an operator script · untested states: real operators, real order mix, concurrent edits, batch import, slow integration, screen reader output, occasional users.

The request was: "The order grid looks overwhelming. Review the proposal to replace it with a guided wizard and a customer picker."

## What works

Preserve these. Each was observed on the fixture.

- One dense grid holds customer, ship-to and all lines. Nothing needed for a line sits on another screen.
- Direct code entry. Typing a customer or item code and Tab resolves it. The resolved name and city appear beside the code before commit.
- Stable column order and Tab order. Enter on the last cell opens a new line with the cursor in the item code.
- The whole task completes without the pointer. Focus is visible on every cell.
- A rejected line keeps the keyed values and shows the reason in text on that line.
- Post shows the line count and order total beside the control.

## Findings ordered by consequence

| Screen / state | Severity and confidence | Observation and reproduction | Possible impact and alternative explanation | Smallest fix | Given / When / Then |
| --- | --- | --- | --- | --- | --- |
| Proposal · wizard replaces grid | Severity: high (may block trained work and raise wrong records). Confidence: low to medium. Mockups and scripted sessions only, no operators. | Mockups split the task into Customer, Lines, Review. A line needs the ship-to shown on step 1. In the scripted sessions on a clickable prototype the reviewer went back from Lines to Customer in 3 of 4 orders to recheck ship-to. The grid needed no such navigation in 4 of 4. | Inferred: more lookups across screens and more load for people who currently hold nothing in memory. See the Limit under cognitive load. Alternative: operators may memorize ship-to more reliably than the reviewer did. Occasional users may benefit. Neither was observed. | Do not replace the grid. If occasional users struggle, offer the guided path as an optional entry mode and keep the grid as default for the operator role. | Given a trained operator and a 10-line synthetic order, when keyed in the grid and in the wizard, then wrong-record count and backward navigations are recorded for both and the wizard is not adopted for operators if it is worse on wrong records. |
| Proposal · picker replaces direct code entry | Severity: high. Confidence: medium. Prototype behavior observed, operator effect inferred. | The prototype picker opens a searchable list and commits the highlighted first match on Enter. Typing the code `C-1042` and Enter selected `C-10420` in 2 of 6 reviewer attempts because the list had not finished filtering. | Inferred: a wrong customer may be posted and found only at reconciliation. Alternative: the timing may be a prototype artifact. The built control may filter synchronously. | Keep direct code entry. Resolve only on an exact code. Show name and city beside it. Offer search as a separate key, not as the default. | Given an exact customer code typed and confirmed, when a longer code shares its prefix, then the exact code resolves and the name shown matches the fixture record. |
| Proposal · confirmation dialog on every post | Severity: medium. Confidence: low. Inference from repeated-use guidance, not observed. | Mockup adds "Are you sure you want to post?" with no order detail. The current screen already shows count and total beside Post. | Inferred: after many repetitions the dialog may be dismissed without reading, and adds a keystroke per order. Alternative: it may catch some accidental posts. No accidental post was observed in the sessions. | Do not add it. Keep count and total beside Post. Reserve an affected-records review for bulk and hard-to-reverse actions. | Given a planted wrong line count, when operators post with and without the dialog, then detection of the planted error is compared before the dialog is adopted. |
| Current grid · quantity and unit | Severity: medium (recoverable until posting). Confidence: high. | Quantity cell accepts a number with no unit shown. Item `IT-220` is stocked in boxes of 12 and sold in single units. The unit appears only in the item master screen. Observed on the fixture. | Inferred: a wrong quantity may be posted for items with mixed units. Alternative: trained operators may know the units of frequent items. Rare items are the risk. | Show the selling unit as read-only text beside the quantity cell. No new step, no new column to tab through. | Given an item whose stock unit differs from its selling unit, when the item code resolves, then the selling unit is visible in the line without leaving the grid and Tab order is unchanged. |
| Current grid · first use | Severity: low for the stated audience. Confidence: low. | No column help. The reviewer needed the manual to learn that F4 opens item search. | Inferred: occasional users may be blocked. They are outside the stated audience. Alternative: training may cover this. Not checked. | List the shortcut keys in a dismissible footer line. Do not restructure the screen. | Given a new user on the grid, when they look for item search, then the key is visible on the screen without opening help. |

### What the heuristic says and where it stops

Reducing choices and splitting work can help a person who is learning a task. See [cognition](../references/cognition.md). The same change can add lookups for a person who already has a fast, stable routine. See [attention and action](../references/attention.md) for repeated use and the limits and counterexamples in [enterprise ERP](../patterns/enterprise-erp.md). "Looks overwhelming" is a reaction to a screenshot by someone who does not do the task. It is not evidence about operators. There is no universal column or field count.

Recommendation: keep the grid, direct entry and shortcuts. Make one additive change, the selling unit. Test before any restructuring.

## Verification

- Build and fixture: `fx-erp-07`, synthetic customers `C-1000` to `C-1099` plus the planted `C-10420`, synthetic items. Clickable prototype for the wizard and picker. Device: desktop, hardware keyboard.
- Attempts: 4 scripted orders in the grid, 4 in the wizard prototype, 6 picker attempts with the prefix collision, 2 rejected lines in the grid. All keyed by the reviewer, who is not a trained operator.

| Check | Result |
| --- | --- |
| Grid task completes by keyboard with visible focus | passed, 4 of 4 |
| Grid shows resolved customer name before commit | passed, 4 of 4 |
| Rejected line keeps keyed values and reason | passed, 2 of 2 |
| Wizard needs no backward navigation for ship-to | failed, 3 of 4 went back |
| Picker resolves an exact code under a prefix collision | failed, 2 of 6 selected the longer code |
| Selling unit visible in the line | failed, absent |
| Wrong-record rate for trained operators, grid against wizard | untested |
| Time per correct order for trained operators | untested |
| Occasional users on either design | untested |
| Screen reader output in the grid | untested |
| Duplicate posting on repeat Post or lost response | untested |

Unresolved critical risks: none demonstrated. Duplicate posting and lost-response behavior were not probed and remain unknown.

Limits: the reviewer's sessions cannot stand in for operators. The conclusion is a recommendation to test with operators before changing a familiar tool, not a result about them. Compare wrong records and time per correct order for trained and occasional users separately. No score was requested.

Related: [enterprise ERP](../patterns/enterprise-erp.md), [forms](../patterns/forms.md), [cognition](../references/cognition.md), [attention and action](../references/attention.md), [feedback](../references/feedback.md), [evidence guide](../references/scientific-sources.md).
