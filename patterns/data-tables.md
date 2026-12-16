# Data tables

Covers selecting rows in a paged, sortable, filterable table, editing cells in place, and running bulk actions, including destructive ones, through mixed results, undo and concurrent edits. Load [enterprise ERP](enterprise-erp.md) for repeated keyed entry and posted batches under accounting rules, [search and filtering](search-and-filtering.md) for building the query that fills the table, [dashboards](dashboards.md) for spotting an exception on a refreshing view, and [forms](forms.md) for editing one whole record.

## States to design

| What the system knows | What the person sees | What to verify |
| --- | --- | --- |
| A filter, sort and page are applied. Nothing is selected. The match count comes from the server. | Filter and sort stated in text beside the table. The number of matching rows and the rows shown on this page. | The stated match count equals the fixture's count for that filter. Reload and Back restore filter, sort and page. |
| Rows are selected by record identity. Some may sit on other pages or be hidden by a later filter. Nothing is sent. | A selection count in text with its scope: these rows on this page, or all rows matching the filter. Selected rows not visible are counted separately, with a way to show them or clear them. | The count equals the set of identities the fixture would receive. Sort, page change and refresh keep the same identities selected. The header checkbox state is exposed as text, not only as a glyph. |
| A cell is in edit. Its value differs from the stored value. Nothing is saved. | The cell marked unsaved by text or icon. How to commit and how to cancel. The stored value returns on cancel. | Escape restores the stored value and sends nothing. Sort, filter, paging or refresh neither discards the edit silently nor commits it. |
| A bulk action is opened on the selection. Nothing is sent. | The action named by outcome, the count, the scope, identifying fields of affected rows, and whether it can be undone. For deletion, what else is removed with each row. | Declining writes nothing. The identities shown equal the identities sent. The stated reversibility matches the fixture. |
| An inline save or bulk action is sent. No answer yet, or the response was lost. | Pending on the edited cell or the affected rows, with a stable activity label. Counts only when the server reports them. After a lost response, **Status unknown** with a control that checks this action. No success cue, no retry, no undo yet. | A second activation, Enter or reload sends no second request. Checking resolves the same action. Each row holds one effect or none in the fixture ledger, never two. |
| The server answered per row: all changed, or some changed and others rejected, not processed, or in conflict with another person's change. | Three groups with counts: changed, rejected with a reason per row, not processed. A control that narrows the table to rows not changed. For a conflict, the person's value, the current stored value and the choices. | Each row sits in exactly one group. Changed rows persist after reload. Retry sends only rows not changed. A conflicting save overwrites nothing silently. |
| The action is committed. The server can reverse it, or it cannot. | Undo that names the action and row count, offered only where reversal exists. Otherwise a plain statement of what is permanent. Undo shows its own pending and confirmed states. | Undo restores exactly that action's rows, with prior values and linked records, in the fixture. It does not revert later changes by others without notice. |

## Common failures

- **Action scope differs from what was reviewed.** Potential critical where the action is destructive or hard to reverse, otherwise high. The header checkbox selects the visible page while the action runs on every match, or rows selected under an earlier filter stay selected while hidden. The change may land on records the person never saw. State count and scope beside the action, count hidden selected rows separately, and send record identities, not a re-run of the filter.
- **Selection follows position, not record.** Potential critical where the action is irreversible, otherwise high. A sort, refresh or inserted row shifts content and the checkmark stays on the row index. The action may hit a different record. Key selection to record identity and name the records in the confirmation.
- **Inline edit lost or committed by accident.** Potential high. Paging, sorting, a background refresh or a click outside the cell drops a typed value, or saves a half-typed one. People may believe a correction was stored, or store a wrong value unnoticed. Mark unsaved cells, define one commit rule for Enter, Tab and blur, and ask before discarding.
- **Whole selection retried after a mixed or lost result.** Potential critical where a repeat has a consequential effect, such as a send, a refund or an increment, otherwise high. One Retry control resends every row. Rows that already changed may be acted on twice. Give each row in the action one identity the server deduplicates, reconcile unknown rows first and target retry at rows not changed.
- **Silent overwrite of a concurrent edit.** Potential critical where the field is consequential, otherwise high. A stale cell saves over a newer value, or a bulk action resets a field another person just changed. Neither person may learn that a change was lost. Detect the version conflict per row and show both values.
- **Undo that does not undo.** Potential critical where data is lost for good, otherwise high. Undo is offered for a deletion with removed attachments, a sent message or an external call, or it disappears on a timer before it can be reached. People may rely on a reversal that does not exist. Offer undo only where the server can restore the exact rows, and state what is permanent before commitment.
- **Destructive confirmation without identity.** Potential critical. "Delete 48 items?" shows a count and no records, sits beside a routine action, or looks the same as every other confirmation. People may confirm from habit. Show identifying fields, put exceptions first, separate the destructive control and reserve the review for hard-to-reverse actions. See [habituation](../references/attention.md).
- **Saved row vanishes or jumps.** Potential medium. An edit changes the sorted or filtered column and the row leaves the view the moment it saves. People may think the edit failed and repeat it. Hold the row in place, marked as no longer matching, until the person refreshes or moves on.

## Probes

Run on an isolated fixture with synthetic rows spread over several pages, a fixture ledger and a second synthetic user. Never run a bulk action or deletion on real records. The [runner](../scripts/README.md) covers a single local POST action. Selection, inline edit and bulk results need app-specific setup. Give the rest as manual steps and mark unexecuted probes.

