# Onboarding

Covers first-run setup, from first sign-in to the first valuable outcome the person came for, including skip, close and resume. Load [wizards](wizards.md) for an ordered sequence that ends in a single commit, [forms](forms.md) for field entry and validation inside a step, [permissions and consent](permissions-and-consent.md) for a permission or consent prompt met during setup, [checkout](checkout.md) when setup includes a payment or paid plan, and [AI interfaces](ai-interfaces.md) for generated setup suggestions.

## States to design

| What the system knows | What the person sees | What to verify |
| --- | --- | --- |
| Account exists. The first valuable outcome is not reached. Some steps are prerequisites, others optional. | The outcome named in task terms. Prerequisites listed as actual remaining work. Optional setup marked optional, with a visible skip. | Every step marked required blocks the outcome in the fixture. Every step that does not block it is marked optional. The count shown equals the count the system requires. |
| A setup step was submitted. No answer yet, for example an import, a verification message or a connection to another service. | A stable activity label that names the step. No percentage unless measured. The rest of the product stays usable where the step allows. | A second activation sends no second request. The step is not ticked before confirmation. The change is announced without moving focus. See [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). |
| A prerequisite was rejected: invalid code, expired link, failed connection. | What was refused in text, what stays incomplete, and one next action. Other completed steps stay complete. | Earlier steps and entered values survive. The checklist still shows the step as open, not done and not gone. |
| A step may have been committed. The response was lost. | **Status unknown** for that step, with a control that checks this step. No tick, no retry yet, no restart of the whole setup. | Checking resolves the same step. The fixture holds one workspace, import or invitation, never two. |
| An optional step or prompt was skipped, dismissed or declined. | The step out of the way, with a stable place to return to it later. | The prompt stays dismissed after reload, new session and another device signed in to the same synthetic account. The return entry opens the same step. |
| The person closed setup mid-way and came back: reload, new session, expired link. | The next unfinished prerequisite, with completed work restored. A plain note when something could not be kept. | Completed steps are read from the server, not local state. Resuming re-asks no stored value, except values withheld for security or no longer valid. Within one process see [redundant entry](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html). That criterion does not cover a return after the session closed. |
| All prerequisites are committed and the first outcome is achieved. | The outcome itself, not a celebration of setup. Remaining optional work listed as optional. A way to correct earlier choices. | The outcome exists in the fixture record. The completion claim matches verified state with sound, vibration and motion off. |

## Common failures

- **Optional work dressed as required.** Potential high. Profile details, invitations, integrations or notification consent sit in the same numbered sequence as prerequisites with no skip, or a consent box arrives prechecked. People may abandon before the first outcome, or give data and consent they did not intend. Mark each step required or optional from what actually blocks the outcome, add a skip beside the continue control and leave consent unselected.
- **Invented progress.** Potential medium. A bar starts partly filled, steps are pre-ticked, or the count differs from the remaining work. People may misjudge the effort left and stop relying on later status. Render progress from completed server-side milestones only, as a checklist of real steps. See the goal gradient limit in [cognition](../references/cognition.md).
- **Step ticked before it is committed.** Potential high. The checklist marks an import, verification or connection done when the request is sent. People may leave setup and meet a missing prerequisite later, in the middle of real work. Show three visible step states, open, pending and confirmed, each tied to what the system knows.
- **Duplicate setup effect on repeat.** Potential critical where the effect is consequential or hard to reverse, such as invitations sent to real addresses, a second workspace or a doubled import, otherwise high. A second tap or a retry after a lost response repeats the write. People cannot recall a duplicate invitation and may need support to merge or remove the rest. Bind each step attempt to one identity that the server deduplicates, and show unknown status with a check of that step. Disabling the button is not enough.
- **Resume restarts from the top.** Potential high. Closing the tab, following a verification link or changing device returns to step one with earlier answers gone. Re-entry may cause new errors or abandonment. Persist each step on leaving it and open on the next unfinished prerequisite.
- **Dismissed prompt returns.** Potential medium. A skipped tour, tooltip, permission request or upsell reappears each session or on each screen. Repeated prompts may be dismissed unread, including a later one that matters. See habituation in [attention](../references/attention.md). Store the dismissal with the account and keep one stable entry point for returning.
- **Skip with no way back.** Potential medium. A skipped optional step disappears and can only be found through settings the person has not seen yet. People who later need it may be unable to find it and contact support or work around it. Keep skipped steps in a persistent checklist labeled optional.
- **Tour blocks the task.** Potential high where focus is trapped or the tour cannot be closed, otherwise medium. A modal walkthrough covers the control the person came to use, traps focus or advances on a timer. People may click through without reading and still lack the cue when they need it. Make the tour dismissible at every step and put the instruction beside the control at the point of use.

## Probes

Run on an isolated fixture with a synthetic account, synthetic contacts and a fixture ledger. Never send real messages or invitations or connect a real third-party service. The [runner](../scripts/README.md) covers one local POST with optional steps before it, Back and reload checks, a narrow touch viewport and forced colors. Steps may send only same-origin GETs. Branching, several writes, server-saved progress or server validation per step need app-specific setup. Give the rest as manual steps and mark unexecuted probes.

