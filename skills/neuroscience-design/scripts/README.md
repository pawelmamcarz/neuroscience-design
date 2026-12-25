# Manual review and optional browser checks

The [review template](../assets/audit-template.md), [rubric](../assets/scoring-rubric.json) and [worked calculation](../examples/scored-save-flow.md) contain everything needed to review and score supplied evidence by hand. Both tasks work offline without running code.

For a save flow, check whether the evidence shows one record after a normal save, a second tap while pending and a retry after a lost reply. Record the visible message and the number of records separately for each case. Mark missing evidence as untested.

The project's source repository also holds a separate, optional example of local browser automation. It is not part of this skill, and this skill never downloads, installs or starts it. Using it is a person's decision. It requires independent review of the code and dependencies and explicit authorization for an isolated local fixture with synthetic data. Report only checks supported by evidence.
