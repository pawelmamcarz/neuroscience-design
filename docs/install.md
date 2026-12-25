# Install

One line per agent. Each line says how it was checked.

- **Run on 2026-12-25** means the line was executed in exactly this form, against this repository as it stood that day, and the result is given.
- **From the vendor's documentation, not run** means the line follows the vendor's published syntax and nobody ran it here. Treat it as unverified until you have run it.

No line that names the repository on GitHub was run. Each of them either counts as a public install or needs the tag `v3.0.0`, which exists only once 3.0.0 is released. What was run is the same install from a local clone. Those lines are in [what was run](#what-was-run).

Lines are pinned to the tag `v3.0.0` where the tool supports a ref. To follow the latest commit, leave the pin out. Choose one method per agent.

[SECURITY.md](../SECURITY.md) says what each installer copies to your machine.

## What loads where

The skill loads in every agent listed here. The nine commands are Markdown files in [commands/](../commands/). Claude Code found all nine when it validated the plugin on 2026-12-25. Cowork and the Grok CLI read the same files according to their documentation. The Gemini CLI reads commands only from TOML files, so there it loads the skill alone. The Codex documentation does not describe command files, so expect the skill alone there too. In any agent you can ask for a mode in plain words, for example "audit the flow from Save to reopening the page".

## Plugin: the skill and the commands

| Agent | Line | Status |
| --- | --- | --- |
| Claude Code, Cowork, Claude apps | [Open in Claude Directory](https://claude.ai/customize/plugins/id/a864a022-c7dd-4f98-9c10-155cc2b6a5b8%40anthropic-plugin-directory?via=directory) | Not run: it needs a signed-in account. The Directory follows the latest stable release. It cannot be pinned. |
| Claude Code, from GitHub | `/plugin marketplace add pawelmamcarz/neuroscience-design#v3.0.0` then `/plugin install neuroscience-design@neuroscience-design` | From the vendor's documentation, not run |
| Codex CLI | `codex plugin marketplace add pawelmamcarz/neuroscience-design --ref v3.0.0` then `codex plugin add neuroscience-design@neuroscience-design` | From the vendor's documentation, not run |
| Gemini CLI | `gemini extensions install https://github.com/pawelmamcarz/neuroscience-design --ref v3.0.0` | From the vendor's documentation, not run |
| Grok CLI | `grok plugin install pawelmamcarz/neuroscience-design@v3.0.0 --trust` | From the vendor's documentation, not run |
| GitHub Copilot CLI | `copilot plugin marketplace add pawelmamcarz/neuroscience-design` then `copilot plugin install neuroscience-design@neuroscience-design` | From the command's own help text, not run. The help shows no way to pin a ref. |
| VS Code with Copilot | Open `vscode://chat-plugin/install?source=pawelmamcarz%2Fneuroscience-design&plugin=neuroscience-design` | From the vendor's documentation, not run. No pin. |
| Antigravity | `agy plugin install https://github.com/pawelmamcarz/neuroscience-design` | From the vendor's documentation, not run. No pin documented. |
| Devin | `devin plugins install pawelmamcarz/neuroscience-design` | From the vendor's documentation, not run. No pin documented. |
| Kiro | Add Custom Power, then "Import power from a repository URL", with `https://github.com/pawelmamcarz/neuroscience-design` | From the vendor's documentation, not run |

Review [plugin.json](../plugin.json) and [commands/](../commands/) before you pass `--trust` to the Grok CLI. The flag skips its trust question.

## Skill only

This copies the 60 text files of the skill folder and nothing else.

| Agent | Line | Status |
| --- | --- | --- |
| Any agent the `skills` tool knows | `npx skills add pawelmamcarz/neuroscience-design@v3.0.0 --skill neuroscience-design --agent codex` | From the vendor's documentation, not run |
| GitHub CLI 2.90 or later | `gh skill install pawelmamcarz/neuroscience-design neuroscience-design@v3.0.0 --agent codex --scope user` | From the vendor's documentation, not run |
| Gemini CLI | `gemini skills install https://github.com/pawelmamcarz/neuroscience-design.git --path skills/neuroscience-design` | From the vendor's documentation, not run. No pin documented. |
| Claude apps | Download `neuroscience-design-skill-3.0.0.zip` from the release. In Customize, Skills, choose "Upload a skill". | Not run. The steps were not read first-hand in the vendor's documentation. |
| Anything else | Give the agent [SKILL.md](../skills/neuroscience-design/SKILL.md) and the guides it links, next to your screenshots, code or recording. | No install. Markdown needs no runtime and no key. |

For `--agent`, `npx skills` 1.12.2 accepts these names among others: `claude-code`, `codex`, `cursor`, `gemini-cli`, `github-copilot`, `grok`, `opencode`, `amp`, `goose`, `cline`, `junie`, `zed`, `kiro-cli`, `devin`, `windsurf`, `antigravity`. Several names can follow one `--agent`.

Two things to know about `npx skills`:

- For a public GitHub source it sends an anonymous install record to the skills.sh registry and looks up that registry's audits. Both stop when `DISABLE_TELEMETRY=1` or `DO_NOT_TRACK=1` is set. This is from the tool's documentation.
- The registry showed a failing audit for this skill on 2026-12-25. For a skill with such an audit, version 1.12.2 prints the findings under "Security Risk Assessments" and asks "Security findings flagged above. Proceed with installation anyway?". The default answer is No, so pressing Enter cancels the install. With `--yes` it prints the findings and installs without asking. This was read in the source of `skills` 1.12.2. The tool's documentation adds that without a terminal it warns and installs. The question was not seen in a run here: the runs below used a local folder and had the lookup switched off. [SECURITY.md](../SECURITY.md#scanner-results) lists the findings and what changed since.

## What was run

All of this was run on 2026-12-25 on Linux, from the parent folder of a clone named `neuroscience-design`, with a fresh home folder and no sign-in to any service. The manifests read 2.5.0 that day. The tools were Claude Code 2.1.358, Codex CLI 0.180.0, Gemini CLI 0.74.1, GitHub Copilot CLI 1.0.129 and `skills` 1.12.2. Windows and macOS were not tried. Grok, Antigravity, Devin, Kiro, VS Code and `gh skill` were not installed, so nothing was run for them.

| Line | Result |
| --- | --- |
| `claude plugin validate ./neuroscience-design --profile directory --strict` | 1 skill and 9 commands found. "Validation passed". Exit 0. |
| `claude plugin marketplace add ./neuroscience-design` then `claude plugin install neuroscience-design@neuroscience-design` | Installed at user scope. `claude plugin list` showed version 2.5.0, enabled. |
| `codex plugin marketplace add ./neuroscience-design` then `codex plugin add neuroscience-design@neuroscience-design` | `codex plugin list` showed "installed, enabled", 2.5.0. |
| `gemini extensions validate ./neuroscience-design` | "has been successfully validated". Exit 0. |
| `gemini extensions install ./neuroscience-design --consent` | It asked whether to trust the folder. After the answer `y`: "installed successfully and enabled". `gemini extensions list` showed 2.5.0 with the skill `neuroscience-design`. With no answer it stops with exit 1. |
| `copilot plugin marketplace add ./neuroscience-design` then `copilot plugin install neuroscience-design@neuroscience-design` | "installed successfully. Installed 1 skill." `copilot plugin list` showed 2.5.0, enabled. |
| `npx --yes skills@1.12.2 add ./neuroscience-design --list` | "Found 1 skill". Exit 0. |
| `npx --yes skills@1.12.2 add ../neuroscience-design --skill neuroscience-design --agent claude-code codex cursor gemini-cli github-copilot opencode --yes`, from an empty project folder beside the clone | "Installed 1 skill". 60 files in `.agents/skills/neuroscience-design`, identical to the source, with a link from `.claude/skills/`. Run with `DISABLE_TELEMETRY=1` and `DO_NOT_TRACK=1`. |

To install the same way, get a clone you trust and run the lines from its parent folder:

```sh
git clone https://github.com/pawelmamcarz/neuroscience-design
```

That clone line is ordinary Git and was not part of the run. Add `--branch v3.0.0` to get the release.

## Remove

Run on 2026-12-25 after the installs above. Each one reported success.

```sh
claude plugin uninstall neuroscience-design@neuroscience-design
claude plugin marketplace remove neuroscience-design
codex plugin remove neuroscience-design@neuroscience-design
codex plugin marketplace remove neuroscience-design
gemini extensions uninstall neuroscience-design
copilot plugin marketplace remove neuroscience-design
```

For a skill installed with `npx skills`, the tool's documentation gives `npx skills remove`. It was not run.

## Check a download

A release with assets carries `neuroscience-design-skill-<version>.zip`, `neuroscience-design-plugin-<version>.zip` and `SHA256SUMS`. In the folder that holds all three:

```sh
sha256sum -c SHA256SUMS
```

Run on 2026-12-25 on the archives built from this repository: both lines ended in "OK". To build the same archives from a clone, use `node tools/release-kit.mjs`. It needs Node 22.2 or later and Git, and it reads tracked files of one commit only.

## The browser runner

The runner is optional and separate from the skill. It opens a page on loopback only, on an isolated local fixture with synthetic data.

### Today, from a clone

```sh
npm ci --ignore-scripts
npx playwright install chromium --only-shell
npm run demo
```

- `npm ci --ignore-scripts`: run on 2026-12-25. It added 4 packages.
- `npx playwright install chromium --only-shell`: from the vendor's documentation, not run. It downloads the browser. The machine used here already had one.
- `npm run demo`: run on 2026-12-25. Ten runs in 4.8 s, the verdict printed, exit 0. No model and no key.

### After the package is on npm

**Not available yet.** The runner is not published. On 2026-12-25 the npm registry answered "404 Not Found" for the name `neuroscience-design`. Until the maintainer publishes it, this line fails:

```sh
npx neuroscience-design demo
```

Not run in that form. What was run on 2026-12-25 is the same package, packed from [scripts/](../scripts/) with `npm pack` and installed from the file into an empty folder:

| Line | Result |
| --- | --- |
| `npx neuroscience-design --version` | `3.0.0` |
| `npx neuroscience-design demo` | No matching Chromium on the machine. It printed "Nothing was downloaded", the install line `npx playwright@1.66.1 install chromium --only-shell` and the `--channel` option. Exit 2 in under a second. |
| `npx neuroscience-design demo --channel chrome` | Ten runs in 5.6 s with the installed Chrome, the verdict printed, exit 0. |

The package needs Node 22.12 or later. Playwright is a peer dependency, and npm installed it with the package. The runner downloads no browser by itself.
