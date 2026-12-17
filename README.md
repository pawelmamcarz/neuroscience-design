# Neuroscience Design

**Your checkout passed every test. Why did the customer tap Pay twice?**

Follow a task from the first tap to a verified result. Neuroscience Design 2.2.2 gives coding agents 30 research-informed design heuristics, 21 product playbooks, worked example reviews and optional browser checks.

[Read the skill](SKILL.md) · [Polski](README.pl.md) · [Try a review](#try-a-review) · [See an example](#one-button-three-states)

## One button, three states

A shopper taps **Pay $42**. The button goes gray. Three seconds later, the connection drops. What should the screen say?

| What the app knows | What the shopper sees | What to verify |
| --- | --- | --- |
| The request has started | **Sending payment…** with a visible status message | A second tap cannot send a second request. Assistive technology announces the change. |
| The response was lost | **Payment status unknown.** · Check status | Reopening the app recovers the same payment attempt. No success vibration plays yet. |
| The server confirms payment | **Paid $42** · View receipt | The amount and receipt match the transaction. Confirmation is understandable with sound and vibration off. |

A shorter spinner would still leave the shopper guessing. The design decision is which facts the interface can promise at each step.

## Install

### Claude Code

Install the plugin from this repository. The one-step form needs Claude Code 2.1.275 or later.

```text
/plugin install neuroscience-design --marketplace pawelmamcarz/neuroscience-design
```

On an older version, add the marketplace first.

```text
/plugin marketplace add pawelmamcarz/neuroscience-design
/plugin install neuroscience-design@neuroscience-design
```

The skill loads on its own when a request fits. Each mode also has a command, for example `/neuroscience-design:audit the flow from tapping Save to reopening the app`. The plugin pins its version, so run `/plugin update neuroscience-design@neuroscience-design` to pick up a new release.

### Codex

To install the [Codex plugin](https://developers.openai.com/plugins/build/plugins), run these commands in a terminal.

```sh
codex plugin marketplace add pawelmamcarz/neuroscience-design
codex plugin add neuroscience-design@neuroscience-design
```

Open a new session and select Neuroscience Design in the skills menu. The full skill name in Codex CLI is `$neuroscience-design:neuroscience-design`. For example, ask it to `compare both tables for a buyer choosing the cheapest offer that arrives by Friday`.

If you prefer the standalone skill on macOS or Linux, use the following commands instead of installing the plugin. The sparse checkout keeps the plugin’s second entry out of the skills menu.

```sh
dir="$HOME/.codex/skills/neuroscience-design"
mkdir -p "$HOME/.codex/skills"
git clone --sparse https://github.com/pawelmamcarz/neuroscience-design.git "$dir"
git -C "$dir" sparse-checkout set --no-cone \
  '/SKILL.md' '/agents/' '/assets/' '/patterns/' '/examples/' '/references/' \
  '/scripts/' '/evals/' '/package*.json' '/LICENSE' '/.gitignore'
```

If you already cloned the repository into this directory, save any local changes and skip the `git clone` line. Run the other commands, then update with `git -C "$dir" pull --ff-only`. Start a new session and invoke `$neuroscience-design`.

### Grok Build CLI

Review the [plugin](plugin.json) and [commands](commands/) before trusting this repository. Then install it with the [Grok CLI](https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/09-plugins.md).

```sh
grok plugin install pawelmamcarz/neuroscience-design --trust
grok plugin details neuroscience-design
```

Open a new session. Use `/neuroscience-design` or a mode such as `/neuroscience-design:audit review how a buyer compares prices and delivery dates`.

### Other assistants

For another assistant, include [SKILL.md](SKILL.md) and the relevant linked guides alongside your screenshots, code or recording. Markdown reviews need no runtime or API key.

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

Have a before-and-after example? [Open an issue](https://github.com/pawelmamcarz/neuroscience-design/issues) with the task, the friction, and what changed. A case where a recommendation failed is particularly useful. Use fictional data and remove private details. See [worked examples](examples/README.md) for the format, the contribution rules and the privacy rules.

## Choose a workflow

Describe your task in plain language or specify a mode. In Claude Code and Grok Build CLI, you can also run `/neuroscience-design:<mode>`.

| Mode | Example |
| --- | --- |
| audit | Review repeated order entry and rank observed friction. |
| design | Specify onboarding that survives an interruption. |
| implement | Add accessible save feedback and verify error recovery. |
| compare | Compare both dashboards for the same operator task. |
| test | Simulate a lost response and reopening on the fixture. |
| explain | Explain when hiding filters can increase effort. |
| research | Check the evidence for grouping choices in this menu. |
| instrument | Define events and guardrails to test whether the new Save state reduces duplicate saves. |
| ethics | Review the cancellation flow and consent banner for manipulative patterns. |

The [skill](SKILL.md) routes to focused guides for cognition, attention, feedback, accessibility, AI, instrumentation and deceptive patterns, and to playbooks for checkout, forms, wizards, onboarding, settings, permissions and consent, search and filtering, data tables, dashboards, enterprise ERP, notifications, empty and error states, offline and sync, mobile, AI interfaces, voice and conversational flows, bidirectional text, collaboration, account recovery, medication orders and spatial windows. Start with [source notes](references/scientific-sources.md) for limitations.

## Verify a change

- Use the [review template](assets/audit-template.md) to record observations and acceptance tests.
- Run the [optional Playwright and axe checks](scripts/README.md) on synthetic data. They cover single and multi-step local flows, write a static report.html, and explain the weighted score and coverage.
- Read a [scored example](examples/scored-save-flow.md) to see coverage, untested checks and critical findings reported beside the score.
- Compare agent behavior using [62 human-graded scenarios](evals/README.md). An optional LLM first pass (`npm run judge`, needs `ANTHROPIC_API_KEY`) sends scenario prompts, criteria and response text to the Anthropic API. Human grading stays the source of truth. GitHub Actions runs the automated fixture and logic tests on pushes and pull requests.

## License

[MIT](LICENSE)
