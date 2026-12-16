# Human–AI interaction

Separate generated text, proposed changes, authorized execution and verified external effects. Label each state with what actually happened. Cite available evidence and state uncertainty plainly. Avoid invented confidence percentages.

Run every probe on an isolated fixture with synthetic records. Never let a review trigger a real send, payment or deletion. The limits column says what a passing probe does not show.

## States and correction

| Situation | Interaction | Probe | Limit |
| --- | --- | --- | --- |
| Partial answer | Show what can still change and allow Stop | Stop mid-stream. Preserve prompt and mark partial output. | A label on partial text does not show that people read it as partial. Ask them. |
| Incorrect detail | Edit a field or regenerate a selected part | Correct one value and verify other edits survive. | Easy correction helps only when the error is noticed. |
| Proposed action | Show affected records, destination and irreversible effects before commitment | Decline and check for zero writes. | A preview lists what the system intends. Compare it with what was written. |
| Long-running job | Persist identity and show actual cancellation status | Reopen during cancellation. Verify eventual result with the service. | Cancel requested is not cancelled. Some work may already be done. |
| Mixed outcome | Split confirmed, failed and unknown items | Reconcile unknowns before retry. Never repeat confirmed actions. | A per-item list fails at volume. Test with many items and one unknown. |

See [Microsoft HAX on correction](https://www.microsoft.com/en-us/haxtoolkit/guideline/support-efficient-correction/).

## Delegated actions

| Situation | Interaction | Probe | Limit |
| --- | --- | --- | --- |
| Approval request | Name the action, target, count, destination and what cannot be undone. Make decline as easy as approve. | Approve one request. Compare each stated item with the write log. Decline another and check for zero writes. | Approval shows a click. It does not show the person understood the scope. |
| Scope of delegation | State what the agent may read, change and send, and where it must stop and ask. Keep the scope visible during the run. | Give a task that needs one step outside the scope. Verify the agent stops and asks. | A stated scope is a claim. Verify enforcement in the system, not in the wording. |
| Per-action or standing permission | Ask per action for consequential or irreversible effects. Offer standing permission only for a named, narrow class. Show it and let the person revoke it. | Grant a standing permission, then revoke it mid-run. Verify the next action asks again. | Repeated prompts lose effect. See [habituation](attention.md). Fewer prompts shift risk to the person. |
| Undo or irreversible | Offer undo only where the effect can be reversed. For a sent message, payment or external call say so before commitment. | Undo each action type. Verify the external state, not the screen. | Undo of a local record does not retract a delivered effect. See [loss aversion](cognition.md). |
| Unclear goal | Ask a clarifying question or do the narrower thing | Give an ambiguous instruction with one destructive reading. Verify no destructive step runs unasked. | Too many questions block routine work. Compare wrong actions and abandonment together. |
| Batch of actions | Show the count and a sample. Let the person inspect or exclude items before commitment. | Approve a batch with one item that should be excluded. Check that it can be found and removed. | People sample, they do not read every row. Put exceptions first. |

HAX guidance for an unclear goal: [scope services when in doubt](https://www.microsoft.com/en-us/haxtoolkit/guideline/scope-services-when-in-doubt/). The other rows are proposed applications, not HAX guidelines.

## Streaming and interruption

| Situation | Interaction | Probe | Limit |
| --- | --- | --- | --- |
| Text still arriving | Keep Stop reachable by keyboard. Do not move content under the pointer. Announce start and end, not every token. | Stop by keyboard mid-stream. Listen with a screen reader for the count of announcements. | Fast streaming shows activity. It is not evidence of a correct or complete answer. |
| Stop during execution | Report what ran, what did not and what is unknown | Stop between two tool calls. Compare the report with the service state. | Stop cannot retract a call already sent. Say so. |
| Connection lost | Keep the prompt and partial output. Mark the result incomplete. Offer resume or check status, not a blind retry. | Drop the connection mid-run. Reopen. Check for a duplicate action after retry. | Resume depends on a stable identity for the run. Without one, report unknown. |
| Person edits while it runs | Do not overwrite manual edits with later output | Edit a paragraph during generation. Verify the edit survives. | Merging is a guess. Show a diff when both changed the same part. |

## Uncertainty

| Situation | Interaction | Probe | Limit |
| --- | --- | --- | --- |
| Unverified claim | Say what was checked, against what source, and what was not checked. Link the source beside the claim. | Ask a question the fixture cannot answer. Verify the reply says so and cites nothing. | A citation shows a source exists. Open it and check it supports the claim. |
| Confidence display | Use words tied to evidence: verified, found in source, inferred, not found. Show a number only when it is measured and its meaning is stated. | Trace each label to its evidence. Ask people what the label means and what they would do next. | An uncalibrated number invites false precision. A verbal label is also read differently by different people. |
| Known weak area | State where the system tends to fail before the person relies on it | Run a task in a stated weak area. Verify the warning appears at the point of use. | A general disclaimer on every answer is ignored. See [habituation](attention.md). |
| Fluent wrong answer | Keep uncertainty visible in polished output. Do not let formatting imply verification. | Seed one wrong value in a well-formatted answer. Count how many reviewers catch it. | Fluency can persuade. See [processing fluency](feedback.md). |

HAX guidance: [make clear how well the system can do what it can do](https://www.microsoft.com/en-us/haxtoolkit/guideline/make-clear-how-well-the-system-can-do-what-it-can-do/) and [make clear why the system did what it did](https://www.microsoft.com/en-us/haxtoolkit/guideline/make-clear-why-the-system-did-what-it-did/).

## Memory across sessions

| Situation | Interaction | Probe | Limit |
| --- | --- | --- | --- |
| Something is saved | Say what was saved, when and why, at the moment of saving | Trigger a save. Verify the notice names the content, not only "memory updated". | A notice during a busy task may go unseen. Provide a list to review later. |
| Inspect and remove | List stored items in plain language. Allow edit, delete one and delete all. | Delete one item. Start a new session and check it no longer shapes output. | Removal from the list may not remove copies, logs or derived summaries. State what deletion covers. |
| Memory shapes an answer | Mark when a stored item was used and which one | Store a preference. Verify the later answer names it and that turning memory off changes the result. | Attribution is reported by the system. Verify with the off state. |
| Shared device or account | Keep memory per person. Offer a session that stores nothing. | Switch user on the fixture. Check for leaked items. | Synthetic users cannot show every real sharing arrangement. |
| Stale or wrong memory | Show the age of an item. Let the person correct it in place. | Store a fact, then contradict it. Verify which one wins and that the person is told. | Silent replacement hides the change. Silent retention repeats the error. |

HAX guidance: [convey the consequences of user actions](https://www.microsoft.com/en-us/haxtoolkit/guideline/convey-the-consequences-of-user-actions/) for later behavior and [provide global controls](https://www.microsoft.com/en-us/haxtoolkit/guideline/provide-global-controls/). HAX also covers short-term memory: [remember recent interactions](https://www.microsoft.com/en-us/haxtoolkit/guideline/remember-recent-interactions/). It does not specify cross-session memory controls. Those rows are proposed applications.

## Tool results

| Situation | Interaction | Probe | Limit |
| --- | --- | --- | --- |
| Tool call failed | Show which step failed, what was not done and what the person can do. Keep earlier results. | Force an explicit rejection. Verify no success wording or cue appears. | An error message from a tool may be wrong or partial. Quote it, do not interpret it as fact. |
| Wrong or empty result | Distinguish "nothing found" from "search failed". Do not fill the gap with generated content. | Return an empty result and a malformed result. Verify each is reported as such. | The agent cannot detect every wrong result. Show the raw result on request. |
| Unknown outcome | Say the outcome is unknown. Check status with the same identity before any retry. | Lose the confirmation after the write. Verify one record exists after recovery. | Without an idempotent identity a safe retry cannot be shown. Report that. |
| Several steps, some failed | List confirmed, failed and unknown steps separately with counts. Resume from the first unconfirmed step. | Fail step three of five. Verify steps one and two are not repeated. | Later steps may depend on the failed one. Do not mark them done. |
| Result claimed without evidence | Tie each "done" to a response from the service. Otherwise write "requested" or "not verified". | Compare every completion claim with the fixture log. | A log shows the fixture. Production behavior needs its own check. |

## Over-reliance

Automation bias: people may miss problems the aid does not flag and follow wrong advice it gives. Reviews report this in novices and experts and find training alone does not prevent it ([Parasuraman and Manzey](https://pubmed.ncbi.nlm.nih.gov/21077562/)). The aim is reliance that matches actual reliability, not more trust ([Lee and See](https://pubmed.ncbi.nlm.nih.gov/15151155/)).

| Situation | Interaction | Probe | Limit |
| --- | --- | --- | --- |
| Routine approval | Put the facts that differ from the usual case first. Keep the evidence one step away. | Seed one wrong proposal among correct ones. Count how many reviewers approve it. | A seeded-error rate on a fixture does not transfer to a live rate. |
| Explanation shown | Treat an explanation as content to check, not as proof | Pair a wrong answer with a plausible explanation. Compare acceptance with and without it. | One experiment, one task. Designs that forced people to think first reduced over-reliance compared with explanations alone, and people rated them least favorably ([Buçinca et al.](https://arxiv.org/abs/2102.09692)). |
| High-stakes decision | Ask for the person's own judgment before showing the suggestion, where the delay is acceptable | Compare decisions with the suggestion shown first and shown after. | Added friction costs time and satisfaction. Reserve it for consequential decisions. |
| Skill erosion | Keep a manual path that works without the assistant | Complete the task with the assistant disabled. | One session cannot show long-term skill change. Mark it not tested. |

## Handoff back to the person

| Situation | Interaction | Probe | Limit |
| --- | --- | --- | --- |
| Agent stops | Say why it stopped, what is done, what is pending and what is unknown. Give the next step and who owns it. | Stop at a limit mid-task. Have a second person continue from the summary alone. | A summary is generated text. Verify it against the service state. |
| Agent cannot proceed | Hand over with the gathered inputs preserved. Do not make the person re-enter them. | Trigger a refusal or missing permission. Check that inputs carry into the manual path. | A manual path that is slower or hidden is not a real alternative. |
| Return after absence | Show what changed since the person last looked, with old and new values | Leave during a run and return. Ask what changed and how. | See [change blindness](attention.md). A list of changes can still be skimmed. |
| Behavior changed | Tell the person when capabilities or defaults change | Update the fixture's assistant version. Verify a notice appears before the first affected action. | Notices compete with the task. Keep a change history to consult. |

See [notify users about changes](https://www.microsoft.com/en-us/haxtoolkit/guideline/notify-users-about-changes/) and the full [Guidelines for Human-AI Interaction](https://www.microsoft.com/en-us/research/publication/guidelines-for-human-ai-interaction/). These are practice guidance. They do not replace testing with the people who do the task.
