# Field cases

Real fixes, anonymized. Each case is one change made in a real codebase: what the person met, the technical cause, what was changed, what the first fix missed and a check to reuse. Most defects reached production; where one was caught before release, the **Evidence** line says so. Systems, labels, data and wording are generalized so the source cannot be recognized.

## How field cases differ from the worked reviews

The [worked reviews](../README.md) one level up are fictional and complete. They show the shape of a report. Field cases are the opposite on both counts.

| | Worked review | Field case |
| --- | --- | --- |
| Source | Invented product and data | A real change, anonymized |
| Scope | One full review of one task | One defect and its fix |
| Use | Report shape | Recognize a defect, choose a check |
| Numbers | Invented, labelled as such | None. No case is a measurement |

A field case does not show that a fix works elsewhere. It does not say how often a defect occurs. It is not a review: no task trace, no strengths, no list of untested states. Evidence is stated per case as a regression test added with the fix, a test added later, or no test. Anything not shown by the change is marked "Inferred:".

## Use a case during a review

1. Find the defect class. Start from the symptom table below or from the index.
2. Read the case. Compare **Before** and **Cause** with the product under review. A similar symptom can have another cause.
3. Lift **Check to reuse**. Rewrite the Given / When / Then for the product's own states and labels.
4. Run it on an isolated fixture. Never exercise a live payment, a live record or another person's account.
5. Report the check as passed, failed or untested. A check that was not run is untested, not passed.
6. If the case has a **Second attempt** line, run the check on the sibling surfaces too. See [how first fixes fail](../../references/fix-pitfalls.md).
7. Take severity from the product under review, not from the case. **Severity if unfixed** is the potential consequence in the source system.

Do not cite a case as evidence in a finding. Cite what was observed on the product.

## Index

| File | Cases | What it covers |
| --- | --- | --- |
| [Lost response and double submit](lost-response-and-double-submit.md) | 15 | No answer treated as nothing happened; one intent sent twice; payment callbacks that never came or did not match. |
| [Error states and recovery](error-states-and-recovery.md) | 18 | Failures shown as success, empty, no session or a wrong cause; no retry, or one that could not work; one bad record breaking a whole view; failures in the wrong language. |
| [Truthful feedback](truthful-feedback.md) | 15 | Confirmations, labels and counts stating what the system did not know or what was no longer true. |
| [Data loss and live refresh](data-loss-and-live-refresh.md) | 14 | Typed values replaced by a reload, a sibling action, a dismissed dialog, a session check or a partial save. |
| [Time and stale state](time-and-stale-state.md) | 13 | Two clocks for "today"; days counted from the wrong moment; pages left open while the record changed; output that outlived its data. |
| [Validation and input](validation-and-input.md) | 13 | Input silently rewritten; rules shown but not enforced; a selected record missing from its list; bot-protection steps with no way forward. |
| [Destructive actions and notifications](destructive-actions-and-notifications.md) | 10 | Confirmations that did not guard; actions fired by Enter or a key; messages to the wrong person, late or not at all. |
| [Sessions, login and links](sessions-login-and-links.md) | 11 | One-time links spent early; valid sessions cleared; accepted logins that looked failed; destinations or choices dropped on the way. |
| [Accessibility, mobile and navigation](accessibility-mobile-and-navigation.md) | 18 | Focus lost or stolen; click-only controls; content or search lost without script; blank entry pages and frames; navigation in the wrong language; overlays, wide layouts and clipped text. |
| [AI, search and offline](ai-search-and-offline.md) | 10 | Streamed replies cut short; late responses over newer ones; queued writes lost or sent under another account. |

## Find a case by symptom

