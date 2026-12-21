# Enterprise ERP

Covers an experienced operator keying repeated transactions and posting batches or bulk changes under accounting, audit or approval rules, including batches with mixed results. Load [data tables](data-tables.md) for row selection, inline edits, bulk actions and undo in any table, [dashboards](dashboards.md) for finding an exception on a refreshing view, [forms](forms.md) for one record's field entry and validation, and [AI interfaces](ai-interfaces.md) for suggested or delegated bulk actions.

For repeated catalogue choices, check [searchable selects](searchable-selects.md) alongside direct code entry. Verify the selected record in each edited row.

## States to design

| What the system knows | What the person sees | What to verify |
| --- | --- | --- |
| One transaction is being keyed. Nothing is posted. | Stable column and field order, direct lookup by ID or code, and the resolved name beside each entered code. | An operator completes the entry by keyboard alone. The resolved name belongs to the fixture record for that code. |
| A selection is made for a bulk change. Nothing is sent. | The affected records before commitment: count, identifying fields, the old and new value, and whether the count includes rows hidden by filter or on other pages. | The shown count equals the number of rows the fixture would change. Records outside the selection stay untouched. |
| The batch is sent. No per-row answer yet. | A stable activity label and the batch identity. Row counts only when the server reports them. No percentage, no success cue. | A second activation, Enter or reload starts no second batch. Reported counts match the fixture's processed rows at that moment. |
| The server answered per row: all posted, or some posted and others rejected or not processed. | A result rendered from stored records. Three groups with counts: posted with references, rejected with a reason per row, not processed. Rejected rows keep the operator's edits. How to reverse or correct posted rows. | Posted rows persist after reload and equal the fixture ledger. Retry sends only rows rejected or not processed, never posted ones. Any stated reversal exists and affects only that batch. |
| The response was lost. Per-row outcome is unknown. | **Batch status unknown** with a control that checks this batch. No retry yet. | Checking resolves the same batch. Each row holds one effect or none in the fixture ledger, never two. |
| Another user or job changed a record, or the period, lock or approval state changed, after the operator loaded it. | Which record conflicts, the operator's value and the current stored value, and the choices available. | Saving does not silently overwrite the other change. The operator's edits survive the conflict. |
| The operator left and returned: lookup in another screen, session expiry, reload, shift handover. | The same batch or draft, the row where work stopped, and what has already posted. | Returning restores position and unposted edits. Drafts are isolated per user on a shared workstation. |

## Common failures

- **Whole batch resubmitted after partial failure.** Potential critical. Retry sends every row again after some had posted. Duplicate postings, payments or stock movements may follow. Give each row one identity the server deduplicates and target retry at failed rows only.
- **Bulk change applied to more records than reviewed.** Potential critical where the action is destructive or hard to reverse, otherwise high. "Select all" covers rows hidden by a filter or on later pages, or the confirmation shows a count without identifying records. The change may land on records the operator never saw. Show the affected records and state the scope before commitment.
- **Unknown shown as failed, or as done.** Potential critical. A timeout renders "Import failed" or a success toast while rows committed in part. The operator may re-run the batch or skip reconciliation. Show unknown status and reconcile that batch before offering retry.
- **Rejected rows lose edits.** Potential high. A failed row reverts to stored values, or the grid reloads and clears corrections. Re-keying may add new errors and costly recovery. Keep the operator's values on rejected rows with the reason in text beside each row.
- **Redesign breaks the operator's rhythm.** Potential high where it blocks trained work, otherwise medium. Columns move, shortcuts change, a wizard replaces a grid, or direct ID entry gives way to a picker. Experienced operators may slow down and pick wrong records. Observe repeated entry first. Preserve shortcuts, stable columns and direct lookup.
- **Code accepted without showing what it resolved to.** Potential high. A vendor, account or item code is taken with no name shown, or an autocomplete commits its first match on Enter. A wrong record may be posted and found only at reconciliation. Show the resolved name and a distinguishing attribute beside the code before commit.
- **Silent overwrite of a concurrent change.** Potential critical where the field is consequential, otherwise high. The last save wins with no notice. Another person's change may be lost without either knowing. Detect the version conflict and show both values.
- **Errors reported only as a total or a log file.** Potential medium. "12 rows failed" with a download and no link to the rows. The operator may hunt for failures and miss some. Filter the grid to failed rows and keep each reason in place.

## Probes

Run on an isolated fixture with synthetic records, a fixture ledger and a second synthetic user. Never use a production tenant, real vendors or an open accounting period. The [runner](../scripts/README.md) covers one local POST with optional steps before it, Back and reload checks, a narrow touch viewport and forced colors. Steps may send only same-origin GETs. Batches need app-specific setup. Give the rest as manual steps and mark unexecuted probes.

