# Collaboration

Covers two or more people editing one object, from the permission sentence to a concurrent edit and a lost response. Expertise may differ. Input may be pointer or keyboard, concurrent or briefly offline. The object may be a document someone else will act on. This is not the single-user queue in [offline and sync](offline-and-sync.md). Presence, if shown, is a sentence about who is here, not a separate product. Load [AI interfaces](ai-interfaces.md) when one editor is a model.

## States to design

| What the system knows | What the person sees | What to verify |
| --- | --- | --- |
| Sharing has started. The access list says who can view, edit or add people. | A permission sentence that matches that list, and a collaboration control. Not a copy sent while the sentence says "can edit". | The sentence and the fixture access list match before send. |
| Two people edit different fields. Both writes are known. | Both values remain. | The fixture document holds both. |
| Two people edit the same field. One value is kept. | Which value remains, and the other person's text still visible as not applied. | One stored value. The discarded text is still on screen. |
| One client's response is lost after a write. | **Unknown**, not **Saved**. | A status check resolves the same write. No second copy is created by retry. |
| On visionOS, one person moves a shared window to a Full Space. | The others are told the shared view paused. | A fixture flag that stands in for Full Space changes what the other client is told. |

## Common failures

- **Permission sentence does not match the access list.** Potential critical where the recipient can change a record someone else will act on, otherwise high. The person believes they invited an editor and sent a copy, or the reverse. Compare the sentence to the fixture access list before send.
- **Same-field edit disappears.** Potential high. A concurrent edit is dropped with no statement of whose value remains and no preserved copy of the lost text. Keep one value, name that outcome, and show the other text as not applied.
- **Lost response shown as saved.** Potential critical where the write is consequential, otherwise high. Say unknown, and recover the same attempt. Do not claim the document converged because an algorithm is named.
- **Shared view pauses in silence.** Potential medium. One person enters a Full Space and the others' shared view stops with no statement. Say that the stream paused. The [spatial windows](spatial-windows.md) playbook covers gaze and windows. This row is only the pause notice.

## Probes

Run with two fixture users and one synthetic document. No live vendor sync. The [runner](../scripts/README.md) covers one local POST. A second editor, a dropped response and a Full Space flag are manual. Mark unexecuted steps.

1. Edit different fields, then the same field. Count stored versions and record the text each person still sees.
2. Drop one client's response after a write. Record whether the screen says saved or unknown.
3. Compare the permission sentence with the fixture access list before send.
4. Set a fixture flag that stands in for Full Space. Record what the other client is told.

## Acceptance checks

- Given edits to different fields, when both responses return, then both values remain.
- Given edits to the same field, when one value is kept, then the screen names that outcome and still shows the other text as not applied.
- Given a lost response, when the client renders, then the state is unknown, not saved.
- Given a permission sentence, when send is offered, then the sentence matches the fixture access list.

## Limits and counterexamples

- The opened source is platform guidance for system chrome and honesty of sharing state. It does not specify a merge algorithm, and it is not a measured conflict rate. No 2020–2026 experiment on conflict awareness was opened. [Apple HIG, Collaboration and sharing](https://developer.apple.com/design/human-interface-guidelines/collaboration-and-sharing).
- Do not claim the document converged because a technique is named. Verify stored values.
- Read receipts and "delivered versus seen" stay in [notifications](notifications.md).

## Related

- [Feedback](../references/feedback.md) for unknown versus confirmed outcomes.
- [Attention and action](../references/attention.md) for a change the other person may miss.
- [Evidence guide](../references/scientific-sources.md).
- Sibling playbooks: [offline and sync](offline-and-sync.md), [notifications](notifications.md), [spatial windows](spatial-windows.md), [AI interfaces](ai-interfaces.md).
- Field cases, real fixes anonymized: [time and stale state](../examples/field-cases/time-and-stale-state.md), [lost input and live refresh](../examples/field-cases/data-loss-and-live-refresh.md). Reuse the checks, not the cases as evidence.
