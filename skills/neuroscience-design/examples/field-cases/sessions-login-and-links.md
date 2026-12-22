# Field cases: Sessions, login and one-time links

> Real fixes, anonymized. Each case is taken from a real change in a working codebase; where a defect was caught before release, the Evidence line says so. Systems, labels, data and wording are generalized so the source cannot be recognized. No number here is a measurement. Use the cases to recognize a defect and to choose a check, not as evidence that a fix works elsewhere.

In most cases the person held, or had just earned, a valid way in, and the interface took it away or hid it: a link spent before they used it, a session cleared by an unrelated response, a successful login that looked failed, a destination dropped on the way. Cases 10 and 11 are the same loss for a link or an address that should have carried state. Read this when reviewing login, one-time codes and links, session expiry and renewal, and where the person lands after signing in.

## Cases

### 1. Opening a one-time login link spent it and replaced the current session without asking

- **System and surface:** back-office panel · landing page of an emailed login link
- **Before:** Loading the link logged the account in and spent it. Staff opening a recipient's link became that account; only a note beside the link warned of it.
- **Cause:** A state change ran on a page load.
- **Fix:** The page load only previews: it names the account, warns of a replaced staff session, and offers **Confirm login** and **Cancel**. Submit spends the link.
- **Second attempt:** Accounts with an extra login requirement still lost the link without logging in. That check now runs first.
- **Evidence:** regression test added with the fix (an existing test, extended). The preview leaves session and link intact; the follow-up has its own test.
- **Severity if unfixed:** high · recipients could be locked out; staff could act under another account.
- **Check to reuse:** Given a staff session and a valid link for another account, when the link is loaded, then both are unchanged.
- **See:** [account recovery](../../patterns/account-recovery.md), [permissions and consent](../../patterns/permissions-and-consent.md), [accessibility and ethics](../../references/accessibility.md)

### 2. Emailed link was spent by a page load; a dead link had no re-send in place

- **System and surface:** online service · sign-in and activation by emailed link
- **Before:** Loading the link spent it. Inferred: mail scanners could spend it first. A dead link led back to the login form with a message to request a new one.
- **Cause:** A page load consumed the token. A dead link offered no re-send in place.
- **Fix:** The page load shows a confirm button; submit spends the link.
- **Second attempt:** Expiry was untouched. A later change lengthened the lifetime, updated the e-mail and page texts stating it, and added **Resend link** to the expired page.
- **Evidence:** regression test added with the fix. A page load does not spend the link; the later change tests re-send.
- **Severity if unfixed:** high · a new customer could fail to activate.
- **Check to reuse:** Given an unused link, when it is loaded twice, then submit still logs in. Given an expired link, when it is loaded, then the page offers a re-send.
- **See:** [account recovery](../../patterns/account-recovery.md), [onboarding](../../patterns/onboarding.md), [empty and error states](../../patterns/empty-and-error-states.md)

### 3. Wrong codes typed by anyone locked the real user out for the day

- **System and surface:** customer portal · one-time-code login with a daily failed-attempt limit
- **Before:** After a fixed number of wrong codes for one phone number, from any browser, verification stopped for that number until the next day. Anyone who knew the number could block its owner.
- **Cause:** The failed-attempt counter was keyed by phone number only.
- **Fix:** The low limit counts per number and browser. A separate, much higher ceiling per number across all browsers still ends distributed guessing.
- **Evidence:** regression test added with the fix. A database-backed test exhausts the limit from one browser, checks that browser is stopped, then logs in from another with the right code.
- **Severity if unfixed:** high · a third party could block a customer from signing in for a day.
- **Check to reuse:** Given the failed-attempt limit reached from browser B for a number, when the owner enters the correct code in browser A, then login succeeds and browser B stays blocked.
- **See:** [account recovery](../../patterns/account-recovery.md), [accessibility and ethics](../../references/accessibility.md)

### 4. A late "unauthorized" answer to a pre-login request cleared the new session

