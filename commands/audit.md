---
description: Trace one task, rank findings by consequence and leave the code unchanged
argument-hint: <flow, screen, file or URL of a local fixture>
---

Use the neuroscience-design skill in **audit** mode. Read ${CLAUDE_PLUGIN_ROOT}/skills/neuroscience-design/SKILL.md first if it is not already loaded, then load only the guides it routes to for this task.

Target: $ARGUMENTS

If no target is given, ask which task to trace and what counts as success. Separate what you observed from what you inferred. A clean review is valid.
