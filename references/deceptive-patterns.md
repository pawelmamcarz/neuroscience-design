# Deceptive patterns

Review procedure for manipulative design. Judge the interface and its effect on choice. Do not judge intent. Intent is rarely observable and a pattern can harm without it.

## Procedure

1. Pick one consequential decision: pay, subscribe, consent, share data, cancel, decline.
2. Walk both directions on an isolated fixture or test account. Accept and decline. Join and leave. Never complete a live purchase or cancel a real subscription for a review.
3. For each direction record steps, screens, required inputs, wording, default states and visual weight. Record the first screen where each cost appears and the final total.
4. Compare what the person can know at each step with what the system knows.
5. Match observations to the patterns below. Report the symptom, the evidence, the missing evidence, the fairer alternative and one acceptance check.
6. Rank by harm: money or data taken without informed agreement, then blocked exit, then repeated pressure, then misleading emphasis. Use the skill's severity terms. Report severity and evidence confidence separately.
7. Separate ethics from law, as described at the end. A clean review is valid.

## Evidence

- A screenshot shows wording, default state, relative emphasis and visible price at one moment.
- A screenshot cannot show whether a timer resets, whether stock is real, how often a prompt returns, how many steps follow, what is charged or whether a setting persists.
- For those claims use a recorded walkthrough, a reload or second session, code or configuration, server data, or the receipt. Otherwise state "not verified".
- Name the comparison. "Harder to cancel" needs both paths counted the same way.

## Confirmshaming

The decline option is worded as a negative judgment of the person. Declining then costs more than the choice itself.

**Symptom.** Decline label such as "No thanks, I don't care about saving". Accept is neutral or flattering.

**Evidence.** A screenshot of both labels is sufficient for the wording. It cannot show how often the prompt appears.

**Alternative.** Parallel neutral labels that name the action: "Subscribe" / "Not now".

**Check.** Read each label alone. It describes the action and no trait of the person.

## False urgency and scarcity

A countdown, "only N left" or "N people viewing" pushes a fast decision. It is deceptive when the claim is not tied to a real constraint.

**Symptom.** Timer that restarts on reload or in a new session. Stock or activity message with no data behind it. Deadline with no change after it passes.