1. Complete only the steps marked required. Record whether the first valuable outcome succeeds. Count steps that were marked required but did not block it.
2. Skip every optional step. Record whether the outcome is still reachable and where each skipped step can be found afterwards.
3. Compare the progress display with the fixture record at each step. Count ticks or progress shown without a committed milestone.
4. Activate a step's submit twice in quick succession. Count requests and effects: workspaces, imports, invitations.
5. Delay one step's response. Record what the screen claims has completed and whether the step is ticked before the response.
6. Reject one prerequisite. Record the error text, where focus lands, which earlier steps and values survive and how the checklist shows the step.
7. Commit a step and drop the response. Reload, check status, then repeat the step. Count effects in the fixture ledger.
8. Close setup mid-step. Reopen in the same session, in a new session and after the fixture session expires. Record the step shown and count values asked again.
9. Dismiss each tour, tooltip and prompt. Reload, sign out and in, and navigate between screens. Count reappearances.
10. Press Back from a later step and from the completion screen. Record the step shown, surviving values and any new request.
11. Complete setup by keyboard only, including skip, dismissal and the tour. Record focus traps, focus hidden under overlays and where focus returns after dismissal.
12. Screen reader pass on required and optional state, step status and completion. Record what is announced and how often. A person must judge whether it is understandable.
13. Repeat at narrow width, at zoom, with reduced motion and with sound off. Record whether skip, remaining work and step status stay visible and whether any state depends on animation or color alone.
14. After the first outcome, change one setup choice. Record whether it can be corrected and what else changes.

## Acceptance checks

- Given a new synthetic account, when only the steps marked required are completed, then the first valuable outcome succeeds, and it fails if any one of them is left out.
- Given an optional step, when the person skips it, then the outcome remains reachable, the step is listed as optional in a persistent place, and its prompt does not reappear after reload or a new session.
- Given a pending setup step, when it is activated again by pointer or keyboard, then exactly one request is sent, exactly one effect exists in the fixture ledger, and the step is not shown as done until confirmed.
- Given a committed step whose response was lost, when the person reloads and checks status, then the step shows as confirmed and repeating it creates no second effect.
- Given setup closed after some prerequisites, when the person returns in a new session, then the next unfinished prerequisite opens and no stored value is asked again, except values withheld for security or no longer valid.
- Given any progress display, when it is compared with the fixture record, then every completed mark corresponds to a committed milestone and the remaining count equals the open prerequisites.

## Limits and counterexamples

- Experienced people, migrating teams and administrators provisioning for others may want direct import, defaults or no guided setup. A checklist can slow them. Compare first successful task and later corrections for new and experienced people separately.
- Regulated flows may make identity checks, consent, terms or security setup mandatory and fix their order and wording. Skippable is then the wrong advice. Record the requirement and its source. Permission dialogs and sign-in sheets belong to the platform. Design the states around them.
- Restoring setup progress and prefilled details can expose personal data on shared devices. Persisting a dismissal or a consent choice across devices is itself stored data. Check sign-out, draft isolation and the product's retention rule.
- A fast first outcome can hide deferred cost. Skipped configuration may surface later as wrong defaults or corrections. Completion of setup is not activation. Measure the first successful task, later corrections and reversals alongside completion, and do not claim causality from a before/after comparison alone.
- A screenshot supports layout and wording findings only. Code can suggest which steps block the outcome and how dismissal is stored, but cannot show what survives a real session, what is announced, or whether people understood which steps were optional. Automated checks cannot establish accessibility. There is no universal step count.

## Related

- [Cognition](../references/cognition.md) for goal gradient and its limits, prospective memory on resumption and recognition cues.
- [Attention and action](../references/attention.md) for habituation to repeated prompts and change blindness after a return.
- [Feedback](../references/feedback.md) for waiting, premature success cues and endings.
- [Accessibility and ethics](../references/accessibility.md) for comparable accept and decline paths, [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), [redundant entry](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html) and draft isolation.
- [Human–AI interaction](../references/human-ai-interaction.md) when setup proposes or performs actions on the person's behalf.
- [Deceptive patterns](../references/deceptive-patterns.md) for nagging, preselected consequential options and trials that convert to paid.
- [Instrumentation](../references/instrumentation.md) for first successful task, later corrections and reversals with a stated denominator.
- [Evidence guide](../references/scientific-sources.md) for source types and transfer limits.
- Sibling playbooks: [wizards](wizards.md) for an ordered sequence with a single commit, [forms](forms.md) for field entry and validation inside a step, [permissions and consent](permissions-and-consent.md) for permission and consent prompts, [notifications](notifications.md) for when to ask for the notification permission, [settings](settings.md) for changing a setup choice later, [empty and error states](empty-and-error-states.md) for first-use empty views after setup, [checkout](checkout.md) when setup includes a payment or paid plan, [mobile](mobile.md) for touch and return after leaving the app, [enterprise ERP](enterprise-erp.md) for a setup import posted as a batch with mixed results, [AI interfaces](ai-interfaces.md) for generated setup suggestions.
