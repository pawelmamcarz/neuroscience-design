# Neuroscience Design

**Your checkout passed every test. Why did the customer tap Pay twice?**

Give your coding agent five questions to ask while it walks through a real interface. Use the answers to turn “this feels clunky” into a change you can test.

[Read the skill](SKILL.md) · [Try a review](#try-a-review) · [See an example](#one-button-three-states)

## One button, three states

A shopper taps **Pay $42**. The button goes gray. Three seconds later, the connection drops. What should the screen say?

| What the app knows | What the shopper sees | What to verify |
| --- | --- | --- |
| The request has started | **Sending payment…** with a visible status message | A second tap cannot send a second request. Assistive technology announces the change. |
| The response was lost | **We’re checking whether your payment went through.** · Check status | Reopening the app recovers the same payment attempt. No success vibration plays yet. |
| The server confirms payment | **Paid $42** · View receipt | The amount and receipt match the transaction. Confirmation is understandable with sound and vibration off. |

A shorter spinner would still leave the shopper guessing. The design decision is which facts the interface can promise at each step.

## Install

For Codex, run this in a terminal on macOS or Linux.

```sh
mkdir -p "$HOME/.codex/skills"
git clone https://github.com/pawelmamcarz/neuroscience-design.git "$HOME/.codex/skills/neuroscience-design"
```

Start a new session and invoke `$neuroscience-design`. For another assistant, attach [SKILL.md](SKILL.md) to a review with your screenshots, code, or a recording. The skill is plain Markdown. No runtime, dependencies, or API keys.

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

These are design heuristics. They help you form hypotheses. Validate them with people doing the task, especially before changing familiar controls. Treat the timing in the skill as a review prompt. Never invent progress.

## Share a case

Have a before-and-after example? [Open an issue](https://github.com/pawelmamcarz/neuroscience-design/issues) with the task, the friction, and what changed. A case where a recommendation failed is particularly useful. Use fictional data and remove private details.
