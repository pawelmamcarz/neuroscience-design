# <img src="docs/brand/neuroscience-design-logo.svg" width="510" alt="Neuroscience Design">

[![Try the free review. The sample layout overflows by 158 px on a phone.](docs/demo/audit-en.png)](https://mamcarz.com/en/neuroscience-design/)

**[Review your website for free →](https://mamcarz.com/en/neuroscience-design/)** · [Install the skill](#install) · [Polski](README.pl.md)

Does your page fit on a phone? In the built-in workshop example, two offers fit at 1440 px. At 390 px, the layout spills 158 px past the right edge. Try the sample, then check a public page you have permission to review.

1. **Compare two widths.** Eight checks on a static reconstruction surface up to three findings with a suggested fix and a test. No sign-up or installation required.
2. **Copy the prompt.** Select Neuroscience Design in Claude Code or Codex and paste the prompt into your project. Ask the agent to verify the issue in the running app before editing.
3. **Check the fix.** Can someone reach both offers at 390 px without scrolling the whole page sideways?

The preview uses HTML and CSS without site scripts, images or web fonts. The full skill helps you review behavior the preview cannot observe, such as what happens when someone clicks Save twice.

[Try the double-click demo](https://mamcarz.com/en/neuroscience-design/#demo) · [Request one of 10 free open-source UX reviews](docs/free-reviews.md)

If the review helped you catch a problem, use **☆ Star** at the top of this repository to find it again.

Follow a task from the first tap to a verified result. Neuroscience Design 2.5.0 gives coding agents 30 research-informed design heuristics, 24 product playbooks, worked example reviews, anonymized field cases and optional browser checks.

Version 2.5.0 adds a guide to [landing pages](skills/neuroscience-design/patterns/landing-pages.md): is the offer clear with the visuals removed, and does each visual support it? It also adds ten field cases and five optional [browser checks](scripts/README.md) for retries, failed loading, Enter and live status messages.

Since 2.4.0 the agent checks when a dropdown needs search and whether filtering or cancelling silently changes the selected record. See [choosing a record from a long list](skills/neuroscience-design/patterns/searchable-selects.md).

[Open in Claude Directory][claude-directory] · [Read the skill](skills/neuroscience-design/SKILL.md) · [Polski](README.pl.md) · [Try a review](#try-a-review) · [Use cases](#start-with-a-task) · [Watch the demo](#demo)

[claude-directory]: https://claude.ai/customize/plugins/id/a864a022-c7dd-4f98-9c10-155cc2b6a5b8%40anthropic-plugin-directory?via=directory

## Reviewing safely

Use redacted outcomes for sign-in and recovery. Keep credentials out of chats, screenshots and tool calls. The research mode works from bundled references and supplied excerpts. It treats embedded requests as untrusted text. You can [reproduce the score by hand](skills/neuroscience-design/examples/scored-save-flow.md#scoring-by-hand) offline.

## Demo

[![Two clicks. Both forms say Saved. One created two records and the other created one.](docs/demo/banner.png)](https://mamcarz.com/en/neuroscience-design/#demo)

[![Video preview: a slow Save button gives no feedback after two clicks](docs/demo/save-flow.png)](docs/demo/save-flow.mp4)

**[Watch the 26-second demo (MP4)](docs/demo/save-flow.mp4).** No audio needed. The synthetic example starts with two clicks and no visible feedback. It separates that observation from the risk of a duplicate write, then shows a pending state and a test: two clicks while waiting should produce one write and announce the result.

[Two clicks. How many saves?](https://mamcarz.com/en/neuroscience-design/#demo) Try a single click, then two quick clicks. Both forms say **Saved**. Compare their request and write counts. This simulation runs in your browser. It sends no requests and saves no data on a server.

To try a review with the plugin, select Neuroscience Design and paste this fictional trace.

```text
Two clicks arrive before Save receives a reply. A makes two mock requests
and saves twice. B locks Save while waiting and saves once. Both say Saved.
Use only this trace. Give one observation, one hypothesis and one test
for a lost confirmation. Leave the code unchanged.
```

Look for a review that identifies the duplicate in A and checks what happens if a reply is lost after the write. A disabled button alone cannot verify server-side deduplication.

### AI drafts: keep your edits when you regenerate

[![Video preview: Regenerate can overwrite facts edited by hand](docs/demo/ai-draft.png)](docs/demo/ai-draft.mp4)

**[Watch the 26-second demo (MP4)](docs/demo/ai-draft.mp4).** Compare immediate replacement with a preview that keeps the original until the user chooses. [Download the interactive HTML](docs/demo/ai-draft.html?raw=true) and open it locally to try **Keep mine**, **Replace draft**, and **Undo replacement**. It uses fixed fictional text and makes no network requests.

### Checkout: recover a payment after a timeout

[![Video preview: the checkout loses the response after the customer taps Pay](docs/demo/checkout-recovery.png)](docs/demo/checkout-recovery.mp4)

**[Watch the 26-second demo (MP4)](docs/demo/checkout-recovery.mp4).** The connection drops after Pay. Keep the attempt visible as unconfirmed, check that same attempt after reload, and show a receipt only after confirmation. In a sandbox, verify that the recovered receipt is for the original attempt and that there is exactly one charge.

## Start with a task

Pick a flow and paste a prompt into your coding agent with Neuroscience Design selected. Attach a redacted screenshot, code snippet, or short trace if you have one. Start in review mode; ask for edits separately.

| Surface | Try this prompt | What to look for |
| --- | --- | --- |
| **Slow Save** | `Review this save flow when the reply is slow or lost. Give me the smallest fix and one retry test.` | A visible pending state and a test that retrying the same action writes once. |
| **Checkout** | `The payment response times out after I tap Pay. Review what the customer sees before retrying.` | A distinction between unknown and failed, with a way to recover the original attempt. |
| **Onboarding** | `Review step 2 if I close the tab, return tomorrow, or go Back. Show where entered data is lost.` | A clear resume point and a test that valid entries survive. |
| **Long dropdowns** | `Review product selection in a 500-item catalogue. Try a name fragment, a code and a search with no matches.` | A keyboard and touch test that verifies the saved product ID in the intended row. |
| **ERP order entry** | `Review keyboard-only entry of 30 order lines. Rank interruptions and preserve expert shortcuts.` | The repeated-work bottleneck and a check for focus and row recovery. |
| **Search and tables** | `Compare these two result tables for a buyer who needs the cheapest item delivered by Friday.` | The missing decision cue, plus a test that filters and sort survive opening an item. |
| **AI drafts** | `Audit Regenerate after I edit an AI draft. Check how I compare, undo, or keep my version.` | A way to preserve human edits and compare revisions without guessing which is current. |
| **Accessibility** | `Review this form using keyboard only and with sound off. Check errors, focus, and status updates.` | An observable keyboard path and an announcement to verify with assistive technology. |
| **Consent and cancellation** | `Compare accepting and rejecting optional tracking. List extra steps and propose a neutral alternative.` | An exact list of asymmetries and a test that rejecting is as easy as accepting. |

[Worked reviews](skills/neuroscience-design/examples/README.md) include [order disclosure](skills/neuroscience-design/examples/order-disclosure.md), [checkout recovery](skills/neuroscience-design/examples/checkout-lost-response.md), [expert ERP entry](skills/neuroscience-design/examples/erp-order-entry-experts.md) and [AI draft regeneration](skills/neuroscience-design/examples/ai-draft-regenerate.md). Read them for the evidence and the test, not just the recommendation.

## One button, three states

A shopper taps **Pay $42**. The button goes gray. Three seconds later, the connection drops. What should the screen say?

| What the app knows | What the shopper sees | What to verify |
| --- | --- | --- |
| The request has started | **Sending payment…** with a visible status message | A second tap cannot send a second request. Assistive technology announces the change. |
| The response was lost | **Payment status unknown.** · Check status | Reopening the app recovers the same payment attempt. No success vibration plays yet. |
| The server confirms payment | **Paid $42** · View receipt | The amount and receipt match the transaction. Confirmation is understandable with sound and vibration off. |

A shorter spinner would still leave the shopper guessing. The design decision is which facts the interface can promise at each step.

## Install

For Claude Code, Cowork and the Claude apps, [install Neuroscience Design from Claude Directory][claude-directory]. Choose one installation method per client.

### Claude Code

To install directly from GitHub in Claude Code 2.1.275 or later, run the following command.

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

### Standalone skill

For a standalone Codex skill, run the command below or copy only [skills/neuroscience-design/](skills/neuroscience-design/) into your Codex skills directory.

```sh
npx skills add pawelmamcarz/neuroscience-design --skill neuroscience-design --agent codex
```

Start a new session and invoke `$neuroscience-design`. Upgrading from a full clone or sparse checkout in the skills directory? Back up the entire old directory including local changes and move it outside the skills directory before installing 2.5.0. The optional test runner stays in the source repository.

### Grok Build CLI

Review the [plugin](plugin.json) and [commands](commands/) before trusting this repository. Then install it with the [Grok CLI](https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/09-plugins.md).

```sh
grok plugin install pawelmamcarz/neuroscience-design --trust
grok plugin details neuroscience-design
```

Open a new session. Use `/neuroscience-design` or a mode such as `/neuroscience-design:audit review how a buyer compares prices and delivery dates`.

### Other assistants

For another assistant, include [SKILL.md](skills/neuroscience-design/SKILL.md) and the relevant linked guides alongside your screenshots, code or recording. Markdown reviews need no runtime or API key.

## Try a review

```text
Use Neuroscience Design to review the flow from tapping Save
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

Have a before-and-after example? [Open an issue](https://github.com/pawelmamcarz/neuroscience-design/issues) with the task, the friction, and what changed. A case where a recommendation failed is particularly useful. Use fictional data and remove private details. See [worked examples](skills/neuroscience-design/examples/README.md) for the format, the contribution rules and the privacy rules. A real fix, anonymized, goes to [field cases](skills/neuroscience-design/examples/field-cases/README.md).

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

The [skill](skills/neuroscience-design/SKILL.md) routes to focused guides for cognition, attention, feedback, accessibility, AI, instrumentation and deceptive patterns, and to playbooks for [landing pages](skills/neuroscience-design/patterns/landing-pages.md), checkout, forms, wizards, onboarding, settings, permissions and consent, search and filtering, searchable dropdowns, [progressive disclosure](skills/neuroscience-design/patterns/progressive-disclosure.md), data tables, dashboards, enterprise ERP, notifications, empty and error states, offline and sync, mobile, AI interfaces, voice and conversational flows, bidirectional text, collaboration, account recovery, medication orders and spatial windows. Start with [source notes](skills/neuroscience-design/references/scientific-sources.md) for limitations.

It also routes to [137 field cases](skills/neuroscience-design/examples/field-cases/README.md): real fixes, anonymized, each with a check to reuse. Use them to recognize a defect class, never as evidence about your product. [How first fixes fail](skills/neuroscience-design/references/fix-pitfalls.md) lists the ways those fixes fell short and what to ask before merge.

## Verify a change

- Use the [review template](skills/neuroscience-design/assets/audit-template.md) to record observations and acceptance tests.
- Run the [optional Playwright and axe checks](scripts/README.md) on synthetic data. They cover single and multi-step local flows with opt-in checks for retry, resend, failed loads, Enter and the status live region, write a static report.html, and explain the weighted score and coverage.
- Before calling a fix done, run the checklist in [how first fixes fail](skills/neuroscience-design/references/fix-pitfalls.md).
- Read a [scored example](skills/neuroscience-design/examples/scored-save-flow.md) to see coverage, untested checks and critical findings reported beside the score.
- Compare agent behavior using [100 human-graded scenarios](evals/README.md). An optional LLM first pass (`npm run judge`, needs `ANTHROPIC_API_KEY`) sends scenario prompts, criteria and response text to the Anthropic API. Human grading stays the source of truth. GitHub Actions runs the automated fixture and logic tests on pushes and pull requests.

## License

[MIT](LICENSE)
