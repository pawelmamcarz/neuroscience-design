# Screen density and progressive disclosure

## Decide what stays in view

Identify the role, task and decision. What must be compared or acted on now? Which blocks compete with it, push the action away or cause repeated scrolling? Remove irrelevant text, merge repetition and group related values before adding controls. A field count or a long page alone cannot establish overload.

For each remaining block, consider the cost of omission (including accepting a default), then frequency for this role. Label assumed usage as a hypothesis. Use these starting points for each supported layout.

| Priority | Content | Phone | Desktop |
| --- | --- | --- | --- |
| P0 | Required decisions, money at stake, warnings and blocking errors | Visible | Visible |
| P1 | Current task, primary action, frequent fields and comparisons | Visible together | Visible together |
| P2 | Optional parameters | Summary with details closed | Open when useful for comparison or repeated entry, otherwise summarize |
| P3 | Occasional history, logs or metadata | Closed | Closed |
| P4 | Supplementary help and definitions | On demand beside the term | On demand beside the term |

Promote any detail as soon as its omission matters. Keep active filters, units, affected records, fees and consequential defaults visible beside the result or decision. Keep essential instructions in view. A wide monitor alone never justifies opening every panel. A phone alone never justifies hiding an essential field. Preserve expert keyboard paths.

When density matters, give a short table with section, mobile default, desktop default, visible summary and reason. Distinguish proposed layouts from observed ones. A clean screen may need no disclosures.

## Interaction

- Use one disclosure for one optional block. For related groups allow independent expansion, especially during comparison. Avoid nesting and rows of empty headings. Prefer a short visible sentence when a control would take as much space.
- Make the entire heading a target. Pair a descriptive label with a chevron pointing forward when closed and down when open, following platform and reading direction. Keep useful counts, selections or a short status visible. Avoid generic “More”. Keep separate actions outside the toggle.
- On the web prefer native details/summary. For a custom control use a button with synchronized aria-expanded and aria-controls pointing to its panel. Hide decorative icons from assistive technology. Support Enter, Space, touch, visible focus and a logical Tab order. Keep collapsed content out of keyboard navigation.
- Expand in place. Preserve edits and chosen sections across resizing, rerendering and return to the same task. Apply layout defaults only on initial entry. Scope remembered preferences to the person and view where appropriate. Avoid persisting sensitive values. Restore focus to the toggle if closing would hide focus.
- On failed submission open affected sections before directing focus to the error summary or first invalid field. Make error links reveal their target. Keep a visible error indication if closed again. Check native validation as well as server rejection.

## Verify the decision

Run a normal task and one requiring a rare detail on both supported layouts. Check that the closed label predicts the contents, opening a second panel preserves the first, and resizing mid-edit preserves data and focus. Test keyboard, touch and announced state. Mark missing checks untested.

Compare correct completions, omissions, repeated opens and time per correct task separately for frequent and occasional users. Reconsider the default if people reopen the section on each record. Reject a simplification that introduces a consequential mistake.

See the [worked order](../examples/order-disclosure.md) and [failed recommendation](../examples/failed-recommendation-progressive-disclosure.md). Design guidance comes from [GOV.UK details](https://design-system.service.gov.uk/components/details/) and [accordions](https://design-system.service.gov.uk/components/accordion/). See [WAI disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) for control behavior. These are design defaults to test, not measured effects.
