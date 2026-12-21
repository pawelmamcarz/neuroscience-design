# Mobile

Covers one task done by touch on a phone-sized screen: reaching and hitting controls, typing with the on-screen keyboard, gestures, rotation and return after leaving the app. Load [forms](forms.md) for field rules and validation, [checkout](checkout.md) for payment states and wallet sheets, [permissions and consent](permissions-and-consent.md) for system permission prompts, [notifications](notifications.md) for push messages and where they land, and [offline and sync](offline-and-sync.md) for work queued without a connection.

## States to design

| What the system knows | What the person sees | What to verify |
| --- | --- | --- |
| Screen is ready. Nothing is sent. | The primary action labeled with its outcome and placed where it hides no error. Every drag, swipe and long-press action also has a visible control. | In narrow portrait and in landscape, the action, its label and any error are on screen or one obvious scroll away. |
| A field has focus and the on-screen keyboard is open. | The focused field, its label and its error above the keyboard. The submit control stays reachable. | Nothing the person needs is under the keyboard, a sticky bar or a system inset. Dismissing the keyboard loses no input. |
| One request is sent. No answer yet. | A stable activity label on or beside the control that was tapped. No success haptic, no checkmark. | A second tap, a repeated swipe or a pull to refresh sends no second request. Status is announced without moving focus. |
| The server rejected the action. Nothing was written. | What was refused, in text, next to the field or control, visible with the keyboard open. | Input survives. Scroll position and focus land on the error, not the top of the screen. |
| The connection dropped or the app was suspended mid-request. Outcome is unknown. | **Status unknown** with a control that checks this attempt. No retry yet. | Returning online resolves the same attempt. The fixture ledger holds one effect or none, never two. |
| The person left and came back: call, notification, app switch, lock, rotation or a process killed in the background. | The same step, with draft, scroll position and selection restored, or the current state of a sent attempt. | Rotation and return create no new request. Drafts do not appear for another account on a shared device. |
| A gesture changed or removed an item. | The item's new state in place, named in text, with undo where the effect is reversible. | The same change is possible through a visible control. Undo restores the exact item. Irreversible effects are stated before commitment. |

## Common failures

