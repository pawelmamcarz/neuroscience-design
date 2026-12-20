# Dashboards

Covers an operator finding a target exception among routine rows on a refreshing view, then acting on the right record. Load [data tables](data-tables.md) for row selection, inline edits and bulk actions, [enterprise ERP](enterprise-erp.md) for repeated keyed entry and posted batches, [notifications](notifications.md) for alerts that reach the operator outside the view, [forms](forms.md) for editing a record, and [AI interfaces](ai-interfaces.md) for generated summaries or suggested actions.

## States to design

| What the system knows | What the person sees | What to verify |
| --- | --- | --- |
| Data is loaded and current. One row needs action among routine rows. | The exception marked by text or icon plus label, not color alone. Filters, sort and time range stated. A last-updated time from the data source. | The operator finds the fixture's target row. The shown time equals the fixture's data timestamp, not the render time. |
| A refresh is in flight. Previous data is still on screen. | The previous rows stay readable, with a stable activity label. No skeleton replaces rows the operator is reading. | Filters, sort order, scroll position, selection and focus survive. Routine refreshes are not announced on every tick. |
| A refresh was rejected, or one source of several failed. | The last good data, marked with its age and which part failed. A way to retry that part. | Failed tiles are labeled as failed. No tile shows zero, blank or an old value as current. |
| The feed is silent. The system cannot tell whether nothing changed or the connection is lost. | **Data may be out of date** with the time of the last confirmed update. No "all clear" cue. | Stopping the fixture feed changes the screen state. Zero, no data and not yet loaded each render differently. |
| A row changed, appeared or left while the operator read or selected another row. | The change marked in place, with old and new value, until the operator opens or dismisses it. Selection stays on the same record identity. | An action after the change targets the record the operator chose. The marker does not expire on a timer and is still there after a tab switch. |
| The operator left and returned: detail view and Back, tab switch, reload, restored session. | The same filters, sort, range and selection, plus what changed since. | Back and reload restore the view. Changes that arrived while away are discoverable without a flash. |
| An action was sent from a row: acknowledge, assign, close. | Pending on that row, then the confirmed state from the server. If the response was lost, **Status unknown** with a control that checks that record. No success cue, no retry yet. | A second activation sends no second request. Checking resolves the same action. The row shows the committed state after reload. |

## Common failures

- **Stale shown as current.** Potential critical where an irreversible action depends on the value, otherwise high. The feed stops and the numbers stay on screen with no age. The operator may treat old data as live and act on it or skip an incident. Show the last confirmed update time from the source and change the state when the feed is silent.
- **Zero, missing and loading look the same.** Potential high. A failed query, an empty filter result and a true zero all render as "0" or a blank tile. The operator may read an outage as a quiet period. Give each its own text: a true zero, no rows for these filters, no data received, still loading.
- **Wrong-row action after refresh.** Potential critical where the action is irreversible, otherwise high. Rows reorder or insert under the pointer, or selection follows position, not record identity. The action may land on another record. Key selection and actions to record identity, hold the order while a row is hovered, focused or selected, and name the record in the confirmation.
- **Refresh resets the view.** Potential high where it blocks the task, otherwise medium. Filters, sort, scroll or expanded rows reset on each refresh or on Back. The operator may repeat the search and lose the row. Keep view state across refresh and restore it on return.
- **Change escapes notice.** Potential high. A value changes with no trace, or with a flash that ends before the operator looks. The operator may miss it or act on the old value. Mark the change in place with old and new value until the operator opens or dismisses it. See [change blindness](../references/attention.md).
- **Everything is highlighted.** Potential high where an action-required alert is missed, otherwise medium. Many tiles and rows use strong color, badges or motion, and FYIs look like action-required alerts. The target exception may be found later or missed after repeated exposure. Reserve the strongest cue for action-required items, collapse duplicates and keep escalation. Calibrate priorities with domain owners.
- **Update steals focus.** Potential high where input lands in another control, otherwise medium. A new alert opens a modal, moves focus or scrolls the table while the operator types or reads. Keystrokes may go to the wrong control and the operator may lose the row. Announce through a [status message](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) without moving focus. Reserve interruption for agreed urgent cases.
- **Hidden scope.** Potential medium. An active filter, time range, timezone or unit is collapsed or off screen. The operator may read a filtered total as the whole. State filters, range, timezone and units next to the figures they qualify.

## Probes

Run on an isolated fixture with synthetic rows, a controllable feed, labeled true exceptions and a fixture ledger for row actions. The [runner](../scripts/README.md) covers one local POST with optional steps before it, Back and reload checks, a narrow touch viewport and forced colors. Steps may send only same-origin GETs. It can check one row action. Give the rest as manual steps and mark unexecuted probes.

