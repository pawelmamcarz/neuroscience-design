# Account recovery

Covers the account holder who has lost the authenticators needed to sign in, from the methods offered to a used recovery code and a notice on another channel. This is not a forgotten password while another factor still works. That is rebinding. This is not a session timeout. Session expiry, re-authentication and sign-in without a memory test stay in [accessibility](../references/accessibility.md). Use fixture accounts only. Never run this on a real account.

## States to design

| What the system knows | What the person sees | What to verify |
| --- | --- | --- |
| Another authenticator still works. | Adding or replacing an authenticator. Not "account recovered". | The path does not issue a recovery code. |
| No authenticator works. | Methods the product's own policy lists. No security question and no puzzle. | A security question fails the run. |
| A saved recovery code is enrolled. | The code is shown once at enrollment. It is stored as a hash. | The code is not shown again after enrollment. A second submit of the same code is rejected. |
| A recovery event completes. | A notice on a channel that did not carry the code. | The fixture outbox holds that notice. |
| An issued code is offered. | At least six decimal digits, and a validity the product states. | The opened guidance gives channel maxima: postal 21 or 30 days, text or voice 10 minutes, email 24 hours. Do not invent a shorter rule. |

## Common failures

- **Knowledge question is the way back in.** Potential critical. The opened guidance forbids knowledge-based authentication and security questions when choosing passwords, and does not list them as a recovery class. Reject the run if one appears.
- **Forgot password labeled as recovery.** Potential high. Another factor still works, or the account is shown as recovered before a new authenticator is bound. Call the first case rebinding. Do not show recovered until the new authenticator is bound.
- **Saved code works twice.** Potential critical. The code is shown again after enrollment, or recovery completes with no notice on a channel other than the one that carried the code. Store it hashed, invalidate it after use, and send an independent notice.

## Probes

Fixture accounts only. The [runner](../scripts/README.md) can submit one local form. A second submit, a second channel and a rebinding path are manual. Mark unexecuted steps.

1. Path A: a second factor still works. Record the words on the screen. Recovery codes must not be issued.
2. Path B: no factor works. List every method offered. Fail the run if a security question or a puzzle appears.
3. Submit one saved code, then submit it again. Count accepts.
4. Count notices to an address that did not receive the code.

## Acceptance checks

- Given a working second factor, when the person continues, then the UI calls it adding or replacing an authenticator and does not issue recovery codes.
- Given no working factor, when methods are listed, then each one is a class the product's policy takes from the four in the opened guidance: saved codes, issued codes, recovery contacts, or repeated identity proofing.
- Given one saved code, when it is submitted twice, then the second submit fails.
- Given a completed recovery, when the outbox is read, then one notice went to a channel that did not carry the code.

## Limits and counterexamples

- This is not a conformance review of NIST SP 800-63B-4, and it is not legal advice. Federal verifier rules are stricter than a private app. The opened HTML does not say the recovery path is as strong as the authenticator it replaces. Do not claim phishing resistance from the screen. [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html).
- Read section 4.2 of that document before treating a combination of methods as required. The AAL2 combination list was not in the HTML slice used here. Do not paraphrase it.
- Re-authentication time limits in the same document are not a rule for every private app. Do not paste them into this flow.
- A saved code of at least 64 bits, stored hashed, is what the opened HTML says. Do not weaken it in the playbook.

## Related

- [Accessibility and ethics](../references/accessibility.md) for session timeout and accessible authentication. 3.3.8 is the sign-in step. This playbook is the lost-authenticator step.
- [Deceptive patterns](../references/deceptive-patterns.md) for obstruction that is not a security control.
- Sibling playbooks: [settings](settings.md) for replacing an authenticator while signed in, [notifications](notifications.md) for the notice on a channel that did not carry the code, [permissions and consent](permissions-and-consent.md) for what a new session may access.
- Field cases, real fixes anonymized: [sessions, login and one-time links](../examples/field-cases/sessions-login-and-links.md). Reuse the checks, not the cases as evidence.
