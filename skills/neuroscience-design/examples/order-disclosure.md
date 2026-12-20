# Approve a supplier order

Fictional design exercise. The approver checks the supplier, items, delivery date and total before approval. Assume occasional reference to history and frequent desktop comparison of delivery addresses. No sessions were observed.

| Section | Mobile | Desktop | Visible summary and reason |
| --- | --- | --- | --- |
| Order and approval | Open | Open | Supplier, items, units, due date, shipping fee, total and approval action determine the decision. |
| Delivery instructions | Closed | Open beside items | Show destination and date on both. Desktop staff compare addresses across lines. Show any mismatch immediately on either layout. |
| History | Closed | Closed | “History (4) · address changed” identifies the last edit. A pending approval exception stays in the main view. |
| Integration log | Closed | Closed | “Sync log” holds routine events. Failed sync affecting approval moves into view. |

Given an edited delivery note in a closed panel, when the server rejects its length, then the panel opens with the original text, a linked error and keyboard access to the field. Given a narrow window, when the approver opens history and widens the window, then history stays open and the note remains intact.

All checks untested. Compare correct approvals and missed address changes by role. If mobile approvers repeatedly need the full address, keep it open there too.
