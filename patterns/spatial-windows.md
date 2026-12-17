# Spatial windows

Covers ordinary tasks in a visionOS window, from look-plus-confirm to a reduced-motion path that stays readable. The person may be new to gaze even when they know the task. The browser runner cannot wear the device. Mark a device pass unexecuted. This is not a phone with a large canvas. Do not describe materials, glass or later release features. Those pages were not opened.

## States to design

| What the system knows | What the person sees | What to verify |
| --- | --- | --- |
| The person is looking at a control. No confirm yet. | No commit. | Look or hover alone writes nothing. |
| A confirm gesture or an accessibility alternative is used. | The committed result, in text. | The fixture log shows one effect after confirm, none after look. |
| The task is ordinary. | It starts in a window, not a fully immersive space. | The default presentation is a window. |
| Reduced motion is on. | The moving scene is gone. The state remains in text. | The task is still readable. |
| The product encourages walking or use in a vehicle. | The platform safety line is repeated. | The copy does not design around driving or moving near streets, stairs or balconies. |

## Common failures

- **Look alone commits.** Potential critical where the action cannot be undone, otherwise high. A control activates on gaze with no confirming gesture. Commit requires the documented gesture or an accessibility alternative.
- **Motion without a stationary reference.** Potential high. Primary content sits where the person must turn their head, or motion plays with no stationary frame and no reduced-motion path. Keep ordinary content in the field of view relative to the head. With reduced motion, leave the state in text.
- **Ordinary task opens fully immersive.** Potential high. The app starts in a full space, or asks for a hand held out to a distant control for a long time. Prefer a window. Indirect gestures should work with the hands at rest.

## Probes

On a layout fixture, not on a worn device. Record the device pass as unexecuted. The [runner](../scripts/README.md) can open one local page and does not represent gaze.

1. For each primary control, record whether commit is separate from look or hover.
2. Record whether the ordinary task starts in a window.
3. Set reduced motion. Record whether the moving scene is gone and the state remains in text.
4. If the product encourages walking or use in a vehicle, record whether the safety line is repeated.

## Acceptance checks

- Given look or hover on a primary control, when no confirm is sent, then the fixture log holds zero effects.
- Given the documented confirm, when it is sent once, then the fixture log holds one effect.
- Given an ordinary task, when it opens, then the default presentation is a window.
- Given reduced motion, when the scene is hidden, then the task remains readable in text.

## Limits and counterexamples

- The opened page is platform guidance from 2023–2024, not an incident series and not a comfort study. A screenshot cannot show vergence demand, sickness or fit. Do not claim the layout is safe. The guidance says the device should not be used while operating a vehicle or heavy machinery, or while moving near streets, stairs or balconies, and is for ages 13 and older. Repeat that. Do not design around it. [Apple HIG, Designing for visionOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-visionos.md).
- A shared-view pause when someone moves a window to a Full Space belongs in [collaboration](collaboration.md).
- Liquid Glass and later visionOS release notes were not opened. Do not describe them.

## Related

- [Feedback](../references/feedback.md) for confirmation separate from hover.
- [Accessibility and ethics](../references/accessibility.md) for reduced motion and non-pointer alternatives.
- [Mobile](mobile.md) for touch devices that are not this one.
- [Evidence guide](../references/scientific-sources.md).
