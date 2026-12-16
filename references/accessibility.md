# Cognitive accessibility and ethical design

Walk through a multi-step task with an interruption, a validation error and a change of mind. Use [W3C COGA](https://www.w3.org/TR/coga-usable/) as supplemental guidance. Test with people who experience relevant barriers. Avoid inferring preferences from diagnostic labels.

- Keep instructions visible. Identify errors in text and associate them with fields. Preserve valid input. Reuse earlier information in the same process, respecting [3.3.7 exceptions](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html).
- Try Tab, Shift+Tab, activation, dismissal and focus return. Check focus remains visible under sticky surfaces. Confirm status updates with a screen reader without moving focus for routine updates. Avoid announcing every tick. See [4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).
- Check zoom, narrow layout, muted sound, reduced motion and non-color state cues. For pointer targets evaluate [2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) including spacing and exceptions.
- Offer plain-language consequences, reversible choices and comparable paths to accept and decline. Flag hidden costs, fake scarcity and deliberately difficult cancellation. Measure wrong choices and reversals alongside completion.
- Preserve drafts only where appropriate. On shared devices check sign-out and draft isolation. Use synthetic records for screenshots and logs.