- **System and surface:** B2B workflow tool · just after sign-in and after submitting a form
- **Before:** Requests sent before login came back unauthorized after it completed, and the client logged out. In the second client an expired token after a form submit did the same.
- **Cause:** Every unauthorized answer counted as session expiry. The second client had no token renewal.
- **Fix:** Second client first: one shared renewal and a single replay before logout. This did not cover answers to requests sent without credentials.
- **Second attempt:** A separate change closed the pre-login case: the main client logs out only when the failed request carried a token; the second client skips renewal and logout when it holds none.
- **Evidence:** regression test added with the fix. Tests only assert the handling is present in the source.
- **Severity if unfixed:** high · a save could fail right after sign-in.
- **Check to reuse:** Given a request sent without credentials, when its unauthorized answer arrives after login, then the session stays.
- **See:** [enterprise ERP](../../patterns/enterprise-erp.md), [empty and error states](../../patterns/empty-and-error-states.md), [feedback](../../references/feedback.md)

### 5. Parallel requests each renewed the session; the loser logged the person out

- **System and surface:** B2B portal · any screen sending several requests at once after the access token expires
- **Before:** Inferred from the code, not reproduced: each unauthorized request started its own renewal; the server accepts a renewal credential once, so the losing call cleared the session. Confirmed in the diff: an upload logged out on expiry without retry.
- **Cause:** No shared in-flight renewal. Upload and download had separate paths without retry.
- **Fix:** One shared renewal per tab, serialized across tabs. JSON, upload and download share one retry-once path.
- **Evidence:** regression test added with the fix. Script tests cover parallel requests sharing one renewal, two tabs, upload retry, and that a write failed on the network is not re-sent.
- **Severity if unfixed:** high · a person could be logged out mid-task, losing an upload.
- **Check to reuse:** Given an expired access token and a single-use renewal credential, when three requests fire together, then one renewal is sent, all three complete, and the session remains.
- **See:** [enterprise ERP](../../patterns/enterprise-erp.md), [collaboration](../../patterns/collaboration.md), [feedback](../../references/feedback.md)

### 6. Forced password change left the person in a panel where every request was refused

- **System and surface:** external-user portal · login, mandatory password change, task link
- **Before:** Confirmed from the server response and client code, not in a browser: a person required to change the password landed in the main panel, where every request was refused. A task link opened without a session ended on the portal home after login.
- **Cause:** The client ignored the server's change-password signal and routed by role alone, dropping the destination.
- **Fix:** The requirement is handled at login and on any refused request. The destination is stored, checked as local and allowed for the role, and restored after login.
- **Evidence:** regression test added with the fix. Script tests cover the destination surviving the change.
- **Severity if unfixed:** high · the person could not work until told where to change the password.
- **Check to reuse:** Given an account flagged for a password change and a task link, when the person signs in and changes the password, then that task opens.
- **See:** [account recovery](../../patterns/account-recovery.md), [onboarding](../../patterns/onboarding.md), [empty and error states](../../patterns/empty-and-error-states.md)

### 7. Correct code accepted, but the screen stayed on the login form

- **System and surface:** online ordering tool · login by texted code
- **Before:** The server accepted the code and set the session; the login form stayed, with no error. An earlier text's code got the generic wrong-code message.
- **Cause:** A soft in-app navigation re-rendered the login route and never requested the destination. The server did not tell a replaced code from a typo.
- **Fix:** A full document navigation to the validated destination. Separate messages for a replaced code and a used one.
- **Second attempt:** A verified number linked to no customer account still looked like a failed login. A follow-up names that state.
- **Evidence:** regression test added with the fix. Unit, database and browser login tests.
- **Severity if unfixed:** high · a person with a valid code stayed locked out.
- **Check to reuse:** Given a correct code, when it is submitted, then the browser requests the destination. Given a re-send, when the earlier code is submitted, then the message names the replacement.
- **See:** [forms](../../patterns/forms.md), [feedback](../../references/feedback.md), [account recovery](../../patterns/account-recovery.md)

### 8. Login bounced back to the first step when the profile failed to load

- **System and surface:** online shop · login by email and one-time code, then profile load
- **Before:** When verification succeeded but the profile request failed, the error showed on the code step with the spent code still filled in. On a fresh load with a stored session, a failed profile request led back to the email step.
- **Cause:** Any failure mapped to a pre-login step even though a session token existed.
- **Fix:** A signed-in-but-not-loaded state shows the error and **Retry**, which repeats only the profile request. The code field is cleared after verification.
- **Evidence:** regression test added with the fix. A browser test fails the first profile request, checks the alert, retries, and counts one verification call.
- **Severity if unfixed:** medium · recoverable by reloading or requesting a new code; the screen offered neither.
- **Check to reuse:** Given a verified code and a profile request that fails once, when the person retries, then the account opens with one verification call and no code field.
- **See:** [empty and error states](../../patterns/empty-and-error-states.md), [account recovery](../../patterns/account-recovery.md), [feedback](../../references/feedback.md)

