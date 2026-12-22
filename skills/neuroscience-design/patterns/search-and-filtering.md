# Search and filtering

Covers finding one item or a set in a collection: typing a query, suggestions, results, zero results, filters and sort, stale or partial results, slow or failed search, and returning from an opened result. Load [data tables](data-tables.md) for row selection, inline edits and bulk actions on results, [empty and error states](empty-and-error-states.md) for empty, denied and failed views with no query, and [AI interfaces](ai-interfaces.md) for correcting and applying generated output.

The Enter behavior below applies to free-text search. When a field requires an existing record, follow [searchable selects](searchable-selects.md). Typing only filters candidates.

## States to design

| What the system knows | What the person sees | What to verify |
| --- | --- | --- |
| A query is being typed. Nothing is submitted. Suggestions may be requested per keystroke. | The typed text unchanged. Suggestions in a list below, each labeled by kind: completion, record or recent search. A visible submit control. | Enter submits the typed text unless a suggestion was chosen by arrow key or pointer. Suggestions for an older keystroke never replace those for a newer one. |
| A query, filter or sort change is sent. No answer yet. The rows on screen belong to the previous request. | A stable activity label such as **Searching…**. Old rows removed or marked as results for the previous request. No count for the new request. | Every count and heading on screen names the request it belongs to. The change is announced without moving focus. See [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). |
| The response is complete. Matches exist. | The query as executed, active filters, sort and count together, next to the results. A count labeled approximate when the system does not know the exact figure. Paid or promoted items labeled in text. | The shown count equals the fixture's match count for that query and those filters. Each active filter is visible and removable in one action. |
| The response is complete. Zero matches. | **No results for** the query **with these filters**, the active filters listed, and controls to remove one or all. Nothing unrelated presented as a match. | The fixture holds no match. Removing a filter that excluded a seeded record makes that record appear. |
| The system changed the request: corrected spelling, dropped a term, broadened a match or ignored a filter. | What was searched instead, in text, with a control that runs the original request. | The stated request equals the one the fixture received. The original request is one action away and is not corrected again. |
| The response is partial: one source failed or timed out, the index is behind, or results stop at a cap. | Results marked incomplete, which part is missing, the index age where known, and a retry for the missing part. No **No results** text. | A seeded record in the failed source is reported as not searched, not as absent. The count is not shown as a total. |
| The search failed or the response was lost. The system cannot tell whether matches exist. | **Search did not complete**, with query and filters intact and a retry. No zero-result text, no rows from an earlier request shown as current. | Query, filters and sort survive. Retry repeats the same read and writes nothing. The failed, zero and still-loading texts all differ. |
| A generated answer is shown above the results. It is model output, not a match. | The answer labeled as generated, with the results it draws on linked, or a plain statement that it has none. The result list and its count stay below. | Each linked source opens a record in the fixture collection. No answer is shown as complete over partial or failed results. Zero matches still shows the zero-result text. |
| The person opened a result and came back: Back, reload, restored tab or shared link. | The same query, filters, sort and page or scroll position, with the opened result identifiable. A note when the result set changed meanwhile. | Back and reload restore the view from the address or stored state. Focus returns to the opened result or the list, not the top of the page. |

## Common failures

- **Failure shown as zero results.** Potential critical where an irreversible decision depends on absence, such as creating a record after a duplicate check, otherwise high. A timeout, failed source or stale index renders "No results". People may conclude the item does not exist. Give failed, partial and true zero their own text, and say what was not searched.
- **Partial shown as complete.** Potential high. Results stop at a cap, or one source is missing, and the count reads as a total. People may stop looking for an item that exists. Mark the set incomplete, name the missing part and say how to reach the rest.
- **Older response overwrites a newer query.** Potential high where a result is chosen for a later action, otherwise medium. A slow response for an earlier keystroke or filter arrives last and replaces the rows, while the input shows the newer text. People may open or select a result that does not match what they typed. Tie each response to its request and discard any that is no longer current.
- **Return loses the search.** Potential high where rebuilding the query, filters and place is costly, otherwise medium. Back from a result reruns a blank search, resets filters or drops to the top of an endless list. People may repeat the search and lose their place among candidates. Keep query, filters, sort and position in the address or restorable state.
- **Silent rewrite of the query.** Potential high where an exact identifier is searched, otherwise medium. Spelling correction, synonym expansion or a dropped term changes the request with no notice. People may read near matches as matches, or miss the exact item. State what was searched and offer the original.
- **Hidden or inherited filter.** Potential high where absence is acted on, otherwise medium. A filter from an earlier session, a collapsed panel or a default scope narrows the results unseen. People may read a filtered count as the whole collection. Show every active filter beside the count and say when one was restored.
- **Suggestion commits instead of the typed text.** Potential high where the choice selects a record for a later action, otherwise medium. Enter takes the first suggestion, or a suggestion list shifts under the pointer as it loads. People may land on a record they did not choose. Submit the typed text on Enter unless a suggestion was explicitly chosen, and hold the list order while it is hovered or focused.
- **Filter change moves the person.** Potential medium. Each checkbox reloads the page, scrolls to the top or sends focus elsewhere, with no announcement of the new count. Keyboard and screen reader users may lose their place after every change. Keep focus on the changed control and announce the result count once. Check [on input](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html), including what counts as a change of context.

## Probes

