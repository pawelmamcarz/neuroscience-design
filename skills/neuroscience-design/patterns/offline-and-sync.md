# Offline and sync

Covers work that continues without a connection and reaches the server later: locally queued changes, sync status, stale copies, conflicts between devices, partial sync and reconnect. Load [mobile](mobile.md) for touch and app suspension during one request, [empty and error states](empty-and-error-states.md) for a view that fails to load with no stored copy, [notifications](notifications.md) for telling the person about a sync result after they left, and [data tables](data-tables.md) for an edit by another person while both are online.

## States to design

| What the system knows | What the person sees | What to verify |
| --- | --- | --- |
| Local copy and server matched at the last confirmed sync. Nothing is queued. | The content, with the time of the last confirmed sync available. No permanent banner. | The shown time equals the fixture server's last confirmed exchange, not the render time or the device clock. |
| The server cannot be reached. A stored copy is on screen. | The stored copy, labeled with when it was last confirmed. Actions that need the server say so before they are tried. | A blocked server with the network still up gives the same state as airplane mode. No stored value is presented as current. |
| A change is stored on this device and queued. Nothing is sent. | **Saved on this device. Not synced yet** on the changed item, plus a count of waiting changes. No cue shared with synced items. | The queue survives app kill, reload and restart. The fixture server holds zero writes. The count equals the queue length. |
| Queued changes are being sent. Some answers are still missing. | A stable label such as **Syncing 3 changes…**. A count of confirmed items only if the server confirmed each one. | Each change is sent once under its own identity. Editing stays possible. The start and end are announced, not every item. |
| The response for one change was lost. Its outcome is unknown. | That item marked **Sync status unknown**, with a control that checks it. No retry offered to the person yet. Other items keep their own state. | A status check reuses the same change identity. An automatic replay runs only under that identity with server deduplication, and counts as the reconciliation. The fixture ledger holds one effect or none, never two. |
| The server rejected a change: validation, permission, or the record was deleted elsewhere. | The item marked not synced, the reason in text, and the local version kept with edit and discard. | The rejected change stays readable and editable. Later independent changes still sync. Nothing is dropped silently. |
| The same record changed on another device since this copy was read. | Both versions, with which fields differ and when and where each was made. A choice to keep one, keep both or merge. | Neither version is overwritten before the choice. Cancel leaves both intact. The outcome matches the choice on both fixture devices. |
| Sync ended with a mix: some changes committed, some rejected, some unknown. | Three groups with counts and a link to each item. No single **Synced** or **Sync failed** for the whole run. | The three counts equal the fixture ledger and the server's rejections. No committed change is offered for retry. |
| Every queued change is committed and confirmed. | **Synced** with the confirmation time. Markers on individual items are cleared. | Records on the fixture server equal the local records, by count and by content. A second device shows them after its own sync. |

## Common failures

- **Silent overwrite between devices.** Potential critical where the replaced version cannot be recovered, otherwise high. The later upload replaces a newer or different edit, often ordered by device clock. People may lose work with no trace. Detect the conflict against the version that was read, keep both versions and ask.
- **Duplicate on retry after reconnect.** Potential critical where the change is consequential, such as an order or a sent message, otherwise high. A queued create is sent, the response is lost, and the retry creates a second record. People may send or order twice without knowing. Give each queued change one identity that the server deduplicates. Reuse it on every retry and status check.
- **Queue lost without warning.** Potential critical where the changes exist nowhere else, otherwise high. Sign-out, account switch, storage eviction, reinstall or an app update discards unsynced changes. People may believe the work is on the server. State the number of unsynced changes before any action that clears local data, and offer to sync or export first.
- **Synced shown for a queued change.** Potential high. A checkmark or "Saved" appears when the change is only on the device. People may close the app, switch device or tell a colleague the work is done. Use distinct wording and cues for stored locally, accepted and committed.
- **Stale copy shown as current.** Potential high where the values drive a decision, otherwise medium. Stored balances, stock, schedules or assignments render with no age. People may act on old values. Label the copy with its last confirmed time and say what cannot be checked offline.
- **One bad change blocks the queue.** Potential high. A rejected item is retried without end and every later change waits behind it. People may wait on work that will never arrive. Mark that item, keep it, and continue with changes that do not depend on it. Hold dependent changes and say why.
- **Reconnect replaces what the person is editing.** Potential high. A refresh on reconnect resets the open form, list position or selection. Typed input may be lost. Apply incoming changes to untouched fields only, and show a conflict for the field in use.
- **Online inferred from the device.** Potential medium. The device reports a network while the server is unreachable, for example behind a sign-in page. The screen claims online and requests hang. People may repeat an action that is still waiting. Derive status from a confirmed server exchange.
- **Partial sync reported as one result.** Potential medium. "Sync failed" or "Sync complete" covers a mix of committed, rejected and unknown changes. People may redo confirmed work or miss a rejected one. Show the three groups with counts and link each item.

## Probes

Run on an isolated fixture with synthetic records, two synthetic devices or sessions on one account, a controllable network and a fixture ledger on the server. Never queue or replay changes against real records. The [runner](../scripts/README.md) covers one local POST with optional steps before it, Back and reload checks, a narrow touch viewport and forced colors. Steps may send only same-origin GETs. It does not cover queues, stored copies or reconnect. Give the rest as manual steps and mark unexecuted probes.

