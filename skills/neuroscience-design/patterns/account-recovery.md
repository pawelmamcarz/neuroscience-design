# Account recovery

Review how someone regains access after losing the required authenticators. If another factor still works, distinguish replacing an authenticator from recovering the account. See [accessibility](../references/accessibility.md) for session expiry and sign-in.

## Evidence boundary

Use only a redacted report from a synthetic fixture. Review state labels, outcome counts and notification status. Never access an account, operate a recovery form, handle any credential or request a screenshot of a secret. If the report contains sensitive values, stop and ask for a sanitized version. A missing result is untested.

## States to design

| What the system knows | What the person sees | What to verify |
| --- | --- | --- |
| Another authenticator still works. | Adding or replacing an authenticator. Not "account recovered". | The path does not issue a recovery code. |
| No authenticator works. | Methods the product's own policy lists. No security question and no puzzle. | A security question fails the run. |
| A saved recovery code is enrolled. | Enrollment includes a one-time display. | The redacted trace reports invalidation after use and a replacement. Storage protection requires separate technical evidence. |
| A recovery event completes. | A notice on a channel that did not carry the code. | The report confirms a notification without disclosing any address. |
| An issued code is offered. | At least six decimal digits, and a validity the product states. | The opened guidance gives channel maxima: postal 21 or 30 days, text or voice 10 minutes, email 24 hours. Do not invent a shorter rule. |

## Common failures

- **Knowledge question is the way back in.** Potential critical. The opened guidance forbids knowledge-based authentication and security questions when choosing passwords, and does not list them as a recovery class. Reject the run if one appears.
- **Forgot password labeled as recovery.** Potential high. Another factor still works, or the account is shown as recovered before a new authenticator is bound. Call the first case rebinding. Do not show recovered until the new authenticator is bound.
- **Reuse accepted.** Potential critical. A redacted fixture report shows a second success for one single-use method. Require invalidation after use and an independent notice. Do not infer either from a success screen.

## Review a redacted trace

Compare the supplied outcomes with the expected states. For example, a fictional trace can contain only these fields.

| Signal | Example outcome |
| --- | --- |
| Another factor available | No |
| Successful uses of the same single-use method | One |
| Reuse outcome | Rejected |
| Replacement issued | Yes |
| Independent notice delivered | Yes |

Record any missing fields as untested. Distinguish the words visible in the interface from the outcomes attested by the fixture. The example is illustrative and cannot establish behavior in another system.

## Acceptance checks

- A working second factor leads to a replacement flow with accurate wording.
- When no factor works, the stated recovery methods match the product's documented policy. Flag knowledge questions and puzzles.
- The report shows a single success, invalidation of the original method, a rejected reuse event and a replacement.
- The report confirms a notice through an independent channel. Record only its status.

## Limits and counterexamples

- This is not a conformance review of NIST SP 800-63B-4, and it is not legal advice. Federal verifier rules are stricter than a private app. The opened HTML does not say the recovery path is as strong as the authenticator it replaces. Do not claim phishing resistance from the screen. [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html).
- The required combination of recovery methods depends on the assurance level and applicable policy. Leave it unverified without supporting evidence from section 4.2.
- Re-authentication time limits in the same document are not a rule for every private app. Do not paste them into this flow.
- A saved code of at least 64 bits, stored hashed, is what the opened HTML says. Do not weaken it in the playbook.

## Related

- [Accessibility and ethics](../references/accessibility.md) for session timeout and accessible authentication. 3.3.8 is the sign-in step. This playbook is the lost-authenticator step.
- [Deceptive patterns](../references/deceptive-patterns.md) for obstruction that is not a security control.
- Sibling playbooks: [settings](settings.md) for replacing an authenticator while signed in, [notifications](notifications.md) for the notice on a channel that did not carry the code, [permissions and consent](permissions-and-consent.md) for what a new session may access.
- Field cases, real fixes anonymized: [sessions, login and one-time links](../examples/field-cases/sessions-login-and-links.md). Reuse the checks, not the cases as evidence.
