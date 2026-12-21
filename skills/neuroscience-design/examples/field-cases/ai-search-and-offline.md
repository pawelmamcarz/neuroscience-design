# Field cases: AI surfaces, search and offline sync

> Real fixes, anonymized. Each case is taken from a real change in a working codebase; where a defect was caught before release, the Evidence line says so. Systems, labels, data and wording are generalized so the source cannot be recognized. No number here is a measurement. Use the cases to recognize a defect and to choose a check, not as evidence that a fix works elsewhere.

Each case has an answer that arrives late, in pieces or not at all: a streamed reply, a type-ahead result, a queued write. The interface showed something that belonged to another request, another account or an earlier moment, or it hid a failure behind a normal-looking state. Read this when reviewing assistant widgets, search-as-you-type and anything that stores work on the device before sending it.

## Cases

### 1. Unsent items from one account listed and sent under the next account

- **System and surface:** field app for mobile workers · device-local offline queue
- **Before:** Inferred: items one person saved on the device were listed and uploaded after another person logged in there, under the second account.
- **Cause:** Queued records carried no owner. The queue was keyed by device storage only.
- **Fix:** Each record is stamped with an owner key. Listing and sending skip other owners' records; they wait for their owner.
- **Evidence:** regression test added with the fix. A client test asserts foreign records are neither shown nor sent. The defect was caught in review before release, not observed in use.
- **Severity if unfixed:** critical · a record could be sent under the wrong account.
- **Check to reuse:** Given unsent items saved by account A, when account B logs in on the same device and sync runs, then B sees none, none are sent, and they send after A logs in again.
- **See:** [offline and sync](../../patterns/offline-and-sync.md), [mobile](../../patterns/mobile.md)

### 2. Sync queue deleted the changes the server refused

- **System and surface:** field app for mobile workers · offline write queue and network status bar
- **Before:** A queued edit or upload that the server refused was removed with at most a passing error. An expired session stopped the queue silently.
- **Cause:** The sync loop treated a permanent refusal as done. Session expiry set no visible state.
- **Fix:** Refused entries stay in a rejected list with the reason and per-item **Save a copy** and **Discard**; sync no longer deletes them. Session expiry shows a log-in-again state.
- **Second attempt:** Too-large uploads still retried forever. A later change moved them to rejected.
- **Evidence:** test added later. Queue tests came with the follow-up.
- **Severity if unfixed:** critical · entered data or a captured file could be lost unnoticed.
- **Check to reuse:** Given a queued upload, when the server refuses it permanently, then the entry and its file stay on the device, with the reason, until discarded.
- **See:** [offline and sync](../../patterns/offline-and-sync.md), [empty and error states](../../patterns/empty-and-error-states.md)

### 3. Cut-off live speech input replaced the full transcript

- **System and surface:** mobile app · text field with live speech input; the audio is also kept and can be transcribed on the server
- **Before:** Inferred: when live speech input stopped early, the partial text was taken as the transcript and the rest of the audio never became text.
- **Cause:** Any text in the field outranked server transcription; hand-corrected and live-recognized text were not told apart.
- **Fix:** The text records its source. Only manually edited text overrides transcription. Live text triggers transcription of the full audio and stays as fallback.
- **Evidence:** regression test added with the fix. Tests cover partial live text, manual text winning and live text as fallback. The defect was caught in review before release, not observed in use.
- **Severity if unfixed:** high · everything said after the cut could be missed; the audio was kept.
- **Check to reuse:** Given live text that covers only the start of the audio, when it is processed, then the transcript comes from the full audio.
- **See:** [voice and conversational](../../patterns/voice-and-conversational.md), [human-AI interaction](../../references/human-ai-interaction.md)

### 4. Previous result card stayed beside a failed new request

- **System and surface:** public self-service tool · AI assistant with a result card beside the conversation
- **Before:** After a failed request about a second item, the first item's figure and link stayed on screen beside a try-again message.
- **Cause:** The previous result was cleared in one error branch only, not before the request.
- **Fix:** The previous result is cleared as soon as a new request starts.
- **Second attempt:** A reply in flight could land after a reset. A later change cancels the pending turn.
- **Evidence:** regression test added with the fix. A source-level test asserts the clear precedes the request; a browser test covers a failed second request. The later change adds one for a late reply.
- **Severity if unfixed:** high · a figure could be read as the answer to another question.
- **Check to reuse:** Given a result card for item A, when a request for item B fails, then no figure or link for A remains visible.
- **See:** [AI interfaces](../../patterns/ai-interfaces.md)

### 5. Streamed answer stopped after a few characters and looked finished

- **System and surface:** marketing site · AI assistant widget with streamed replies
- **Before:** The reply ended after a few characters with no error. The rest was lost.
- **Cause:** Two stream defects. The browser parsed each network chunk alone, so an event split across chunks failed and was swallowed. The server relay wrote from a detached task; writes after the first were dropped.
- **Fix:** The client buffers text across chunks and stops on the end marker.
- **Second attempt:** Inferred from the sequence: the client fix alone did not cure it. A server change made the response own the stream and always send the end marker.
- **Evidence:** no test in the change. Neither diff adds one.
- **Severity if unfixed:** high · an answer could be cut off and read as complete.
- **Check to reuse:** Given a reply whose events are split at arbitrary byte boundaries, when the stream ends, then the shown text equals the full reply.
- **See:** [AI interfaces](../../patterns/ai-interfaces.md), [human-AI interaction](../../references/human-ai-interaction.md)

