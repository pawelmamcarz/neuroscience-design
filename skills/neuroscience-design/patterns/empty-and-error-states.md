# Empty and error states

Covers what a view shows when its content is absent, still loading or could not be loaded: first-use empty, cleared, narrowed to nothing, permission denied, offline, partial failure, failed load and retry. Load [search and filtering](search-and-filtering.md) for zero results of a typed query and for building filters, [offline and sync](offline-and-sync.md) for queued writes, sync status, stored copies kept for offline work and conflicts, [permissions and consent](permissions-and-consent.md) for requesting access, and [forms](forms.md) or [checkout](checkout.md) for a rejected or unknown write.

## States to design

| What the system knows | What the person sees | What to verify |
| --- | --- | --- |
| A read is sent. No answer yet. Item count and shape are unknown. | A stable activity label such as **Loading invoices…** in the region that will fill. A skeleton only where the layout is known, with no placeholder count, value or row total. Measured progress only when the system has a real measure. | The loading text differs from the empty and failed texts. The change is announced once without moving focus. Nothing on screen claims a number of items. |
| The read completed. The collection has never held an item. | **No invoices yet**, what will appear here, and the one action that creates the first item, if this person may create one. | The fixture collection is empty and the response is complete. The create control works by keyboard and creates one item on the fixture. |
| The read completed. Items existed and the person archived, completed or deleted them all. | That the list is now empty because of their action, where the items went, and undo where the effect is reversible. No first-use pitch. | The text differs from first-use empty. Undo restores the exact items. Archived items are reachable from the stated place. |
| The read completed. No query was typed. Items exist but a saved or restored filter, scope, date range or view excludes them all. | That nothing matches this view, each active filter and scope in text, and a control that removes them. | Removing the filter that excluded a seeded item makes it appear. A filter restored from an earlier session is listed. |
| The server refused the read for this person. Items may exist. | **You do not have access to** the named area, who can grant it or how to ask, and a way back. No **No items** text, no retry. | A denied role and an empty collection render different texts. The screen discloses only what the permission owner agreed. |
| The device is offline. A stored copy exists, or it does not. | **Offline** in text. Stored content marked with when it was last loaded, or a statement that nothing is stored on this device. Actions that need a connection are marked as such. | Stored rows are not presented as current. With no stored copy the screen shows neither empty nor first-use text. Reconnecting reloads without losing position. |
| Some parts loaded. One section, page or source failed or timed out. | The loaded parts, the failed part named in its own place with its own retry, and any count or total marked incomplete. | A seeded item in the failed part is reported as not loaded, not as absent. No total includes or silently omits the failed part. |
| The read failed or the response was lost. The system cannot tell whether items exist. | **Could not load invoices**, with filters, scroll position and any earlier loaded content kept and marked with its load time. A retry control. No empty text, no create prompt. | The failed text states that nothing is known about the contents. Earlier content is not replaced by a blank or an empty state. |
| A request ended without a usable answer. It was a read, or a write whose outcome is unknown. | For a read: a retry control labeled with what it reloads, then the loading state on the same view. For a write: **Status unknown** with a control that checks that attempt. No retry yet. | Retrying a read changes no record on the fixture. Retrying after an unknown write leaves one effect or none in the fixture ledger, never two. |

## Common failures

