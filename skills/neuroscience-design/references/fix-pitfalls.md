# How first fixes fail

A pattern list built from the **Second attempt** lines in the [field cases](../examples/field-cases/README.md). Each group names a way the first fix for a defect fell short and a later change had to finish it.

**Limit.** This comes from a small set of production codebases. It is not a base rate and not a ranking. It does not say how often a first fix fails or which way is most likely. A case appears where its second attempt shows the pattern; a case can sit in more than one group. Use the list to choose pre-merge questions, not as evidence about another product.

Case references give the file and the case number in that file.

## Fixed on one surface only

The fix lands on the form, panel, path or entry point where the defect was reported. The same defect stays on a sibling until someone meets it there.

- [Lost response](../examples/field-cases/lost-response-and-double-submit.md) 1, 6, 7, 9, 12: protection added to some flows, tagged forms, one payment path or one kind of message; the rest stayed open.
- [Data loss](../examples/field-cases/data-loss-and-live-refresh.md) 6, 13: one form guarded, sibling forms found later.
- [Time and stale state](../examples/field-cases/time-and-stale-state.md) 2, 9: a second panel and a missed entry point.
- [Destructive actions](../examples/field-cases/destructive-actions-and-notifications.md) 2: an older panel, still reachable, kept the old behavior.
- [Validation](../examples/field-cases/validation-and-input.md) 10: the sibling form followed later.
- [Lost response](../examples/field-cases/lost-response-and-double-submit.md) 4: a related save action lacked the busy marker until the next change.
- [Error states](../examples/field-cases/error-states-and-recovery.md) 17: the language default reached the pages; hard-coded errors and some list dates kept the old behavior.
- [Sessions and links](../examples/field-cases/sessions-login-and-links.md) 11: the cart link carried the chosen option; the product page still kept it out of its address and shown code.

**Ask before merge.** Where else does this code path, template or pattern exist? Is the fix shared by default, or does each new surface have to opt in?

## One layer fixed, the other left

The defect has a part on the client and a part on the server. The first fix closes one.

- [AI, search and offline](../examples/field-cases/ai-search-and-offline.md) 5: the client fix alone did not cure a cut-off stream; a server change did. Inferred in the case.
- [Time and stale state](../examples/field-cases/time-and-stale-state.md) 1: the server refused the second write, the screen kept the stale list.
- [Time and stale state](../examples/field-cases/time-and-stale-state.md) 7: the form's rule changed; another screen and the server caught up in later changes.
- [Accessibility](../examples/field-cases/accessibility-mobile-and-navigation.md) 17: script corrected the declared page language after load; the page as served still named the wrong one.

**Ask before merge.** Does every layer that computes or enforces this rule agree after the change? When the server refuses, what does the screen show next?

## One state or branch left out

The main path is fixed. A neighbouring state, account type or input still takes the old route.

- [Sessions and links](../examples/field-cases/sessions-login-and-links.md) 1, 2, 4, 7, 10: accounts with an extra login requirement, an expired link, answers to requests sent without credentials, a verified number with no account, an address with query or fragment.
- [Destructive actions](../examples/field-cases/destructive-actions-and-notifications.md) 6: a booking still awaiting approval.
- [AI, search and offline](../examples/field-cases/ai-search-and-offline.md) 2, 4: too-large uploads; a reply already in flight at reset.
- [Lost response](../examples/field-cases/lost-response-and-double-submit.md) 2, 9: a reload of the recovered view; payments without a known reference.
- [Validation](../examples/field-cases/validation-and-input.md) 2, 5, 7, 9: typing still changed the selection; blank input and a truthiness test; the widget-failed-to-load branch returned silently; a partial value labelled like a full one.
- [Truthful feedback](../examples/field-cases/truthful-feedback.md) 13: some controls still enabled in the empty state.
- [Data loss](../examples/field-cases/data-loss-and-live-refresh.md) 1: the newest load still overwrote the field.
- [Accessibility](../examples/field-cases/accessibility-mobile-and-navigation.md) 14, 18: a search submitted without script, inferred in the case; text typed by people, longer than the fixed labels.

**Ask before merge.** List the states of the record, the account and the input: pending, expired, empty, partial, oversized, reloaded, submitted without script. Which of them did the fix run against?