### 6. Search failure looked like no results; older responses overwrote newer ones

- **System and surface:** back-office panel · command-palette search across records
- **Before:** A network or server error showed the same empty state as no matches. With fast typing, a late response could show results for an earlier query.
- **Cause:** Both error paths set an empty result list. Type-ahead requests had no sequencing and no cancellation.
- **Fix:** Failure gets its own error state with an alert role. Each query gets a sequence number; the previous request is aborted and stale responses are ignored.
- **Evidence:** regression test added with the fix. The test reads the source; it does not run the race.
- **Severity if unfixed:** medium · retrying recovers, but a person could wrongly conclude a record does not exist.
- **Check to reuse:** Given two queries in a row, when the first response arrives last, then results match the second; when the request fails, then an error shows, not the no-results text.
- **See:** [search and filtering](../../patterns/search-and-filtering.md), [empty and error states](../../patterns/empty-and-error-states.md)

### 7. Assistant replies exposed internal record identifiers

- **System and surface:** marketing site · AI assistant widget, answer text
- **Before:** Visitors saw raw internal keys inside otherwise normal answers. Confirmed in production.
- **Cause:** Reference entries were passed to the model as identifier plus display text, so the model repeated the identifier as content. An existing test pinned that format.
- **Fix:** Only display text is sent to the model. An output guard rejects any reply containing an identifier-shaped token and returns a fixed refusal.
- **Evidence:** regression test added with the fix. The old test was inverted; a new one covers the prompt and the reply guard.
- **Severity if unfixed:** medium · answers stayed usable but showed internals and could lower trust in the rest of the reply.
- **Check to reuse:** Given a model reply that contains an internal key, when it is returned to the visitor, then the fixed refusal shows instead; and the assembled prompt contains no such key.
- **See:** [AI interfaces](../../patterns/ai-interfaces.md), [human-AI interaction](../../references/human-ai-interaction.md)

### 8. A slow earlier view rendered over the one the person had moved to

- **System and surface:** external-user portal · single-page view switching and a filterable list
- **Before:** Inferred from the code: switching views quickly could leave the earlier view's content under the new navigation state. In the list filter a slower response could replace newer results.
- **Cause:** The view switcher did not check that the route was still current. The filter had no delay or stale-response check.
- **Fix:** A render counter and an abort signal discard late results. The filter waits briefly after typing. On view change title, heading focus and current-page marker update.
- **Evidence:** regression test added with the fix. A client test asserts a late previous render is ignored; the filter delay has no test.
- **Severity if unfixed:** medium · content could mismatch the selected view; reloading recovers.
- **Check to reuse:** Given view A still loading, when the person opens view B and A then resolves, then B stays rendered and title, focus and marker name B.
- **See:** [search and filtering](../../patterns/search-and-filtering.md), [accessibility](../../references/accessibility.md)

### 9. One vague retry message for every chat failure

- **System and surface:** marketing site · AI assistant widget, failed request
- **Before:** Any refused request with a readable body (rate limit, over-long message, bad request, server fault) fell through to the same try-again line.
- **Cause:** The client never checked the response status. Earlier changes had only reworded the single message.
- **Fix:** Status is checked before parsing. Separate messages cover bad request, too long, rate limited and unavailable, each with a contact link. A pseudonymous client id is sent with each request so the server can limit per visitor.
- **Evidence:** regression test added with the fix. A source-level check fails when a status message or the client id header is missing.
- **Severity if unfixed:** medium · a visitor could be told to retry when only shortening or waiting would work.
- **Check to reuse:** Given each refusal status the server can return, when the widget receives it, then the message names that cause and a workable next step.
- **See:** [AI interfaces](../../patterns/ai-interfaces.md)

### 10. AI helper showed the browser's raw network error instead of the reason

- **System and surface:** back-office panel · record detail, button asking an AI helper to tag free-text notes
- **Before:** When the notes had changed since page load or the AI service failed, staff saw the browser's generic fetch error, not the prepared explanation. Inferred: the too-long refusal behaved the same.
- **Cause:** The endpoint threw after an upstream sub-request and the runtime closed the response without a body. The client assumed both request and parse succeed.
- **Fix:** The endpoint returns a structured message for every error status. The client maps network or parse failures to one retry message.
- **Evidence:** regression test added with the fix. Client tests cover a dropped response, an unparseable body and a forwarded message.
- **Severity if unfixed:** medium · staff could not tell a stale page from an outage.
- **Check to reuse:** Given notes changed after page load, when staff press the helper button, then the message says the notes changed.
- **See:** [AI interfaces](../../patterns/ai-interfaces.md), [empty and error states](../../patterns/empty-and-error-states.md)

## What repeats

- Cases 6 and 8: a response was applied without checking that it still belonged to the current request; a sequence check plus cancellation was added. Case 4: a later change cancels the pending turn so a late reply cannot land after reset.
- Cases 2, 6, 9 and 10: a failure was folded into another state: done, no results, a generic retry, a raw transport error. Each fix gave the failure its own state and next step.
- Cases 2, 4 and 5: the first change left part of the defect and a later change addressed it. In case 5 the same symptom had a client cause and a server cause.
- Cases 3 and 7: an unreliable or internal input was passed on as content for the person. Both fixes mark or strip it at the source; case 7 also guards the output.
- Cases 6 and 9 are tested at source level only; case 5 has no test; in cases 1, 3 and 8 the before-behavior is inferred, as marked.
