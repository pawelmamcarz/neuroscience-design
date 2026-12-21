# Field cases: Sessions, login and one-time links

Anonymized examples. These are checks to reuse, not evidence about another product.
[Full cases and evidence](https://github.com/pawelmamcarz/neuroscience-design/blob/v2.4.0/skills/neuroscience-design/examples/field-cases/sessions-login-and-links.md)

### 1. Opening a one-time login link spent it and replaced the current session without asking

- **Fix:** The page load only previews: it names the account, warns of a replaced staff session, and offers **Confirm login** and **Cancel**. Submit spends the link.
- **Check to reuse:** Given a staff session and a valid link for another account, when the link is loaded, then both are unchanged.

### 2. Emailed link was spent by a page load; a dead link had no re-send in place

- **Fix:** The page load shows a confirm button; submit spends the link.
- **Check to reuse:** Given an unused link, when it is loaded twice, then submit still logs in. Given an expired link, when it is loaded, then the page offers a re-send.

### 3. Wrong codes typed by anyone locked the real user out for the day

- **Fix:** The low limit counts per number and browser. A separate, much higher ceiling per number across all browsers still ends distributed guessing.
- **Check to reuse:** Given the failed-attempt limit reached from browser B for a number, when the owner enters the correct code in browser A, then login succeeds and browser B stays blocked.

### 4. A late "unauthorized" answer to a pre-login request cleared the new session

- **Fix:** Second client first: one shared renewal and a single replay before logout. This did not cover answers to requests sent without credentials.
- **Check to reuse:** Given a request sent without credentials, when its unauthorized answer arrives after login, then the session stays.

### 5. Parallel requests each renewed the session; the loser logged the person out

- **Fix:** One shared renewal per tab, serialized across tabs. JSON, upload and download share one retry-once path.
- **Check to reuse:** Given an expired access token and a single-use renewal credential, when three requests fire together, then one renewal is sent, all three complete, and the session remains.

### 6. Forced password change left the person in a panel where every request was refused

- **Fix:** The requirement is handled at login and on any refused request. The destination is stored, checked as local and allowed for the role, and restored after login.
- **Check to reuse:** Given an account flagged for a password change and a task link, when the person signs in and changes the password, then that task opens.

### 7. Correct code accepted, but the screen stayed on the login form

- **Fix:** A full document navigation to the validated destination. Separate messages for a replaced code and a used one.
- **Check to reuse:** Given a correct code, when it is submitted, then the browser requests the destination. Given a re-send, when the earlier code is submitted, then the message names the replacement.

### 8. Login bounced back to the first step when the profile failed to load

- **Fix:** A signed-in-but-not-loaded state shows the error and **Retry**, which repeats only the profile request. The code field is cleared after verification.
- **Check to reuse:** Given a verified code and a profile request that fails once, when the person retries, then the account opens with one verification call and no code field.

### 9. Third-party login failures ended on a bare framework error page; the return target was lost

- **Fix:** Callback errors redirect to the login page with a stable code mapped to a localized message. The return target passes through the terms step, validated as local.
- **Check to reuse:** Given a customer sent from checkout to log in, when they decline consent, then the login page shows a localized reason and a later login returns to checkout.

### 10. Language switch dropped the query and fragment, losing the shared state

- **Fix:** A central table maps each page to its other-language counterpart.
- **Check to reuse:** Given a page opened with a query and a fragment, when the language is switched, then the new address keeps both.
