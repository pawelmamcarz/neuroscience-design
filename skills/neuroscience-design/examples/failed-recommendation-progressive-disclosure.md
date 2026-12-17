# Task review

> Fictional, illustrative case. "Harrowgate Freight" and its booking tool are invented. The participants, sessions and every count below were made up to show how to report a recommendation that failed. They are not results from a real study or product and must not be quoted as evidence about progressive disclosure. No general effect is claimed.

Task and completion criterion: book one freight shipment with the correct hazard class, pallet count and delivery window, and reach a confirmed booking · audience: two groups compared separately. Dispatchers who book many shipments a day. Occasional bookers from customer accounts · environment: fixture build `fx-freight-09` with two variants of the same form, synthetic shipments, desktop, keyboard and pointer · evidence supplied: an earlier review by this team that recommended the change, moderated fixture sessions with both variants, form logs from the fixture · untested states: production traffic, mobile, screen reader users, long-term learning after the first week, shipments with more than one hazard class.

Mode: compare. Task, data, device and order of shipments were held constant. Variant order was alternated between participants.

## What works

- Both variants keep entered values after a rejected booking. Observed.
- Both show the resolved consignee name beside the account code. Observed.
- Variant A, the original single form, shows hazard class, pallet count and delivery window on one screen beside **Book shipment**.
- The team wrote the falsifier before the sessions: "The change is rejected if wrong bookings rise in either group."

## Findings ordered by consequence

| Screen / state | Severity and confidence | Observation and reproduction | Possible impact and alternative explanation | Smallest fix | Given / When / Then |
| --- | --- | --- | --- | --- | --- |
| Variant B · hazard class under "More options" | Severity: potential critical where a booking with the wrong hazard class cannot be recalled in the real operation, otherwise high. Confidence: medium. Small illustrative sample, one fixture. | The earlier recommendation moved six "advanced" fields, including hazard class, behind a collapsed **More options** section. Default was "Not hazardous". In the illustrative sessions, of 12 scripted hazardous shipments per variant, dispatchers booked 0 with the wrong class in A and 3 in B. Occasional bookers booked 1 wrong in A and 4 in B. In every wrong B booking the section was never opened. | Inferred: the collapsed section hid a rare but consequential field, and the default supplied a plausible wrong answer. Alternative: participants may have rushed because the session was observed, or the script may have under-signaled the hazard. Both variants shared the script, which weakens that explanation but does not remove it. | Revert. Keep hazard class visible beside the commit control with no preselected value. | Given a scripted hazardous shipment, when the booker reaches Book shipment, then hazard class is visible without expanding anything and has no default, and booking is blocked until a value is chosen. |
| Variant B · dispatchers expand on every booking | Severity: medium (recoverable friction on repeated work). Confidence: medium. | Dispatchers opened **More options** on 31 of 36 illustrative bookings to set the delivery window. The section did not remember its state. Each open cost one extra action and moved the commit control below the fold. | Inferred: the change added work for the group that books most. Alternative: a remembered state would remove the extra action. It would not fix the hidden default above. | Do not hide fields a group uses on most bookings. If a section stays, remember its state per user. | Given a dispatcher who expanded the section once, when the next booking opens, then the same fields are visible with no extra action. |
| Variant B · occasional bookers, completion | Severity: low. Confidence: low. | Occasional bookers reached a confirmed booking in all sessions in both variants. Several said B "looked simpler". Time to confirm was not clearly different in this small sample. | Inferred: the visual simplification was liked but did not show a task benefit here. Alternative: the sample is too small to show a time difference in either direction. | None. Preference alone does not justify the change. | Given both variants, when occasional bookers complete the scripted set, then wrong bookings are compared before speed or preference. |
| Earlier review · the recommendation itself | Severity: not applicable. Confidence: high that the reasoning was incomplete. | The earlier review cited reducing choices at the decision and classified fields by usage share. It did not check consequence per field and listed no counterexample. | Inferred: the heuristic was applied past its limit. The Hick–Hyman entry warns against hiding rare critical actions by usage percentage. Alternative: none. The review text is the evidence. | Classify fields by consequence of omission before frequency. State a Limit with every recommendation. | Given a recommendation to hide a field, when it is written, then the review names the consequence of leaving the field at its default and a test that could reject the change. |

### What was recommended, what happened, what was concluded

- Recommended: progressive disclosure of six low-usage fields to reduce load for occasional bookers.
- Compared: original form A against disclosure form B, same scripted shipments, two groups reported separately.
- Result in this illustrative case: wrong hazard class rose in both groups under B. Dispatchers took an extra action on most bookings. Occasional bookers showed no demonstrated benefit beyond stated preference.
- Decision: recommendation rejected by its own falsifier. Variant B was not shipped.
- What it does not show: that progressive disclosure fails in general. A field with no consequential default, or a form used only by occasional users, could behave differently. This case supports one narrower statement. Usage share is a poor reason to hide a field whose omission is costly.

## Verification

- Build and fixture: `fx-freight-09`, variants A and B, synthetic shipment script with 3 hazardous shipments out of 9 per participant per variant. Device: desktop, keyboard and pointer.
- Illustrative sessions: 4 dispatchers and 4 occasional bookers, each doing the script in both variants, order alternated. All invented.

| Check | Result |
| --- | --- |
| Falsifier written before the sessions | passed |
| Task, data and device held constant across variants | passed |
| Groups reported separately | passed |
| Wrong hazard class does not rise under B | failed, rose in both groups |
| Dispatchers need no extra action under B | failed, 31 of 36 bookings |
| Occasional bookers complete faster under B | untested as a claim, sample too small to tell |
| Effect in production traffic | untested |
| Screen reader and keyboard-only users on either variant | untested |
| Behavior after a week of use | untested |
| Duplicate booking on repeat submit | untested, same in both variants |

Unresolved critical risks: a wrong hazard class on a confirmed booking. Potential critical where the booking cannot be recalled in the real operation. The fixture did not demonstrate that. Its bookings were reversible, which limits confidence, not severity.

Limits: eight invented participants on one fixture. Observed sessions change behavior. Order effects were reduced by alternation, not removed. No statistical claim is made and none should be derived. The counts exist to show the reporting format.

How to reuse this format for a real failed recommendation: state the original recommendation and its reasoning, the pre-written falsifier, the comparison held constant, the result per group, the decision, and what the case does not show. See the contribution rules in [the examples index](README.md).

Related: [cognition](../references/cognition.md), [forms](../patterns/forms.md), [enterprise ERP](../patterns/enterprise-erp.md), [deceptive patterns](../references/deceptive-patterns.md), [instrumentation](../references/instrumentation.md), [evidence guide](../references/scientific-sources.md).