1. Search. Ask the operator to find the target exception among routine rows. Record time to find, misses and wrong selections. Repeat with the target in another position.
2. Injected change. While the operator reads another row, change a value on the fixture. Afterwards ask which item changed and how. Record hits, misses and false reports with denominators.
3. Reorder under the pointer. Hover or select a row, then inject rows that change the order. Activate the row action. Record which record identity the request names.
4. Refresh with state. Set a filter, sort, scroll position, expanded row and selection. Trigger a refresh. Record each item that did not survive.
5. Slow refresh at a fixture-chosen delay. Record whether old rows stay readable and what the screen claims about freshness.
6. Rejected refresh and one failed source of several. Record what each tile shows, the stated age and whether retry targets only the failed part.
7. Stop the feed without an error. Record whether and how the screen changes. Then compare the rendering of a true zero, an empty filter result and no data.
8. Open a row's detail and go Back. Reload. Switch tabs, inject changes and return. Record restored view state and whether the changes are discoverable.
9. Row action, each run separately: second tap, delayed response, rejection, committed write with a lost response. Count requests and ledger effects. Record the row state after reload.
10. Repeated use. Run routine trials with the usual alerts, then introduce one real change. Compare detection against the first-trial baseline.
11. Keyboard only. Reach filters, sort, a row and its action. Record focus position after each refresh and any focus hidden under sticky headers. Then a screen reader pass on refresh, stale and new-exception states. Record what is announced and how often. A person must judge whether it is understandable.
12. Reduced motion, color removed, narrow width and zoom. Record whether the exception, the stale marker and the filter summary stay visible and tied to their rows.

## Acceptance checks

- Given a selected row and an active filter and sort, when a refresh completes, then the same record identity is selected and filter, sort, scroll position and focus are unchanged.
- Given a row under the pointer or focus, when new data changes the order, then the row action sends the identity of the record the operator chose and the confirmation names that record.
- Given a feed that has stopped, when the next expected update does not arrive, then the screen shows the last confirmed update time from the source and every affected tile carries a text label that its data may be out of date.
- Given a true zero, an empty filter result and a failed query on the fixture, when each renders, then the three texts differ and none relies on color alone.
- Given a change injected while the operator reads another row, when the operator returns to the table, then the changed row is marked with old and new value, focus and scroll position have not moved, and a participant asked afterwards names the changed row.
- Given a pending row action, when it is activated again by pointer or keyboard, then one request is sent and one effect exists in the fixture ledger.

## Limits and counterexamples

- Experienced operators often rely on dense tables, stable columns and learned positions. Cutting rows, adding cards or moving tiles can increase lookups and misses for them. Observe the repeated task and compare misses and wrong-row actions before search time. There is no universal row, tile or alert count.
- Holding the order or deferring updates trades freshness for stability. In live trading, dispatch or incident views a held row can hide the newest state. Agree with domain owners which updates may wait and which must interrupt. Fewer alerts can conceal misses.
- Safety, clinical, financial and control-room displays may have mandated alarm behavior, colors, acknowledgement steps or refresh rules. A mandated interruption is not a finding. Record the requirement and its source. Quantitative alarm-flood rates from industrial guides such as EEMUA 191 and IEC 62682 were not opened and do not transfer to an ordinary web dashboard. Do not copy a count from a vendor page. This playbook is not a safety case.
- Persisting filters, selection and old values can expose records on shared or wall-mounted screens and across sign-in. Check sign-out and view-state isolation, and use synthetic records in screenshots and logs.
- A screenshot shows layout and one moment only. It cannot show refresh behavior, freshness or whether a change is noticed. Code can suggest identity keying and focus handling but not prove them. Neither shows what a screen reader announces, how detection holds after long repeated use, or whether alert priorities are calibrated. Automated checks cannot establish accessibility.

## Related

- [Cognition](../references/cognition.md) for expert tables, direct lookup and resuming after interruption.
- [Attention and action](../references/attention.md) for visual search, change blindness, signal detection, habituation and distinct statuses.
- [Feedback](../references/feedback.md) for waiting, restoring filters on Back and consistent units.
- [Accessibility and ethics](../references/accessibility.md) for [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), focus, non-color cues and shared devices.
- [Instrumentation](../references/instrumentation.md) for outcome events on row actions under one attempt identity.
- [Evidence guide](../references/scientific-sources.md) for source types and transfer limits.
- Sibling playbooks: [data tables](data-tables.md) for row selection, inline edits and bulk actions, [enterprise ERP](enterprise-erp.md) for repeated keyed entry and posted batches, [search and filtering](search-and-filtering.md) for building the query and filters behind a view, [notifications](notifications.md) for alerts outside the view, escalation and mute, [empty and error states](empty-and-error-states.md) for empty, denied and failed views that do not refresh, [offline and sync](offline-and-sync.md) for stored copies shown without a connection, [forms](forms.md) for editing a record, [mobile](mobile.md) for narrow widths and touch targets, [AI interfaces](ai-interfaces.md) for generated summaries and suggested actions.

Summarize secondary charts while keeping scope and exceptions visible. See [progressive disclosure](progressive-disclosure.md).
