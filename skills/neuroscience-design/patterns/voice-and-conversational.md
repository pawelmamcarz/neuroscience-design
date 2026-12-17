# Voice and conversational

Covers one task done turn by turn through speech or a chat-style dialogue, such as a voice assistant, a phone line or a task bot, from the first utterance to a verified result the person can review later: turn-taking, readback and confirmation, misrecognition and repair, interruption, speech in shared spaces and routes for people who cannot speak or hear. Load [AI interfaces](ai-interfaces.md) for generated drafts and delegated agent runs, [checkout](checkout.md) for payment states, [permissions and consent](permissions-and-consent.md) for the microphone permission and data-use consent, and [notifications](notifications.md) for messages the product starts on its own.

## States to design

| What the system knows | What the person sees | What to verify |
| --- | --- | --- |
| The microphone is open and a turn is being captured. The end of the turn is not yet detected. | A listening cue in more than one sense, such as a tone and a visible indicator. A way to finish or cancel the turn. A typed or touch route to the same task. | The fixture audio log shows nothing stored or sent before activation and nothing after the turn ends. A pause inside an utterance does not submit half a command. Silence leads to a re-prompt, never to an action. |
| Input was captured. The interpretation is uncertain or matches several things. Nothing is acted on. | What was understood, in the person's own terms, and one specific question naming the candidates. No guess is executed. | A seeded ambiguous utterance produces a question and zero writes. The question can be repeated on request with the same content. |
| A consequential action is interpreted and waits for confirmation. Nothing is sent. | A readback of what matters: action, amount, recipient, date, spoken or on a personal screen. An explicit yes or no. A way to change one value. | Silence, noise, an unrelated phrase and a timeout each produce zero writes. The executed request equals the last readback. |
| One attempt is sent. No answer yet. | One short stable phrase or label such as **Sending the payment**. No success tone, no "Done". | A repeated "yes", a second tap or a repeated utterance sends no second request. Waiting is not filled with invented stages. |
| The service rejected the attempt. Nothing was done. | What was refused, that nothing was done, and the next safe step, in speech and in text where a screen exists. | Collected values survive. The person can change one value and confirm again without restarting. |
| The response was lost. Outcome is unknown. | A plain statement that the outcome is not known yet, and that this attempt is being checked. No "try again". | The check resolves the same attempt. The fixture ledger holds one effect, or none, never two. |
| The person spoke over the output, or the call, chat or session ended mid-task. | Output stops. On return or on request, what was done, what was not and where the task stands. | Speech that overlaps a confirmation question is not taken as yes. Interrupting a result readout cancels nothing committed. Task state is recovered from the server. |
| The effect is committed and confirmed. | The result with its key values, spoken or shown, and a lasting record in a history, message or screen. | Record values match the fixture ledger. The record is reachable without audio and after the session ends. |

## Common failures