1. Normal online edit. Record requests sent, ledger effects, the status text and the sync time shown.
2. Go offline, make three changes, kill and reopen the app. Record the queue count, the labels on each item and the server ledger.
3. Reconnect. Record requests per change, ledger effects, the order of sending and the exact terminal text.
4. Commit a queued change on the server and drop its response. Record the label shown before any check, then reconnect again and check status. Count ledger effects. Repeat with a dropped request that wrote nothing.
5. Queue five changes with one the server will reject. Record which sync, which wait, the reason shown and whether the rejected change is still editable.
6. Edit the same field of one record on both devices while one is offline. Sync both. Record what each device shows, what the server holds and whether any version disappeared without a choice. Repeat with an edit on one device and a delete on the other.
7. Set one device clock wrong and repeat the conflict. Record which version wins and why.
8. Block the server while the network stays up. Record the status claimed and how long a request stays without an answer.
9. With unsynced changes, sign out, switch account and clear local data through the app. Record each warning and what survives.
10. Reconnect while typing in a field that changed on the server. Record input, focus and scroll position.
11. Keyboard only, with visible focus. Then a screen reader pass on queued, syncing, unknown, rejected, conflict and synced. Record what is announced and how often. A person must judge whether it is understandable.
12. Color removed, reduced motion, narrow width and zoom. Record whether each item's sync state and the stale label stay readable as text beside the item.

## Acceptance checks

- Given the server is unreachable while the device still reports a network, when the person opens a stored copy and saves a change, then the content shows its last confirmed sync time, the item reads in text as saved on this device and not synced, no synced cue appears, and the fixture server holds zero writes.
- Given three queued changes, when the app is killed, reopened and reconnected, then each change is sent under its original identity and the fixture ledger holds exactly three effects.
- Given a committed change whose response was lost, when sync runs again as a status read or a deduplicated replay under the same change identity, then the item shows neither synced nor failed until that exchange resolves it, it resolves to synced for the same change, and the ledger effect count stays at one.
- Given a queue with one rejected change, when sync ends, then committed, rejected and unknown items are listed separately with counts, the rejected change keeps its content, and independent later changes are committed.
- Given the same field of one record edited on two devices, when the second device syncs, then both versions are shown with their differences, neither is overwritten before a choice, and the server matches the choice afterwards.
- Given unsynced changes, when the person signs out or clears local data, then the screen states how many changes would be lost before anything is removed, and cancelling keeps the queue intact.

## Limits and counterexamples

- Not every action should queue. A payment, a booking of a scarce slot or a message with a deadline may be wrong or harmful when it lands hours later. Refuse those offline in plain text, or queue them with a stated expiry. Decide with the domain owner.
- Automatic merge suits independent fields and append-only content. Asking on every difference may lead people to dismiss the prompt unread. Merging silently can hide a real disagreement. Compare lost edits and wrong merges before choosing, by record type.
- A sync marker on every item is noise where sync is fast and reliable. One summary state may serve better. Field workers on poor coverage may need the per-item view. Test with the actual connection conditions.
- Platforms limit background work, storage and wake-ups. "Syncs automatically" may not hold while the app is closed. State what was observed on the target platform and version, and mark the rest unverified.
- Local copies and conflict views can expose another person's edits or personal data on a shared or lost device. Agree retention, encryption and what a conflict may reveal with the security and privacy owners.
- A screenshot shows one label at one moment. Code can suggest but not prove deduplication, ordering or conflict detection. Simulated offline differs from weak, intermittent or captive networks. The [fixture runner](../scripts/README.md) and automated checks cannot establish accessibility or whether people understood the status.

## Related

- [Cognition](../references/cognition.md) for resumption after interruption and stating what a discard removes.
- [Attention and action](../references/attention.md) for change blindness after a refresh and habituation to repeated sync notices.
- [Feedback](../references/feedback.md) for acknowledgement kept separate from the confirmed result, and waiting without invented progress.
- [Accessibility and ethics](../references/accessibility.md) for [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), non-color state cues and [reversible, checked or reviewable data changes](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html).
- [Human–AI interaction](../references/human-ai-interaction.md) for mixed outcomes and edits made while another process writes.
- [Instrumentation](../references/instrumentation.md) for attempted, accepted, committed, rejected, unknown and reconciled events under one attempt identity, and client events lost while offline.
- [Evidence guide](../references/scientific-sources.md) for source types and transfer limits.
- Sibling playbooks: [mobile](mobile.md) for app suspension and return, [forms](forms.md) for drafts and preserved input, [data tables](data-tables.md) for per-row status and bulk results, [dashboards](dashboards.md) for stale feeds, [enterprise ERP](enterprise-erp.md) for batches with mixed results, [settings](settings.md) for preferences that differ between devices, [empty and error states](empty-and-error-states.md) for a failed load with nothing stored, [notifications](notifications.md) for sync results delivered after the person left, [checkout](checkout.md) for payment states once a payment is attempted online.
- Field cases, real fixes anonymized: [AI surfaces, search and offline sync](../examples/field-cases/ai-search-and-offline.md), [lost responses and double submit](../examples/field-cases/lost-response-and-double-submit.md), [time and stale state](../examples/field-cases/time-and-stale-state.md). Reuse the checks, not the cases as evidence.