## Guard that creates a new failure

The fix adds a lock, a constraint, a limit or a check. The new mechanism fails on a path nobody tried.

- [Lost response](../examples/field-cases/lost-response-and-double-submit.md) 7: the submit lock survived Back and locked people out.
- [Lost response](../examples/field-cases/lost-response-and-double-submit.md) 5: each failed retry stacked another error card.
- [Lost response](../examples/field-cases/lost-response-and-double-submit.md) 15: the new duplicate check could itself fail on malformed input.
- [Time and stale state](../examples/field-cases/time-and-stale-state.md) 1: a uniqueness rule made re-activating a cancelled booking fail with an unhandled error.
- [Error states](../examples/field-cases/error-states-and-recovery.md) 10: an atomic reservation began counting attempts whose upstream call failed.
- [Truthful feedback](../examples/field-cases/truthful-feedback.md) 11: an earlier workaround on a feed made affected items read as unavailable.

**Ask before merge.** What does the new guard do after Back, on a failed request, on a second failure, on malformed input and on records in an older state? How does a person get out of it?

## Fix that regresses focus or announcement

The fix moves focus, adds a dialog or adds a message. It then moves focus when it should not, drops it, or puts the message where it is missed.

- [Accessibility](../examples/field-cases/accessibility-mobile-and-navigation.md) 4: focus jumped to the close button on every reload while open.
- [Accessibility](../examples/field-cases/accessibility-mobile-and-navigation.md) 5: close ran after the dialog was removed and focus fell to the document.
- [Accessibility](../examples/field-cases/accessibility-mobile-and-navigation.md) 8: a result sentence at the top was missed after scrolling and went stale.
- [Accessibility](../examples/field-cases/accessibility-mobile-and-navigation.md) 10: a later change dropped the attribute that made the result focusable.

**Ask before merge.** After open, close, reload and re-render, where is focus? Does it move only when the person lost it? Is the result announced where the person is, not where the page starts? See [accessibility](accessibility.md).

## Right action at the wrong moment

The fix does the right thing in the wrong order relative to another step.

- [Accessibility](../examples/field-cases/accessibility-mobile-and-navigation.md) 13: stored consent applied after the analytics start-up call.
- [Accessibility](../examples/field-cases/accessibility-mobile-and-navigation.md) 4, 5: an open routine that also runs on reload; a close that runs after removal.
- [Truthful feedback](../examples/field-cases/truthful-feedback.md) 6: mail could still drop after the response returned.
- [AI, search and offline](../examples/field-cases/ai-search-and-offline.md) 4: a reply in flight landed after a reset.

**Ask before merge.** What else runs before, after and concurrently with the changed step? Does the fix still hold when the order is reversed or the response is late?

## Fix in the code, no effect at run time

The change is merged and reads correctly. The behavior does not change, or changes only in the test environment.

- [Destructive actions](../examples/field-cases/destructive-actions-and-notifications.md) 1: a confirmation was added without the block; **Cancel** did not cancel.
- [Truthful feedback](../examples/field-cases/truthful-feedback.md) 3: a notice shipped with a page test and never fired.
- [Lost response](../examples/field-cases/lost-response-and-double-submit.md) 8: the fix passed unit tests and used an option the production runtime does not support.
- [Accessibility](../examples/field-cases/accessibility-mobile-and-navigation.md) 10: the focus call silently did nothing on a non-focusable wrapper.

**Ask before merge.** Was the failing path reproduced first, then seen to pass, in the real runtime and through the control the person uses? Would the test fail if the fix were removed?

## Test that did not hold the fix

A test existed. It covered something next to the behavior, so the defect stayed or returned.

- [Accessibility](../examples/field-cases/accessibility-mobile-and-navigation.md) 10: the fix returned to broken when a follow-up change rebuilt the wrapper; the test covered only the scroll choice.
- [Truthful feedback](../examples/field-cases/truthful-feedback.md) 3: the page test passed while the notice could not appear.
- [Lost response](../examples/field-cases/lost-response-and-double-submit.md) 8: unit tests passed; a fixture in the real runtime came with the second change.

**Ask before merge.** Does the test assert the outcome the person sees, or only that code ran? Does it run where the product runs?

