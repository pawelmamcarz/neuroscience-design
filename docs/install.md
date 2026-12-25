# Install

One line per agent. Each line says how it was checked.

- **Run on 2026-12-25** means the line was executed in exactly this form, against this repository as it stood that day, and the result is given.
- **From the vendor's documentation, not run** means the line follows the vendor's published syntax and nobody ran it here. Treat it as unverified until you have run it.

Lines that name the repository on GitHub were run on 2026-12-25, after the tag `v3.0.0` was published, wherever the status column gives that date. For Claude Code the status says which form was run. Each tool had a fresh home folder, an empty project folder and its documented switch for usage statistics set, and no tool was signed in. Before the release the same installs were run from a local clone. Those lines are in [what was run](#what-was-run).

Lines are pinned to the tag `v3.0.0` where the tool supports a ref. To follow the latest commit, leave the pin out. Choose one method per agent.

[SECURITY.md](../SECURITY.md) says what each installer copies to your machine.

## What loads where

The skill loads in every agent listed here. The nine commands are Markdown files in [commands/](../commands/). Claude Code found all nine when it validated the plugin on 2026-12-25. Cowork and the Grok CLI read the same files according to their documentation. The Gemini CLI reads commands only from TOML files, so there it loads the skill alone. The Codex documentation does not describe command files, so expect the skill alone there too. In any agent you can ask for a mode in plain words, for example "audit the flow from Save to reopening the page".

## Plugin: the skill and the commands

| Agent | Line | Status |
| --- | --- | --- |
| Claude Code, Cowork, Claude apps | [Open in Claude Directory](https://claude.ai/customize/plugins/id/a864a022-c7dd-4f98-9c10-155cc2b6a5b8%40anthropic-plugin-directory?via=directory) | Not run: it needs a signed-in account. The Directory follows the latest stable release. It cannot be pinned. |
| Claude Code, from GitHub | `/plugin marketplace add pawelmamcarz/neuroscience-design#v3.0.0` then `/plugin install neuroscience-design@neuroscience-design` | The `/plugin` form, typed in a session, was not run. Its shell form was run on 2026-12-25 with Claude Code 2.1.358, by a script without a terminal: `claude plugin marketplace add pawelmamcarz/neuroscience-design#v3.0.0` then `claude plugin install neuroscience-design@neuroscience-design`. It cloned the tag and installed at user scope: `claude plugin list` showed 3.0.0, enabled, and `claude plugin details` listed ten skills, `neuroscience-design` and the nine commands. |
| Codex CLI | `codex plugin marketplace add pawelmamcarz/neuroscience-design --ref v3.0.0` then `codex plugin add neuroscience-design@neuroscience-design` | Run on 2026-12-25 with Codex CLI 0.180.0, without sign-in. `codex plugin list` showed "installed, enabled", 3.0.0. |
| Gemini CLI | `gemini extensions install https://github.com/pawelmamcarz/neuroscience-design --ref v3.0.0` | Run on 2026-12-25 with Gemini CLI 0.74.1. It asked whether to trust the folder and whether to continue, and after `y` to both: "installed successfully and enabled", 3.0.0 with the skill in `gemini extensions list`. With no answer it stops with exit 1. In the run whose release lookup went to GitHub unsigned, GitHub answered with status 403, and the tool asked a third question: whether to use `git clone` instead. The same request, repeated a minute later, showed the cause: the limit of 60 unsigned requests from that address was used up. The run with two questions reached GitHub through a proxy that signs API requests. No run made the lookup unsigned and within the limit. |
| Grok CLI | `grok plugin install pawelmamcarz/neuroscience-design@v3.0.0 --trust` | Run on 2026-12-25 with Grok CLI 1.0.116, without sign-in: "Installed 1 plugin(s) from pawelmamcarz/neuroscience-design@v3.0.0". `grok plugin details neuroscience-design` showed v3.0.0 with "1 skill dir(s), 1 command dir(s)". |
| GitHub Copilot CLI | `copilot plugin marketplace add pawelmamcarz/neuroscience-design` then `copilot plugin install neuroscience-design@neuroscience-design` | Run on 2026-12-25 with GitHub Copilot CLI 1.0.129, without sign-in: "installed successfully. Installed 1 skill." `copilot plugin list` showed v3.0.0. The help shows no way to pin a ref, so this followed the default branch. |
| VS Code with Copilot | Open `vscode://chat-plugin/install?source=pawelmamcarz%2Fneuroscience-design&plugin=neuroscience-design` | From the vendor's documentation, not run. No pin. |
| Antigravity | `agy plugin install https://github.com/pawelmamcarz/neuroscience-design` | From the vendor's documentation, not run. No pin documented. |
| Devin | `devin plugins install pawelmamcarz/neuroscience-design` | From the vendor's documentation, not run. No pin documented. |
| Kiro | Add Custom Power, then "Import power from a repository URL", with `https://github.com/pawelmamcarz/neuroscience-design` | From the vendor's documentation, not run |

Review [plugin.json](../plugin.json) and [commands/](../commands/) before you pass `--trust` to the Grok CLI. The flag skips its trust question.

## Skill only

This copies the 60 text files of the skill folder and nothing else.

| Agent | Line | Status |
| --- | --- | --- |
| Any agent the `skills` tool knows | `npx skills add pawelmamcarz/neuroscience-design@v3.0.0 --skill neuroscience-design --agent codex` | Run on 2026-12-25 with `skills` 1.12.2, in a terminal. After Enter at "Installation scope" and `y` at the security question it copied the 60 files to `.agents/skills/neuroscience-design` in the current folder and wrote `skills-lock.json` there. The three notes below say what it asks. |
| GitHub CLI 2.90 or later | `gh skill install pawelmamcarz/neuroscience-design neuroscience-design@v3.0.0 --agent codex --scope user` | From the vendor's documentation, not run. The GitHub CLI at hand on 2026-12-25 was 2.89.0, which answers `unknown command "skill"`. |
| Gemini CLI | `gemini skills install https://github.com/pawelmamcarz/neuroscience-design.git --path skills/neuroscience-design` | Run on 2026-12-25 with Gemini CLI 0.74.1. It asked "Do you want to continue? [y/N]", and after `y` it copied the 60 files to `~/.gemini/skills/neuroscience-design`. With no answer it cancels with exit 1. No pin documented. |
| Claude apps | Get `neuroscience-design-skill-3.0.0.zip`. The release `v3.0.0` carries no files yet, so build the archive from a clone as [check a download](#check-a-download) says. In Customize, Skills, choose "Upload a skill". | Not run. The steps were not read first-hand in the vendor's documentation. |
| Anything else | Give the agent [SKILL.md](../skills/neuroscience-design/SKILL.md) and the guides it links, next to your screenshots, code or recording. | No install. Markdown needs no runtime and no key. |

For `--agent`, `npx skills` 1.12.2 accepts these names among others: `claude-code`, `codex`, `cursor`, `gemini-cli`, `github-copilot`, `grok`, `opencode`, `amp`, `goose`, `cline`, `junie`, `zed`, `kiro-cli`, `devin`, `windsurf`, `antigravity`. Several names can follow one `--agent`.

Three things to know about `npx skills`. What is given as seen was run on 2026-12-25 with version 1.12.2 against the tag:

- For a public GitHub source it sends an anonymous install record to the skills.sh registry and looks up that registry's audits. Both stop when `DISABLE_TELEMETRY=1` or `DO_NOT_TRACK=1` is set, according to the tool's documentation. Seen with both set: no audit was shown, and the question was "Proceed with installation?" with Yes as the default. `telemetry: false` in the tool's global config, or `--no-telemetry`, is documented to switch telemetry off: the key in the tool's config schema, the flag in its help text. Neither text mentions the audit lookup. The other runs here used that config, and the lookup stayed on. `--no-telemetry` was not run.
- The registry showed a failing audit for this skill on 2026-12-25. Seen in a terminal: `npx` first asks whether it may download `skills`. The tool then asks "Installation scope", with Project as the default. It prints "Security Risk Assessments" with Gen "Safe", Socket "0 alerts" and Snyk "High", "Risk: HIGH · 3 issues", and asks "Security findings flagged above. Proceed with installation anyway?". The default answer is No: Enter printed "Installation cancelled" and the exit code was 0. After `y` it installed and asked one more question, "Install the find-skills skill?", where the default is Yes. With `--yes` and no terminal it printed the findings and installed without asking. [SECURITY.md](../SECURITY.md#scanner-results) lists the findings and what changed since.
- Without a terminal and without `--yes` the line installs nothing. Seen with standard input at end of file: it printed the scope question and ended with exit code 0 and an empty project folder.

## What was run

All of this was run on 2026-12-25 on Linux, from the parent folder of a clone named `neuroscience-design`, with a fresh home folder and no sign-in to any service. The manifests read 2.5.0 that day. The tools were Claude Code 2.1.358, Codex CLI 0.180.0, Gemini CLI 0.74.1, GitHub Copilot CLI 1.0.129 and `skills` 1.12.2. Windows and macOS were not tried. Grok, Antigravity, Devin, Kiro, VS Code and `gh skill` were not installed, so nothing was run for them from the clone.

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

Seven lines that name GitHub were run later the same day on Linux, after the release, with the same tool versions and Grok CLI 1.0.116. Their results are in the status column of the tables above. The Claude Code line is one of the seven, and it was run in its shell form only. Antigravity, Devin, Kiro and VS Code were not installed, so nothing was run for them. `gh skill` was not run either: the GitHub CLI at hand was 2.89.0, which has no `skill` command.

To install the same way, get a clone you trust and run the lines from its parent folder:

```sh
git clone https://github.com/pawelmamcarz/neuroscience-design
```

That clone line is ordinary Git and was not part of the run. Add `--branch v3.0.0` to get the release.

## Remove

Run on 2026-12-25 after the installs from the clone. Each one reported success. No removal was run after the installs from GitHub.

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

A release with assets carries `neuroscience-design-skill-<version>.zip`, `neuroscience-design-plugin-<version>.zip` and `SHA256SUMS`. The release `v3.0.0` carried none of them when it was checked on 2026-12-25 at 16:14 UTC, so for 3.0.0 there is nothing to download yet. Build the three files instead, in a clone that has the tag `v3.0.0`:

```sh
node tools/release-kit.mjs --ref v3.0.0
```

The tool needs Node 22.2 or later and Git. It reads the tracked files of that one commit only and writes the three files to `artifacts/release/`. Run on 2026-12-25 in a clone from GitHub, and once more with `--out` naming another folder: the plugin archive had 78 files and 685,234 bytes, the skill archive 60 files and 634,303 bytes, and both runs gave these checksums.

```text
5fa968fddcbc8a7260156b1c134e0d3511f0fac24cfb3f65fe7de0f70d5d9a2c  neuroscience-design-plugin-3.0.0.zip
3bf34fc7143339541e903a97476b4b9370ccf829da12a93c8d1f4ee687b84409  neuroscience-design-skill-3.0.0.zip
```

Then, in the folder that holds all three files:

```sh
sha256sum -c SHA256SUMS
```

Run on 2026-12-25 on those archives: both lines ended in "OK". That line shows that the archives match the `SHA256SUMS` file next to them. Compare the checksums with the two above to see that your build matches the one made here.

## The browser runner

The runner is optional and separate from the skill. It opens a page on loopback only, on an isolated local fixture with synthetic data.

### From a clone

```sh
npm ci --ignore-scripts
npx playwright install chromium --only-shell
npm run demo
```

- `npm ci --ignore-scripts`: run on 2026-12-25. It added 4 packages.
- `npx playwright install chromium --only-shell`: run on 2026-12-25 with Playwright 1.66.0, in a fresh clone with an empty browser cache. It downloaded Chrome Headless Shell 160.0.8195.19, 131.1 MiB, and FFmpeg, 2.2 MiB. `npm run demo` then passed with that browser.
- `npm run demo`: run on 2026-12-25. Ten runs in 4.8 s, the verdict printed, exit 0. No model and no key.

### From npm

The runner is on the npm registry as `neuroscience-design`. Version 3.0.0 was published on 2026-12-25 and holds 9 of the 12 files of [scripts/](../scripts/) at the tag `v3.0.0`: the runner, its README, licence and `package.json`. It does not hold `evaluate.mjs`, `judge.mjs` or `score.mjs`. Checked that day between 15:55 and 16:02 UTC: the registry listed 3.0.0 as `latest`, with 9 files, 117,116 bytes unpacked and the shasum `a291e3027dd615f543ca77cf4968f29773589e30`, and each of the 9 files in its tarball was identical to the same file in `scripts/` at the tag. The registry also lists a version `0.0.0-stage` with 2 files, which its own description calls a "Temporary package placeholder for staged publishing".

```sh
npx neuroscience-design demo
```

That line needs a Chromium that fits the Playwright version npm installs with the package. On a machine without one it prints the command that installs it and stops. The rows below were run on 2026-12-25 against the registry, on Linux with Node 22.23.5 and npm 10.9.9, each from an empty folder with a fresh home folder and an empty npm cache. One row is marked as not run.

| Line | Result |
| --- | --- |
| `npx neuroscience-design --version` | Run without a terminal. npm printed that it would install `neuroscience-design@3.0.0`, then came `3.0.0`. |
| `npx neuroscience-design demo` | Run on a pseudo-terminal. npm first asked "Need to install the following packages: neuroscience-design@3.0.0 Ok to proceed? (y)". After Enter: "No Chromium for Playwright 1.66.1 on this machine. Nothing was downloaded.", then the install line `npx playwright@1.66.1 install chromium --only-shell` and the `--channel` option. Exit code 2. The home folder had no browser cache afterwards. |
| `npx playwright@1.66.1 install chromium --only-shell`, then the demo line again | Not run. No browser was downloaded for Playwright 1.66.1, so the one-line form has not been seen to pass with Playwright's own Chromium. |
| `npx neuroscience-design demo --channel chrome` | Run without a terminal, on a machine with Chrome for Testing 158.0.8127.88 installed. Ten runs in 5.8 s with Playwright 1.66.1, the verdict printed, exit code 0. `TMPDIR` named a folder with a short path for this run. A run of the same line a minute earlier, with a temporary folder deeper in the file tree, ended with exit code 2 and "The installed chrome did not start with Playwright 1.66.1. Nothing was downloaded." Repeated with Playwright's debug output, it showed Chrome stopping at "Socket path too long" for that temporary folder. |
| `npm install --ignore-scripts neuroscience-design@3.0.0 playwright@1.66.0` then `npx --no-install neuroscience-design demo` | Run without a terminal. The first line added 6 packages. For the second line `PLAYWRIGHT_BROWSERS_PATH` named the folder into which `npx playwright install chromium --only-shell` had downloaded the browser for Playwright 1.66.0 earlier that day. Ten runs in 4.9 s with Chromium 160.0.8195.19 and Playwright 1.66.0, the verdict printed, exit code 0. |

The package needs Node 22.12 or later. Playwright is a peer dependency, and npm installed it with the package: version 1.66.1 on 2026-12-25, the latest that day. The runner downloads no browser by itself.
