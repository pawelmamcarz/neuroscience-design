# How first fixes fail

## Fixed on one surface only

**Ask before merge.** Where else does this code path, template or pattern exist? Is the fix shared by default, or does each new surface have to opt in?

## One layer fixed, the other left

**Ask before merge.** Does every layer that computes or enforces this rule agree after the change? When the server refuses, what does the screen show next?

## One state or branch left out

**Ask before merge.** List the states of the record, the account and the input: pending, expired, empty, partial, oversized, reloaded, submitted without script. Which of them did the fix run against?

## Guard that creates a new failure

**Ask before merge.** What does the new guard do after Back, on a failed request, on a second failure, on malformed input and on records in an older state? How does a person get out of it?

## Fix that regresses focus or announcement

**Ask before merge.** After open, close, reload and re-render, where is focus? Does it move only when the person lost it? Is the result announced where the person is, not where the page starts? See [accessibility](accessibility.md).

## Right action at the wrong moment

**Ask before merge.** What else runs before, after and concurrently with the changed step? Does the fix still hold when the order is reversed or the response is late?

## Fix in the code, no effect at run time

**Ask before merge.** Was the failing path reproduced first, then seen to pass, in the real runtime and through the control the person uses? Would the test fail if the fix were removed?

## Test that did not hold the fix

**Ask before merge.** Does the test assert the outcome the person sees, or only that code ran? Does it run where the product runs?

## Behavior fixed, wording still wrong

**Ask before merge.** Read every message on the changed path. Does each one say only what the system knows at that moment? Do mails and pages that state the same rule agree? See [feedback](feedback.md).

## Symptom fixed, cause still upstream

**Ask before merge.** Where does the wrong value come from? After the fix, run the path to the end: what is the next thing that fails?

## Rule set too wide or too narrow

**Ask before merge.** Which cases does the new rule catch that it should not, and miss that it should? Who decided the value, and on what?

## Layout fix checked in one place

**Ask before merge.** Was the change viewed at phone and desktop widths, scrolled to the control it affects, with the overlay present?

## Not counted as failures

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
