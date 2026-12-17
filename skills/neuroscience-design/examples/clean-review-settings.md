# Task review

> Fictional example. "Tidewater Notes" is an invented product. The account, runs and counts are synthetic and come from an imagined isolated fixture. Nothing here is a real measurement. The case shows that a review with no actionable finding is a valid result.

Task and completion criterion: turn off the weekly digest email and confirm the setting is still off after reload · audience: existing account holders, occasional visit to settings, any input method · environment: fixture build `fx-notes-31`, synthetic account, desktop and narrow viewport, keyboard and pointer · evidence supplied: reviewer runs on the fixture, request log, stored setting read back from the fixture · untested states: real screen reader output, voice control, mobile app, slow network beyond the fixture delay, lost response, concurrent change from a second device, whether the email actually stops.

## What works

- The switch is labeled **Weekly digest email** with a text state, **On** or **Off**, beside it. State is not conveyed by color alone. Observed.
- Activation changes the label to **Saving…** and then **Saved**. On the fixture, **Saved** appeared only after the stored value changed. Checked by reading the setting back in 5 of 5 runs.
- A rejected save returns the switch to its stored value and shows "Could not save. Your setting is still On." in text beside it. Observed in 3 of 3 runs.
- Two fast activations result in one final stored value that matches the visible state. Observed in 5 of 5 runs. The action is idempotent and reversible.
- Reload shows the stored value. Observed in 5 of 5 runs.
- The switch is reachable and operable by keyboard with a visible focus ring. Focus stays on the switch after save. Observed.
- Turning the digest off takes the same single step as turning it on. No guilt copy, no extra confirmation in one direction only. Observed.

No actionable issue is supported by the evidence supplied. The review stops after limitations.

## Findings ordered by consequence

| Screen / state | Severity and confidence | Observation and reproduction | Possible impact and alternative explanation | Smallest fix | Given / When / Then |
| --- | --- | --- | --- | --- | --- |
| None | Not applicable | No finding reached the bar of a reproducible observation with a plausible consequence. | Not applicable | None recommended | Not applicable |

Not findings, recorded so they are not rediscovered:

- The page lists eleven other notification switches. This was not part of the task. No search or scanning problem was observed for the digest switch, which sits first. A claim about the rest needs its own task.
- **Saved** fades after a short time. The state text **Off** stays. No information is lost.
- The reviewer has no basis to call the layout "too plain" or "too dense". Neither is evidence.

## Verification

- Build and fixture: `fx-notes-31`, synthetic account `user-0001`, setting reset to On before each run. Device: desktop browser at wide and narrow widths, keyboard and pointer.
- Attempts: normal toggle 5, double activation 5, rejection 3, reload 5, keyboard-only 3.

| Check | Result |
| --- | --- |
| Normal toggle stores Off and shows **Saved** after the write | passed, 5 of 5 |
| Double activation leaves visible and stored state equal | passed, 5 of 5 |
| Rejection restores the stored value and says so in text | passed, 3 of 3 |
| Reload shows the stored value | passed, 5 of 5 |
| Keyboard operation with visible focus | passed, 3 of 3 |
| State readable without color | passed, by inspection |
| Lost response after a committed write | untested, fixture cannot drop a response on this endpoint |
| Status announced by a screen reader | untested |
| Reduced motion and zoom | untested |
| Second device changes the setting at the same time | untested |
| Digest email stops being sent | untested, outside the fixture |

Unresolved critical risks: none identified. The action is reversible and has no consequential side effect on the fixture.

Limitations:

- Clean means no issue was demonstrated in the states tested. It does not mean the page has no issues.
- The lost-response case is the most likely place for a visible state to disagree with the stored one. It stays unknown until the fixture can drop a response.
- Whether status changes are announced and understood needs a person with assistive technology. Automated checks were not run and could not establish accessibility.
- Whether the email stops is a backend outcome. The setting being stored does not prove it.
- One reviewer, one fixture account, one browser.

Suggested next step, not a finding: extend the fixture to drop one response, then rerun the reload check. No score was requested.

Related: [forms](../patterns/forms.md), [feedback](../references/feedback.md), [accessibility and ethics](../references/accessibility.md), [deceptive patterns](../references/deceptive-patterns.md), [manual checks](../scripts/README.md).