### 9. Third-party login failures ended on a bare framework error page; the return target was lost

- **System and surface:** online shop · customer login through external identity providers, terms step
- **Before:** After declined consent, an expired attempt or an email conflict, the customer saw the framework's built-in, unlocalized error page with no way back. A new account sent from checkout ended on the account page.
- **Cause:** Errors raised in callback endpoints bypass the app's error component. The terms step dropped the return target.
- **Fix:** Callback errors redirect to the login page with a stable code mapped to a localized message. The return target passes through the terms step, validated as local.
- **Evidence:** regression test added with the fix. Tests cover the code mapping; an existing test asserting the lost target was corrected.
- **Severity if unfixed:** medium · recoverable by starting again, losing the checkout context.
- **Check to reuse:** Given a customer sent from checkout to log in, when they decline consent, then the login page shows a localized reason and a later login returns to checkout.
- **See:** [checkout](../../patterns/checkout.md), [empty and error states](../../patterns/empty-and-error-states.md), [permissions and consent](../../patterns/permissions-and-consent.md)

### 10. Language switch dropped the query and fragment, losing the shared state

- **System and surface:** public self-service tool · language switch on pages whose state lives in the address
- **Before:** The switch always linked to the other language's home page.
- **Cause:** The switch target was a fixed home link; path, query and fragment were ignored.
- **Fix:** A central table maps each page to its other-language counterpart.
- **Second attempt:** The counterpart link used the path alone, so a parameterized result or a section still opened as the default page. A follow-up builds it from path, query and live fragment (unavailable during server rendering), with a path-only fallback until the query is available.
- **Evidence:** regression test added with the fix. The route test, extended in the follow-up, asserts query and fragment pass through.
- **Severity if unfixed:** medium · values behind a shared link could be lost on switching; going back recovers them.
- **Check to reuse:** Given a page opened with a query and a fragment, when the language is switched, then the new address keeps both.
- **See:** [search and filtering](../../patterns/search-and-filtering.md), [feedback](../../references/feedback.md)

### 11. Chosen product option was missing from the cart link, the address and the shown code

- **System and surface:** online shop · product page with an option picker, and cart lines
- **Before:** The cart held the right option, but its line link opened the product with the default option selected. On the product page, choosing an option marked its button, while the product code shown and copied stayed that of the base product. The address did not change, so a reload or a shared link lost the choice.
- **Cause:** The choice lived in component state and the cart entry. The link was built from the product alone, and the code was rendered outside the picker.
- **Fix:** The cart link carries the option; the product page could already read it from the address.
- **Second attempt:** That left the product page itself unchanged. A later change writes the choice to the address without adding a history entry, shows and copies the option's own code, and states the selection in a status line.
- **Evidence:** regression test added with the fix. A browser test checks the option in the cart link; the later change adds one for the address, the copied code, and the selection and shown code after a reload.
- **Severity if unfixed:** medium · a person could share or quote the wrong option, or add it from the reopened page.
- **Check to reuse:** Given a non-default option is chosen, when the page is reloaded or reopened from the cart, then the same option is selected and the code shown is its own.
- **See:** [checkout](../../patterns/checkout.md), [cognition](../../references/cognition.md), [feedback](../../references/feedback.md)

## What repeats

- Cases 1, 2: a one-time link was spent by loading its address. Both fixes moved the spend to an explicit submit, and both needed a second change for a path the first left open.
- Cases 4, 5: the client cleared a valid session on an unauthorized answer it should not have trusted. Case 4 needed two changes, one per request wrapper, for two different unauthorized-answer defects.
- Cases 7, 8: the server had accepted the credential, and the screen still showed a pre-login step; in case 8 the spent code was still filled in.
- Cases 6, 9, 10: the place the person was heading for was dropped at an intermediate step: a password change, a terms screen, a language switch.
- Cases 10, 11: a link or an address left out what the person had set. Each first fix covered one part: the matching page without its query and fragment (10), the cart link without the product page (11).
- Cases 2, 7: one generic message covered several distinct states (expired, used, replaced), so the screen could not offer the action that fits. Case 9: several refusals ended on one framework error page.
- Cases 4, 5: the race was never reproduced in a browser. Case 4's tests only pin that the handling exists; case 5's before behavior was derived from the code.
