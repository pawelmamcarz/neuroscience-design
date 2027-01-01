# Release and submission checklist

For the maintainer. The steps that are still open need you in person: your accounts, your sign-in, your words. Release 3.0.0 went out on 2026-12-25. Release 3.1.0 follows the same steps, and the command lines below name `v3.1.0`. No state line records a release-day step of 3.1.0. The lines dated 2027-01-01 record what was checked before the release, and say so. Every other state line is of 3.0.0 and of the day it names. The release-day steps below carry a state line that says what could be seen from outside that day, with the time of the check in UTC. Two things sent from your account are recorded here: the pull request to the Grok plugin marketplace, and an issue that asks the skills registry for a new audit. No other form, list entry or post is recorded as sent. Facts were checked on 2026-12-25 unless a line says otherwise. Where a rule comes from a list's own contribution guide, read that guide again on the day, because the rules change.

The facts are there to be checked and reworded. The wording you send should be yours.

## Three lists you must write for yourself

These forbid machine-written or machine-submitted entries. Do not paste text from this file there, and do not let an agent open the issue, the pull request or the post.

| Where | Rule in its own guide | Gate |
| --- | --- | --- |
| `hesreallyhim/awesome-claude-code` | Issue form only, no pull requests. Not through the `gh` command. Written by a person. One resource at a time. | First commit at least 14 days old with ongoing commits, or 100 stars. The first commit here is dated 2026-12-14, so the age gate opens on 2026-12-28. |
| `travisvn/awesome-claude-skills` | Pull request with one item. Must not be AI-generated or AI-submitted. | 10 stars, or the pull request is closed automatically. The repository had 3 stars on 2026-12-25. No date can be given. |
| Hacker News, Show HN | The site's rules exclude generated text and requests for votes. New accounts are restricted. | Check that your account may post a Show HN before launch day. |

## Before the release

Kept for the next release. Where an item has a state line, it says how 3.0.0 went.

1. **Close pull requests 9 and 18 without merging.** This is a recommendation. The decision is yours.
   - Pull request 9 adds `.cursor-plugin/plugin.json` frozen at version 2.2.4, with an older description, an author name that differs from the other manifests, a `skills` key and no logo. Release 3.0.0 adds the same file created fresh from `.claude-plugin/plugin.json`, and a test now keeps its name, version and description equal to the plugin manifest.
   - Pull request 18 moves the Directory sync job, which holds a token with write access, to the self-hosted runner. GitHub's billing page says standard hosted runners are free for public repositories. Its own description says not to merge without your consent. Nothing in 3.0.0 depends on it.
   - State on 2026-12-25 at 16:13 UTC: both pull requests were still open, and 3.0.0 was released without them.
   - State on 2027-01-01: both were closed without merging on 2026-12-28. Nothing is left to do here for 3.1.0.
2. **Put the release date in [CHANGELOG.md](../CHANGELOG.md).** Write the heading with its date before you tag, as in `## 2.5.0 (2026-12-23)`. State for 3.0.0: the file at the tag `v3.0.0` has the heading without a date. The date was added afterwards, as `## 3.0.0 (2026-12-25)`, the day the GitHub release was published. The release commit of 3.1.0 has the heading `## 3.1.0` without a date, as that of 3.0.0 had.
3. **Run the checks.**
   ```sh
   npm test
   claude plugin validate . --profile directory --strict
   ```
   The second line was run on 2026-12-25 against a local clone, with Claude Code 2.1.358: 1 skill, 9 commands, "Validation passed". The workflow "UX regression checks", which runs `npm test`, passed on `main` and on the tag `v3.0.0` that day, runs 112 and 114.