## Behavior fixed, wording still wrong

The mechanism is corrected. The text beside it still overstates, guesses or omits.

- [Truthful feedback](../examples/field-cases/truthful-feedback.md) 1, 6: accepted still read as sent; screen copy changed later than the behavior.
- [Error states](../examples/field-cases/error-states-and-recovery.md) 2, 10: a refusal text guessed one cause of several; the limit hit was not named.
- [Destructive actions](../examples/field-cases/destructive-actions-and-notifications.md) 2: a generic question and a success message without an addressee.
- [Sessions and links](../examples/field-cases/sessions-login-and-links.md) 7: a distinct state shown as a failed login.
- [Validation](../examples/field-cases/validation-and-input.md) 9: one label for a partial and a full value.

**Ask before merge.** Read every message on the changed path. Does each one say only what the system knows at that moment? Do mails and pages that state the same rule agree? See [feedback](feedback.md).

## Symptom fixed, cause still upstream

The first fix filters the bad result. The source that produces it stays, or the next defect was waiting behind the first.

- [Data loss](../examples/field-cases/data-loss-and-live-refresh.md) 1, 2: dropping stale or cancelled responses was not enough; dirty tracking and one save at a time replaced it.
- [Error states](../examples/field-cases/error-states-and-recovery.md) 14: the state came from a cached list, so a stale entry still fired the failing calls.
- [Error states](../examples/field-cases/error-states-and-recovery.md) 11: the first fix exposed a second crash behind it.
- [Accessibility](../examples/field-cases/accessibility-mobile-and-navigation.md) 16: once the frames were allowed to load, their fixed heights were too short for the content.

**Ask before merge.** Where does the wrong value come from? After the fix, run the path to the end: what is the next thing that fails?

## Rule set too wide or too narrow

The fix picks a scope, a limit or a rule. The first choice is off and a later change adjusts it.

- [Lost response](../examples/field-cases/lost-response-and-double-submit.md) 14: fallback stopped after any server error, then narrowed.
- [Destructive actions](../examples/field-cases/destructive-actions-and-notifications.md) 8: state kept on more refusals than intended, then switched off there.
- [Error states](../examples/field-cases/error-states-and-recovery.md) 10: the new limit was still below what a shared network needs.
- [Time and stale state](../examples/field-cases/time-and-stale-state.md) 7: the rule itself changed in a later change.

**Ask before merge.** Which cases does the new rule catch that it should not, and miss that it should? Who decided the value, and on what?

## Layout fix checked in one place

A visual fix is right at the size or spot where it was checked.

- [Accessibility](../examples/field-cases/accessibility-mobile-and-navigation.md) 6: the banner still covered form controls, on desktop too, and scroll padding was not reserved.
- [Accessibility](../examples/field-cases/accessibility-mobile-and-navigation.md) 11: the new phone view used part of the width until nested insets were removed.

**Ask before merge.** Was the change viewed at phone and desktop widths, scrolled to the control it affects, with the overlay present?

## Not counted as failures

Some **Second attempt** lines record sequence, not a failed fix. [Truthful feedback](../examples/field-cases/truthful-feedback.md) 5 says so itself. [Data loss](../examples/field-cases/data-loss-and-live-refresh.md) 10 records a deliberate first scope, and 14 a replaced link with no stated failure. Read the case before citing it under a group.

## Before calling a fix done

- [ ] Reproduce the defect on a fixture before the change. See it fail.
- [ ] Run the same steps after the change, through the control the person uses, in the runtime the product ships on.
- [ ] Search for the same pattern on sibling forms, panels, entry points and older screens. Fix them or list them as open.
- [ ] Check client and server against the same rule. Check what the screen shows when the server refuses.
- [ ] Walk the neighbouring states: pending, expired, empty, partial, oversized, reloaded, returned to by Back.
- [ ] Exercise the new guard itself: second failure, malformed input, older records, a way out.
- [ ] Check focus and announcements after open, close, reload and re-render.
- [ ] Read every message on the path. Remove any claim the system cannot back at that moment.
- [ ] View layout changes at phone and desktop widths with overlays present.
- [ ] Add a test that fails without the fix and asserts the visible outcome. If there is none, say so.
- [ ] Report each check as passed, failed or untested.