| Symptom | File | Case |
| --- | --- | --- |
| A retry or a double click created a second order, entry or record | [lost response](lost-response-and-double-submit.md) | 1, 13, 15 |
| The error invites a retry, by wording or a re-enabled button, although the request may have arrived | [lost response](lost-response-and-double-submit.md) | 2, 5, 6 |
| Payment was made and the order or balance still reads unpaid | [lost response](lost-response-and-double-submit.md) | 8, 9 |
| The form stays locked after Back or after an uncertain submit | [lost response](lost-response-and-double-submit.md) | 7, 11 |
| A failed load reads as "nothing here" or zero | [error states](error-states-and-recovery.md) | 6, 16 |
| A failed submit hides the filled form | [error states](error-states-and-recovery.md) | 1 |
| The error names the wrong cause: no session, edit conflict, feature off | [error states](error-states-and-recovery.md) | 8, 13, 14 |
| One bad record or unexpected response shape breaks the whole view | [error states](error-states-and-recovery.md) | 11, 12 |
| A field keeps failing to load and offers a retry, because the person lacks permission for its data | [error states](error-states-and-recovery.md) | 18 |
| Text, dates, errors or navigation appear in the wrong language | [error states](error-states-and-recovery.md), [accessibility](accessibility-mobile-and-navigation.md) | 17; 17 |
| The screen says sent, reserved or handed over before that is known | [truthful feedback](truthful-feedback.md) | 1, 6, 7 |
| The screen confirms whatever the server answered | [truthful feedback](truthful-feedback.md) | 4, 5, 8 |
| Missing data shown as a definite "unavailable" | [truthful feedback](truthful-feedback.md) | 11 |
| A refresh or a neighbouring action replaced what was being typed, or took focus from it | [data loss](data-loss-and-live-refresh.md) | 1, 5, 10, 12 |
| Saving one section overwrote or dropped the others | [data loss](data-loss-and-live-refresh.md) | 2, 3, 6 |
| Session expiry, a click outside or a visit elsewhere discarded a draft | [data loss](data-loss-and-live-refresh.md) | 7, 9, 11 |
| Two people got the same slot, or acted on a state that had moved on | [time and stale state](time-and-stale-state.md) | 1, 2, 3 |
| Preview and server disagree about "today" or the hour | [time and stale state](time-and-stale-state.md) | 4, 5, 7 |
| A due date is off because the entry was uploaded later than it was made | [time and stale state](time-and-stale-state.md) | 13 |
| Old results, steps or assets stay on screen after the state changed | [time and stale state](time-and-stale-state.md) | 8, 9, 11, 12 |
| The typed value was changed silently | [validation](validation-and-input.md) | 3, 6 |
| The linked record is missing from the dropdown, and saving could drop or change it | [validation](validation-and-input.md) | 13 |
| A bot-protection step blocks submit with no usable message | [validation](validation-and-input.md) | 4, 7 |
| Enter in a field submitted the form or fired another action | [validation](validation-and-input.md), [destructive actions](destructive-actions-and-notifications.md) | 11; 3 |
| **Cancel** in a confirmation did not stop the action | [destructive actions](destructive-actions-and-notifications.md) | 1 |
| A message went to the wrong person, or a scheduled one did not go | [destructive actions](destructive-actions-and-notifications.md) | 2, 9 |
| The login link was already used when the person opened it | [sessions and links](sessions-login-and-links.md) | 1, 2 |
| The person was logged out while the session was valid | [sessions and links](sessions-login-and-links.md) | 4, 5 |
| A link, a reload or a language switch opens the default instead of what was chosen | [sessions and links](sessions-login-and-links.md) | 10, 11 |
| Focus is lost or jumps after a dialog closes or a region reloads | [accessibility](accessibility-mobile-and-navigation.md) | 4, 5, 9 |
| A fixed banner or a wide layout hides controls on a phone | [accessibility](accessibility-mobile-and-navigation.md) | 6, 7, 11 |
| Content stays invisible or the header breaks when a script assumption fails | [accessibility](accessibility-mobile-and-navigation.md) | 1, 2 |
| Search does nothing before the script loads or when scripts are blocked | [accessibility](accessibility-mobile-and-navigation.md) | 14 |
| The bare site address or an embedded frame is blank although the content works at its own address | [accessibility](accessibility-mobile-and-navigation.md) | 15, 16 |
| Long labels or typed text run out of their card or are cut off | [accessibility](accessibility-mobile-and-navigation.md) | 18 |
| A streamed answer stops early and looks finished | [AI, search and offline](ai-search-and-offline.md) | 5 |
| An older response replaced a newer one | [AI, search and offline](ai-search-and-offline.md) | 4, 6, 8 |
| Queued offline work was lost or sent under another account | [AI, search and offline](ai-search-and-offline.md) | 1, 2 |

## Anonymization rules applied

- No product, company, client, brand, person or domain names. No addresses of sites or repositories.
- No commit identifiers, file names, function names or code. No copy quoted from the product. No real data values, prices or dates of changes.
- The domain is generalized to a neutral kind of system: booking system, online shop, back-office panel, external-user portal, web panel, mobile app, field app, dashboard, reporting tool, public form, marketing site and similar. The specific trade or goods is not named. Nouns are neutral: order, booking, record, job, item, message.
- Details are not combined in a way that would identify a system. No case says which other cases share its source.
- Interface labels are paraphrased in English and set in bold, as in **Save** or **Resend**. Never the original wording or language.
- Outside vendors are named by kind: payment provider, message gateway, bot-protection widget, AI model.

## Truthfulness rules applied

- Each case states only what the change supports. **Before** is the behavior the code produced. Anything else is marked "Inferred:".
- No invented numbers, thresholds, user counts or measured outcomes. No claim that people were harmed or that a rate changed. Consequences are worded as possible.
- The **Evidence** line is not upgraded. A test added later is not reported as added with the fix. No test is reported as no test.
- No study citations. Links go only to files in this repository, at file level.

## Contribute a field case

Open a pull request that adds one case to the fitting file, or a new file for a new defect class. The same rules apply.

- Take the case from a real change. If the defect was caught before release, say so in **Evidence**. Do not reconstruct one from memory of a symptom alone.
- Apply every anonymization rule above before the text leaves your machine. If a reader who knows the product could recognize it, generalize further or leave the case out.
- Use the case fields unchanged and in this order: **System and surface**, **Before**, **Cause**, **Fix**, **Second attempt**, **Evidence**, **Severity if unfixed**, **Check to reuse**, **See**.
- Include **Second attempt** only if the first fix failed, was partial or caused a new defect. Say what it missed and what closed it.
- Severity follows step 5 of [the skill](../../SKILL.md): critical, high, medium or low, with one clause on the potential consequence.
- **Check to reuse** is one or two Given / When / Then scenarios, each of which can fail.
- Keep a case short and in terse imperative English. No marketing words.
- Number the case after the last one in its file. Update **What repeats** only with a pattern that names case numbers. Add no general law and no threshold.
- Update the index count and, where it helps, the symptom table in this file.
- Link to [patterns](../../patterns/forms.md) and [references](../../references/feedback.md) at file level with relative paths.