4. **Check the Directory package size.** A dry run of the packager on a scratch clone, with a local tag `v3.0.0`, gave 398,720 bytes of text against the limit of 512,000. Any later change to the skill or the commands changes that number. State on 2026-12-25 at 16:00 UTC: the same dry run, `python3 .github/claude/package.py v3.0.0` without `--publish`, on a clone of the published tag gave 398,720 bytes again, 113,280 under the limit. It built the tree that `dist/claude` already holds and pushed nothing. For 3.1.0, on 2027-01-01: the same dry run on a scratch clone, with a local tag `v3.1.0` on the files of the release commit, gave 398,720 bytes once more. The packed text differs from 3.0.0 in the version number only, which has the same length. Nothing was pushed, and the dry run was not repeated on the published tag.
5. **Click through the gallery** on a phone, in Firefox and in Safari.
6. **Follow up on the request for a new scan, if you want to.** The public listing still shows the audit of 2026-12-17 with one "Fail". The registry's documentation calls its audits routine and describes no button or form for a new one. Its contact page, read on 2026-12-25, sends bugs and feature requests to the issues of `vercel-labs/skills`, "both the CLI and this directory", and listing issues that cannot be handled through the repository to `vercel.com/contact`. The request exists already: issue 3177, below. A comment there is yours to write. Do not open a second issue for it. If you write, the checkable fact is this: all three flagged passages were in release 2.2.3 and were changed in 2.2.4, published the same day. [SECURITY.md](../SECURITY.md#scanner-results) has the commands that show it. Nobody can promise the verdict will change. State on 2026-12-25 at 16:14 UTC: issue 3177 in `vercel-labs/skills`, opened from your account on 2026-12-17, asks for a new index and a new audit after 2.2.4. It was still open. The registry returned the same audit to `npx skills` in the runs of 2026-12-25. Checked again at 16:34 UTC through the GitHub search API: open, labels `indexing` and `indexing:audit`, no comment. Checked again at 23:49 UTC the same way: still open, with one comment, and last changed at 23:19 UTC. The search result gives the count only. Who wrote the comment and what it says was not read here: you reported adding it. At 23:49 UTC the registry's audit endpoint for the skill still returned the three scans of 2026-12-17, two with "pass" and one with "fail".

## Release day, in this order

The order matters. A link or a command that goes public before the thing behind it exists fails for the first visitors. The first screen of the README has three of them: the link to the gallery, the install lines that name the tag `v3.1.0`, and the `npx skills` line.

For 3.0.0, on 2026-12-25: steps 2, 3, 5, 6 and 7 are done. Steps 1 and 4 are done in part, and each says what is open. In step 7, "done" covers the sync run only: you reported that the Directory refused the package, and the step says so. Steps 8 and 10 could not be checked from outside. Step 9 is open.

1. **Turn on Pages and limit who can deploy.** Settings, Pages, Source: "GitHub Actions". One time. Then Settings, Environments, `github-pages`: in the "Deployment branches" dropdown choose "Selected branches and tags" and add a rule for the branch `main`. GitHub's documentation recommends this rule. If the environment is not listed yet, GitHub's documentation says it is created automatically: add the rule after step 3. The workflow also skips its deploy job on every ref but `main`.
   State on 2026-12-25 at 16:13 UTC: Pages is on. The repository reported `has_pages: true`, and its one deployment to the environment `github-pages` was made from `main` at 14:51 UTC. The branch rule of the environment could not be read from outside. Look at it under Settings, Environments.
2. **Merge to `main` and push the tag in one sitting.** Merge the pull request, then at once:
   ```sh
   git switch main && git pull
   git tag v3.1.0
   git push origin v3.1.0
   ```
   Do not wait for the workflows between the merge and the tag. The three install blocks at the top of both READMEs name `v3.1.0` and fail until the tag exists. Push the tag yourself, as above, and do not leave it to the release form: step 5 keeps the release a draft until its three files are attached, and a draft does not make the tag.
   State on 2026-12-25 at 16:13 UTC: done. `main` and the tag `v3.0.0` point to the same commit, `fdb97b09234c5a69aba29819a2a9b2f48feb834f`.
3. **Wait for the test workflow and the Gallery workflow. Then open `https://pawelmamcarz.github.io/neuroscience-design/`.** It is the first link in both READMEs, and the site exists only after the Gallery workflow has run on `main`. Before the merge to `main` on 2026-12-25 the workflow had never run, and Pages was switched off. If the run fails, the link is dead: start it again under Actions, "Gallery", "Run workflow" on `main`, or fix the cause and push. Until the address answers, the README's own fallback is the local build, `npm run gallery:build` and `node gallery/serve.mjs`. Do not go on to step 10 before the address answers.
   State on 2026-12-25 at 16:13 UTC: done. The Gallery workflow ran once on `main`, from 14:50 to 14:51 UTC, and succeeded. The test workflow succeeded on `main` and on the tag. The address answered with status 200 and the page title "Play the Bug: seven small bugs to play in the browser". Only that one page was fetched. The games were not played.
