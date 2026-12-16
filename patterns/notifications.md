# Notifications

Covers messages the product starts on its own: in-app notices and inbox, push and email, from the triggering event to the person landing on the right object in its current state. Includes priority and escalation, batching, repetition, catching up after absence, the notification permission request, and mute. Load [dashboards](dashboards.md) for alerts inside a monitored live view, [permissions and consent](permissions-and-consent.md) for other system permissions and data consent, [settings](settings.md) for preference screens beyond notification controls, and [mobile](mobile.md) for return after leaving the app.

## States to design

Separate four things: the event happened, a message was handed to a channel, it reached a device or mailbox, and the person saw it. The product usually knows the first two. Label each with what is actually known.

| What the system knows | What the person sees | What to verify |
| --- | --- | --- |
| An event occurred. A rule assigns priority and channels. Nothing is sent. | Nothing yet, or one entry in the in-app inbox. Action-required and FYI differ in text, not only in color or sound. | Each fixture event maps to the priority its rule states. Domain owners agreed which events may interrupt. |
| The system permission for notifications is not asked, granted or denied. | Before the system prompt, what will be sent and why, at a moment tied to the person's own action. After a decline, the feature still works through the inbox. | Decline triggers no repeat prompt. A stable entry point shows the current permission and how to change it. |
| A message was handed to the push or email provider. Delivery is unknown. | For a person who triggered it: **Sent**, with channel and time. No **Delivered** or **Seen** without evidence. | The label matches the fixture outbox record. A provider rejection shows as not sent, with the next safe action. |
| Several events concern one object, or a burst arrived. | One grouped entry with a count, the latest state and the most urgent item first. | The count equals the fixture event count. A superseded message is replaced, not stacked. An action-required item is never folded under an FYI. |
| An action-required alert is unacknowledged. Repeat or escalation is due. | The same alert, marked as a repeat, then escalated to the next channel or person as the rule states. Who acknowledged, and when. | Acknowledging on one device stops repeats on every channel and device. Escalation fires at the fixture-clock time the rule names. |
| The person was away. Unseen items exist. | A catch-up list ordered by required action, then time. Each item shows the object's current state, not the state when sent. | The unread count equals the fixture's unseen items. Reading on one device clears the others. Resolved items are marked resolved. |
| The person opened a notification. The object may have changed, moved or been removed, or sign-in is needed. | The named object in its current state. If it changed or is gone, a plain statement and the next safe action. | The link survives sign-in, app cold start and account switch. An action taken from the notification runs once, against current state. |
| A category, channel or period is muted, by the person or the system. | What is muted, until when, and what still gets through. Each choice names real messages. | A muted category puts nothing in the fixture outbox. The setting persists across devices and sessions. Mandatory messages are named as such. |

## Common failures

- **Action from a stale notification.** Potential critical where the action is consequential, otherwise high. An Approve or Pay button in a push or email runs against an object that changed, or runs twice from two devices. People may commit to terms they never saw, or duplicate an effect. Bind the action to one attempt identity and the object version. On a mismatch, open the object and write nothing.
- **Critical alert silenced without notice.** Potential critical where a missed alert leads to irreversible loss, otherwise high. Permission is denied, the category is muted or the address bounced, and the product keeps showing alerts as enabled. People may rely on a warning that cannot arrive. Show the real channel state where alerts are configured and offer a second channel.
- **Sent shown as delivered or seen.** Potential high. The sender sees a checkmark or "Notified" when the provider only accepted the message. People may wait for a reply from someone who received nothing. Label handed-off, delivered and opened separately, and show only what the evidence supports.
- **Deep link lands elsewhere.** Potential high. The notification opens the home screen, a sign-in page that then forgets the target, another account or a removed record. People may be unable to find what needed action. Carry the target through sign-in and cold start, and state plainly when the object is gone.
- **Every message is urgent.** Potential high where an action-required alert is missed, otherwise medium. FYIs, marketing and action-required alerts share one sound, badge and wording. Repeated low-value alerts may be dismissed unread, including a later one that matters. See habituation in [attention](../references/attention.md). Reserve interruption for action-required events and route the rest to the inbox or a digest.
- **Batching delays or buries an urgent item.** Potential high. A digest or grouped entry holds an action-required alert until the next send, or hides it behind a collapsed count. The deadline may pass unseen. Exempt action-required items from batching and list them first in any group.
- **Repeat without end or without change.** Potential medium. An acknowledged alert keeps repeating, or a reminder returns with identical text and no escalation. People may mute the whole channel. Stop repeats on acknowledgement, state the repeat rule, and change recipient or channel on escalation.
- **Permission asked cold, then asked again.** Potential medium. The system prompt appears at first launch with no stated purpose, or an in-app prompt returns each session after a decline. People may deny everything, or accept without knowing what will arrive. See nagging in [deceptive patterns](../references/deceptive-patterns.md). Ask at a relevant action, honor the decline, and keep one stable entry point.
- **Mute is all or nothing, or harder than subscribing.** Potential medium. One switch covers security alerts and promotions, or unsubscribe needs sign-in and several screens. People may turn off alerts they need, or keep receiving ones they refused. Offer per-category control and make leaving no harder than joining.

## Probes

Run on an isolated fixture with synthetic recipients, a fixture outbox that captures in-app, push and email messages, a fixture clock and no live provider. Never send to real addresses or device tokens. The [runner](../scripts/README.md) covers a single local POST action. Give the rest as manual steps and mark unexecuted probes.