**Evidence.** A screenshot shows the claim only. Verify with reload, a second session, the passing of the deadline, or the code and data source. A crawl of about 11K shopping sites reported 1,818 dark pattern instances across 15 types. Prevalence elsewhere is not implied. [Source](https://arxiv.org/abs/1907.07032)

**Alternative.** Show a real deadline with its date and consequence. Show real stock from inventory. Otherwise show nothing.

**Check.** The claim traces to a server value. After expiry the offer actually changes. Reload does not reset it.

## Hidden costs and drip pricing

Mandatory charges appear late, after effort is invested. The first price is not a price the person can pay.

**Symptom.** Fees, taxes, delivery or service charges first appear at the final step. Items or add-ons appear in the cart unrequested.

**Evidence.** Needs the sequence: first displayed price, each step, final total, receipt. One screenshot cannot show when a cost first appeared.

**Alternative.** Show the full mandatory price as early as it is known. Label estimates as estimates and say what will change them.

**Check.** First displayed price plus chosen options equals the charged total. Any difference is itemised before the commit step.

## Obstruction of cancellation

Leaving takes more effort than joining. Extra steps, a different channel, hidden entry points or repeated retention offers stand between the person and exit.

**Symptom.** Sign-up online, cancellation by phone or chat only. Cancel link buried or unlabeled. Several retention screens with the exit as low-emphasis text. No confirmation of the end date.

**Evidence.** Count steps, screens, channels and required inputs for both paths on a test account. A screenshot shows one screen of one path.

**Alternative.** Cancel in the same channel as sign-up, from account settings, with any retention offer optional, not repeated after a decline, and a clear decline. Confirm the result and the date access ends.

**Check.** A person who signed up unaided can find and finish cancellation unaided. The outcome is confirmed in the interface and by message. No further charge follows.

## Preselected consequential options

A default commits the person to cost, data sharing or a recurring obligation they did not choose. Defaults are legitimate for reversible, low-stakes settings.

**Symptom.** Prechecked box for insurance, donation, marketing, data sharing or auto-renewal. Costlier tier selected on arrival.

**Evidence.** A screenshot of the untouched initial state shows the default. Confirm it is the initial state and not a restored earlier choice.

**Alternative.** Leave consequential options unselected. Require an active choice. State the consequence beside the control.

**Check.** A person who changes nothing incurs no added cost, sharing or recurring commitment.

## Forced continuity

A trial or introductory term converts to paid without a clear statement at sign-up and without notice before the charge.

**Symptom.** Payment details required for a "free" trial with the conversion terms unstated or unclear. Renewal terms in small or remote text. No reminder. Cancellation removes access immediately although the period was paid.

**Evidence.** Sign-up screens show disclosure. Reminder, charge and post-cancel access need a time-advanced test account, billing configuration or message logs.

**Alternative.** State the conversion date, amount and how to cancel at sign-up. Send notice before the charge. Keep paid access until the period ends.

**Check.** At sign-up a person can say when and how much they will be charged. The reminder arrives before the charge. Cancelling before the date results in no charge.

## Nagging

The same request returns after the person declined. Persistence replaces persuasion.

**Symptom.** Permission, upgrade, rating or notification prompt reappears each session. No "don't ask again". Dismissal is only "Later".

**Evidence.** Needs repeated sessions or the trigger logic. A single screenshot shows one prompt and no frequency.

**Alternative.** Honor a decline. Offer the feature from a stable place the person can find later. Ask again only on a relevant action by the person.

**Check.** After an explicit decline the prompt does not reappear unprompted across sessions. The setting remains reachable.

## Disguised ads

Paid content looks like navigation, search results, editorial content or a system control.

**Symptom.** Sponsored item styled as an organic result. "Download" or "Continue" button that is an ad. Label missing, low contrast or far from the item.

**Evidence.** A screenshot shows presence, wording and placement of a label. Whether the item is paid needs the markup, ad configuration or disclosure.

**Alternative.** Label paid content adjacent to the item in plain words and in text. Keep ad styling distinct from primary controls.

**Check.** People asked to mark the ads on the screen identify them. The label is exposed to assistive technology.

## Asymmetric accept and decline

One answer is a prominent single action. The other is hidden, delayed, multi-step or styled as disabled.

**Symptom.** "Accept all" as a filled button, "Reject" behind "Manage options" and several toggles. Decline as a faint link or a close icon only.

**Evidence.** A screenshot shows emphasis on that layer. Counting steps for each answer needs the walkthrough.

**Alternative.** Offer both answers on the same layer with comparable size, contrast and effort.

**Check.** Steps and required inputs to decline do not exceed those to accept. Both controls are reachable by keyboard and named for assistive technology.

## Interface interference

Layout, wording or styling steers or misleads: trick questions, double negatives, toggles with unclear state, key terms obscured, an enabled control styled as disabled.

**Symptom.** "Uncheck to not opt out". Toggle with no on/off label. Primary styling on the option that benefits the provider when the person's stated goal is the other.

**Evidence.** A screenshot supports wording and emphasis findings. Whether people misread it needs a comprehension test.

**Alternative.** Positive plain wording. One question per control. Visible state in text. Emphasis that follows the person's task.

**Check.** People asked "what happens if you press this?" answer correctly before pressing. Wrong-choice and reversal rates are tracked with completion. See [instrumentation](instrumentation.md).

## Limits

- Names differ across taxonomies and overlap. One synthesis harmonised ten taxonomies into a three-level ontology. Use a name as a pointer and describe the observed behavior. [Source](https://arxiv.org/abs/2309.09640)
- Persuasion is not manipulation. A true deadline, an honest recommendation and a sensible reversible default are legitimate.
- A pattern found is a hypothesis about harm. Demonstrate it with wrong choices, reversals, complaints or unwanted charges, not with assumed feelings.
- A higher conversion rate is not evidence the design is fair.
- Do not infer intent, emotion or vulnerability of a person from a screen.

## Ethics and law

Keep two statements apart in every report.

- **Design-ethics judgment.** "This makes declining harder than accepting and is likely to produce unintended choices." You can make this from evidence.
- **Possible legal requirement.** "Rules on this may apply." Flag it for qualified review. Do not state that a design is lawful or unlawful.

Rules vary by jurisdiction, sector, audience and date. This is not legal advice. Regulator material is context to route a question:

- US: FTC staff report "Bringing Dark Patterns to Light", September 2022. [Source](https://www.ftc.gov/reports/bringing-dark-patterns-light)
- EU data protection: EDPB Guidelines 03/2022 on deceptive design patterns in social media platform interfaces, version 2.0. [Source](https://www.edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-032022-deceptive-design-patterns-social-media_en)
- EU online platforms: Regulation (EU) 2022/2065, recital 67 describes interface practices that distort or impair autonomous, informed choice. [Source](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32022R2065)

Check current text and local rules before relying on any of them. Accessibility conformance is a separate question. See [accessibility and ethics](accessibility.md).
