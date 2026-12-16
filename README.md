# Neuroscience Design

**Your checkout passed every test. Why did the customer tap Pay twice?**

Follow a task from the first tap to a verified result. Neuroscience Design 2.0 gives coding agents 20 research-informed design heuristics, seven product playbooks and optional browser checks.

[Read the skill](SKILL.md) · [Try a review](#try-a-review) · [See an example](#one-button-three-states)

## One button, three states

A shopper taps **Pay $42**. The button goes gray. Three seconds later, the connection drops. What should the screen say?

| What the app knows | What the shopper sees | What to verify |
| --- | --- | --- |
| The request has started | **Sending payment…** with a visible status message | A second tap cannot send a second request. Assistive technology announces the change. |
| The response was lost | **Payment status unknown.** · Check status | Reopening the app recovers the same payment attempt. No success vibration plays yet. |
| The server confirms payment | **Paid $42** · View receipt | The amount and receipt match the transaction. Confirmation is understandable with sound and vibration off. |

A shorter spinner would still leave the shopper guessing. The design decision is which facts the interface can promise at each step.

## Install

For Codex, run this in a terminal on macOS or Linux.

```sh
mkdir -p "$HOME/.codex/skills"
git clone https://github.com/pawelmamcarz/neuroscience-design.git "$HOME/.codex/skills/neuroscience-design"
```

Start a new session and invoke `$neuroscience-design`. For another assistant, include [SKILL.md](SKILL.md) and the relevant linked guides alongside your screenshots, code or recording. Markdown reviews need no runtime or API key.

## Try a review

```text
Use $neuroscience-design to review the flow from tapping Save
to seeing the change after reopening the app. Simulate a slow
response, a lost connection, and a second tap.

For each finding give me the screen, evidence, user consequence,
smallest useful change, and one acceptance test. Separate what
you observed from what you inferred. Leave the code unchanged.
```

## Five questions to bring to a design review

| Principle | Ask the team |
| --- | --- |
| Hick’s law | Which decisions can wait until the user actually needs them? |
| Predictive processing | What will someone expect this control to do? Does Back take them where they expect? |
| Perceived waiting time | What does the user know after a second, ten seconds, or a timeout? |
| Cross-modal perception | Can someone tell what just happened with sound off or reduced motion enabled? |
| Habituation | After the hundredth visit, will a genuinely urgent change still stand out? |

These are design heuristics. They help you form hypotheses. Validate them with people doing the task, especially before changing familiar controls. Use timing as a review prompt. Never invent progress.

## Share a case

Have a before-and-after example? [Open an issue](https://github.com/pawelmamcarz/neuroscience-design/issues) with the task, the friction, and what changed. A case where a recommendation failed is particularly useful. Use fictional data and remove private details.

## Choose a workflow

Use natural language or name a mode after `$neuroscience-design`.

| Mode | Example |
| --- | --- |
| audit | Review repeated order entry and rank observed friction. |
| design | Specify onboarding that survives an interruption. |
| implement | Add accessible save feedback and verify error recovery. |
| compare | Compare both dashboards for the same operator task. |
| test | Simulate a lost response and reopening on the fixture. |
| explain | Explain when hiding filters can increase effort. |
| research | Check the evidence for grouping choices in this menu. |

The [skill](SKILL.md) routes to focused guides for cognition, attention, feedback, accessibility and AI. Start with [source notes](references/scientific-sources.md) for limitations.

## Verify a change

- Use the [review template](assets/audit-template.md) to record observations and acceptance tests.
- Run the [optional Playwright and axe checks](scripts/README.md) on synthetic data. The same guide explains the weighted score and coverage.
- Compare agent behavior using [22 human-graded scenarios](evals/README.md). GitHub Actions runs the automated fixture and logic tests on pushes and pull requests.
