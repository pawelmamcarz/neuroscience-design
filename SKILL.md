---
name: neuroscience-design
description: Design, audit, compare or test product interfaces for cognitive load, attention, predictable interactions, feedback, waiting, error recovery and accessibility. Use for UX friction, repeated tasks, AI interactions, measurement plans, manipulative-design review and evidence-based design decisions.
---

# Neuroscience Design

Start with the person's task and what counts as success. Match the user's language. Treat psychology as a source of hypotheses. Never infer a diagnosis, emotion, brain state or population effect from a screen.

## Choose a mode from the request

- **audit** — Trace one task, rank findings and leave code alone. A clean review is valid.
- **design** — Specify the happy path, interruptions, failure states, accessible alternatives and acceptance checks. Respect platform conventions and the existing design system.
- **implement** — When changes are requested, make the smallest useful change, preserve unrelated work and rerun the failing path plus a normal path.
- **compare** — Hold task, expertise, data and device constant. Compare error rate, completion and recovery before speed. Identify tradeoffs or insufficient evidence.
- **test** — Reproduce a scenario on an authorized fixture. For optional browser automation use [the runner](scripts/README.md). It covers one local POST with optional prior steps, Back, reload, a narrow touch viewport and forced colors. Otherwise provide concrete manual steps. Mark unexecuted tests.
- **instrument** — Turn a finding or hypothesis into a measurement plan: events, denominator, guardrails, comparison and the result that would falsify it. Specify, do not ship tracking unless asked. Never report an expected result as observed. See [instrumentation](references/instrumentation.md).
- **ethics** — Review one consequential decision for manipulative design. Walk accept and decline, join and leave, on a fixture. Report symptom, evidence and a fairer alternative. Separate design judgment from possible legal requirements and give no legal advice. See [deceptive patterns](references/deceptive-patterns.md).
- **explain** — Connect a specific design decision to a mechanism, a counterexample and a measurable prediction.
- **research** — Check original studies and applicable standards, link sources near claims, describe task/population limits and separate guidance from requirements. Start with [source notes](references/scientific-sources.md). [WCAG 3](https://www.w3.org/WAI/standards-guidelines/wcag/wcag3-intro/) is an incomplete draft, not a conformance target and not a reason to change code. Name WCAG 2.2 and the criterion. [COGA](https://www.w3.org/TR/coga-usable/) is a 2021 Working Group Note, not a WCAG requirement.

## Walk the flow

1. Record scope, experience level, input method and available evidence. A still image supports layout findings only. Code can suggest runtime behavior. State any missing evidence.
2. Follow intent → control → immediate acknowledgement → pending → confirmed result → return. Include Back, interruption and recovery where relevant. On an isolated fixture try a second tap, slow response, explicit rejection and lost confirmation separately. Never exercise live purchases or alter real records for a review.
3. Compare what users can know with what the system knows. Distinguish accepted, committed and unknown outcomes. Never invent stages, percentages or success. Preserve input and reconcile unknown writes before retrying, where a server-deduplicated replay under the same change identity counts as reconciliation.
4. Check keyboard, focus, non-color cues, motion preferences and status announcements. Verify with people when the claim concerns perception. Automated checks alone cannot establish accessibility.
5. Prioritize demonstrated harm. Critical means irreversible loss or a duplicate consequential action, high means blocked task or costly recovery, medium means recoverable friction, low means minor inconvenience. Report potential severity and evidence confidence separately. Keep critical findings visible regardless of score.
6. For each finding give location, reproducible evidence, inferred consequence, minimal change and one falsifiable acceptance test. Include strengths and limitations. Use [the report](assets/audit-template.md) for a full review. Score only on request using [the rubric](assets/scoring-rubric.json).

## Load only relevant material

- Decisions, defaults, anchors, recognition, interruptions, task switching, human error and motivation → [cognition](references/cognition.md)
- Visual search, grouping, pointing, alerts, reading load and repeated use → [attention and action](references/attention.md)
- Expectations, conventions, response time, latency, sensory feedback and endings → [feedback](references/feedback.md)
- Cognitive walk-through, keyboard and focus, status messages, perception settings, timeouts, authentication and responsible choices → [accessibility and ethics](references/accessibility.md)
- Events, outcome states, guardrail metrics and measurement limits → [instrumentation](references/instrumentation.md)
- Pressure, hidden costs, defaults, cancellation and accept/decline symmetry → [deceptive patterns](references/deceptive-patterns.md)
- Generation, correction, delegated actions, approvals, streaming, uncertainty, memory, tool failures, over-reliance and handoff → [human–AI interaction](references/human-ai-interaction.md)
- Product patterns → [checkout](patterns/checkout.md), [forms](patterns/forms.md), [wizards](patterns/wizards.md), [onboarding](patterns/onboarding.md), [settings](patterns/settings.md), [permissions and consent](patterns/permissions-and-consent.md), [search and filtering](patterns/search-and-filtering.md), [data tables](patterns/data-tables.md), [dashboards](patterns/dashboards.md), [enterprise ERP](patterns/enterprise-erp.md), [notifications](patterns/notifications.md), [empty and error states](patterns/empty-and-error-states.md), [offline and sync](patterns/offline-and-sync.md), [mobile](patterns/mobile.md), [AI interfaces](patterns/ai-interfaces.md), [voice and conversational](patterns/voice-and-conversational.md), [bidirectional text](patterns/bidirectional-text.md), [collaboration](patterns/collaboration.md), [account recovery](patterns/account-recovery.md), [medication orders](patterns/medication-orders.md), [spatial windows](patterns/spatial-windows.md)
- Proposing or verifying a fix, in implement and test → [how first fixes fail](references/fix-pitfalls.md)
- Worked reviews, including a clean review, an expert counterexample and a failed recommendation → [examples](examples/README.md). All fictional. Use for report shape, never as evidence.
- Real fixes, anonymized → [field cases](examples/field-cases/README.md). Use to recognize a defect class and reuse a check, never as evidence about the product under review.