1. Use the header checkbox on a filtered, paged table. Open a bulk action. Compare the stated count and scope with the identities the fixture receives.
2. Select rows on two pages. Narrow the filter so some selected rows are hidden. Record what the selection count says, then run the action and list changed records.
3. Select a row, then sort, refresh and insert a row above it from the fixture. Record which record identity stays selected.
4. Start an inline edit. In separate runs press Escape, Tab and Enter, click outside, change page, sort and trigger a refresh. Record whether the value is kept, discarded or written, and what the person is told.
5. Save an inline edit twice in quick succession, then activate a bulk action twice. Count requests and ledger effects per row.
6. Decline the bulk confirmation, then close it with Escape. Count writes. The expected count is zero.
7. Run a bulk action the fixture splits into changed, rejected and not processed rows. Record the groups, the reasons and the selection afterwards. Retry and count requests per row.
8. Commit a bulk action and drop the response. Record whether retry or undo is offered before a status check. Check status and count effects per row.
9. Change one row as the second synthetic user, and delete another. Save a stale inline edit, then run a bulk action over both. Record what is shown and what is stored.
10. Undo a bulk edit and a bulk deletion. Compare restored rows, values and linked records with the fixture's prior state. Repeat after the second user edits one affected row. Activate undo twice and count effects.
11. Edit the sorted column and a filtered column so the row no longer matches. Record where the row goes and what marks it.
12. Keyboard only: move through cells, select a range, toggle the header checkbox, edit, commit, cancel, open and decline a bulk action. Record focus position after save, deletion, refresh and dialog close.
13. Screen reader pass on selection count and scope, unsaved cell, pending, mixed result, conflict and undo. Record what is announced and how often. A person must judge whether it is understandable. Then check zoom, narrow width, reduced motion and color removed. Record row states that depend on color alone.

## Acceptance checks

- Given rows selected across pages and a filter change that hides some of them, when the person opens a bulk action, then the confirmation states count, scope and the hidden selected count, and the records changed in the fixture equal the identities shown.
- Given a selected row, when the table is sorted, refreshed or receives an inserted row, then the same record identity stays selected and a row action sends that identity.
- Given an unsaved inline edit, when the person sorts, filters, pages or a refresh arrives, then the fixture receives no write the person did not commit, and the value is either kept on the same record or discarded only after the person agrees.
- Given a bulk action with changed, rejected and not processed rows, when the result renders and the person retries, then each row appears in exactly one group, requests are sent only for rows not changed, and each row has at most one ledger effect.
- Given a committed bulk action whose response was lost, when the person reloads and checks status, then the screen shows the per-row result for the same action, neither retry nor undo was offered before the check, and no row has two effects.
- Given a row changed by a second user after load, when the person saves an inline edit or runs a bulk action or undo that includes it, then nothing is overwritten silently, both values are shown and the person's value is still available.

## Limits and counterexamples

- Trained operators rely on dense tables, spreadsheet key conventions and commit on Enter or Tab. Adding a save step, a confirmation or an unsaved marker to every cell can slow them and add errors of its own. Observe repeated use first, and compare wrong records and corrections for new and frequent users separately. There is no universal row, column or page-size count.
- Keeping a selection across filters and clearing it are both defensible. Keeping serves building a set from several searches. Clearing avoids hidden targets. Either is acceptable when the screen says which happened. Sending identities freezes the set, so rows that newly match are left out. Agree with domain owners which the task needs.
- Undo has limits outside the interface. A delivered message, an external call or a cascade to other systems cannot be retracted. Audit and retention rules may forbid restoring or require a reversal record. A soft delete keeps data the person may believe is gone. State what deletion and undo cover.
- Some domains require a bulk action to be atomic. Then a mixed result is the wrong design: report all or nothing and say why it failed. Vendor grid components fix much of the selection, editing and keyboard behavior. A dense table may fall under the two-dimensional layout exception to [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html). Read it before reporting horizontal scrolling as a failure.
- A screenshot shows layout and one selection state only. Code can suggest but not prove identity keying, version checks, row-level deduplication or what undo restores. Neither shows behavior at real data volume, with real concurrent users or in real screen reader output. The [runner](../scripts/README.md) and automated checks cannot establish accessibility.

## Related

- [Cognition](../references/cognition.md) for expert tables, slips versus mistakes at a confirmation, and stating what will be discarded with real undo.
- [Attention and action](../references/attention.md) for stable row identity, old and new values, habituation and separating destructive targets.
- [Feedback](../references/feedback.md) for acknowledgement, measured progress and restoring filters on Back.
- [Accessibility and ethics](../references/accessibility.md) for keyboard, focus after deletion, non-color cues, [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) and [error prevention](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html) on data-changing submissions.
- [Human–AI interaction](../references/human-ai-interaction.md) for mixed outcomes split into confirmed, failed and unknown.
- [Instrumentation](../references/instrumentation.md) for per-row attempted, accepted, committed, rejected, unknown and reconciled events under one attempt identity, with undo as a guardrail.
- [Evidence guide](../references/scientific-sources.md) for source types and transfer limits.
- Sibling playbooks: [enterprise ERP](enterprise-erp.md) for keyed entry and posted batches, [search and filtering](search-and-filtering.md) for the query behind the table, [dashboards](dashboards.md) for refreshing views, [forms](forms.md) for one record, [empty and error states](empty-and-error-states.md) for no rows and failed loads, [offline and sync](offline-and-sync.md) for edits queued without a connection, [permissions and consent](permissions-and-consent.md) for rows the person may not change, [AI interfaces](ai-interfaces.md) for suggested bulk actions.
