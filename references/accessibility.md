# Cognitive accessibility and ethical design

Walk through a multi-step task with an interruption, a validation error and a change of mind. Use [W3C COGA](https://www.w3.org/TR/coga-usable/) as supplemental guidance. Test with people who experience relevant barriers. Avoid inferring preferences from diagnostic labels.

Success criteria below are WCAG 2.2. Levels are noted because A and AA are common targets and AAA is not. Read each linked page for scope and exceptions before reporting a failure. A passing automated scan cannot establish accessibility.

## Cognitive walk-through

- Keep instructions visible. Identify errors in text and associate them with fields. Preserve valid input. Reuse earlier information in the same process, respecting [3.3.7 exceptions](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html).
- Check that each input has a label or instruction ([3.3.2](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html), A). Check that a detected error names the item and describes the problem in text ([3.3.1](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html), A). Offer a known correction unless that would harm security or purpose ([3.3.3](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html), AA).
- For legal, financial and data-changing submissions confirm at least one of reversible, checked or reviewable before final ([3.3.4](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html), AA).
- Change a setting mid-task. Verify it does not move the person elsewhere without warning ([3.2.2](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html), A).
- Leave at each step and return. Verify the place, the entered data and the next unfinished step are restored. Go back one step and verify later answers survive.
- Find help from three different steps. Repeated help mechanisms keep the same relative order ([3.2.6](https://www.w3.org/WAI/WCAG22/Understanding/consistent-help.html), A). Help is not required to exist.
- On three pages, repeated navigation stays in the same relative order unless the person changes it ([3.2.3](https://www.w3.org/WAI/WCAG22/Understanding/consistent-navigation.html), AA). Inserting or removing an item can still pass.
- The same function is identified so it can be recognized again ([3.2.4](https://www.w3.org/WAI/WCAG22/Understanding/consistent-identification.html), AA). "Search" and "Find" for the same search can fail. "Page 4" and "Previous" do not fail automatically. A contact link in the footer and a differently worded contact in the body are not the same component from the wording alone.
- A field that collects information about the user, when the purpose is on the WCAG input-purpose list, exposes that purpose in code ([1.3.5](https://www.w3.org/WAI/WCAG22/Understanding/identify-input-purpose.html), AA). Whether the browser fills the field is not the test. A field that is not about the user is out of scope. Heuristic autofill is not sufficient.
- Ask the person to say what will happen before the final control. A wrong prediction is a finding even when the task completes.
- Preserve drafts only where appropriate. On shared devices check sign-out and draft isolation. Use synthetic records for screenshots and logs.

## Keyboard and focus

- Try Tab, Shift+Tab, activation, dismissal and focus return. Check focus remains visible under sticky surfaces. Confirm status updates with a screen reader without moving focus for routine updates. Avoid announcing every tick. See [4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).
- Complete the whole task without a pointer ([2.1.1](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), A). Enter and leave every widget, dialog and embedded frame ([2.1.2](https://www.w3.org/WAI/WCAG22/Understanding/no-keyboard-trap.html), A).
- Check that focus order preserves meaning ([2.4.3](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), A) and that the indicator is visible ([2.4.7](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), AA).
- Tab through with sticky headers, footers, banners and chat widgets present. The focused control must not be entirely hidden ([2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), AA).
- After a dialog closes, an item is deleted or a view reloads, check that focus lands somewhere predictable. Focus lost to the top of the page is a finding.
- Open tooltips and popovers by hover and by focus. Verify they can be dismissed, hovered and kept open ([1.4.13](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html), AA).
- For each drag action find the single-pointer alternative ([2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html), AA). Keyboard operation needs its own test.

## Status messages

- Map each state to one message: pending, confirmed, failed, unknown. Announce the change once. Do not announce success before the result is confirmed.
- Routine status stays out of focus order and is exposed through a role or property ([4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), AA). An error that blocks the task may need focus or a summary instead.
- Keep the message visible long enough to read at zoom, or keep it until dismissed. A toast that disappears before a screen reader reaches it is unverified.
- Listen with a screen reader on the target platform. Markup inspection alone does not show what is spoken.

## Perception settings

- Check zoom, narrow layout, muted sound, reduced motion and non-color state cues. For pointer targets evaluate [2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) including spacing and exceptions.
- Zoom: resize text ([1.4.4](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html), AA) and reflow at a narrow viewport ([1.4.10](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), AA). Check that totals, errors and the commit control stay reachable without two-dimensional scrolling. Note the exception for content that needs a two-dimensional layout.
- Spacing: apply the override values and check for clipping ([1.4.12](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html), AA).
- Non-color: every state, error, required mark and chart series needs a cue besides color ([1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), A).
- Contrast: measure text ([1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), AA) and control boundaries, states and meaningful graphics ([1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), AA). Measure disabled-looking but active controls too. A ratio is a floor, not proof of legibility.
- Motion: with reduced motion set, verify interaction-triggered animation stops and state changes remain perceivable ([2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html), AAA). Moving or auto-updating content that starts alone needs pause, stop or hide ([2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html), A). Treat flashing as a safety issue ([2.3.1](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html), A).
- Sound and haptics: complete the task with both off. No state may depend on them.

## Timeouts and authentication

- List every time limit: session, cart hold, one-time code, form expiry. For each, verify turn off, adjust or extend, or record which exception applies ([2.2.1](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html), A).
- Let a session expire mid-task on a fixture. Verify the warning is announced, the extend action is simple and entered data survives re-authentication ([2.2.5](https://www.w3.org/WAI/WCAG22/Understanding/re-authenticating.html), AAA).
- State the inactivity limit up front where data could be lost ([2.2.6](https://www.w3.org/WAI/WCAG22/Understanding/timeouts.html), AAA). Stored drafts raise privacy questions. Check consent and shared-device behavior.
- Sign in without memorizing, transcribing or solving. Verify a password manager can fill, paste works and a non-puzzle method exists ([3.3.8](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html), AA). Read the object-recognition and personal-content exceptions before judging a CAPTCHA. Those exceptions do not meet [3.3.9](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-enhanced.html). 3.3.9 is AAA. Do not report it as an AA failure, and do not describe object recognition or personal content as free of a memory demand.
- Test a one-time code on the same device and on a second device. Check that switching apps does not discard the form.
- Use fixture accounts only. Never test lockout or recovery on a real account.

## Ethical choice architecture

- Offer plain-language consequences, reversible choices and comparable paths to accept and decline. Flag hidden costs, fake scarcity and deliberately difficult cancellation. Measure wrong choices and reversals alongside completion.
- Compare accept and decline for steps, visual weight, wording and position. Compare sign-up with cancellation the same way.
- Inspect every preselected option and suggested amount. See [default effect and anchoring](cognition.md). A default that adds cost, sharing or commitment is a finding.
- Show the full price, recurring charges and renewal terms before commitment. State them in text, not only in a tooltip.
- When a consequential choice is stated only as a percentage, rate or ratio, put the underlying counts on the screen as well. This is a reading check, not a readability score.
- Countdown timers and stock counts must reflect real state. Verify against the fixture's data. If the source cannot be checked, report it as unverified.
- Do not word a decline option to shame the person. Do not ask again after a clear no in the same task.
- Intent is not observable from a screen. Report the pattern, the evidence and the likely consequence. For a structured pass use [deceptive patterns](deceptive-patterns.md).
