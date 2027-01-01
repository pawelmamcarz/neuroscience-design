# <img src="docs/brand/neuroscience-design-logo.svg" width="510" alt="Neuroscience Design">

A skill for coding agents that reviews what people see after they click: feedback, waiting, a second click, a rejected save, a lost reply, error recovery and accessibility. For Claude Code, Codex, Grok Build and other agents that read skills.

<img src="docs/demo/hero.gif" width="830" alt="Two versions of one Save form are clicked twice before the reply arrives and both end on Saved, but the simulated server of the broken version stored 2 records and the other stored 1, and npm run demo fails the page that sent 2 writes.">

Screenshots of the first card of the gallery, one step at a time. The page clock stands still between the two clicks. The dark box holds four lines that `npm run demo` printed when the image was made.

**[Play it in your browser](https://pawelmamcarz.github.io/neuroscience-design/)** · [Install](#install) · [Polski](README.pl.md)

The gallery has seven pairs of pages, each a defect next to its fix. Its server is simulated inside the page: what you type and click there stays in your browser. If that address does not answer, build the same site from a clone: after the setup lines further down, run `npm run gallery:build` and then `node gallery/serve.mjs`.

**Claude Code**, in a session:

```text
/plugin marketplace add pawelmamcarz/neuroscience-design#v3.1.0
/plugin install neuroscience-design@neuroscience-design
```

**Codex**, in a terminal:

```sh
codex plugin marketplace add pawelmamcarz/neuroscience-design --ref v3.1.0
codex plugin add neuroscience-design@neuroscience-design
```

**The skill alone**, with `npx skills`, here for Codex:

```sh
npx skills add pawelmamcarz/neuroscience-design@v3.1.0 --skill neuroscience-design --agent codex
```

Expect questions from that last line, so run it in a terminal. On a machine that has not run `skills` before, npm first asks whether it may download it. The tool then asks where to install, and the default is the current project. Then it looks the skill up in its registry, skills.sh, which still lists one failing scanner audit dated 17 December 2026. Version 1.12.2 of the tool prints that audit and asks "Security findings flagged above. Proceed with installation anyway?", and the default answer is No. This was seen in two runs on 2026-12-25, made with the tag `v3.0.0` in the line: in one, Enter cancelled the install; in the other, after `y`, the tool copied the skill to `.agents/skills/neuroscience-design` in the current folder. Without a terminal the same line stopped at the tool's first question, where to install, and installed nothing. [SECURITY.md](SECURITY.md#scanner-results) lists the three findings and what release 2.2.4 changed.

These lines follow each vendor's documentation and pin the tag `v3.1.0`, so an install made with them is meant to stay on 3.1.0. A pinned line works only once the tag `v3.1.0` is on GitHub. If a tool answers that it cannot find the tag, use the forms under [Install](#install), which follow the latest commit. For a later release, remove the install and add it again with the new tag. None of the three blocks was run with the tag `v3.1.0`. What was run, on 2026-12-25, is the same three blocks with the tag `v3.0.0`, the release of that day. The Codex lines and the `npx skills` line were run in that form, from GitHub. The Claude Code lines were run in their shell form, `claude plugin ...`, and not yet typed in a session. All three tools installed the plugin or the skill from that tag. Earlier that day the same three tools had installed it from a local clone. [docs/install.md](docs/install.md) has the lines with their results, the other agents and how to remove an install. [SECURITY.md](SECURITY.md) says what an install copies to your machine.

**Run the browser check yourself**, from a clone. No model and no key.

```sh
git clone https://github.com/pawelmamcarz/neuroscience-design
cd neuroscience-design
npm ci --ignore-scripts
npx playwright install chromium --only-shell
npm run demo
```

The table and the verdict it prints:

```text
  scenario  how the runner answers the save  correct   double-submit
  normal    at once                          pass      pass
  slow      after 900 ms                     pass      pass
  reject    with HTTP 422                    pass      pass
  lost      not at all, after the write      pass      pass
  double    after 900 ms, to a double click  pass      FAIL

FAIL double on the double-submit page:
  Expected 1 POST to the endpoint, counted 2

Verdict: after the double click both pages showed "Saved".
The correct page sent 1 write, the double-submit page sent 2.
```

The runner works only on a local fixture with synthetic data, served on loopback. Here it opens two bundled pages and answers every write itself, so no server stores anything. `npx playwright install` downloads a browser. The demo needs Node 22.12 or later and took about 5 seconds on the machine where this was written.

[Open in Claude Directory][claude-directory] · [Read the skill](skills/neuroscience-design/SKILL.md) · [Try a review](#try-a-review) · [Use cases](#start-with-a-task) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md)

[claude-directory]: https://claude.ai/customize/plugins/id/a864a022-c7dd-4f98-9c10-155cc2b6a5b8%40anthropic-plugin-directory?via=directory

## What is new in 3.1

`npm run check` now opens the page once before any scenario. When the flow file does not describe the page, the run stops with one line per problem and exit code 2, where 3.0.0 printed eight FAIL rows and ended with exit code 1. A failed text check prints what the flow file expected and what the page showed. The seven gallery cases are also a numbered list with a prompt to copy, and the repository has a manifest for the Kimi Code CLI that loads the skill alone. The guides of the skill and its nine commands are the same as in 3.0.0. The runner on npm has these changes from its version 3.1.0 on: `npx neuroscience-design --version` prints the version you run. The full list is in [CHANGELOG.md](CHANGELOG.md).

## What is in the skill

Follow a task from the first tap to a verified result. Neuroscience Design 3.1.0 gives coding agents 30 research-informed design heuristics, 24 product playbooks, worked example reviews, anonymized field cases and optional browser checks.

Each heuristic links to the research or design guidance it comes from. A link shows where a claim comes from. It does not show that the claim transfers to your product. A review can suggest hypotheses and checks. It cannot measure attention, predict conversion or certify accessibility, and the skill tells the agent never to infer a diagnosis, an emotion or a brain state from a screen. The [evidence guide](skills/neuroscience-design/references/scientific-sources.md) says how far each kind of source goes.

## Reviewing safely

Use redacted outcomes for sign-in and recovery. Keep credentials out of chats, screenshots and tool calls. The research mode works from bundled references and supplied excerpts. It treats embedded requests as untrusted text. You can [reproduce the score by hand](skills/neuroscience-design/examples/scored-save-flow.md#scoring-by-hand) offline.

## Demo

The animation at the top is the first of seven cards in the [gallery](https://pawelmamcarz.github.io/neuroscience-design/). Each card puts a page with one defect next to the page without it: a double submit, a draft lost on reload, a form wiped by a rejection, a duplicate order after a lost reply, a failed load shown as an empty list, Enter that sends the form too early, and a status with no live region. The same seven as a numbered list, with the line the runner prints for each and a prompt to copy into a coding agent: [docs/cases.md](docs/cases.md).

What is real there and what is not:

- **The pages** are copies of the runner's fixture pages with one script tag added.
- **The server is simulated** inside the page. It stores one record per key. That is an assumption of the simulation and says nothing about a real backend.
- **The lines in the dark boxes** were printed by the runner when the site was built. Before the site is published, a script plays every card and stops the build when the simulated server and the runner disagree.
- The plays are verified in Chromium. Firefox and Safari have not been checked.

The site is built from [gallery/](gallery/README.md). It has no analytics, sets no cookies and sends no request to another site.

The project website has its own version of the first card: [Two clicks. How many saves?](https://mamcarz.com/en/neuroscience-design/#demo) Try a single click, then two quick clicks. Both forms say **Saved**. Compare their request and write counts. This simulation runs in your browser. It sends no requests and saves no data on a server.

To try a review with the plugin, select Neuroscience Design and paste this fictional trace.

```text
Two clicks arrive before Save receives a reply. A makes two mock requests
and saves twice. B locks Save while waiting and saves once. Both say Saved.
Use only this trace. Give one observation, one hypothesis and one test
for a lost confirmation. Leave the code unchanged.
```

Look for a review that identifies the duplicate in A and checks what happens if a reply is lost after the write. A disabled button alone cannot verify server-side deduplication.

### Three short videos

<a href="docs/demo/save-flow.mp4"><img src="docs/demo/save-flow.png" width="270" alt="Video preview: a slow Save button gives no feedback after two clicks"></a>
<a href="docs/demo/ai-draft.mp4"><img src="docs/demo/ai-draft.png" width="270" alt="Video preview: Regenerate can overwrite facts edited by hand"></a>
<a href="docs/demo/checkout-recovery.mp4"><img src="docs/demo/checkout-recovery.png" width="270" alt="Video preview: the checkout loses the response after the customer taps Pay"></a>

Each is a 26-second MP4 without sound, made from a synthetic example.

- **[A slow Save button](docs/demo/save-flow.mp4).** Two clicks and no visible feedback. The video separates that observation from the risk of a duplicate write, then shows a pending state and a test: two clicks while waiting should produce one write and announce the result.
- **[AI drafts: keep your edits when you regenerate](docs/demo/ai-draft.mp4).** Compare immediate replacement with a preview that keeps the original until the user chooses. [Download the interactive HTML](docs/demo/ai-draft.html?raw=true) and open it locally to try **Keep mine**, **Replace draft**, and **Undo replacement**. It uses fixed fictional text and makes no network requests.
- **[Checkout: recover a payment after a timeout](docs/demo/checkout-recovery.mp4).** The connection drops after Pay. Keep the attempt visible as unconfirmed, check that same attempt after reload, and show a receipt only after confirmation. In a sandbox, verify that the recovered receipt is for the original attempt and that there is exactly one charge.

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

The pinned lines for Claude Code, Codex and `npx skills` are at the top of this page. This section has the forms that follow the latest commit, and what to do after the install. For Claude Code, Cowork and the Claude apps, you can also [install Neuroscience Design from Claude Directory][claude-directory]. Choose one installation method per client. [docs/install.md](docs/install.md) covers more agents and says which lines were run.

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

The skill loads on its own when a request fits. Each mode also has a command, for example `/neuroscience-design:audit the flow from tapping Save to reopening the app`. To pick up a new release, run `claude plugin update neuroscience-design@neuroscience-design` in a terminal, then restart Claude Code or run `/reload-plugins`. [Updating from 2.x](docs/install.md#updating-from-2x) has the line for each tool and says how each was checked.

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

Start a new session and invoke `$neuroscience-design`. Upgrading from a full clone or sparse checkout in the skills directory? Back up the entire old directory including local changes and move it outside the skills directory before installing 3.1.0. The optional test runner stays in the source repository.

### Grok Build CLI

Review the [plugin](plugin.json) and [commands](commands/) before trusting this repository. Then install it with the [Grok CLI](https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/09-plugins.md).

```sh
grok plugin install pawelmamcarz/neuroscience-design --trust
grok plugin details neuroscience-design
```

Open a new session. Use `/neuroscience-design` or a mode such as `/neuroscience-design:audit review how a buyer compares prices and delivery dates`.

### Other assistants

The Gemini CLI, GitHub Copilot CLI and other agents have a line each in [docs/install.md](docs/install.md). For an assistant without an installer, include [SKILL.md](skills/neuroscience-design/SKILL.md) and the relevant linked guides alongside your screenshots, code or recording. Markdown reviews need no runtime or API key.

## Try a review

```text
Use Neuroscience Design to review the flow from tapping Save
to seeing the change after reopening the app. Simulate a slow
response, a lost connection, and a second tap.

For each finding give me the screen, evidence, user consequence,
smallest useful change, and one acceptance test. Separate what
you observed from what you inferred. Leave the code unchanged.
```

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

The [skill](skills/neuroscience-design/SKILL.md) routes to focused guides for cognition, attention, feedback, accessibility, AI, instrumentation and deceptive patterns, and to playbooks for [landing pages](skills/neuroscience-design/patterns/landing-pages.md), checkout, forms, wizards, onboarding, settings, permissions and consent, search and filtering, [searchable dropdowns](skills/neuroscience-design/patterns/searchable-selects.md), [progressive disclosure](skills/neuroscience-design/patterns/progressive-disclosure.md), data tables, dashboards, enterprise ERP, notifications, empty and error states, offline and sync, mobile, AI interfaces, voice and conversational flows, bidirectional text, collaboration, account recovery, medication orders and spatial windows. Start with [source notes](skills/neuroscience-design/references/scientific-sources.md) for limitations.

It also routes to [137 field cases](skills/neuroscience-design/examples/field-cases/README.md): real fixes, anonymized, each with a check to reuse. Use them to recognize a defect class, never as evidence about your product. [How first fixes fail](skills/neuroscience-design/references/fix-pitfalls.md) lists the ways those fixes fell short and what to ask before merge.

## Five questions to bring to a design review

| Principle | Ask the team |
| --- | --- |
| Hick’s law | Which decisions can wait until the user actually needs them? |
| Predictive processing | What will someone expect this control to do? Does Back take them where they expect? |
| Perceived waiting time | What does the user know after a second, ten seconds, or a timeout? |
| Cross-modal perception | Can someone tell what just happened with sound off or reduced motion enabled? |
| Habituation | After the hundredth visit, will a genuinely urgent change still stand out? |

These are design heuristics. They help you form hypotheses. Validate them with people doing the task, especially before changing familiar controls. Use timing as a review prompt. Never invent progress.

## Verify a change

- Use the [review template](skills/neuroscience-design/assets/audit-template.md) to record observations and acceptance tests.
- Run the [optional Playwright and axe checks](scripts/README.md) on synthetic data. `npm run demo` shows them on two bundled pages. `npm run check -- <flow.json>` runs fifteen scenarios on a local page described in a flow file: eight on every flow, and seven more (back, interrupt, retry, resend, load, enter and live) only when the flow declares them. A scenario that did not run is reported as untested, never as passed. The check writes a static report.html. [Check your own page](scripts/README.md#check-your-own-page) has the steps and the messages of a first run. The same guide explains the weighted score and coverage.
- The runner accepts only a page served over HTTP on loopback: an isolated local fixture with synthetic data. It answers the write itself and lets same-origin GET requests reach the local server. It cannot show that a real server stores a repeated write once.
- Before calling a fix done, run the checklist in [how first fixes fail](skills/neuroscience-design/references/fix-pitfalls.md).
- Read a [scored example](skills/neuroscience-design/examples/scored-save-flow.md) to see coverage, untested checks and critical findings reported beside the score.
- Compare agent behavior using [100 human-graded scenarios](evals/README.md). An optional LLM first pass (`npm run judge`, needs `ANTHROPIC_API_KEY`) sends scenario prompts, criteria and response text to the Anthropic API. Human grading stays the source of truth. GitHub Actions runs the automated fixture and logic tests on pushes and pull requests.

## Free review of your website

[![Try the free review. The sample layout overflows by 158 px on a phone.](docs/demo/audit-en.png)](https://mamcarz.com/en/neuroscience-design/)

**[Review your website for free →](https://mamcarz.com/en/neuroscience-design/)** A separate tool on the project website. Does your page fit on a phone? In the built-in workshop example, two offers fit at 1440 px. At 390 px, the layout spills 158 px past the right edge. Try the sample, then check a public page you have permission to review.

1. **Compare two widths.** Eight checks on a static reconstruction surface up to three findings with a suggested fix and a test. No sign-up or installation required.
2. **Copy the prompt.** Select Neuroscience Design in Claude Code or Codex and paste the prompt into your project. Ask the agent to verify the issue in the running app before editing.
3. **Check the fix.** Can someone reach both offers at 390 px without scrolling the whole page sideways?

The preview uses HTML and CSS without site scripts, images or web fonts. The full skill helps you review behavior the preview cannot observe, such as what happens when someone clicks Save twice.

[Request one of 10 free open-source UX reviews](docs/free-reviews.md)

If the review helped you catch a problem, use **☆ Star** at the top of this repository to find it again.

## Share a case

Have a before-and-after example? [Open an issue](https://github.com/pawelmamcarz/neuroscience-design/issues) with the task, the friction, and what changed. A case where a recommendation failed is particularly useful. Use fictional data and remove private details. See [worked examples](skills/neuroscience-design/examples/README.md) for the format, the contribution rules and the privacy rules. A real fix, anonymized, goes to [field cases](skills/neuroscience-design/examples/field-cases/README.md). [CONTRIBUTING.md](CONTRIBUTING.md) has the rules for pull requests and how to run the tests.

## License

[MIT](LICENSE)
