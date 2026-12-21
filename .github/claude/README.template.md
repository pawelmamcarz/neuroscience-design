# Neuroscience Design

By [Paweł Mamcarz](https://mamcarz.com/en/neuroscience-design/).

Why did a customer tap Pay twice? Follow a task from the first click to a verified result. Neuroscience Design helps designers and developers review a form, compare two flows and turn a finding into an acceptance test. It distinguishes what the interface shows from what a user might think or do.

## Try a review

Select Neuroscience Design in Claude and share a fictional or redacted example. For instance, ask Claude to review this trace.

> Two clicks reach a Save button before a reply arrives. The first design sends two requests and creates two records. The second disables Save while pending and creates one record. Both show Saved. Which design would you ship, and how would you test a lost reply? Use only this trace. Leave the files unchanged.

The pending guard prevents a second click in this example. If the reply is lost, the app still needs a way to check the original attempt before retrying. [Try both versions](https://mamcarz.com/en/neuroscience-design/#demo) in an interactive simulation.

## What is included

This is the Claude Directory distribution of [release {version}](https://github.com/pawelmamcarz/neuroscience-design/releases/tag/v{version}). It includes one skill, nine commands, {count} task guides, reference notes, a scoring rubric and worked examples. Try `/neuroscience-design:audit` for one flow or `/neuroscience-design:compare` for alternatives.

## Privacy and limits

Use synthetic examples or redacted outcomes. Keep passwords, recovery codes and personal records out of the conversation. Claude processes your input under your account settings. The plugin has no publisher-operated service, account or telemetry. No external API key is needed. The development test suite and optional evaluation tools stay in the source repository and are excluded from this distribution.

A review can suggest research questions and checks. It cannot measure attention, predict a conversion gain or certify accessibility. Only treat a test as executed when the evidence shows its result.

[Documentation](https://github.com/pawelmamcarz/neuroscience-design#install) · [Support](https://github.com/pawelmamcarz/neuroscience-design/issues) · [MIT license](LICENSE)

The Claude Directory edition includes a fix and a reusable check for each field case. Follow the links in the case guides for the original context and evidence.