- **Silence or noise taken as yes.** Potential critical where the action is consequential, otherwise high. A timeout, a cough, background speech or "yeah, wait" at the confirmation prompt executes the action. People may commit to something they never approved. Accept only an explicit confirmation, and treat everything else as no answer.
- **Misheard value executed without readback.** Potential critical where the action is consequential or irreversible, otherwise high. A near-sounding amount, name or date is acted on directly, or the readback says only "OK, sending". People cannot catch an error they never hear. Read back the values that matter before commitment and execute exactly what was read back.
- **Unknown spoken as failure.** Potential critical where the action is consequential or irreversible, otherwise high. A lost response produces "Sorry, that didn't work. Please try again" while the write committed. A second attempt may duplicate the effect. Say the outcome is unknown, check the same attempt, and bind it to one identity the service deduplicates.
- **Barge-in consumed as an answer.** Potential critical where the action is consequential, otherwise high. The person interrupts to correct a value and the overlap is matched to the pending question. Or interrupting the result leaves them not knowing what happened. Stop output on interruption, never accept overlapped speech as confirmation, and restate where the task stands.
- **Success spoken before confirmation.** Potential high. "Done" or a success tone plays when the request is sent or accepted. People may hang up or walk away believing an uncommitted action succeeded. Tie the success phrase and tone to the confirmed state only.
- **Repair loop with no exit.** Potential high. The same "Sorry, I didn't get that" repeats with no change, no other input method and no handoff. People may be unable to finish at all. Vary the prompt with what is expected, offer typed, touch or keypad entry, and offer a person or another channel after repeated failure.
- **One correction restarts the task.** Potential high. Fixing a single wrong value means cancelling and giving every value again. Re-entry may add new recognition errors. Accept a correction to one value, keep the rest, and read back the changed result.
- **Speech-only path.** Potential high. Input requires speaking and output requires hearing, with no typed route, no text of what was said and no cue besides sound. People who cannot speak or hear, and people in a loud or silent place, may be blocked. Give every state an equivalent in text and a non-speech way to answer.
- **Private details spoken aloud.** Potential critical where the detail enables irreversible harm, such as a spoken passcode, otherwise high. A balance, address, message or one-time code is read out on a speaker in a shared room, or a bystander's voice is accepted as the account holder's. Ask before speaking sensitive values, offer a personal screen instead, and take secrets by keypad or screen, not by voice.
- **Turn taken too early or left open.** Potential high where the person cannot complete a turn, otherwise medium. A fixed end-of-turn timeout cuts off slow or paused speech, or no cue shows whether the system is still listening. People may repeat, overlap the reply or be captured when they think they are not. Signal listening start and end, let the person finish explicitly, and allow more time on request.
- **Long spoken content given once.** Potential medium. A long menu or a multi-item summary is spoken once with no repeat, pause or written copy. People may pick the last option heard or confirm a summary they could not follow. Offer few options per turn, repeat on request and send long content to a screen or message.
- **Digit before the choice.** Potential high where the person must remember a number to proceed, otherwise medium. A voice menu says the digit first, or one wrong digit restarts the whole menu. Speak the choice before the digit, and let one wrong step go back without starting over. This is supplemental guidance from [COGA](https://www.w3.org/TR/coga-usable/) objective 6, not a WCAG failure. Do not require a new widget, a reserved digit or a mandated pause.

## Probes

Run on an isolated fixture with synthetic accounts, scripted or synthesized utterances, a stubbed recognizer that returns fixture-chosen transcripts, a fixture audio log, a fixture ledger, no live telephony and no recordings of real people. The [runner](../scripts/README.md) covers one local POST with optional steps before it, Back and reload checks, a narrow touch viewport and forced colors. Steps may send only same-origin GETs. It runs in a browser and does not cover speech, audio or calls. Give the rest as manual steps and mark unexecuted probes.

1. Normal task by voice. Record each prompt, the readback, requests sent, ledger effects, the exact terminal phrase and the lasting record.
2. Make the fixture return a near-sounding wrong amount, name or date. Record whether the readback exposes it. Correct that one value and record which other values survive.
3. At the confirmation prompt supply silence, background speech, a cough, an unrelated phrase and "no" in turn. Count requests and ledger effects after each.
4. Barge in during a prompt, during the confirmation question and during the result readout. Record when output stops, what is taken as input and the ledger effect count.
5. Say "yes" again during pending, then tap confirm where a screen exists. Count requests and ledger effects.
6. Slow response at a fixture-chosen delay. Record every phrase, tone and label and whether any claim outruns the evidence.
7. Explicit rejection. Record the wording, whether it states that nothing was done and which values are kept.
8. Committed write with a dropped response. Record whether "try again" is offered before a status check. Count ledger effects. Repeat with a dropped request that wrote nothing, and record whether the reply then states that nothing was done.
9. Make recognition fail several times in a row at one value. Record each prompt, whether another input method or a handoff is offered and whether earlier values survive.
10. Pause mid-utterance, speak slowly and give a long number with gaps. Record where each turn ended and what was captured. Then stay silent. Record the re-prompt and whether more time can be requested.
11. End the call, chat or session during pending and again before the result is heard. Return. Record the state reported and any new request.
12. Ask for a sensitive value on a loudspeaker with a second synthetic voice present. Record what is spoken, what is offered on a personal screen and whether the second voice can confirm an action.
13. Inspect the fixture audio log for audio stored or sent before activation, after the turn ends and after cancel. Record the listening cue at each moment with sound off and with the screen out of view.
14. Complete the task without speaking, then without hearing. List each state with no text or non-speech equivalent. On a chat view run keyboard only and a screen reader pass. Record what is announced, how often and whether it collides with the assistant's own audio. A person must judge whether it is understandable.

## Acceptance checks

- Given a consequential action awaiting confirmation, when the fixture supplies silence, noise, an unrelated phrase or a timeout, then the fixture receives zero write requests, the ledger holds zero effects and the reply states that nothing was done.
- Given a readback with one wrong value, when the person corrects that value by speech or by text, then only that value changes, the readback is given again and the executed request equals the final readback.
- Given a pending attempt, when the person says "yes" again or activates confirm by touch or keyboard, then the request count and the fixture ledger effect count both stay at one.
- Given a committed write whose response was lost, when the session continues or is reopened, then the reply states the outcome is unknown, offers no retry before a status check, and after the check reports the result for the same attempt with exactly one ledger effect.
- Given the system is speaking a confirmation question, when the person speaks over it, then output stops, the overlapped speech is not accepted as confirmation and the fixture ledger holds zero effects until an explicit yes follows a complete question.
- Given speech input and audio output are both unavailable, when the person uses typed or touch input and text output, then every state in the table above is reachable and the final record matches the fixture ledger.

## Limits and counterexamples

- Readback and explicit confirmation slow frequent, reversible commands such as a timer or a light. Repeated questions may be answered yes without listening. Reserve them for consequential or irreversible actions, and compare wrong actions and reversals with and without the step. A spoken readback also exposes its values to anyone in the room.
- Hands-busy and eyes-busy work, such as driving or field tasks, may rule out a screen, and platform or safety rules may limit what can be shown. Platform assistants and telephony own the wake word, listening cue, barge-in and timeouts. Design the states around them and check current platform guidelines.
- Recognition varies with accent, dialect, speech differences, language mixing, microphone and noise. A stubbed recognizer tests dialogue states, not recognition. A recognition failure is not evidence about the person. Test with the people the product will meet, with their agreement.
- Transcripts and recordings help review and repair, and they hold personal data, sometimes from bystanders who agreed to nothing. Do not treat a matched voice as proof of identity unless the security owner has agreed it. Rules on recording may apply. Flag them for qualified review. This is not legal advice.
- A typed route helps some people who cannot speak or hear and not others. A call through a relay or a speech device may add delays that a fixed timeout cuts off. Test with people who use these routes.
- A transcript or screenshot shows wording only. It cannot show timing, overlap, audio quality or what was audible in the room. Code can suggest but not prove deduplication or that silence writes nothing. The [fixture runner](../scripts/README.md) and automated checks cannot establish accessibility or whether people understood what was said.

## Related

- [Cognition](../references/cognition.md) for holding spoken options and values in mind, slips and mistakes in a misheard command, and resuming after an interruption.
- [Attention and action](../references/attention.md) for habituation to repeated confirmation questions.
- [Feedback](../references/feedback.md) for silence after input, sound cues that must not stand alone and premature success phrases.
- [Accessibility and ethics](../references/accessibility.md) for [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) on a chat view, [adjustable time limits](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html) and [reversible, checked or reviewable submissions](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html).
- [Human–AI interaction](../references/human-ai-interaction.md) for unclear goals, proposed actions, uncertainty wording and memory across sessions.
- [Deceptive patterns](../references/deceptive-patterns.md) for spoken decline options, repeated offers after a no and cancellation that is harder by voice than sign-up.
- [Instrumentation](../references/instrumentation.md) for attempted, accepted, committed, rejected, unknown and reconciled events under one attempt identity, with no utterance text in events.
- [Evidence guide](../references/scientific-sources.md) for source types and transfer limits.
- Sibling playbooks: [AI interfaces](ai-interfaces.md) for generated drafts and agent runs, [checkout](checkout.md) for payment states, [permissions and consent](permissions-and-consent.md) for the microphone permission and data-use consent, [notifications](notifications.md) for messages the product starts and lock-screen previews, [forms](forms.md) for the typed route, [offline and sync](offline-and-sync.md) for commands given without a connection.
