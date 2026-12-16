# Human–AI interaction

Separate generated text, proposed changes, authorized execution and verified external effects. Label each state with what actually happened. Cite available evidence and state uncertainty plainly. Avoid invented confidence percentages.

| Situation | Interaction | Probe |
| --- | --- | --- |
| Partial answer | Show what can still change and allow Stop | Stop mid-stream. Preserve prompt and mark partial output. |
| Incorrect detail | Edit a field or regenerate a selected part | Correct one value and verify other edits survive. |
| Proposed action | Show affected records, destination and irreversible effects before commitment | Decline and check for zero writes. |
| Long-running job | Persist identity and show actual cancellation status | Reopen during cancellation. Verify eventual result with the service. |
| Mixed outcome | Split confirmed, failed and unknown items | Reconcile unknowns before retry. Never repeat confirmed actions. |

See [Microsoft HAX on correction](https://www.microsoft.com/en-us/haxtoolkit/guideline/support-efficient-correction/).
