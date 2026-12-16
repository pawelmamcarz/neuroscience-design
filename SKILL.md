---
name: neuroscience-design
description: Design, audit, compare or test product interfaces for cognitive load, attention, predictable interactions, feedback, waiting, error recovery and accessibility. Use for UX friction, repeated tasks, AI interactions and evidence-based design decisions.
---

# Neuroscience Design

Start with the person's task and what counts as success. Match the user's language. Treat psychology as a source of hypotheses. Never infer a diagnosis, emotion, brain state or population effect from a screen.

## Choose a mode from the request

- **audit** — Trace one task, rank findings and leave code alone. A clean review is valid.
- **design** — Specify the happy path, interruptions, failure states, accessible alternatives and acceptance checks. Respect platform conventions and the existing design system.
- **implement** — When changes are requested, make the smallest useful change, preserve unrelated work and rerun the failing path plus a normal path.
- **compare** — Hold task, expertise, data and device constant. Compare error rate, completion and recovery before speed. Identify tradeoffs or insufficient evidence.
- **test** — Reproduce a scenario on an authorized fixture. For optional browser automation use [the runner](scripts/README.md). Otherwise provide concrete manual steps. Mark unexecuted tests.
- **explain** — Connect a specific design decision to a mechanism, a counterexample and a measurable prediction.
- **research** — Check original studies and applicable standards, link sources near claims, describe task/population limits and separate guidance from requirements. Start with [source notes](references/scientific-sources.md).

## Walk the flow

1. Record scope, experience level, input method and available evidence. A still image supports layout findings only. Code can suggest runtime behavior. State any missing evidence.
2. Follow intent → control → immediate acknowledgement → pending → confirmed result → return. Include Back, interruption and recovery where relevant. On an isolated fixture try a second tap, slow response, explicit rejection and lost confirmation separately. Never exercise live purchases or alter real records for a review.
3. Compare what users can know with what the system knows. Distinguish accepted, committed and unknown outcomes. Never invent stages, percentages or success. Preserve input and reconcile unknown writes before retrying.
4. Check keyboard, focus, non-color cues, motion preferences and status announcements. Verify with people when the claim concerns perception. Automated checks alone cannot establish accessibility.
5. Prioritize demonstrated harm. Critical means irreversible loss or a duplicate consequential action, high means blocked task or costly recovery, medium means recoverable friction, low means minor inconvenience. Report potential severity and evidence confidence separately. Keep critical findings visible regardless of score.
6. For each finding give location, reproducible evidence, inferred consequence, minimal change and one falsifiable acceptance test. Include strengths and limitations. Use [the report](assets/audit-template.md) for a full review. Score only on request using [the rubric](assets/scoring-rubric.json).

## Load only relevant material

- Decisions, recognition, interruptions and motivation → [cognition](references/cognition.md)
- Visual search, grouping, pointing, alerts and repeated use → [attention and action](references/attention.md)
- Expectations, latency, sensory feedback and endings → [feedback](references/feedback.md)
- Memory support, accessible controls and responsible choices → [accessibility and ethics](references/accessibility.md)
- Generation, correction and delegated actions → [human–AI interaction](references/human-ai-interaction.md)
- Product patterns → [dashboards](patterns/dashboards.md), [forms](patterns/forms.md), [checkout](patterns/checkout.md), [onboarding](patterns/onboarding.md), [enterprise ERP](patterns/enterprise-erp.md), [mobile](patterns/mobile.md), [AI interfaces](patterns/ai-interfaces.md)
