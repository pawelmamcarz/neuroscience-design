# Bidirectional text

Covers reading and typing Arabic, Hebrew or a mix with Latin text and numbers, from a name beside a count to a Back control that points with the reading direction. Stakes rise when the string is an amount, a phone number, a dose or a navigation control. Load [forms](forms.md) for field validation, [checkout](checkout.md) when the string is a price, and [medication orders](medication-orders.md) when the string is a dose. This is not a full locale model for dates, currencies or plurals.

## States to design

| What the system knows | What the person sees | What to verify |
| --- | --- | --- |
| The interface direction is set. A paragraph has its own language. | A paragraph of three or more lines aligned to its language, not to the interface. | An English paragraph stays left-aligned inside a right-to-left layout, and the reverse. |
| An opposite-direction phrase sits inside a line, including one that starts or ends with a neutral, starts with a number, or is followed by a number. | The phrase isolated so the count, name and number stay on the sides the language expects. | Visual order, not only Unicode storage order. Digits inside one phone number stay in storage order. |
| A progress, rating or stepper shows numerals. | Numerals ordered with the reading direction. Back and next point with the reading direction. | The first step is on the start side of the reading direction. |
| A photo, logo, clock or a control that points at a real-world direction is in the layout. | Those images are not mirrored. | A clock and a photograph keep their orientation in both locales. |
| A date or a time zone is shown as digits only. | The order and the zone are stated in words, not left to digit order. | One ambiguous numeric date and one zone label are readable without guessing which field is the month. |

## Common failures

- **Digits inside one number reversed.** Potential critical where the number is a dose, a payment amount or a phone number, otherwise high. A count jumps to the wrong side of a name because the opposite-direction phrase was not isolated. Isolate each opposite-direction phrase with `dir`, or with `dir=auto` or `bdi` only when the direction is known at runtime. Markup is preferred to invisible isolates.
- **Paragraph aligned to the interface.** Potential medium. A list mixes alignments. Align a paragraph of three or more lines to its own language.
- **Back, next or progress flipped the wrong way.** Potential high where the person leaves the task or confirms the wrong step, otherwise medium. Mirror directional controls with the reading direction. Do not mirror a photo, a logo, a clock or a control that points at a real direction.
- **`dir=auto` trusts the first strong character.** Potential high where that character is a digit or a Latin mark on an Arabic name. The phrase is ordered as the wrong language. Do not use `dir=auto` when the first strong character is not the language of the phrase.

## Probes

Run on an isolated fixture. Locales `ar` and `he`, plus a left-to-right page with injected right-to-left names. Never use a live patient, payment or account record. The [runner](../scripts/README.md) can load one local page. It does not judge visual order. Record visual order by hand and mark unexecuted checks.

1. Render a paragraph of each language, a name followed by a count, a phone number, a rating, a Back control, a clock icon and a photo.
2. Include one string that starts with a digit under `dir=auto`. Record which side the rest of the phrase lands on.
3. Add one numeric date and one time-zone label. Record whether a reader can tell the month and the zone from the text alone. No incident study was opened. This is not a claim about how often timezone bugs occur.

## Acceptance checks

- Given a phone number in an Arabic or Hebrew layout, when it is rendered, then the digits stay in storage order.
- Given a name and a count, when the opposite-direction phrase is isolated, then the count stays on the side the language expects.
- Given Back, a clock and a photo, when the layout is mirrored, then Back points with the reading direction and the clock and the photo do not flip.
- Given an English paragraph of three or more lines inside a right-to-left layout, when it is rendered, then it stays left-aligned.

## Limits and counterexamples

- Apple's rules are for mirrored layouts on its platforms. The W3C article is HTML inline text, not a locale model. One screenshot does not prove dates, currencies or plural rules. [Apple HIG, Right to left](https://developer.apple.com/design/human-interface-guidelines/right-to-left.md). [W3C, Inline markup and bidirectional text](https://www.w3.org/International/articles/inline-bidi-markup/).
- The WCAG 2 internationalization notes linked from What's New were not opened. Do not cite them as requirements.
- Greater-than signs and parentheses mirror with the base direction. That is expected. Do not file it as a defect.

## Related

- [Attention and action](../references/attention.md) for reading load and grouping.
- [Accessibility and ethics](../references/accessibility.md) for labels and for not treating a scan as accessibility.
- [Evidence guide](../references/scientific-sources.md) for practice guidance versus experimental evidence.
- Sibling playbooks: [forms](forms.md), [checkout](checkout.md), [medication orders](medication-orders.md).