1. Have an experienced operator key a fixed set of synthetic transactions on the current screen. Record keystrokes or steps per transaction, wrong records, corrections and time per correct transaction. Use this as the baseline for any change.
2. Enter codes directly, including a near-duplicate code and a partial code. Record what is shown as resolved and count wrong records accepted.
3. Filter the list, select all and open the bulk change. Compare the shown count and records with what the fixture would change, including hidden and paged rows.
4. Decline the bulk confirmation. Count writes. The expected count is zero.
5. Submit a batch the fixture splits into posted, rejected and not processed rows. Record what each group shows and whether each rejected row keeps its edits and reason.
6. Correct the rejected rows and retry. Count requests per row and ledger effects per row.
7. Activate submit twice, then press Enter during pending. Count batches created.
8. Delay the response. Record every count or progress claim on screen and compare with the fixture's processed rows.
9. Commit the batch and drop the response. Reload and check status. Count ledger effects per row and record whether retry was offered before reconciliation.
10. Change one record as the second synthetic user, then save the first user's stale edit. Record what is shown and which value is stored.
11. Leave mid-batch for a lookup, go Back, then let the fixture session expire. Record the restored position, surviving edits and what the operator is told.
12. Complete entry and the bulk change by keyboard only: grid navigation, shortcuts, lookup, confirmation, error rows. Record focus loss after save, refresh or dialog close.
13. Screen reader pass on pending, mixed results and row errors. Record what is announced and how often. A person must judge whether it is understandable. Then check zoom, narrow width, reduced motion and color removed. Record row states that depend on color alone.

## Acceptance checks

- Given a filtered list with rows hidden or on other pages, when the operator opens a bulk change, then the confirmation states the count and scope, and the records changed in the fixture equal the records shown.
- Given a batch with posted, rejected and not processed rows, when the result renders, then each row appears in exactly one group, posted rows persist after reload, and rejected rows hold the operator's values and a text reason.
- Given a mixed result, when the operator retries, then requests are sent only for rows not posted and each row has at most one ledger effect.
- Given a committed batch whose response was lost, when the operator reloads and checks status, then the screen shows the per-row result for the same batch, no success or failure claim appears before the check, and no row has two effects.
- Given a record changed by another user after load, when the operator saves, then the save does not overwrite silently, both values are shown and the operator's edits are intact.
- Given the baseline set of transactions, when a redesigned screen is used by the same operators, then wrong records do not increase and every baseline shortcut and direct lookup still works.

## Limits and counterexamples

- Simplifying for novices can harm trained operators. Splitting a dense grid, adding confirmation steps or hiding columns may add lookups and wrong records. The reverse also holds: a screen tuned for experts may block occasional users. Compare wrong records and time per correct transaction for each group separately. There is no universal column or field count.
- A confirmation on every routine posting may be dismissed without reading after repeated use. See [habituation](../references/attention.md). Reserve the affected-records review for bulk and hard-to-reverse changes, and measure whether operators detect a planted wrong scope.
- Accounting, audit and segregation-of-duties rules may forbid edit or undo after posting, require reversal entries, or require a second approver. A missing undo is then not a finding. Record the rule and its source, and state the correction path instead.
- Vendor ERP platforms fix much of the grid, shortcut and dialog behavior. A custom control can break conventions operators carry across modules. Showing resolved names or recent records can expose personal or commercial data on shared screens. Agree with domain owners what may be shown.
- A screenshot supports layout findings only. Code can suggest but not prove row-level idempotency, locking or batch atomicity. Neither shows operator expertise, real data volume, integration timing or real screen reader output. The [runner](../scripts/README.md) and automated checks cannot establish accessibility.

## Related

- [Cognition](../references/cognition.md) for expert tables, keeping direct ID entry beside recognition cues, and resuming after interruption.
- [Attention and action](../references/attention.md) for stable row identity, old and new values, habituation and separating destructive targets.
- [Feedback](../references/feedback.md) for acknowledgement, measured progress and waiting.
- [Accessibility and ethics](../references/accessibility.md) for keyboard, focus, [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), [redundant entry](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html) when rejected rows are corrected, and draft isolation on shared devices.
- [Human–AI interaction](../references/human-ai-interaction.md) for mixed outcomes split into confirmed, failed and unknown.
- [Instrumentation](../references/instrumentation.md) for per-row attempted, accepted, committed, rejected, unknown and reconciled events under one attempt identity.
- [Evidence guide](../references/scientific-sources.md) for source types and transfer limits.
- Sibling playbooks: [data tables](data-tables.md) for row selection, inline edits, bulk actions and undo in any table, [dashboards](dashboards.md) for finding an exception on a refreshing view, [search and filtering](search-and-filtering.md) for lookups that return zero, partial or failed results, [forms](forms.md) for one record's field entry and validation, [wizards](wizards.md) for occasional users who need ordered steps, [offline and sync](offline-and-sync.md) for entries queued without a connection, [checkout](checkout.md) for a single consequential payment, [AI interfaces](ai-interfaces.md) for suggested or delegated bulk actions.

Check repeated expansion and Tab order by role before hiding fields. See [progressive disclosure](progressive-disclosure.md).