- **Failure shown as empty.** Potential critical where an irreversible decision depends on absence, such as recreating records or deleting a container that looks empty, otherwise high. A timeout, a failed request or a parse error renders "Nothing here yet". People may conclude their data is gone, or create it again. Give failed, loading and true empty their own text, and show empty only after a complete response.
- **Retry repeats a write.** Potential critical. A generic "Try again" on an error page resubmits a payment, message or record whose first attempt committed. People may cause a duplicate consequential action. Separate read retry from write retry. Reconcile the unknown attempt under one identity before offering a new one.
- **Failed refresh wipes loaded content.** Potential high. A background refresh or pull to refresh fails and replaces a readable list with a full-page error or a blank. People lose their place and the data they were using. Keep the last loaded content, mark its load time and report the failed refresh beside it.
- **Denied shown as empty.** Potential high. A refused read renders the first-use empty state, sometimes with a create prompt that will also be refused. People may believe nothing exists and act on that, or start work they cannot save. Give refused its own state and name the route to access.
- **Partial shown as complete.** Potential high. One section fails silently and the page renders the rest, or a total sums only what loaded. People may read a missing section as zero. Mark the failed part where it would have appeared and mark every dependent total incomplete.
- **Skeleton or spinner never resolves.** Potential high. The request fails or stalls and the placeholder stays. People cannot tell waiting from failure and may leave or reload mid-task. Give every loading state a terminal state in text, on failure and on a stall past a limit agreed with the service owner.
- **Stored copy shown as current.** Potential high where the values drive a decision, otherwise medium. Offline or after a failed load, old rows render with no age and no offline text. People may act on a balance, stock level or status that has changed. State offline and the load time beside the content.
- **Invented progress.** Potential medium. A percentage, a staged checklist or rotating copy runs on a timer unrelated to the work. People may wait on a request that has already failed. Show measured progress only, and a stable activity label otherwise.
- **Error without a next step.** Potential medium. "Something went wrong" or a raw code, with no statement of what was not loaded, whether anything was changed or what to do. People may repeat the same failing action. Say what failed, that nothing was changed when that is known, and one safe next step.
- **First-use empty with no way forward.** Potential medium. A blank region or an illustration with no action, or an action this person is not permitted to use. People may not learn what the view is for. Name what appears here and offer the first action only to those who can complete it.

## Probes

Run on an isolated fixture with a synthetic collection that can be empty, seeded, delayed, denied by role, failed whole or failed in one section. The [runner](../scripts/README.md) covers one local POST with optional steps before it, Back and reload checks, a narrow touch viewport and forced colors. Steps may send only same-origin GETs. It does not cover reads, lists or offline behavior. Give the rest as manual steps and mark unexecuted probes.

1. Seeded load. Record the loading text, the terminal content and whether any count appeared before the response.
2. True empty, never used. Record the exact text, the offered action and whether that action completes for this role.
3. Empty by the person's own action: delete or archive every seeded item. Record the text, undo and where the items are said to be.
4. Failed read, lost response and a stalled request at a fixture-chosen delay. Record the exact text of each and compare with the empty and loading texts. Record whether any two are the same.
5. Denied role against a seeded collection and against an empty one. Record both texts and what each discloses about existence.
6. One failed section of several. Record what the failed region shows, whether totals are marked incomplete and whether its retry reloads only that part.
7. Load successfully, then fail a refresh. Record whether the earlier content, filters and scroll position survive and how the content's age is stated.
8. Go offline with a stored copy, and again with none. Reconnect. Record the text in each case, which actions stay available and what reloads.
9. Activate retry on a failed read several times. Count requests and confirm no fixture record changed. Then drop the response to a committed write and record whether the error screen offers a retry before a status check.
10. Slow response. Record every claim on screen at each moment: skeleton shape, counts, percentages, stages. Mark any claim that outruns the evidence.
11. Keyboard only through empty, denied, partial and failed states. Record where focus lands after a failure and after retry, and whether each retry control is reachable and labeled with what it retries.
12. Screen reader pass on loading, empty, denied, offline, partial and failed. Record what is announced and how often, including repeats from automatic retries. A person must judge whether it is understandable.
13. Reduced motion, color removed, narrow width and zoom. Record whether each state is still told apart by text, and whether a loading animation that runs beside usable content stops or can be paused.

## Acceptance checks

