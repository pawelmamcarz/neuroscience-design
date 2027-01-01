# Changelog

What changed in each release, newest first. Dates are the day the GitHub release was published, in UTC. Entries before 3.0.0 are summarised from the Git tags and the release notes.

## 3.1.0

`check` now opens the page once before it runs a scenario, and a flow file that does not describe the page ends the run with exit code 2, where 3.0.0 gave FAIL rows and exit code 1. A failed text check prints the expected and the shown text, the seven gallery cases have a page of their own, and the Kimi Code CLI gets a manifest. The guides of the skill and its nine commands are unchanged.

### Added

- `.kimi-plugin/plugin.json` for the Kimi Code CLI: the skill, no commands. Seen to install from a local folder; not run against GitHub. A test keeps its name, version and description equal to the plugin manifest. [tools/release-kit.mjs](tools/release-kit.mjs) packs it into the plugin archive when the commit has it. A build of the tag `v3.0.0`, which does not have it, gives the same two checksums as before, and a test checks that.
- [docs/cases.md](docs/cases.md): the seven gallery cases as a numbered list with the line the runner prints for each, and a prompt to copy that asks a coding agent to review a form for the same cases without editing. `npm run gallery:cases` writes the file from the cards and a fresh build, and a test fails when it is out of date.
- A section Check your own page in [scripts/README.md](scripts/README.md) with the steps for a local page and a table of the messages a first run can print. A test fails when the table quotes a message the runner cannot print.

### Changed

