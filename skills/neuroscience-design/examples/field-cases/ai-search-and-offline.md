# Field cases: AI surfaces, search and offline sync

Anonymized examples. These are checks to reuse, not evidence about another product.
[Full cases and evidence](https://github.com/pawelmamcarz/neuroscience-design/blob/v2.4.0/skills/neuroscience-design/examples/field-cases/ai-search-and-offline.md)

### 1. Unsent items from one account listed and sent under the next account

- **Fix:** Each record is stamped with an owner key. Listing and sending skip other owners' records; they wait for their owner.
- **Check to reuse:** Given unsent items saved by account A, when account B logs in on the same device and sync runs, then B sees none, none are sent, and they send after A logs in again.

### 2. Sync queue deleted the changes the server refused

- **Fix:** Refused entries stay in a rejected list with the reason and per-item **Save a copy** and **Discard**; sync no longer deletes them. Session expiry shows a log-in-again state.
- **Check to reuse:** Given a queued upload, when the server refuses it permanently, then the entry and its file stay on the device, with the reason, until discarded.

### 3. Cut-off live dictation replaced the full recording's transcript

- **Fix:** The text records its source. Only manually edited text overrides transcription. Dictated text triggers full-audio transcription and stays as fallback.
- **Check to reuse:** Given a recording whose dictated text covers only its start, when it is processed, then the transcript comes from the full audio.

### 4. Previous result card stayed beside a failed new request

- **Fix:** The previous result is cleared as soon as a new request starts.
- **Check to reuse:** Given a result card for item A, when a request for item B fails, then no figure or link for A remains visible.

### 5. Streamed answer stopped after a few characters and looked finished

- **Fix:** The client buffers text across chunks and stops on the end marker.
- **Check to reuse:** Given a reply whose events are split at arbitrary byte boundaries, when the stream ends, then the shown text equals the full reply.

### 6. Search failure looked like no results; older responses overwrote newer ones

- **Fix:** Failure gets its own error state with an alert role. Each query gets a sequence number; the previous request is aborted and stale responses are ignored.
- **Check to reuse:** Given two queries in a row, when the first response arrives last, then results match the second; when the request fails, then an error shows, not the no-results text.

### 7. Assistant replies exposed internal record identifiers

- **Fix:** Only display text is sent to the model. An output guard rejects any reply containing an identifier-shaped token and returns a fixed refusal.
- **Check to reuse:** Given a model reply that contains an internal key, when it is returned to the visitor, then the fixed refusal shows instead; and the assembled prompt contains no such key.

### 8. A slow earlier view rendered over the one the person had moved to

- **Fix:** A render counter and an abort signal discard late results. The filter waits briefly after typing. On view change title, heading focus and current-page marker update.
- **Check to reuse:** Given view A still loading, when the person opens view B and A then resolves, then B stays rendered and title, focus and marker name B.

### 9. One vague retry message for every chat failure

- **Fix:** Status is checked before parsing. Separate messages cover bad request, too long, rate limited and unavailable, each with a contact link. A pseudonymous client id is sent with each request so the server can limit per visitor.
- **Check to reuse:** Given each refusal status the server can return, when the widget receives it, then the message names that cause and a workable next step.

### 10. AI helper showed the browser's raw network error instead of the reason

- **Fix:** The endpoint returns a structured message for every error status. The client maps network or parse failures to one retry message.
- **Check to reuse:** Given notes changed after page load, when staff press the helper button, then the message says the notes changed.
