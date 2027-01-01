# Install

One line per agent. Each line says how it was checked.

- **Run on 2026-12-25** means the line was executed in exactly this form, against this repository as it stood that day, and the result is given. One difference is named in the status and not counted as one: the tag, as the last point says.
- **Run with differences on 2026-12-25** means the line was executed that day, but not in exactly this form or not against this repository on GitHub. The status names each difference: a local mirror in place of GitHub, `--yes` or another flag added, `DO_NOT_TRACK=1` set, or a value set by hand.
- **From the vendor's documentation, not run** means the line follows the vendor's published syntax and nobody ran it here. Treat it as unverified until you have run it.
- **With `v3.0.0` in place of `v3.1.0`**, or **with the tag `v3.0.0`**: every install and update run on this page was made on 2026-12-25, with release 3.0.0 or with 2.5.0: the local clone before the release, and the starting point of the update runs. Where a line on this page names the tag `v3.1.0`, the line that ran named `v3.0.0`, and the result shows 3.0.0. No line was run with the tag `v3.1.0`.

Lines that name the repository on GitHub were run on 2026-12-25, after the tag `v3.0.0` was published, wherever the status column gives that date. For Claude Code the status says which form was run. Each tool had a fresh home folder, an empty project folder and its documented switch for usage statistics set, and no tool was signed in. Before the release the same installs were run from a local clone. Those lines are in [what was run](#what-was-run).

Lines are pinned to the tag `v3.1.0` where the tool supports a ref. A pinned line works only once the tag `v3.1.0` is on GitHub, and fails before that. To follow the latest commit, leave the pin out. A pinned install stays on its tag: see [updating from 2.x](#updating-from-2x). Choose one method per agent.

[SECURITY.md](../SECURITY.md) says what each installer copies to your machine.

## What loads where

The skill loads in every agent listed here. The nine commands are Markdown files in [commands/](../commands/). Claude Code found all nine when it validated the plugin on 2026-12-25. Cowork and the Grok CLI read the same files according to their documentation. The Gemini CLI reads commands only from TOML files, so there it loads the skill alone. The Codex documentation does not describe command files, so expect the skill alone there too. The Kimi Code CLI gets the skill alone: the `npx skills` line copies no command files. In any agent you can ask for a mode in plain words, for example "audit the flow from Save to reopening the page".

## Plugin: the skill and the commands

| Agent | Line | Status |
| --- | --- | --- |
| Claude Code, Cowork, Claude apps | [Open in Claude Directory](https://claude.ai/customize/plugins/id/a864a022-c7dd-4f98-9c10-155cc2b6a5b8%40anthropic-plugin-directory?via=directory) | Not run: it needs a signed-in account. The Directory follows the latest stable release. It cannot be pinned. |
| Claude Code, from GitHub | `/plugin marketplace add pawelmamcarz/neuroscience-design#v3.1.0` then `/plugin install neuroscience-design@neuroscience-design` | The `/plugin` form, typed in a session, was not run. Its shell form was run on 2026-12-25 with Claude Code 2.1.358, by a script without a terminal: `claude plugin marketplace add pawelmamcarz/neuroscience-design#v3.0.0` then `claude plugin install neuroscience-design@neuroscience-design`. It cloned the tag and installed at user scope: `claude plugin list` showed 3.0.0, enabled, and `claude plugin details` listed ten skills, `neuroscience-design` and the nine commands. Neither form was run with the tag `v3.1.0`. |
| Codex CLI | `codex plugin marketplace add pawelmamcarz/neuroscience-design --ref v3.1.0` then `codex plugin add neuroscience-design@neuroscience-design` | Run on 2026-12-25 with `v3.0.0` in place of `v3.1.0`, with Codex CLI 0.180.0, without sign-in. `codex plugin list` showed "installed, enabled", 3.0.0. |
| Gemini CLI | `gemini extensions install https://github.com/pawelmamcarz/neuroscience-design --ref v3.1.0` | Run on 2026-12-25 with `v3.0.0` in place of `v3.1.0`, with Gemini CLI 0.74.1. It asked whether to trust the folder and whether to continue, and after `y` to both: "installed successfully and enabled", 3.0.0 with the skill in `gemini extensions list`. With no answer it stops with exit 1. In the run whose release lookup went to GitHub unsigned, GitHub answered with status 403, and the tool asked a third question: whether to use `git clone` instead. The same request, repeated a minute later, showed the cause: the limit of 60 unsigned requests from that address was used up. The run with two questions reached GitHub through a proxy that signs API requests. No run made the lookup unsigned and within the limit. |
| Grok CLI | `grok plugin install pawelmamcarz/neuroscience-design@v3.1.0 --trust` | Run on 2026-12-25 with `v3.0.0` in place of `v3.1.0`, with Grok CLI 1.0.116, without sign-in: "Installed 1 plugin(s) from pawelmamcarz/neuroscience-design@v3.0.0". `grok plugin details neuroscience-design` showed v3.0.0 with "1 skill dir(s), 1 command dir(s)". |
| GitHub Copilot CLI | `copilot plugin marketplace add pawelmamcarz/neuroscience-design` then `copilot plugin install neuroscience-design@neuroscience-design` | Run on 2026-12-25 with GitHub Copilot CLI 1.0.129, without sign-in: "installed successfully. Installed 1 skill." `copilot plugin list` showed v3.0.0. The help shows no way to pin a ref, so this followed the default branch, which stood at 3.0.0 that day. |
| VS Code with Copilot | Open `vscode://chat-plugin/install?source=pawelmamcarz%2Fneuroscience-design&plugin=neuroscience-design` | From the vendor's documentation, not run. No pin. |
| Antigravity | `agy plugin install https://github.com/pawelmamcarz/neuroscience-design` | From the vendor's documentation, not run. No pin documented. |
| Devin | `devin plugins install pawelmamcarz/neuroscience-design` | From the vendor's documentation, not run. No pin documented. |
| Kiro | Add Custom Power, then "Import power from a repository URL", with `https://github.com/pawelmamcarz/neuroscience-design` | From the vendor's documentation, not run |

Review [plugin.json](../plugin.json) and [commands/](../commands/) before you pass `--trust` to the Grok CLI. The flag skips its trust question.

## Skill only

This copies the 60 text files of the skill folder and nothing else.

| Agent | Line | Status |
| --- | --- | --- |
| Any agent the `skills` tool knows | `npx skills add pawelmamcarz/neuroscience-design@v3.1.0 --skill neuroscience-design --agent codex` | Run on 2026-12-25 with `v3.0.0` in place of `v3.1.0`, with `skills` 1.12.2, in a terminal. After Enter at "Installation scope" and `y` at the security question it copied the 60 files to `.agents/skills/neuroscience-design` in the current folder and wrote `skills-lock.json` there. The three notes below say what it asks. |
| Kimi Code CLI | `npx skills add pawelmamcarz/neuroscience-design@v3.1.0 --skill neuroscience-design --agent kimi-code-cli` | Run with differences on 2026-12-25 with `skills` 1.12.2 and Kimi Code CLI 2.11.0: typed as printed, but with the tag `v3.0.0`, in a terminal, from an empty folder, against that tag on GitHub, and with `DO_NOT_TRACK=1` and `DISABLE_TELEMETRY=1` set. With them the registry lookup is off, so the security question of the first row did not appear. npm asked whether it may download `skills`. The tool asked "Installation scope", with Project preselected, and "Proceed with installation?", with Yes preselected. After Enter at both: "Installed 1 skill", 60 files in `.agents/skills/neuroscience-design`, identical to the tag `v3.0.0`. It then asked once "Install the find-skills skill?", with Yes preselected; the terminal was closed there. Choose No to install nothing else. Kimi Code CLI had been started earlier that day, without sign-in, in the folder of another install made with `--yes` added. It asked "Trust this project?" and after that showed `skill:neuroscience-design` in its completion list. Use in a conversation is not verified: it needs a sign-in. More under [Kimi Code CLI](#kimi-code-cli). |
| GitHub CLI 2.90 or later | `gh skill install pawelmamcarz/neuroscience-design neuroscience-design@v3.1.0 --agent codex --scope user` | From the vendor's documentation, not run. The GitHub CLI at hand on 2026-12-25 was 2.89.0, which answers `unknown command "skill"`. |
| Gemini CLI | `gemini skills install https://github.com/pawelmamcarz/neuroscience-design.git --path skills/neuroscience-design` | Run on 2026-12-25 with Gemini CLI 0.74.1. It asked "Do you want to continue? [y/N]", and after `y` it copied the 60 files to `~/.gemini/skills/neuroscience-design`. With no answer it cancels with exit 1. No pin documented. |
| Claude apps | Download `neuroscience-design-skill-<version>.zip` from a release that carries it. The release `v3.0.0` carries `neuroscience-design-skill-3.0.0.zip` since 2026-12-25. [Check a download](#check-a-download) says how to check a file and what is known about 3.1.0. In Customize, Skills, choose "Upload a skill". | Not run. The steps were not read first-hand in the vendor's documentation. |
| Anything else | Give the agent [SKILL.md](../skills/neuroscience-design/SKILL.md) and the guides it links, next to your screenshots, code or recording. | No install. Markdown needs no runtime and no key. |

For `--agent`, `npx skills` 1.12.2 accepts these names among others: `claude-code`, `codex`, `cursor`, `gemini-cli`, `github-copilot`, `grok`, `kimi-code-cli`, `opencode`, `amp`, `goose`, `cline`, `junie`, `zed`, `kiro-cli`, `devin`, `windsurf`, `antigravity`. Several names can follow one `--agent`.

Three things to know about `npx skills`. What is given as seen was run on 2026-12-25 with version 1.12.2 against the tag `v3.0.0`:

- For a public GitHub source it sends an anonymous install record to the skills.sh registry and looks up that registry's audits. Both stop when `DISABLE_TELEMETRY=1` or `DO_NOT_TRACK=1` is set, according to the tool's documentation. Seen with both set: no audit was shown, and the question was "Proceed with installation?" with Yes as the default. `telemetry: false` in the tool's global config, or `--no-telemetry`, is documented to switch telemetry off: the key in the tool's config schema, the flag in its help text. Neither text mentions the audit lookup. The other runs here used that config, and the lookup stayed on. `--no-telemetry` was not run.
- The registry showed a failing audit for this skill on 2026-12-25. Seen in a terminal: `npx` first asks whether it may download `skills`. The tool then asks "Installation scope", with Project as the default. It prints "Security Risk Assessments" with Gen "Safe", Socket "0 alerts" and Snyk "High", "Risk: HIGH · 3 issues", and asks "Security findings flagged above. Proceed with installation anyway?". The default answer is No: Enter printed "Installation cancelled" and the exit code was 0. After `y` it installed and asked one more question, "Install the find-skills skill?", where the default is Yes. With `--yes` and no terminal it printed the findings and installed without asking. [SECURITY.md](../SECURITY.md#scanner-results) lists the findings and what changed since.
- Without a terminal and without `--yes` the line installs nothing. Seen with standard input at end of file: it printed the scope question and ended with exit code 0 and an empty project folder.

### Kimi Code CLI

Three routes were tried on 2026-12-25 with Kimi Code CLI 2.11.0, on Linux, without sign-in. One of them fails.

- **`npx skills`.** The row in the table above. Add `--global` to install for the user: run with `--yes` added and the same two variables set, it put the 60 files in `~/.agents/skills/neuroscience-design`, and Kimi Code CLI showed `skill:neuroscience-design` with the label "Global" in an empty folder.
- **The plugin install built into Kimi Code CLI failed at 3.0.0.** `/plugins install https://github.com/pawelmamcarz/neuroscience-design/tree/v3.0.0`, typed in the program and confirmed with "Trust and install", ended with "Install failed: Cannot install plugin from https://github.com/pawelmamcarz/neuroscience-design/tree/v3.0.0: No manifest at kimi.plugin.json or .kimi-plugin/plugin.json". The repository has neither file at the tag `v3.0.0`. Release 3.1.0 is the first that holds `.kimi-plugin/plugin.json`. The file loads the skill and no commands. It was seen to install from a local folder only, at a commit made after the tag `v3.0.0`. The tag `v3.0.0` does not hold it, so the line above still fails at that tag. A plugin archive built from the tag `v3.1.0` or a later one contains the file, and the archive of 3.0.0 does not. An install from GitHub has not been run. That covers the same line with `v3.1.0` in the address and the line without a tag. Until you have seen one of them work, use the skill.
- **A copy by hand.** The vendor's documentation names `~/.kimi-code/skills/` as the skill folder of the user, and says a skill is available after a new session starts (`https://moonshotai.github.io/kimi-code/en/customization/skills.md`). It gives no copy line. These lines put the folder there:

```sh
git clone --depth 1 --branch v3.1.0 https://github.com/pawelmamcarz/neuroscience-design
mkdir -p ~/.kimi-code/skills
cp -R neuroscience-design/skills/neuroscience-design ~/.kimi-code/skills/
```

Only the copy and the listing were run, with `--branch v3.0.0`. The copy: the clone and the copy against GitHub, with `-q` added and the clone in another folder, with a fresh home folder, gave 60 files identical to the tag `v3.0.0`. The listing: with the same 60 files in that folder, Kimi Code CLI showed `skill:neuroscience-design` with the label "Global". Loading the skill in a conversation is not verified.

## Updating from 2.x

On 2026-12-25 each tool below installed 2.5.0 and was then given 3.0.0. No install made from GitHub moved while no session was started: every one stayed at 2.5.0 until the line in its row was run. No session could be started, because a session needs a sign-in, and Claude Code ran with `DISABLE_AUTOUPDATER=1` and the Copilot CLI with `COPILOT_AUTO_UPDATE=false`. The source of Codex CLI 0.180.0, the Grok guide and the Copilot help text each describe an update of plugins or marketplaces when the program or a session starts. The Claude Code documentation describes one in a session, after the first message, for marketplaces that have auto-update on. It says that auto-update is off by default for most marketplaces that are not the vendor's own, and off for every marketplace when `DISABLE_AUTOUPDATER=1` is set: vendor documentation, not run. None of that was seen here, so this page does not say what a signed-in session does by itself. After the update line, start a new session. In Claude Code, restart it or run `/reload-plugins`: both are from the vendor's documentation, not run.

How it was run: on Linux, without sign-in, each tool with a fresh home folder. An install pinned to `v2.5.0` used GitHub itself, since that tag still exists there. An install without a pin needs the default branch as it stood before the release, which GitHub no longer has. For those rows Git answered the GitHub address of this repository from a local mirror. Its default branch stood at the commit of `v2.5.0` for the install and was moved to the commit of `v3.0.0` before the update line. The 2.5.0 install lines were the ones the README of 2.5.0 gave for Claude Code (in their shell form), Codex, `npx skills` (with `--yes` added) and Grok, with the tag `v2.5.0` added for the pinned rows. The README of 2.5.0 had no line for the Gemini skill, Copilot or Kimi, so those installs used the lines this page gives: for Gemini with `--consent` added, for Kimi without the tag and with `--yes` added. `DO_NOT_TRACK=1` and `DISABLE_TELEMETRY=1` were set for every run.

**Installed with a pin?** If your install line named a tag (`#v2.5.0`, `--ref v2.5.0`, `@v2.5.0`), the update line of the tool leaves the install where it is and reports no error. Use the "pinned" row. By what the tools did with `v2.5.0`, the same holds for an install pinned to `v3.0.0` now that 3.1.0 follows it.

**From 3.0.0 to 3.1.0.** No update from 3.0.0 to 3.1.0 was run. The table is the record of the move from 2.5.0 to 3.0.0, and its lines are the ones to use for the next move. Where a line names a tag, it names `v3.1.0` here and named `v3.0.0` in the run. The skill text of 3.1.0 is the text of 3.0.0 with a new version number, so in the skill folder an update changes the version line and nothing else.

| Installed with | Line | Status |
| --- | --- | --- |
| Claude Directory, in Claude Code, Cowork or the Claude apps | No line. | Not run: it needs a signed-in account. Verified on 2026-12-25: the package branch `dist/claude` was rebuilt at 3.0.0 at 15:19 UTC. The copy that the Directory had served to one cloud session still read 2.2.4 when it was looked at that day at 16:11 UTC. When that session received its copy is not known. Reported by the repository owner on 2026-12-25 from the Directory's publisher panel, which cannot be read from outside: the automated policy check refused the 3.0.0 package (`60dc628`) with the title "Text changed in a plugin with commands", validation passed with warnings, the security scan passed, the live version stayed 2.2.4 (`2af8014`), and an appeal is open. By that report, the Directory still gives 2.2.4. |
| Claude Code, from GitHub | In a terminal: `claude plugin update neuroscience-design@neuroscience-design`. Then restart Claude Code or run `/reload-plugins`. | Run with differences on 2026-12-25 with Claude Code 2.1.358: the first line as printed, against the local mirror, with `DISABLE_AUTOUPDATER=1` set. It printed "Plugin "neuroscience-design" updated from 2.5.0 to 3.0.0 for scope user. Restart to apply changes." and `claude plugin list` showed 3.0.0. `claude plugin marketplace update` alone left 2.5.0 in place. `/plugin update`, typed in a session, was not run: the vendor's reference lists the `/plugin` commands of a session and says "For other subcommands, such as `update`, run `claude plugin` in your shell." |
| Claude Code, pinned | `claude plugin marketplace remove neuroscience-design` then `claude plugin marketplace add pawelmamcarz/neuroscience-design#v3.1.0` then `claude plugin install neuroscience-design@neuroscience-design` | Run with differences on 2026-12-25 with Claude Code 2.1.358: the lines as printed, but with the tag `v3.0.0`, against GitHub, by a script without a terminal, with `DISABLE_AUTOUPDATER=1` set. `claude plugin list` showed 3.0.0 afterwards. Before that, `claude plugin update` printed "already at the latest version (2.5.0)" with exit code 0, and adding the marketplace at the new tag without removing it failed with exit code 1. Removing the marketplace also uninstalls the plugin. |
| Codex CLI | `codex plugin marketplace upgrade neuroscience-design` | Run with differences on 2026-12-25 with Codex CLI 0.180.0: the line as printed, against the local mirror. It printed "Upgraded marketplace `neuroscience-design` to the latest configured revision." and `codex plugin list` showed 3.0.0. |
| Codex CLI, pinned | `codex plugin marketplace remove neuroscience-design` then `codex plugin marketplace add pawelmamcarz/neuroscience-design --ref v3.1.0` then `codex plugin add neuroscience-design@neuroscience-design` | Run on 2026-12-25 with `v3.0.0` in place of `v3.1.0`, with Codex CLI 0.180.0, without a terminal: `codex plugin list` showed 3.0.0 afterwards. The last line is needed: until it ran, the list still showed 2.5.0. Before that, `codex plugin marketplace upgrade` printed "Upgraded 1 marketplace(s)." and left 2.5.0 in place. |
| `npx skills`, in a project | In the project folder: `npx skills update` | Run with differences on 2026-12-25 with `skills` 1.12.2: as `npx --yes skills@1.12.2 update --yes`, without a terminal, against the local mirror, with `DO_NOT_TRACK=1` set. It printed "Updated 1 skill(s)" and `SKILL.md` then read `version: "3.0.0"`. Run this way for an install made with `--agent codex` and for one made with `--agent kimi-code-cli`. The line without `--yes` was not run. With `DO_NOT_TRACK=1` the registry lookup is off, so these runs do not show whether the security question of an install also comes up at an update. |
| `npx skills`, global | `npx skills update -g` | Run with differences on 2026-12-25 with `skills` 1.12.2: as `npx --yes skills@1.12.2 update -g --yes`, against the local mirror, with `DO_NOT_TRACK=1` set and one value of the lock file set by hand. For a global install the tool compares a hash it reads from GitHub's own interface, which the mirror does not replace. The first check therefore said "All global skills are up to date" over files of 2.5.0. With the hash of the skill folder at `v2.5.0` written into the lock file, the update gave `version: "3.0.0"`. An untouched global install of 2.5.0 was not run. |
| `npx skills`, pinned | The install line again with the new tag: `npx skills add pawelmamcarz/neuroscience-design@v3.1.0 --skill neuroscience-design --agent codex` | Run with differences on 2026-12-25 with `skills` 1.12.2: with the tag `v3.0.0`, against GitHub, with `--yes` added, without a terminal and with `DO_NOT_TRACK=1` set. `SKILL.md` read `version: "3.0.0"` afterwards and `skills-lock.json` named `v3.0.0`. A pinned install does not move with `npx skills update`: before that, `check` and `update` both printed "All project skills are up to date" and left 2.5.0 in place. The same was run with `--agent kimi-code-cli`: 60 files, identical to the tag `v3.0.0`. |
| Gemini CLI, skill | The install line again: `gemini skills install https://github.com/pawelmamcarz/neuroscience-design.git --path skills/neuroscience-design` | Run with differences on 2026-12-25 with Gemini CLI 0.74.1: with `--consent` added, on a pseudo-terminal, against the local mirror. It printed "Skill "neuroscience-design" already exists. Overwriting..." and `~/.gemini/skills/neuroscience-design/SKILL.md` then read `version: "3.0.0"`. `gemini skills` has no update command. There was no Gemini extension before 3.0.0: the install of the extension from the tag `v2.5.0` stopped with exit code 1 for lack of `gemini-extension.json`. |
| Grok CLI | `grok plugin update neuroscience-design` | Run with differences on 2026-12-25 with Grok CLI 1.0.116: the line as printed, against the local mirror. It printed "updated" with the short hashes of the two commits, and `grok plugin details neuroscience-design` showed v3.0.0. |
| Grok CLI, pinned | `grok plugin uninstall neuroscience-design` then `grok plugin install pawelmamcarz/neuroscience-design@v3.1.0 --trust` | Run on 2026-12-25 with `v3.0.0` in place of `v3.1.0`, with Grok CLI 1.0.116, without a terminal: `grok plugin details neuroscience-design` showed v3.0.0 afterwards. Before that, `grok plugin update` printed "pinned to v2.5.0, skipping", and the install line at the new tag without the uninstall failed with "already installed". |
| GitHub Copilot CLI | `copilot plugin update neuroscience-design@neuroscience-design` | Run with differences on 2026-12-25 with GitHub Copilot CLI 1.0.129: the line as printed, against the local mirror, with `COPILOT_AUTO_UPDATE=false` set. It printed "updated successfully", and `copilot plugin list` showed v3.0.0 where it had shown v2.5.0. The README of 2.5.0 had no Copilot line, so 2.5.0 was installed with the line this page gives. |
| A folder you copied by hand, in any agent | `git clone --depth 1 --branch v3.1.0 https://github.com/pawelmamcarz/neuroscience-design`, move your old `neuroscience-design` folder out of the skills directory, then `cp -R neuroscience-design/skills/neuroscience-design <skills directory>/` | Run with differences on 2026-12-25 against GitHub: with `--branch v3.0.0`, with `-q` added and the clone placed in another folder, so the `cp -R` source path differed; `~/.kimi-code/skills` as the skills directory: `version: "3.0.0"`, 60 files, identical to the tag `v3.0.0`. Moving the old folder out keeps your own edits. |

To see which version a skill folder holds:

```sh
grep -m1 "version:" <skills directory>/neuroscience-design/SKILL.md
```

It printed `version: "3.0.0"` after the `npx skills`, Gemini CLI and hand-copy updates above, which were made to 3.0.0. A folder of release 3.1.0 holds `version: "3.1.0"`. The plugin rows were checked with the list or details command each status names.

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

Seven lines that name GitHub were run later the same day on Linux, after the release, with the same tool versions and Grok CLI 1.0.116. Their results are in the status column of the tables above. The Kimi Code CLI row and the rows of [updating from 2.x](#updating-from-2x) were run that day too, with these versions and Kimi Code CLI 2.11.0. Kimi Code CLI came from its npm package, ran on Node 22.23.5 and had `KIMI_DISABLE_TELEMETRY=1` set. The Claude Code line is one of the seven, and it was run in its shell form only. Antigravity, Devin, Kiro and VS Code were not installed, so nothing was run for them. `gh skill` was not run either: the GitHub CLI at hand was 2.89.0, which has no `skill` command.

To install the same way, get a clone you trust and run the lines from its parent folder:

```sh
git clone https://github.com/pawelmamcarz/neuroscience-design
```

That clone line is ordinary Git and was not part of the run. Add `--branch v3.1.0` to get release 3.1.0, which works once that tag is published.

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

A release with assets carries `neuroscience-design-skill-<version>.zip`, `neuroscience-design-plugin-<version>.zip` and `SHA256SUMS`. The release `v3.0.0` carries all three since 2026-12-25: they were attached at 23:18 UTC, eight hours after the release was published. Download them into one folder, and in that folder:

```sh
sha256sum -c SHA256SUMS
```

Run on 2026-12-25 at 23:48 UTC on the three files downloaded from the release: both lines ended in "OK". That line shows that the archives match the `SHA256SUMS` file next to them. The plugin archive had 685,234 bytes, the skill archive 634,303 bytes and `SHA256SUMS` 205 bytes, and the checksums of the 3.0.0 files were these.

```text
5fa968fddcbc8a7260156b1c134e0d3511f0fac24cfb3f65fe7de0f70d5d9a2c  neuroscience-design-plugin-3.0.0.zip
3bf34fc7143339541e903a97476b4b9370ccf829da12a93c8d1f4ee687b84409  neuroscience-design-skill-3.0.0.zip
```

To build the three files yourself instead, in a clone that has the tag `v3.0.0`:

```sh
node tools/release-kit.mjs --ref v3.0.0
```

The tool needs Node 22.2 or later and Git. It reads the tracked files of that one commit only and writes the three files to `artifacts/release/`. Run on 2026-12-25 in a clone from GitHub, and once more with `--out` naming another folder: the plugin archive had 78 files and 685,234 bytes, the skill archive 60 files and 634,303 bytes, and both runs gave the two checksums above, the same as the files on the release. Run again on 2027-01-01 with the tool as it is in release 3.1.0: the same two checksums.

**Release 3.1.0.** No checksum of a 3.1.0 file is printed here. The files are built from the tag `v3.1.0`, and this page was written before that tag existed, so nothing on it was run against the release `v3.1.0`. Whether that release carries its three files is for you to see on the release page. If it does, download them into one folder and run the `sha256sum -c` line above. To compare them with a build of your own, in a clone that has the tag:

```sh
node tools/release-kit.mjs --ref v3.1.0
cat artifacts/release/SHA256SUMS
```

The same commit gives the same bytes on every machine, so the two lines it prints must equal the two lines of the downloaded `SHA256SUMS`. From 3.1.0 on the plugin archive also holds `.kimi-plugin/plugin.json`.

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

The runner is on the npm registry as `neuroscience-design`. Version 3.0.0 was published on 2026-12-25 and holds 9 of the 12 files of [scripts/](../scripts/) at the tag `v3.0.0`: the runner, its README, licence and `package.json`. It does not hold `evaluate.mjs`, `judge.mjs` or `score.mjs`. Checked that day between 15:55 and 16:02 UTC: the registry listed 3.0.0 as `latest`, with 9 files, 117,116 bytes unpacked and the shasum `a291e3027dd615f543ca77cf4968f29773589e30`, and each of the 9 files in its tarball was identical to the same file in `scripts/` at the tag. The registry also listed a version `0.0.0-stage` with 2 files, which its own description calls a "Temporary package placeholder for staged publishing".

Version 3.1.0 of the package is the folder `scripts/` at the tag `v3.1.0`. It reaches the registry in a step of its own, after the GitHub release, so the registry can still give 3.0.0 when you read this. `npm view neuroscience-design version` prints what it gives. Version 3.0.0 has no run that stops before the scenarios and prints no expected and shown text. Nothing on this page was run with version 3.1.0 from the registry.

```sh
npx neuroscience-design demo
```

That line needs a Chromium that fits the Playwright version npm installs with the package. On a machine without one it prints the command that installs it and stops. To run the check on a page of your own, follow [Check your own page](../scripts/README.md#check-your-own-page) in the runner guide: a flow file to start from and the messages a first run can print. The rows below were run on 2026-12-25 against the registry, with version 3.0.0, on Linux with Node 22.23.5 and npm 10.9.9, each from an empty folder with a fresh home folder and an empty npm cache. One row is marked as not run.

| Line | Result |
| --- | --- |
| `npx neuroscience-design --version` | Run without a terminal. npm printed that it would install `neuroscience-design@3.0.0`, then came `3.0.0`. |
| `npx neuroscience-design demo` | Run on a pseudo-terminal. npm first asked "Need to install the following packages: neuroscience-design@3.0.0 Ok to proceed? (y)". After Enter: "No Chromium for Playwright 1.66.1 on this machine. Nothing was downloaded.", then the install line `npx playwright@1.66.1 install chromium --only-shell` and the `--channel` option. Exit code 2. The home folder had no browser cache afterwards. |
| `npx playwright@1.66.1 install chromium --only-shell`, then the demo line again | Not run. No browser was downloaded for Playwright 1.66.1, so the one-line form has not been seen to pass with Playwright's own Chromium. |
| `npx neuroscience-design demo --channel chrome` | Run without a terminal, on a machine with Chrome for Testing 158.0.8127.88 installed. Ten runs in 5.8 s with Playwright 1.66.1, the verdict printed, exit code 0. `TMPDIR` named a folder with a short path for this run. A run of the same line a minute earlier, with a temporary folder deeper in the file tree, ended with exit code 2 and "The installed chrome did not start with Playwright 1.66.1. Nothing was downloaded." Repeated with Playwright's debug output, it showed Chrome stopping at "Socket path too long" for that temporary folder. |
| `npm install --ignore-scripts neuroscience-design@3.0.0 playwright@1.66.0` then `npx --no-install neuroscience-design demo` | Run without a terminal. The first line added 6 packages. For the second line `PLAYWRIGHT_BROWSERS_PATH` named the folder into which `npx playwright install chromium --only-shell` had downloaded the browser for Playwright 1.66.0 earlier that day. Ten runs in 4.9 s with Chromium 160.0.8195.19 and Playwright 1.66.0, the verdict printed, exit code 0. |

The package needs Node 22.12 or later. Playwright is a peer dependency, and npm installed it with the package: version 1.66.1 on 2026-12-25, the latest that day. The runner downloads no browser by itself.
