# Medication orders

Covers a clinician placing one medication order in a hospital record, from finding the patient to a single committed order the fixture log can recount. The user is an expert doing repeated entry, with keyboard and pointer, at high stakes. This is not a patient app. This playbook does not replace domain regulation or clinical validation. It is not an ISO 9241 certificate, not IEC 62366, and not an FDA human-factors file. Use synthetic patients only. Never open a live record.

## States to design

| What the system knows | What the person sees | What to verify |
| --- | --- | --- |
| Several patients have similar names. One is selected. | Patient, drug, dose, unit and route in text on the commit line. | The commit line matches the fixture order, not a nearby row. |
| A unit was prefilled by a default or by automation. Nothing is committed. | The field says it was prefilled. Confirm is still required. | A prefilled mg versus mcg is labeled as prefilled. |
| Many alerts fire. One can change the dose. | That alert is distinguishable by text, not by color alone. | The dose alert remains when color is removed. |
| The order is submitted once. The response is pending, lost or confirmed. | Pending, unknown or the confirmed order. Not a second order on retry. | The fixture log holds one order for one intent. |

## Common failures

- **Undifferentiated alerts.** Potential critical where a dose can change, otherwise high. A burst of alerts hides the one that matters. A narrative review links information overload from poor display and excessive alerting with higher reported cognitive load and error rates. It does not give a rate to copy. Make the dose alert readable as text.
- **Drug, dose, unit or patient hard to find.** Potential critical. Search and entry bury the fields that identify the order. Keep patient, drug, dose, unit and route on the commit line in text.
- **Automation fills an order the clinician cannot see was filled.** Potential critical. A default unit or a suggested order looks hand-entered. Label the prefill and require confirm. See [default effect](../references/cognition.md).

## Probes

Synthetic patients only. Two with similar names. A fixture order log. The [runner](../scripts/README.md) can POST one local form. Alert text, a prefilled unit and a second submit need the fixture log. Never point this at a live record.

1. Place one target order among routine rows. Record whether the commit line names patient, drug, dose, unit and route.
2. Fire a burst of alerts. Remove color. Record whether the dose-related alert is still distinguishable as text.
3. Prefill a unit. Record whether the field says it was prefilled.
4. Submit the same order twice. Count log rows.

## Acceptance checks

- Given a commit, when the line renders, then it shows patient, drug, dose, unit and route in text.
- Given a second submit of the same order, when the log is read, then it holds one order.
- Given a prefilled unit, when the field renders, then it is labeled as prefilled.
- Given a burst of alerts with color removed, when the dose alert remains, then its text, not its color, is what marks it.

## Limits and counterexamples

- The opened source is a narrative synthesis of 32 studies in hospital care, searched through 8 October 2024, of providers, not patient-held records and not simulations. Systems that attended to searchability, automation, customisation, data entry, workflow, user guidance and interoperability were associated with higher reported usability and medication safety. The reverse was reported when those themes were overlooked. There is no pooled risk ratio. Case reports of overdoses cited by the review were not opened. [Cahill, Cleary and Cullinan, 2025](https://link.springer.com/article/10.1186/s12913-024-12060-2).
- Do not claim that meeting this playbook lowers overdose rates.
- A passing fixture does not show that the clinician understood the order.

## Related

- [Cognition](../references/cognition.md) for defaults, slips and cognitive load as a hypothesis, not a diagnosis.
- [Attention and action](../references/attention.md) for alert salience and signal detection.
- [Enterprise ERP](enterprise-erp.md) for expert repeated entry that is not a medication order.
- [Evidence guide](../references/scientific-sources.md).