- **Second tap sends twice.** Potential critical where the action is consequential, otherwise high. No acknowledgement appears on the tapped control and a second tap lands a second write. People may read the silence as a missed tap. Acknowledge at once on the tapped control and bind the attempt to one identity that the server deduplicates. Disabling the button is not enough.
- **Dropped connection shown as failure.** Potential critical where the action is consequential, otherwise high. A suspended app or lost signal renders "Failed, try again" while the write committed. A retry may duplicate it. Show unknown status and reconcile the same attempt before offering retry.
- **Keyboard covers the error or the action.** Potential high. Validation text or the submit control sits under the keyboard or a sticky footer. People may tap repeatedly or abandon because nothing seems to happen. Scroll the error into view and keep the action above the keyboard.
- **Gesture-only action.** Potential high. Delete, reorder or reveal exists only as swipe, drag or long press. People who cannot or do not discover the gesture may be blocked. Add a visible control with the same outcome. For web content, check [pointer gestures](https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html) and [dragging movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html), including their exceptions. Neither covers long press.
- **Draft lost on return.** Potential high. A call, rotation or background kill returns to an empty first step. Re-entry may cost time and add new errors. Persist the draft and reopen at the next unfinished step.
- **Destructive neighbor.** Potential high where the effect is irreversible, otherwise medium. Delete sits beside or under a frequent action, or in the path of a scroll gesture. Misses may trigger the wrong action. Separate the targets and offer real undo.
- **Success cue before confirmation.** Potential high. A haptic, sound or animation fires on tap or on request sent. People may put the phone away believing an uncommitted action succeeded. Tie success cues to the confirmed state and repeat the result in text.
- **Locked orientation or clipped content.** Potential high where the action or status becomes unreachable, otherwise medium. Landscape, zoom or large text hides the action or truncates the amount and status. People using a mount or larger text may be unable to finish. Reflow instead of clipping. Lock orientation only where the task requires it. See [orientation](https://www.w3.org/WAI/WCAG22/Understanding/orientation.html).

## Probes

Run on an isolated fixture build with synthetic records and a fixture ledger. Run probes 1, 2, 5 and 11 on a physical device: they concern reach, misses and haptics. The [runner](../scripts/README.md) covers one local POST endpoint with optional steps before it, Back and reload checks, a narrow touch viewport, forced colors and opt-in checks for retry, resend, failed loads, Enter and the status live region. Steps may send only same-origin GETs. Its touch viewport scenario fails a tapped action that is covered or outside the viewport and records target measurements for probe 2. It runs in a browser and does not cover native gestures or physical reach. Give the rest as manual steps and mark unexecuted probes.

1. Complete the task one-handed, with each hand, in portrait. Count missed taps, wrong-target taps and grip changes per attempt.
2. Tap neighboring targets in turn, including the pair nearest any destructive action. Count wrong activations. Evaluate size and spacing against [target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), including its exceptions.
3. Focus each field with the keyboard open, in portrait and landscape. Record every field, label, error or action that is obscured.
4. Tap the primary action twice quickly, then once more during pending. Count requests and ledger effects.
5. Slow response at a fixture-chosen delay. Record what the screen, sound and haptic claim at each moment and whether any claim outruns the evidence.
6. Explicit rejection with the keyboard open. Record where scroll and focus land, the error text and which input survived.
7. Drop the connection after the request leaves, then restore it. Record the state shown, whether retry preceded reconciliation and the fixture ledger effect count.
8. Interrupt mid-task: switch apps, lock the screen, rotate, and force-stop a backgrounded build. Record restored step, draft, scroll position and any new request. Repeat once with sound off and record whether status remains clear.
9. Perform each swipe, drag and long-press action through its visible alternative only. List actions with no alternative.
10. System Back and the edge-swipe Back during entry, during pending and from the confirmation. Record the state shown and any lost input or new request.
11. Sound and vibration off, reduced motion on. Record whether pending, rejection and success remain clear as text.
12. Screen reader pass (VoiceOver or TalkBack), external keyboard pass, and largest system text size. Record what is announced, how often, focus order and any clipped content. A person must judge whether it is understandable.

## Acceptance checks

- Given a pending request, when the person taps the action again or repeats the gesture, then request count and ledger effect count both stay at one.
- Given a focused field with the keyboard open, when validation fails, then the error text and the field are visible without dismissing the keyboard and the entered value is intact.
- Given a request whose response was lost while the app was suspended, when the person returns, then the screen shows unknown status with a check control, offers no retry before reconciliation, and the fixture ledger holds at most one effect.
- Given a partly completed task whose draft the product retains, when the app is backgrounded, rotated or killed and reopened by the same account, then the same step opens with the draft intact and no request is sent.
- Given an action available by swipe, drag or long press, when gestures are not used, then a visible control reaches the same outcome with the same undo.
- Given confirmed success, when sound, vibration and motion are off, then the result is readable as text and no success cue appeared before confirmation.

## Limits and counterexamples

- Platform conventions win over invented patterns. System Back, sheets, pickers and permission prompts own their behavior. Do not assume gestures transfer across platforms. Check the current platform guidelines before moving or replacing a standard control.
- Trained and frequent users may rely on swipe actions and dense rows. Enlarging and spacing everything can add scrolling and slow them. Keep the gesture, add the alternative, and compare misses and wrong activations for new and frequent users separately.
- Restoring drafts and pinning details can expose personal data on shared, mounted or shoulder-surfed devices. Some regulated flows must expire a session rather than restore it. Then say what was discarded and why.
- A bottom-placed action is not reachable for everyone. Grip, hand, device size, cases, mounts and assistive switches differ. Do not state a reach zone as fact without device observation.
- A screenshot shows layout at one size only. Code can suggest but not prove lifecycle handling. Emulation cannot establish reach, haptic quality, glare or real screen reader output. Automated checks cannot establish accessibility. The linked WCAG criteria are written for web content. A native app needs its platform's own guidance.

## Related

- [Cognition](../references/cognition.md) for resuming after interruption and keeping values visible.
- [Attention and action](../references/attention.md) for pointing, target separation and grouping errors with fields at narrow widths.
- [Feedback](../references/feedback.md) for acknowledgement, waiting, haptic cues and gesture expectations.
- [Accessibility and ethics](../references/accessibility.md) for [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), zoom, reduced motion and shared-device drafts.
- [Instrumentation](../references/instrumentation.md) for attempted, accepted, committed, rejected, unknown and reconciled events under one attempt identity.
- [Evidence guide](../references/scientific-sources.md) for source types and transfer limits.
- Sibling playbooks: [forms](forms.md) for field rules and validation, [checkout](checkout.md) for payment states and wallet sheets, [permissions and consent](permissions-and-consent.md) for system permission prompts, grant and revocation, [notifications](notifications.md) for push messages and deep links, [offline and sync](offline-and-sync.md) for queued changes, sync status and conflicts, [onboarding](onboarding.md) for first run, [voice and conversational](voice-and-conversational.md) for speech input and output, [dashboards](dashboards.md) and [data tables](data-tables.md) for dense tables at narrow widths.
- Field cases, real fixes anonymized: [accessibility, mobile and navigation](../examples/field-cases/accessibility-mobile-and-navigation.md). Reuse the checks, not the cases as evidence.

Preserve essential decisions on narrow screens and keep user choices through rotation. See [progressive disclosure](progressive-disclosure.md).