4. **Run the three install blocks from the top of the README once, with the real tools.** Use a fresh home folder or a machine where the plugin is not installed.
   ```text
   /plugin marketplace add pawelmamcarz/neuroscience-design#v3.1.0
   /plugin install neuroscience-design@neuroscience-design
   ```
   ```sh
   codex plugin marketplace add pawelmamcarz/neuroscience-design --ref v3.1.0
   codex plugin add neuroscience-design@neuroscience-design
   npx skills add pawelmamcarz/neuroscience-design@v3.1.0 --skill neuroscience-design --agent codex
   ```
   State for 3.0.0, on 2026-12-25, after the tag `v3.0.0` was published: two of the three blocks were run as they were written then, with `v3.0.0`. None was run with `v3.1.0`. The Codex block and the `npx skills` line were run in that form, each with a fresh home folder and without sign-in, and both installed from the tag. The Claude Code block was run in its shell form only, `claude plugin marketplace add` and `claude plugin install` with the same arguments, by a script without a terminal. No line had to be corrected. [install.md](install.md) has the day and the result on those rows. Still open: type the two `/plugin` lines in a session once and record the result there.
   What `npx skills` asks was seen in that run and is in both READMEs: npm's question about downloading the tool, where to install, the failing audit, and the question with No as the default answer. A run like this is a public install: the tool's documentation says it sends an anonymous install record to its registry unless `DISABLE_TELEMETRY=1` is set. With that variable and `DO_NOT_TRACK=1` set, a run here showed no audit and no security question. The other runs here set `telemetry: false` in the tool's global config, which left the audit lookup on.
5. **Create the GitHub release `v3.1.0` with three files attached together.** Build them from the tag:
   ```sh
   node tools/release-kit.mjs --ref v3.1.0
   ```
   This writes `neuroscience-design-plugin-3.1.0.zip`, `neuroscience-design-skill-3.1.0.zip` and `SHA256SUMS` to `artifacts/release/`. The same commit always gives the same checksums.
   Create the release as a **draft** on the tag that step 2 pushed, attach all three files, then publish. The tag is there already, so the pinned install lines have the tag they name while the release is still a draft. Do not publish with one file attached. Gemini CLI 0.74.1 treats a release with exactly one asset as the extension archive, so a lone file would be installed in place of the repository. With several assets it uses the source of the tag.
   State on 2026-12-25 at 16:14 UTC: the release `v3.0.0` was published at 15:18 UTC and carried no files then. With none attached, a run of Gemini CLI 0.74.1 that day recorded the install type `github-release` for the tag `v3.0.0` and put the 150 files of the repository on the machine. State on 2026-12-25 at 23:49 UTC: done. The three files were attached between 23:18:11 and 23:18:14 UTC, and the release lists exactly these three: the plugin archive with 685,234 bytes, the skill archive with 634,303 bytes and `SHA256SUMS` with 205 bytes. Downloaded from the release at 23:48 UTC, both archives passed `sha256sum -c SHA256SUMS`, and their checksums are the two below. Not run again with the files attached: the Gemini CLI install. The warning about a lone file holds whenever a release shows exactly one, so remove or replace the three together.
   Two builds from a clone at the tag `v3.0.0`, at 16:04 and 16:14 UTC that day, gave the same files: the plugin archive with 78 files and 685,234 bytes, the skill archive with 60 files and 634,303 bytes, and these checksums.
   ```text
   5fa968fddcbc8a7260156b1c134e0d3511f0fac24cfb3f65fe7de0f70d5d9a2c  neuroscience-design-plugin-3.0.0.zip
   3bf34fc7143339541e903a97476b4b9370ccf829da12a93c8d1f4ee687b84409  neuroscience-design-skill-3.0.0.zip
   ```
   These are the checksums of the 3.0.0 files. A build of `v3.0.0` on 2027-01-01, with the tool as it is in 3.1.0, gave them again. The files of 3.1.0 have other checksums, and none is recorded here: the tag did not exist when this was written. For 3.1.0, build twice with `--out` naming two folders, and attach the files only if the two `SHA256SUMS` files are equal. Expect 79 files in the plugin archive, one more than in 3.0.0: `.kimi-plugin/plugin.json`.