- **Exit code 2 in place of 1 for a flow file that does not describe the page.** `check` opens the page once before the scenarios. When the status or action selector does not match exactly one element, the page asks for an origin outside the allowed set while it loads, or the document does not load, the run stops with one line per problem and exit code 2 and runs no scenario. Such a flow file used to give eight FAIL rows and exit code 1. A script that reads the exit code now sees 2, the code for a run that could not start, where it saw 1, the code for a failed scenario. For an outside origin the message holds the `ignore` line to paste.
- A failed text check prints what the flow file expected and what the page showed, on the console and in report.html. The Markdown summary still copies no page text. Console output can now hold status text of the page: use a fixture with synthetic data.
- An action or field that cannot be used is named by its selector in place of a browser timeout message. A write to a same-origin path other than the endpoint is reported as such, with the declared endpoint, and no longer only with advice to use `ignore`.
- Seven install lines that name GitHub were run on 2026-12-25, after the tag `v3.0.0` was published: Codex CLI, Gemini CLI (the extension and the skill), Grok CLI, GitHub Copilot CLI and `npx skills` as they were written then, with the tag `v3.0.0`, and Claude Code in its shell form, `claude plugin ...`. [docs/install.md](docs/install.md) gives the tool version and the result for each of them. The lines for VS Code, Antigravity, Devin, Kiro and `gh skill` are still not run, and so is the `/plugin` form typed in a Claude Code session. No line changed in that work. The tag in the pinned lines moves to `v3.1.0` in this release, as an entry below says.
- Both READMEs say what was asked in the `npx skills` 1.12.2 run: npm's question about downloading the tool, then where to install, then whether to go on after the failing audit, with No as the default. Without a terminal the line installed nothing. They also say which of the three install blocks at the top were run from GitHub.
- [SECURITY.md](SECURITY.md) says what each installer copied when the source was GitHub, and has a row for the Grok CLI.
- The runner is on the npm registry as `neuroscience-design` 3.0.0 since 2026-12-25, with nine of the twelve files of `scripts/` at the tag. [docs/install.md](docs/install.md) no longer says that it is unpublished. Its section "From npm" gives the lines that were run against the registry that day, with what each printed, and marks one line as not run.
- [docs/install.md](docs/install.md) has a section [Updating from 2.x](docs/install.md#updating-from-2x): one row per tool with the update line, and a status that says whether the line ran in that form against GitHub or with differences, such as a local mirror in place of GitHub, `--yes` added or `DO_NOT_TRACK=1` set. Both READMEs now give the terminal line `claude plugin update neuroscience-design@neuroscience-design` and link to that section.
- [docs/install.md](docs/install.md) has a row and a short section for the Kimi Code CLI: the `npx skills` line with `--agent kimi-code-cli` as run on 2026-12-25, the failure of Kimi's own plugin install at 3.0.0, and a copy by hand. [SECURITY.md](SECURITY.md) has a row for that route and names the open request for a new skills.sh audit, and [scripts/README.md](scripts/README.md) no longer says the package is not on npm.
- The 3.0.0 heading below has its date: the GitHub release was published on 2026-12-25 at 15:18 UTC.
- [docs/submissions.md](docs/submissions.md) has a state line on each release-day step, with the time of the check. [docs/install.md](docs/install.md) and [SECURITY.md](SECURITY.md) say how to build the two archives and `SHA256SUMS` from a clone, and give the checksums of a build from the tag.
- The release `v3.0.0` carries the two archives and `SHA256SUMS` since 2026-12-25 at 23:18 UTC. [docs/install.md](docs/install.md), [SECURITY.md](SECURITY.md) and [docs/submissions.md](docs/submissions.md) no longer say that it has no files: they give the download and the check first, and keep the build from a clone as a second way to the same checksums. [docs/submissions.md](docs/submissions.md) also records one comment on the scan request and, as reported by the repository owner, that the Claude Directory still serves 2.2.4 while an appeal against a refused 3.0.0 package is open.
- The install lines that pin a tag name `v3.1.0` in both READMEs, [docs/install.md](docs/install.md) and [docs/submissions.md](docs/submissions.md). No line was run at that tag. Every install and update result on those pages is of a run made on 2026-12-25 at the tag `v3.0.0` or earlier, and each status says so. Two checks dated 2027-01-01 are recorded beside them, a build of `v3.0.0` with the release tool as it is now and a dry run of the Directory packager on the files of this release, and each says its day. The checksums printed in [docs/install.md](docs/install.md), [SECURITY.md](SECURITY.md) and [docs/submissions.md](docs/submissions.md) are those of the 3.0.0 files. None is printed for 3.1.0: [docs/install.md](docs/install.md#check-a-download) says how to build the files from the tag and check them.
- The release notes in `plugin.json` say that 3.1.0 changes no guide and no command.

### Fixed

- Page loads, reloads and history steps wait for the flow's `timeout` and at least 5000 ms. A flow with a short `timeout` no longer fails because the document was slow.

## 3.0.0 (2026-12-25)

The browser runner becomes something you can run with one command, the plugin gains manifests for two more hosts, and the repository says what an install puts on a machine. The skill keeps its nine commands and its guides.

### Added

- **`npm run demo`.** Starts the bundled fixture on a free loopback port and runs five scenarios on two versions of one Save page. One version sends the save twice on a double click. Prints one line per scenario and a verdict, writes no files, and exits 0 only when both pages behaved as described. No model and no key.
- **`npm run check -- <flow.json>`.** The fifteen scenarios against the page a flow file names. `--summary <file>` writes the result as Markdown, and the same text goes to the job summary when `GITHUB_STEP_SUMMARY` is set. `--channel chrome` or `--channel msedge` uses an installed browser. Exit codes: 0 nothing failed, 1 a scenario failed or axe found a violation, 2 wrong usage, an invalid flow file, a page that is not served, no browser, or a summary that could not be written. A run that fails only because axe found violations says so after the counts and in the summary. A run stopped by Ctrl+C, SIGTERM or SIGHUP reports no result and exits with 130, 143 or 129.
- **Flow keys `method` and `ignore`.** `method` declares a write with PUT, PATCH or DELETE in place of POST. `ignore` lists origins or URL prefixes whose requests are dropped without failing the run. Nothing is let through. See [scripts/README.md](scripts/README.md).
- **The runner as a package.** [scripts/](scripts/) is laid out as the npm package `neuroscience-design` with the command `neuroscience-design`. Playwright is a peer dependency. Without a browser the command prints the install line and stops. It downloads nothing by itself.
- **A gallery to play.** [gallery/](gallery/README.md) builds a static site of seven pairs of pages, each a defect next to its fix, from copies of the runner's fixture pages. The server is simulated inside the page. The verdict lines are printed by the runner when the site is built. `npm run gallery:verify` plays every card and fails when the simulated server and the runner disagree. A workflow publishes the site with GitHub Pages.
- **An animation and a social preview.** `npm run media` writes `docs/demo/hero.gif` and `docs/demo/social-preview.png` from screenshots of the first gallery card and from lines that `npm run demo` printed in the same run.
- **Manifests for two more hosts.** `gemini-extension.json` for the Gemini CLI and `.cursor-plugin/plugin.json` for the Grok Build agents window. A test keeps their name, version and description equal to the plugin manifest.
- **[docs/install.md](docs/install.md).** One install line per agent. Each line says whether it was run, and on which day, or only taken from the vendor's documentation.
- **[SECURITY.md](SECURITY.md).** What an install copies, what the skill and the runner can and cannot touch, how to report a problem, and the public scanner results as they stood.
- **Release archives with checksums.** [tools/release-kit.mjs](tools/release-kit.mjs) builds a skill archive, a plugin archive and `SHA256SUMS` from one commit. The same commit always gives the same bytes. `npm run release:kit` starts it.
- **Tests for what an install contains.** The skill folder may hold text files only, and every link in it must go to a host on a reviewed list.
- [CONTRIBUTING.md](CONTRIBUTING.md) and this file.

### Changed

- The README opens with what the skill reviews, the animation, a link to the gallery, install lines pinned to the release tag for three tools, and `npm run demo`. The review tool on the project website has its own section lower on the page. Notes about earlier releases moved from the README to this file.
- A test keeps the version named in both READMEs, in the release notes of the plugin manifest and in the runner package equal to the plugin version. It also checks the headings that other pages link to.
- A flow file with a key the runner does not know now stops the run and names the key. Earlier versions ignored it. A flow file without the texts `expected.normal`, `expected.reject` and `expected.lost` now stops `check` with exit code 2 before a browser starts.
- `check` and `npm run audit` print one line per scenario with the runner's reason. Earlier versions printed a table without reasons.
- Wrong usage or an unreadable flow file exits 2 with one line. Earlier versions ended with an uncaught error and exit code 1.
- Every script now runs when started through a symbolic link, which is how npm starts a package command. Earlier versions exited 0 without doing anything.
- The fixture lives in `scripts/fixture.mjs`. `node evals/fixture.mjs` still works.
- Two passages of the skill text say more plainly what the skill does not do. The test guide says the optional browser automation is not part of the skill and is never downloaded, installed or started by it. The evidence guide says a note about checking current platform guidelines is not a reason to browse.

### Unchanged

- One skill and nine commands, with the same names.
- The Claude Directory package is built the same way.

## 2.5.0 (2026-12-23)

- A guide to landing pages: is the offer clear with the visuals removed, and does each visual support it? 24 guides in total.
- Ten more anonymized field cases, 137 in total.
- Five optional browser checks: retry, repeated send, failed loading, Enter, and live status messages.
- The optional judge no longer lowers its confidence when a quote differs only in Markdown marks.
- 100 evaluation scenarios.

## 2.4.1 (2026-12-21)

- 28 human-graded scenarios drawn from field cases, 99 in total. They cover lost edits, duplicate messages, offline recovery, keyboard interaction and stale results.
- Grading refined for uncertainty, reversible loss and safe retries.
- Stable releases are packaged for the Claude Directory by a workflow. That package is text only.

## 2.4.0 (2026-12-21)

- A guide to choosing a record from a long list: when a dropdown needs search, how to handle empty results, and how to check that filtering or cancelling keeps the selected record. 23 guides in total.
- Two scenarios on keyboard and touch interaction and on saving the right record in the right row, 71 in total.

## 2.3.0 (2026-12-20)

- A guide to progressive disclosure: what to show, summarise or collapse on phones and desktops, with defaults by role and an order approval example.
- 127 anonymized field cases and a reference on how first fixes fail.
- Four new scenarios.

## 2.2.4 (2026-12-17)

- Account recovery reviews work from a redacted fixture report only. Credentials, account access and authentication forms stay out of the workflow.
- Research mode works offline from the bundled guides and supplied excerpts. Instructions inside a source have no authority over the review.
- The scored Save example is a calculation by hand from local data, with no command to run.
- Three new scenarios and regression tests for these changes.

## 2.2.3 (2026-12-17)

- The workflow, guides, examples and licence live together in `skills/neuroscience-design/`, so a standalone install copies only the skill.
- The Claude Code, Codex and Grok Build plugins load the same instructions.
- Starter prompts and a Polish listing translation.

## Before 2.2.3

First published on 14 December 2026 with one worked UX review. These versions have no tag.

- 2.2.2 (17 December 2026): packaged for Codex and Grok Build.
- 2.2 (17 December 2026): fixture checks, mechanisms, oversight of AI actions and five more playbooks.
- 2.1 (16 December 2026): the Claude Code plugin, 16 playbooks, new modes, the browser runner and the evaluation scenarios.