1. Fire one event of each priority. Record channel, wording, sound, badge and whether action-required and FYI can be told apart as text.
2. Fire a burst for one object and for several. Record grouping, the count against the fixture event count, and where the action-required item sits.
3. Leave an action-required alert unacknowledged and advance the fixture clock. Record each repeat, the escalation target and the text. Acknowledge on one device and count later messages in the outbox.
4. Decline the permission explainer, then the system prompt on a fixture device. Reopen across sessions. Record any repeat prompt, what the alert settings claim and whether the inbox still receives the event.
5. Make the provider reject one message and drop another without an answer. Record what the sender sees for each and whether any label outruns the outbox record.
6. Open a notification signed out, from a cold start and while signed in to another fixture account. Record the landing screen and whether the target survived.
7. Change, resolve and delete the object after the message is sent. Open the notification, then use its action button. Record the state shown, any write and the fixture ledger effect count.
8. Activate the same notification action on two devices. Count requests and ledger effects.
9. Stay away while events accumulate, some later resolved. Return and record order, unread count, stale items and whether reading clears the badge on a second device.
10. Mute one category, one channel and a time period. Fire events for each. Count outbox messages and record what the settings screen says still gets through. Unsubscribe from the email link while signed out and count the steps.
11. Trigger an in-app notice while typing in a field. Record focus position, lost keystrokes, how long the notice stays and whether it can be reopened from the inbox.
12. Keyboard only, then a screen reader pass on a new notice, the inbox, the catch-up list and the mute controls. Repeat with sound, vibration and motion off. Record what is announced and how often. A person must judge whether it is understandable.

## Acceptance checks

- Given an action-required event and an FYI event, when both are shown with sound and color unavailable, then the text of each states whether action is needed and by when, where a real deadline exists.
- Given a notification whose object changed after sending, when the person activates its action, then the current object opens with the change stated, and the fixture ledger holds no new effect until the person confirms against current state.
- Given a message the provider accepted with no delivery evidence, when the sender views its status, then the screen shows sent with channel and time and shows neither delivered nor seen.
- Given a signed-out person, when they open a notification and sign in to the right fixture account, then the named object opens, or a plain statement says it is gone, and the home screen is not the silent fallback.
- Given an explicit decline of the notification permission, when the person returns across sessions, then no prompt reappears unprompted, alert settings show the channel as off, and the event still reaches the in-app inbox.
- Given a muted category, when its event fires, then the fixture outbox holds no message for that category, an unmuted action-required category still sends, and the settings screen stated both outcomes before the event fired.

## Limits and counterexamples

- On-call, dispatch, clinical and security work may need loud, repeated, escalating alerts that cannot be muted. Reducing them can conceal misses. Calibrate priorities with domain owners and report hits, false alarms and misses with denominators. See signal detection in [attention](../references/attention.md).
- The platform owns the permission dialog, grouping, focus and quiet modes, lock-screen display and delivery timing. A product cannot detect or override all of them. Design the states around them and check current platform guidelines. Do not restyle or imitate the system prompt.
- Delivery and read evidence is partial. Providers report acceptance more often than arrival. Email opens are distorted by image blocking and prefetching. Treat seen as unknown unless the person acted. Tracking opens also raises privacy questions. Involve the privacy owner.
- Message text can expose personal data on a lock screen, a shared device or a forwarded email. A precise preview helps triage and can also leak. Agree the level of detail with the privacy and domain owners and prefer opening the object for sensitive values.
- Some messages are mandatory, such as security, legal or billing notices, and rules on marketing messages and unsubscribing may apply. Record the requirement and its source. Flag it for qualified review. This is not legal advice.
- A screenshot shows one message at one moment. It cannot show frequency, grouping, escalation, delivery or where a link lands. Code can suggest but not prove deduplication or routing. The [fixture runner](../scripts/README.md) and automated checks cannot establish accessibility, or whether an alert was noticed after long repeated use.

## Related

- [Cognition](../references/cognition.md) for task switching and resumption after an interruption, and cues for a deferred intention.
- [Attention and action](../references/attention.md) for signal detection, habituation, change blindness on return and one distinctive status.
- [Feedback](../references/feedback.md) for sound and haptic cues with everything muted, and premature success claims.
- [Accessibility and ethics](../references/accessibility.md) for [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), notices that disappear before they are read, and [interruptions](https://www.w3.org/WAI/WCAG22/Understanding/interruptions.html) the person can postpone or suppress (Level AAA, with an emergency exception).
- [Deceptive patterns](../references/deceptive-patterns.md) for nagging, confirmshaming on the decline label, asymmetric accept and decline, and obstructed unsubscribe.
- [Instrumentation](../references/instrumentation.md) for accepted, rejected and unknown delivery events, acknowledgement and mute as guardrails, and stated denominators.
- [Evidence guide](../references/scientific-sources.md) for source types and transfer limits.
- Sibling playbooks: [permissions and consent](permissions-and-consent.md) for other system permissions and data consent, [settings](settings.md) for preference screens, [dashboards](dashboards.md) for alerts in a live view, [mobile](mobile.md) for return after leaving the app, [onboarding](onboarding.md) for first-run prompts, [offline and sync](offline-and-sync.md) for messages queued without a connection, [empty and error states](empty-and-error-states.md) for an empty inbox or a removed target, [AI interfaces](ai-interfaces.md) for messages sent by an agent.