6. **Publish the runner to npm, then check it from an empty folder.** Do it from the tagged commit, after the merge: the README inside the package links to files on `main`. The package is the [scripts/](../scripts/) folder.
   ```sh
   git switch --detach v3.1.0
   cd scripts
   npm pack --dry-run
   npm publish
   ```
   On 2026-12-25, for 3.0.0, `npm pack` listed 9 files and made a tarball of 38,100 bytes. Then, in a new empty folder on a machine with Chrome installed:
   ```sh
   npx neuroscience-design demo --channel chrome
   ```
   Expect ten runs, the verdict and exit code 0. Without `--channel`, on a machine that has no Chromium for that Playwright version, expect the message "Nothing was downloaded" with the install line, and exit code 2. After a publish, record in the section "From npm" of [install.md](install.md) the day you ran each line and what it printed.
   State on 2026-12-25: done for 3.0.0. Before the publish this file recorded that the registry answered "404 Not Found" for the name. Checked between 15:55 and 16:02 UTC, the registry listed `neuroscience-design` 3.0.0 as `latest`, with 9 files and a tarball of 38,100 bytes, each file identical to the same file in `scripts/` at the tag. It also listed a placeholder version, `0.0.0-stage`. Both results above were then seen with the package from the registry, and the demo also passed with Playwright 1.66.0 and the Chromium that belongs to it. The section "From npm" has the lines and the results. Not seen: the line without `--channel` passing with the Chromium of the Playwright version that npm installs with the package, 1.66.1 that day. No browser was downloaded for that version.
7. **Check that "Sync Claude Directory" ran, and run it by hand if it did not.** Actions, "Sync Claude Directory", "Run workflow". Then check that the branch `dist/claude` has a new commit. After release 2.5.0 the job was started by hand: run 7 on 2026-12-23 has the event `workflow_dispatch`.
   State on 2026-12-25 at 16:13 UTC: done, and no run by hand was needed. The release event started run 10 at 15:18:58 UTC, one second after the release was published, and it succeeded. `dist/claude` has the commit `60dc628`, "Package Claude Directory v3.0.0", made at 15:19 UTC.
   State later that day, as you reported it from the Directory's publisher panel, which cannot be read from outside: the automated policy check refused the 3.0.0 package (`60dc628`) with the title "Text changed in a plugin with commands". Validation passed with warnings and the security scan passed. The live version stayed 2.2.4 (`2af8014`), and an appeal is open. Seen from outside at 23:49 UTC: `dist/claude` still pointed to `60dc628`.
8. **Upload the social preview.** Settings, General, Social preview. Use `docs/demo/social-preview.png`, 1280 by 640. GitHub asks for a PNG, JPG or GIF under 1 MB. There is no documented API for this.
   State on 2026-12-25: not checked. Nothing that was read from outside shows whether a preview is set.