- Given a true empty collection, a failed read and a still-loading read on the fixture, when each renders, then the three texts differ, and only the true empty states that nothing exists.
- Given a read that fails, or stalls past the fixture-chosen limit, when the failure returns or the limit passes, then no skeleton or spinner remains, the screen shows the failed text with a retry control, and filters and scroll position equal their values before the load.
- Given a denied role and an empty collection, when each renders, then the texts differ, the denied state offers no create control and no retry, and it names who grants access or how to ask. Where the permission owner agreed a not-found response instead, that text names no grantor and still differs from the failed-load text.
- Given loaded content and a refresh that fails, when the failure renders, then the earlier content is still readable, is marked with its load time, and the failure is reported in a status region present in the accessibility tree.
- Given one failed section of several, when the page renders, then the failed section is named in place with its own retry, every total that depends on it is marked incomplete, and retry sends a request for that section only.
- Given a committed write whose response was lost, when the error state renders, then it shows unknown status with a status check, offers no retry until that attempt resolves, and the fixture ledger holds exactly one effect.

## Limits and counterexamples

- Showing the last loaded content after a failure helps reading tasks. For values that must be current, such as a balance before a transfer or a dose, an old value with a small age label may do more harm than a blocked view. Decide per value with the domain owner.
- A distinct denied state confirms that an area exists. Some domains must not disclose that. A deliberate "not found" for refused records is a valid design. Agree it with the permission and security owners, and keep it distinct from a failed load.
- Skeletons suit views whose layout is known and stable. Where the shape depends on the data, a skeleton can promise rows that never arrive and shift the page when they do not. A plain labeled indicator is a valid design. There is no universal delay before showing either.
- Detailed error text can expose identifiers, internal names or security detail. A support reference and a plain statement may be the most that can be shown. Automatic retry can hide brief faults, and it can also add load during an outage and repeat announcements. Decide count and spacing with the service owner.
- Trained operators on a monitored system may want a terse code over guidance. First-use guidance repeated on every empty queue can slow them. Compare misread states for new and frequent users separately.
- A screenshot shows one state at one moment. It cannot show whether an empty is true, whether a spinner resolves or what retry sends. Code can suggest but not prove which response produces which state. Neither shows real network behavior, real screen reader output or whether people noticed an age label. The [fixture runner](../scripts/README.md) and automated checks cannot establish accessibility or perception.

## Related

- [Cognition](../references/cognition.md) for resuming after an interruption and recognition cues in a first-use empty state.
- [Attention and action](../references/attention.md) for placing a failure where the content would have been and change blindness after a partial update.
- [Feedback](../references/feedback.md) for waiting, measured progress versus a stable activity label and acknowledgement kept separate from the confirmed result.
- [Accessibility and ethics](../references/accessibility.md) for [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), [use of color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), and [pause, stop, hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html) for a loading animation that runs beside usable content.
- [Human–AI interaction](../references/human-ai-interaction.md) for telling "nothing found" from "search failed" in tool results.
- [Deceptive patterns](../references/deceptive-patterns.md) for upgrade prompts that reappear in an empty state with no lasting dismissal.
- [Instrumentation](../references/instrumentation.md) for counting empty, denied, partial, failed and unknown renders as separate outcomes with a stated denominator.
- [Evidence guide](../references/scientific-sources.md) for source types and transfer limits.
- Sibling playbooks: [search and filtering](search-and-filtering.md) for zero results of a query, [data tables](data-tables.md) for per-row results of a bulk action, [dashboards](dashboards.md) for refreshing views and stale feeds, [offline and sync](offline-and-sync.md) for queued writes and stored copies, [permissions and consent](permissions-and-consent.md) for asking for access, [onboarding](onboarding.md) for first-run setup, [notifications](notifications.md) for reporting a failure after the person has left.
- Field cases, real fixes anonymized: [error states and recovery](../examples/field-cases/error-states-and-recovery.md), [truthful feedback](../examples/field-cases/truthful-feedback.md), [accessibility, mobile and navigation](../examples/field-cases/accessibility-mobile-and-navigation.md). Reuse the checks, not the cases as evidence.
