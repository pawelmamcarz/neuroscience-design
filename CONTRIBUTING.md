# Contributing

This project has one maintainer, so small, checkable contributions land fastest. Write in English or Polish. The files themselves are in English, except [README.pl.md](README.pl.md).

## What helps most

- **A field case.** One real defect, its cause, the fix and a check someone else can reuse, anonymized. Follow [contribute a field case](skills/neuroscience-design/examples/field-cases/README.md#contribute-a-field-case). The template is enforced by a test.
- **A case where a recommendation failed.** A guide that made something worse for trained users is worth more than one more success. See [contribute a case](skills/neuroscience-design/examples/README.md#contribute-a-case).
- **A bug in the browser runner.** Say which command you ran, the flow file with synthetic values, the line the runner printed and what you expected. Check first that the page is an isolated local fixture.
- **A correction to a guide.** Name the sentence, the source that contradicts it and the task or population the source covers.
- **An install line that does not work.** Say which agent and version, the exact line and the output. [docs/install.md](docs/install.md) marks which lines were run and which were only taken from documentation.

Report a security problem privately. See [SECURITY.md](SECURITY.md).

## Rules that keep the project honest

- **No real names or data.** No real product, client, system or person. No credentials, tokens, private addresses or personal data, in files, issues or screenshots. Use synthetic records and a fixture.
- **No claim without a measurement.** A number in a document must come from a command someone can rerun in this repository. The project does not measure attention, predict conversion or certify accessibility, and no text may say it does.
- **Observation apart from inference.** Mark what was observed, what was inferred and what was not tested. An unexecuted check is untested, not passed.
- **Plain, direct English.** Short sentences. No marketing words.

## Rules the tests enforce

- The skill folder is text only: Markdown, JSON, YAML and the licence. No script, image or executable file. Every link in it goes to a host on the list in [evals/pack.test.mjs](evals/pack.test.mjs). Adding a host means changing that list in the same pull request, so a reviewer sees it.
- There are nine commands, one skill and one version. The version is the same in every manifest. Adding or renaming a command changes the Claude Directory package and needs the maintainer's agreement first.
- Counts quoted in the READMEs, such as scenarios and field cases, must match the files.
- Relative links must resolve.
- The runner opens loopback pages only and never forwards a write. A change that lets a request leave the machine will not be merged.

## Set up and test

You need Node 22.12 or later and npm.

```sh
npm ci --ignore-scripts
node --test evals/logic.test.mjs evals/judge.test.mjs evals/pack.test.mjs
```

Those three files need no browser and finish in a few seconds. They cover manifests, links, the skill text, scoring and packaging. Run them before every pull request.

The browser tests need the Chromium that belongs to the pinned Playwright version. This command downloads it:

```sh
npx playwright install chromium --only-shell
npm test
```

`npm test` runs every test file under [evals/](evals/), including the browser tests, and takes several minutes. To see the runner work first, use `npm run demo`.

## Pull requests

- One change per pull request. Say what you ran and what you did not.
- Add or update a test when behaviour changes. For the runner, write the failing test first.
- Do not edit [CHANGELOG.md](CHANGELOG.md) version headings or bump versions. The maintainer does that at release.
- Pull requests from forks run the tests on a GitHub-hosted runner. A first-time contributor's run may wait for the maintainer's approval.
- By contributing you agree that your contribution is released under the [MIT licence](LICENSE).

Listing sites, awesome lists and directories are handled by the maintainer in person. Please do not submit the project to them on its behalf.