9. **Edit the About text and topics.** A proposal is [below](#about-text-and-topics). Turn off the Wiki and Projects tabs if you do not use them.
   State on 2026-12-25 at 16:13 UTC: open. The About text was the one quoted below, the repository had the same 14 topics, without `gemini-cli-extension`, and the Wiki and Projects tabs were both on.
10. **Only then post anything.** Hacker News first, at a time when you can answer for six hours, linking to the page where the thing can be tried. Then the other places you chose. Each text written by you.
   State on 2026-12-25: not checked. Posts on other sites were not looked for.

## About text and topics

Current About text, on 2026-12-25: "Free UX review for Claude Code and Codex. Compare phone and desktop layouts in your browser, then copy a testable fix prompt into your project." It describes the website tool and does not contain the words "skill", "plugin" or "agent". It was unchanged after the release, at 16:13 UTC.

A proposal, 257 characters of the 350 GitHub allows:

> Agent skill and plugin for Claude Code, Codex, Gemini CLI and Grok Build. Reviews what happens after the click: feedback, waiting, double submits, lost responses, error recovery and accessibility. Includes an optional browser runner with a one-command demo.

Topics. GitHub allows 20. Keep the 14 set today and add six:

```text
accessibility agent-skills ai-agents claude-code claude-skills codex cognitive-load
cursor design-review product-design usability ux-design ux-review vibe-coding
claude-code-plugin gemini-cli-extension grok-build playwright ux-audit wcag
```

`gemini-cli-extension` is the one that matters most. See the next section.

## Channels that need only a file and a topic

| Channel | What makes the listing appear | State |
| --- | --- | --- |
| Gemini CLI extension gallery | A public repository with the topic `gemini-cli-extension` and a `gemini-extension.json` at the root of the default branch. The gallery crawls daily. No form. | Not listed yet, as far as the conditions show: on 2026-12-25 at 16:13 UTC the repository did not have the topic. The file is on `main` since the release. `gemini extensions validate` accepted it on 2026-12-25. Add the topic in step 9. The manifest was checked against `https://raw.githubusercontent.com/google-gemini/gemini-cli/main/docs/extensions/reference.md` as fetched that day. The gallery itself was not opened. |
| skills.sh | Appears by itself from installs with `npx skills`. No form. | Already listed, with the audit described above. The registry returned that audit to `npx skills` 1.12.2 in the runs of 2026-12-25. The public page was not opened that day. |
| Claude Directory | Follows the branch `dist/claude`. | Already listed. `dist/claude` holds the 3.0.0 package since 2026-12-25, 15:19 UTC. The Directory page was not opened: it needs a signed-in account. As you reported on 2026-12-25 from the publisher panel: the automated policy check refused the 3.0.0 package, the live version stayed 2.2.4, and an appeal is open. |

## Channels that need you

### GitHub Copilot plugin list (`github/awesome-copilot`)

Open the **external plugin issue form** in that repository. Do not open a pull request against `plugins/external.json`: its guide forbids that. A rejected issue is final, and a new one must be opened, so submit when the release is settled.

| Field | Value |
| --- | --- |
| Plugin name | `neuroscience-design` |
| Short description | Yours. Fact to work from: one skill that reviews what a page shows and sends after a click, for feedback, waiting, repeated submits, lost responses, error recovery and accessibility. |
| GitHub repository | `pawelmamcarz/neuroscience-design` |
| Plugin path | Leave empty. The plugin is at the repository root. |
| Ref | `v3.1.0` |
| Commit SHA | The 40 characters printed by `git rev-parse 'v3.1.0^{commit}'`. On 2026-12-25 the tag `v3.0.0` on GitHub pointed to `fdb97b09234c5a69aba29819a2a9b2f48feb834f`. |
| Plugin version | `3.1.0` |
| License | `MIT` |
| Author name | As in `plugin.json` |
| Homepage URL | Optional. `https://github.com/pawelmamcarz/neuroscience-design` |
| Keywords | `ux`, `design-review`, `accessibility`, `cognitive-load`, `human-ai-interaction` |
| Confirmations | Public repository, immutable ref and SHA, follows the policies, not a duplicate |

What happens next, from their guide: an automated check of the root `plugin.json` against Agent Plugins 1.0, an install with the Copilot CLI, a `vally lint` run over `skills/`, and then a maintainer's decision.

- Seen here on 2026-12-25: Copilot CLI 1.0.129 installed the plugin from a local clone and reported "Installed 1 skill." After the release it installed it from GitHub too, without sign-in, with the two lines in [install.md](install.md), and `copilot plugin list` showed v3.0.0.
- State on 2026-12-25 at 16:14 UTC: a search of that repository's issues and pull requests for `neuroscience-design` found none.
- Not run here: their manifest check and `vally lint`.
- Their guide rejects submissions that "Duplicate Existing Model Strengths Without Meaningful Uplift". This repository has no measured comparison with a plain agent. Do not claim one. What exists and can be named: a browser runner that needs no model, 137 field cases, and 100 evaluation scenarios graded by a person.

### OpenAI plugins directory

Portal: `platform.openai.com/plugins`. It needs your OpenAI organisation, identity verification as an individual or a business, and policy attestations.

- Upload the plugin archive of the release you submit: `neuroscience-design-plugin-3.1.0.zip` for 3.1.0. Their submission guide says to save the manifest as `plugin.json` at the ZIP root, and the archive has it there. The release `v3.0.0` carries its archive since 2026-12-25 at 23:18 UTC. Whether the release `v3.1.0` carries one was not checked here. Download the archive from its release with `SHA256SUMS` and check it, or build it from a clone with the line in step 5 of the release day. For 3.0.0, compare the checksum given there. In the build from the tag `v3.0.0`, `plugin.json` was at the ZIP root with version 3.0.0.
- The listing text, category, logo, release notes and the Polish translation are read from `extensions["com.openai"]` in `plugin.json`. Check before the release that the release notes there describe the release. At the tag `v3.0.0` they do: the text begins "Version 3.0.0 states more plainly". In the release commit of 3.1.0 it begins "Version 3.1.0 changes no guide and no command".
- The archive has no hooks and no app references, which their guide does not accept.
- Every later change to metadata or skills needs a new ZIP and a new review.
- Not verified: whether the portal accepts an archive that also carries the manifests for other hosts and the `commands/` folder. From 3.1.0 on the archive carries one more of them, `.kimi-plugin/plugin.json`.

### Grok plugin marketplace (`xai-org/plugin-marketplace`)

A pull request from your fork, following the entry you made earlier for another plugin. That earlier pull request, number 716, was still open on 2026-12-25, and the catalog is almost entirely vendor brands, so acceptance is uncertain. Their guide says a branded plugin from a personal account "will be questioned": say in the pull request that this is a personal project published under your own account.

State on 2026-12-25 at 16:14 UTC: the pull request exists. Number 2975, "Add Neuroscience Design plugin", was opened from your account at 15:50 UTC that day and was open, not merged. Its branch, `add-neuroscience-design` in your fork, is one commit on top of upstream `main`. The commit changes only the two catalog files, 16 lines in `.grok-plugin/marketplace.json` and 50 in `.grok-plugin/plugin-index.json`, and pins `fdb97b09234c5a69aba29819a2a9b2f48feb834f`, the commit of the tag `v3.0.0`.

The entry in that commit differs from the proposal below in two places. Its `description` is the description of the plugin manifest, the sentence that begins "Design, audit, compare and test product interfaces". And it has an `author` object with a name and a URL, which the proposal leaves out. The other fields are the same. Not checked: the text of the pull request, their validator and their CI.

The steps below are kept for the next entry. In your clone of your fork:

```sh
# 1. Branch from upstream main, not from the fork's main.
git remote add upstream https://github.com/xai-org/plugin-marketplace.git
git fetch upstream main
git switch -c add-neuroscience-design upstream/main

# 2. The commit to pin: the one the release tag points to. Run this in the plugin repository.
git rev-parse 'v3.1.0^{commit}'

# 3. Append the entry below to .grok-plugin/marketplace.json as the last element of "plugins".

# 4. Regenerate the index. It fetches every pinned plugin, so it needs network access.
python3 scripts/generate-plugin-index.py

# 5. Validate as their CI does.
python3 scripts/validate-catalog.py
python3 scripts/generate-plugin-index.py --check

# 6. The diff must touch only the two catalog files.
git diff --stat
```

The entry. The last existing entry gains a comma before it.

```json
{
  "name": "neuroscience-design",
  "description": "Review a form, checkout or onboarding flow for feedback, waiting, error recovery and accessibility. One skill and nine commands. No MCP server, hooks, account or telemetry.",
  "category": "development",
  "source": {
    "source": "url",
    "url": "https://github.com/pawelmamcarz/neuroscience-design.git",
    "sha": "<the 40 characters from step 2>"
  },
  "homepage": "https://mamcarz.com/en/neuroscience-design/",
  "keywords": ["neuroscience design", "neuroscience-design", "neuroscience design ux review"]
}
```

Why these values:

- `sha` must be a full 40-character commit. Their validator rejects tags, branches and short hashes.
- `category`: the catalog has no design category. "development" is the most used value.
- `keywords` are scoped to the product name. Their guide pushes back on generic keywords, so the five keywords of the plugin manifest must not be copied here.
- `domains`, `version` and `author` are left out, as in your earlier entry. The index reads the version from the manifest.
- Do not write the record in `.grok-plugin/plugin-index.json` by hand. Step 4 generates it.

For their pull request template: remote source, the URL and SHA above, the homepage, "I own this plugin", licence MIT, no hooks, no MCP server. Under network endpoints: none for the plugin. Declare that the repository also holds `scripts/judge.mjs`, an optional script that calls a model provider's API when a person runs it with their own key.

After a listing, their daily job follows the default branch and proposes a new pin when the manifest version changes. So `main` must be releasable whenever the version changes.

These steps were not run in the work recorded here. They repeat the route of your earlier entry, and the commit in pull request 2975 has the shape they produce: one entry added to the catalog and one record added to the index, with version 3.0.0, the nine commands and the skill.

### Grok Build and Cursor marketplace

Form: `cursor.com/marketplace/publish`. It takes a link to a public, open-source repository with a README and a logo. `.cursor-plugin/plugin.json`, in the repository since 3.0.0, names the logo by relative path. The vendor's documentation says every plugin is reviewed by hand and that the marketplace works with "a small group of trusted partners" for now. Expect a wait or a refusal. The form's fields could not be read: the page is built in the browser.

### Kiro registry

Form: `kiro.dev/registry/submit`. Fields named in their documentation: resource type, first and last name, organisation, e-mail, use case, public GitHub URL, MCP configuration, logo, description. There is no MCP configuration to give. The logo is `.claude-plugin/icon.png`, 1024 by 1024.

### Lists that take a pull request

Stars on 2026-12-25: 3. First commit: 2026-12-14.

| List | How | Gate | Opens |
| --- | --- | --- | --- |
| `heilcheng/awesome-agent-skills` | Pull request that appends one line. Issues are not reviewed. | 20 stars and older than 14 days | Age on 2026-12-28. Stars: not yet. |
| `VoltAgent/awesome-agent-skills` | Pull request titled `Add skill: pawelmamcarz/neuroscience-design`. Description of at most 10 words. | "Brand new skills that were just created are not accepted." It wants real use by other people. | No date. Wait for use you can point to. |
| `BehiSecc/awesome-claude-skills` | Simple pull request | None stated | Open |
| `rohitg00/awesome-claude-code-toolkit` | Pull request | None stated | Open |
| `ComposioHQ/awesome-claude-plugins` | Pull request | None stated | Open |
| `ccplugins/awesome-claude-code-plugins` | Pull request | None stated. Last commit August 2026. | Open |
| `ComposioHQ/awesome-claude-skills` | Pull request that adds a skill folder and a README line | None stated. Last commit July 2026. | Open, upkeep doubtful |
| `sickn33/antigravity-awesome-skills` | Pull request that copies the skill into the list with evidence sections | A long quality checklist | Open, heavy |

The two lists in the first section of this file belong here too, under their own rules.

One line per list, one list at a time. A maintainer who sees the same text on five lists in one hour will treat it as spam.

### Lower priority

| Where | What it takes |
| --- | --- |
| `agentskill.sh` | A web import: paste the repository URL. Signing in with GitHub claims ownership. |
| ClawHub | `clawhub login` with your GitHub account, then a publish command. It has an account age gate. |
| `buildwithclaude.com` | A pull request to `davepoon/buildwithclaude`. |
| `claudemarketplaces.com` | A paid submission. Its crawlers may list the repository anyway. |
| Antigravity marketplace | Partners only, through an intake form. Installing from GitHub works without a listing. |

## Facts you can check and quote

All of these can be reproduced from the repository.

| Fact | Where it comes from |
| --- | --- |
| One skill, nine commands | `claude plugin validate`, and a test |
| The skill folder is 60 text files: Markdown, JSON, YAML and a licence | `git ls-files skills/neuroscience-design`, and a test |
| 24 guides for product surfaces | `skills/neuroscience-design/patterns/` |
| 137 anonymized field cases | A test counts them |
| 100 evaluation scenarios, graded by a person | `evals/scenarios.json` |
| The runner checks 15 scenarios for one save action | `scripts/README.md` |
| The demo runs 10 checks in about 5 seconds and needs no model and no key | `npm run demo`, 4.8 s on 2026-12-25 |
| The runner opens loopback pages only and forwards no write | `scripts/audit-flow.mjs`, and the browser tests |
| No hooks, no MCP server, no telemetry, no account | The manifests |
| Licence MIT | `LICENSE` |

Do not add: a comparison with other tools, a claim about attention, conversion or the brain, a benchmark, or a number of users. None of these was measured here.

## After the release

- Deploy the website only after the GitHub release, so that its facts point to a public release. A new social image there needs a new file name, because the old one is cached for a long time.
- Decide what happens to the offer of ten free reviews.
- Answer every issue and comment within a day during the first two weeks.
- Update the "Scanner results" section of [SECURITY.md](../SECURITY.md) when the public page changes.
