# Choosing a record from a long list

## Find every affected choice

Within the requested scope, inventory native `<select>` elements, shared pickers and custom dropdowns. Include filters, dialogs and repeated table rows. Trace where each gets its options. Record the field, realistic list size or growth, how often people choose, and whether they know a name, code or distinguishing feature. Mark unknowns. A small demo tenant can hide the problem.

- Keep native controls for short, stable sets that are easy to scan, such as three statuses.
- When a catalogue grows, labels look alike or people repeatedly scroll to find known records, provide a searchable choice with a browsable list. A native dropdown alone leaves no visible way to narrow the results. Preserve direct code entry where operators rely on it.
- Reuse an accessible component across screens. Decide from the task and realistic data. There is no universal option count.

## Keep the right record selected

- Keep the label visible. Match useful parts of names and exact codes. Test case and local spelling variants such as missing diacritics. Show what separates similar records, such as pack size or location, in both the results and the chosen value.
- Keep the query, active option and selected ID separate. Resolve the selection against the full allowed set. Filtering, clearing the query and leaving the field must never silently change the selection. If the record becomes unavailable, explain and require a new choice where needed.
- Allow browsing without typing. Distinguish no matches from loading and failure. Offer a way to clear the query and recover. For remote data, handle [late or partial results](search-and-filtering.md).
- With the list open, arrows move the active option. Enter confirms an explicitly targeted option without submitting the form. Escape cancels the search and restores focus. Tab leaves without selecting. Support touch and visible focus. Expose the label, expanded state, active option and selected value to assistive technology. Announce result counts and empty states.

## Verify with synthetic records

1. Seed a large list with similar names. Find a record near the end by a name fragment and by code. Repeat by keyboard in adjacent rows and by touch on a narrow screen with the keyboard open. Check that results remain reachable. Verify announcements with a screen reader or mark them untested.
2. Select A. Filter until only B matches. Press Enter without targeting B, then cancel. Expect no write and A still selected. Repeat with zero matches and clear the query.
3. Explicitly choose B and save. Check that the submitted ID and stored record match B in the intended row. Other rows retain their choices. Repeat after a validation error. Compare wrong records and corrections before time per correct choice.
