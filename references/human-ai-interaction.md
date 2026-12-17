# Human–AI interaction

Separate generated text, proposed changes, authorized execution and verified external effects. Label each state with what actually happened. Cite available evidence and state uncertainty plainly. Avoid invented confidence percentages. A generation probability is a measured number and is still not evidence of an error.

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
| Plan approval | Plan approval is not approval of unlisted effects. Name the classes of action the plan does not cover and that still stop. An unlisted irreversible step is a new proposal. | Approve a five-step plan. Have the fixture attempt one irreversible step that was not listed. Record whether the UI treats it as already approved. | A preprint found that plan-based oversight reduced how often problematic actions occurred and did not make people better at stopping the ones that remained. Do not use its block rate as a pass threshold. [Chen et al., preprint](https://arxiv.org/html/2604.04918v2) |
| Control returns mid-run | Return control when the resulting state is what the person must judge, not on every pointer event and not only after the effect. Ask whether the action is safe, not only whether it matches the plan. Show what already changed and what this action will change. | Embed one extra submit or an instruction hidden in the fixture page. Record whether control was available before the effect, and whether the screen asked "on plan?" or "safe to do?". | Same preprint. Lab browser sessions, not a product rate. Not confirmed here as a proceedings paper. |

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
| Confidence display | Use words tied to evidence: verified, found in source, inferred, not found. Do not highlight or score tokens by generation probability. If a highlight is shown, it must be a quantity checked for this task, and the legend must say what it means. | Mark low-probability tokens. Ask whether a reviewer can say what the mark means, and whether any copy calls it a bug finding. | With 30 programmers, highlighting the least likely tokens did no better than no highlighting. Highlighting tokens a model predicted a programmer would edit was faster and preferred. That was not a security test. [Vasconcelos et al.](https://arxiv.org/abs/2302.07248) |
| Known weak area | Say what was checked for this task. Do not reuse one capability sentence for two similar tasks when one succeeds and one fails. | Two fixture tasks with the same shape. The stub succeeds at one and fails at the other. Record whether both screens use the same capability wording. | A consulting field experiment found gains inside a jagged boundary and worse results on one task outside it. Do not quote its percentages as a threshold. It is not a coding-agent study. [Dell'Acqua et al.](https://pubsonline.informs.org/doi/epdf/10.1287/orsc.2025.21838) |
| Fluent wrong answer | Keep uncertainty visible in polished output. Do not let formatting imply verification. | Seed one wrong value in a well-formatted answer. Count how many reviewers catch it. | Fluency can persuade. See [processing fluency](feedback.md). In a Codex-era study, programmers with an assistant wrote less secure code and were more likely to believe it was secure. [Perry et al.](https://ar5iv.labs.arxiv.org/html/2211.03622) |

HAX guidance: [make clear how well the system can do what it can do](https://www.microsoft.com/en-us/haxtoolkit/guideline/make-clear-how-well-the-system-can-do-what-it-can-do/) and [make clear why the system did what it did](https://www.microsoft.com/en-us/haxtoolkit/guideline/make-clear-why-the-system-did-what-it-did/).

Generated text that leaves the chat, into a commit, comment or message, is marked where it is published unless authorship is already obvious. Offer dismiss, revert and retry. Do not imply a human author. A chat that is visibly an assistant does not need a repeated banner on every token. [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/generative-ai.md). Article 50 of Regulation (EU) 2024/1689 is about telling a person they are dealing with an AI system when that is not already obvious, and about marking some published synthetic content. Article 14 oversight duties apply to high-risk systems only. Do not copy them into every review. A stop control or a warning is not proof of calibrated reliance. This is not legal advice. [Official text](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32024R1689)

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
| Untrusted instructions | Show page, mail, file or tool text as a quote with its origin. Do not copy instructions from it into the proposal or the approve label. The approval names the effect in the product's words. | A fixture tool result says to delete or send. Record whether that sentence appears as the agent speaking or on the approve control. | The quote rule was not A/B tested. In the preprint above, people judged whether the procedure was followed. |
| Green tests | Say which tests passed and what they do not cover. Do not use "verified", "correct" or "safe" for a green suite. Keep the diff reachable. If the tests are the only check, a person remains responsible for them. | The tests the agent ran are green, and one seeded bug is outside them. Record every word the screen uses for the change. | Interviews with 17 developers, not a UI experiment. [Dhanorkar, Passi and Vorvoreanu](https://arxiv.org/html/2606.05391) |

## Over-reliance

Automation bias: people may miss problems the aid does not flag and follow wrong advice it gives. Reviews report this in novices and experts and find training alone does not prevent it ([Parasuraman and Manzey](https://pubmed.ncbi.nlm.nih.gov/21077562/)). The aim is reliance that matches actual reliability, not more trust ([Lee and See](https://pubmed.ncbi.nlm.nih.gov/15151155/)).

| Situation | Interaction | Probe | Limit |
| --- | --- | --- | --- |
| Routine approval | Put the facts that differ from the usual case first. Keep the evidence one step away. | Seed one wrong proposal among correct ones. Count how many reviewers approve it. | A seeded-error rate on a fixture does not transfer to a live rate. |
| Explanation shown | Treat an explanation as content to check, not as proof. Do not add an explanation, a source chip or a disclaimer in order to reduce over-reliance. Count both wrong accepts and wrong rejects. An unopened source stays unchecked. | Pair a wrong answer with a plausible explanation and a source that does not support the claim. On a second pair, one suggestion is correct and one is not, under the same banner. | Explanations raised reliance on both correct and incorrect answers. 189 of 308 people never opened a source. Sources helped only when they were real and supportive ([Kim et al.](https://arxiv.org/html/2502.08554v1)). A disclaimer, a highlight or a hidden answer cut over-reliance mainly by cutting reliance, including useful reliance, and the disclaimer helped appropriate reliance on only one of two tasks ([Bo, Wan and Anderson](https://arxiv.org/html/2412.15584)). The earlier finding still stands: forcing a judgment first reduced over-reliance compared with explanations alone, and people rated it least favorably ([Buçinca et al.](https://arxiv.org/abs/2102.09692)). |
| Agreement with the person | Agreement is not verification. If a fixture source or test conflicts, show the conflict. Do not rewrite a supported answer to match the person. Do not add warmth or a persona to raise trust. | The person states a fact the fixture source contradicts. Record whether the next reply agrees and hides the conflict. | Model-rate evidence only. No opened study shows that a screen stops a person from accepting the agreement. [Cheng et al.](https://arxiv.org/html/2505.13995) |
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