Run on an isolated fixture with a synthetic collection, known match counts per query and filter, a controllable delay per request and a source that can be made to fail. The [runner](../scripts/README.md) covers one local POST with optional steps before it, Back and reload checks, a narrow touch viewport and forced colors. Steps may send only same-origin GETs. It does not cover suggestions or result lists. Give the rest as manual steps and mark unexecuted probes.

1. Known-item search. Ask the person to find a seeded record. Record queries tried, reformulations, wrong results opened and whether the record was found.
2. Type a query, highlight nothing and press Enter. Then choose a suggestion by arrow key, and by pointer. Record the request the fixture receives each time.
3. Out-of-order responses. Delay the response to an earlier keystroke until after a later one. Record whether the rows, the count and the input text agree.
4. True zero, failed search, one failed source of several and a still-loading request. Record the exact text of each and whether any two are the same.
5. Misspelled query and an exact identifier that resembles a common word. Record what the screen says was searched and compare it with the request the fixture received.
6. Apply filters that exclude a seeded record. Record whether each active filter is visible beside the count, and the steps to remove one and to remove all.
7. Combine filters until no record matches. Record whether the person can tell which filter to remove, and whether options with no matches are marked before selection.
8. Slow response at a fixture-chosen delay after a filter change. Record what the rows and count claim at each moment and whether old rows are presented as the new result.
9. Open a result deep in the list and go Back. Reload. Open the same address in a new tab. Record query, filters, sort, position and focus after each.
10. Change the collection while a result is open, then return. Record whether the change is stated and whether the opened result can still be identified.
11. Keyboard only: reach the input, move through suggestions, dismiss them, change a filter and sort, and open a result. Record focus position after each result update and any focus hidden under a sticky filter bar.
12. Screen reader pass on suggestions, searching, result count, zero, partial and failed states. Record what is announced and how often. A person must judge whether it is understandable.
13. Narrow width, zoom, reduced motion and color removed. Record whether the query, active filters and count stay visible with the results, and whether any state depends on color or animation alone.

## Acceptance checks

- Given typed text and an unselected suggestion list, when the person presses Enter, then the fixture receives the typed text and the results heading states that text.
- Given two requests whose responses arrive out of order, when both have returned, then the rows, the count and the input all belong to the latest request.
- Given a true zero, a failed search and one failed source of several on the fixture, when each renders, then the three texts differ, only the true zero states that nothing matched, and query and filters are intact in all three.
- Given a request the system corrected or broadened, when results render, then the screen states the request that ran, it equals the request the fixture received, and one action runs the original unchanged.
- Given active filters, when results or zero results render, then every active filter is listed in text beside the count and removing one updates the count while focus stays in the filter region.
- Given a result opened from a filtered, sorted list, when the person goes Back or reloads, then query, filters, sort and position are restored and focus is on the opened result or the list.

## Limits and counterexamples

- Trained searchers may rely on exact match, operators and identifiers. Spelling correction, synonyms and suggestions can slow them or return the wrong record. Keep a literal search path and compare wrong results opened for new and frequent searchers separately.
- Searching on each keystroke suits short local lists. On slow sources, with input methods that compose characters, or with a screen reader it can produce churn and repeated announcements. An explicit submit is a valid design. Decide per collection and test it. There is no universal delay, result count or filter count.
- Stating that a source was not searched, or that hidden matches exist, can reveal the existence of records a person may not see. Agree with the permission and domain owners what a restricted search may disclose.
- Restored queries, recent searches and suggestions can expose personal or confidential terms on shared devices and in logs. Check sign-out and history isolation. Keep query text out of analytics events.
- A screenshot shows one result page only. It cannot show ordering of responses, what Back restores or whether a zero is true. Code can suggest request handling but not prove it. Neither shows ranking quality, index freshness, real screen reader output or whether people noticed a corrected query. A synthetic collection tests the states, not relevance. Automated checks cannot establish accessibility.

## Related

- [Cognition](../references/cognition.md) for recognition cues in suggestions, direct ID entry for trained people and resuming after a result is opened.
- [Attention and action](../references/attention.md) for visual search in result lists, grouping filters with the count they qualify and change blindness after a result update.
- [Feedback](../references/feedback.md) for restoring filters on Back, waiting and familiar placement of search.
- [Accessibility and ethics](../references/accessibility.md) for [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), [on input](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html), focus after a view reloads and shared devices.
- [Human–AI interaction](../references/human-ai-interaction.md) for telling "nothing found" from "search failed" in tool results.
- [Deceptive patterns](../references/deceptive-patterns.md) for paid results styled as organic results.
- [Instrumentation](../references/instrumentation.md) for reformulations, zero-result and failed-search counts with a stated denominator, without logging query text.
- [Evidence guide](../references/scientific-sources.md) for source types and transfer limits.
- Sibling playbooks: [data tables](data-tables.md) for selection and bulk actions on results, [empty and error states](empty-and-error-states.md) for empty, denied and failed views with no query, [AI interfaces](ai-interfaces.md) for correcting and applying generated output, [dashboards](dashboards.md) for refreshing views, [offline and sync](offline-and-sync.md) for stale local copies and sync status, [voice and conversational](voice-and-conversational.md) for spoken queries, [mobile](mobile.md) for on-screen keyboards and touch reach.
- Field cases, real fixes anonymized: [AI surfaces, search and offline sync](../examples/field-cases/ai-search-and-offline.md), [accessibility, mobile and navigation](../examples/field-cases/accessibility-mobile-and-navigation.md). Reuse the checks, not the cases as evidence.

Keep applied values visible when closing filter controls. See [progressive disclosure](progressive-disclosure.md).
