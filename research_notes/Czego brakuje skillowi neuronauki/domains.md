# Product domains missing from the neuroscience-design skill

Scope: pattern playbooks a coding agent can run, same shape as the existing files (states, failures, probes, acceptance checks, limits). Today is 2026-12-16. Existing playbooks are not recommended again: checkout, forms, wizards, onboarding, settings, permissions and consent, search and filtering, data tables, dashboards, enterprise ERP, notifications, empty and error states, offline and sync, mobile, AI interfaces, voice and conversational. Accessibility, deceptive patterns, and human–AI interaction references already exist.

The skill should refuse to claim, for every domain below: a diagnosis or a population effect from a screen; WCAG, NIST, FDA, IEC, ISO, or HIG conformance; clinical, industrial, or driving safety; that a fixture passing proves a person understood the outcome; legal compliance. Healthcare and safety-critical text is not a substitute for domain regulation or clinical validation.

## Which domains have enough evidence for a new playbook?

### Takeaway

Add six playbooks, in this order: realtime collaboration, account recovery, clinical medication records, bidirectional text and locale, visionOS spatial UI, then decision charts. The first three come before the rest because agents already ship the first two state machines incorrectly, and the third is the only candidate with a 2025 review that ties interface themes to medication harm. Five other attractive domains should not get a file.

### Cited Findings

- Apple’s collaboration HIG tells products to state who can access content and whether they can edit or add people, to show a Collaboration button as soon as sharing starts, to avoid stuffing the popover, and to post change, membership, and mention events with a universal link. The visionOS note says screen sharing of a Shared Space window pauses when one person moves the app to a Full Space. Changelog: visionOS guidance 21 June 2023, artwork 5 December 2023, page new 14 September 2022. — [Apple HIG, Collaboration and sharing](https://developer.apple.com/design/human-interface-guidelines/collaboration-and-sharing)
- NIST SP 800-63B-4 HTML, opened 16 December 2026, prohibits prompting knowledge-based authentication or security questions when choosing passwords. It defines account recovery as losing the authenticators needed for a desired AAL, says a forgotten password while another authenticator still works is rebinding rather than recovery, lists four recovery classes (saved codes, issued codes, recovery contacts, repeated identity proofing), requires a saved code to contain at least 64 bits, be stored hashed, and be invalidated after use, and says a recovery event always causes one or more notifications. Issued codes are at least six decimal digits, with channel-specific maximum validity (postal 21 or 30 days, text or voice 10 minutes, email 24 hours). AAL reauthentication ceilings in the same HTML: AAL2 overall timeout should be no more than 24 hours and inactivity should be no more than 1 hour; AAL3 overall timeout shall be no more than 12 hours. Syncable authenticators shall not be used at AAL3. — [NIST SP 800-63B-4 HTML](https://pages.nist.gov/800-63-4/sp800-63b.html)
- A 6 January 2025 systematic review of EHR design, usability, and medication safety included 32 studies (searches through 8 October 2024) in secondary, tertiary, or quaternary care, with healthcare providers, excluding simulations and patient-held records. Themes were searchability, automation, customisation, data entry, workflow, user guidance, and interoperability. The abstract says systems that prioritised those themes were associated with higher reported usability and medication safety, and the reverse when they were overlooked. The background says poorly designed EHRs have been implicated in user errors including overdoses, and that information overload from poor data display and excessive alerting has been linked with higher cognitive load and higher error rates. The opened text is a narrative synthesis, not a pooled risk ratio. — [Cahill, Cleary, and Cullinan, BMC Health Services Research, 2025](https://link.springer.com/article/10.1186/s12913-024-12060-2)
- Apple’s right-to-left HIG says to mirror alignment and directional controls, to align a paragraph of three or more lines to its language rather than the interface direction, not to reverse digits inside one number, to reverse the order of numerals on a progress or rating control, to flip Back and next with reading order, and not to flip photographs, logos, clocks, or controls that point to a real direction. — [Apple HIG, Right to left](https://developer.apple.com/design/human-interface-guidelines/right-to-left.md)
- W3C internationalization guidance says mixed-direction phrases break when an opposite-direction phrase is not isolated, including phrases that start or end with neutrals, start with a number, or are followed by a number. The default fix is to tightly wrap every opposite-direction phrase with `dir`, or `dir=auto` / `bdi` when the direction is known only at runtime. `dir=auto` uses the first strong character. Markup is preferred to invisible isolates. Greater-than and parentheses mirror with the base direction. — [W3C, Inline markup and bidirectional text in HTML](https://www.w3.org/International/articles/inline-bidi-markup/)
- Apple’s visionOS HIG says the primary input is looking at an object and then an indirect gesture such as a tap, not look alone. Comfort rules: keep content in the field of view relative to the head, avoid motion that is overwhelming, too fast, or without a stationary frame of reference, support indirect gestures with hands at rest, and do not hold direct gestures far away for long. Prefer the minimum immersion; use windows for ordinary UI. The device should not be used while operating a vehicle or heavy machinery, or while moving near streets, stairs, or balconies, and is for ages 13 and older. Page new 21 June 2023; user-guide link 2 February 2024. — [Apple HIG, Designing for visionOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-visionos.md)
- The skill’s dashboard playbook already requires a text cue besides color, a source timestamp, stable selection by record identity, and not treating a silent feed as all-clear. It does not cover a second editor, an authenticator-loss flow, a medication order, bidirectional embedding, gaze-plus-pinch, or a chart whose axis scale changes the judged effect. — [patterns/dashboards.md](../../skills/neuroscience-design/patterns/dashboards.md), [references/accessibility.md](../../skills/neuroscience-design/references/accessibility.md)

### Inferences

- Rank: (1) realtime collaboration and shared editing, (2) identity and account recovery beyond the timeout note, (3) health records limited to medication-order UI, (4) internationalization and bidirectional text, (5) spatial computing limited to visionOS windowed UI, (6) data visualization for a decision only as a short file, and only for the failure modes already named in accessibility plus an explicit uncertainty limit. Stop at six. A seventh file would be duplicate weight.
- Why the top three come first: collaboration is a state machine agents currently collapse into “last write wins” or into offline sync, and the opened HIG names the states. Recovery is a different flow from sign-in and from session timeout, and the normative text was final in 2025. Clinical UI is next because the harm cited in the review is dose and alert error, which forms, tables, and dashboards do not name, and because a wrong playbook there is worse than a wrong chart. Locale and visionOS are well documented but lower stakes for the products agents usually ship. Charts are last because the decision-science review was not opened in full.
- Who the user is, per playbook, is stated in the next section. Do not write one persona for all six.

### Gaps

- No opened 2020–2026 CSCW or UIST experiment on conflict awareness. Paywalled ACM records were not used. Collaboration failures below are from the HIG, not from a measured conflict rate.
- The AAL2 recovery combination list (two codes from different methods, or one code plus a remaining single factor, or repeated proofing) appeared in search extracts of the PDF, not in the HTML slice that was opened. Do not quote that list as verified from this pass.
- Material Design motion pages returned a title only. They are not evidence for a domain playbook.
- Franconeri, Padilla, Shah, Zacks, and Hullman, *Psychological Science in the Public Interest*, 2021, DOI 10.1177/15291006211051956, did not open (PDF redirect failed). Chart guidance stays narrower than that review.

## For each recommended playbook, what are the failure modes, the probe, the transfer limit, and the opened source?

### Takeaway

Each file should name the user, three failures, one fixture probe, one acceptance check, and a transfer limit. The agent must not run these probes on live documents, real accounts, or real patients.

### Cited Findings

- Collaboration and sharing, opened HIG, as cited above. Share sheet versus “send a copy,” permission summary, Collaboration button, event link, and Full Space pause are the operational states. — [Apple HIG, Collaboration and sharing](https://developer.apple.com/design/human-interface-guidelines/collaboration-and-sharing)
- Account recovery, opened NIST HTML, as cited above. Security questions are forbidden at password choice. Recovery is not rebinding. Saved codes are single-use and hashed. A recovery event notifies the subscriber. — [NIST SP 800-63B-4 HTML](https://pages.nist.gov/800-63-4/sp800-63b.html)
- The skill already covers session expiry, re-authentication, and sign-in without a memory or puzzle test (WCAG 2.2 criteria 2.2.1, 2.2.5, 3.3.8). It does not cover loss of every authenticator. — [references/accessibility.md](../../skills/neuroscience-design/references/accessibility.md), [W3C, What’s new in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/)
- EHR review, opened abstract and background, as cited above. Seven design themes. Narrative association only. Setting is hospital care, not a patient app. — [Cahill et al., 2025](https://link.springer.com/article/10.1186/s12913-024-12060-2)
- Right-to-left HIG and W3C inline bidi article, opened, as cited above. — [Apple HIG, Right to left](https://developer.apple.com/design/human-interface-guidelines/right-to-left.md), [W3C inline bidi](https://www.w3.org/International/articles/inline-bidi-markup/)
- visionOS HIG, opened, as cited above. Look plus gesture. Comfort and minimum immersion. Safety note. — [Apple HIG, Designing for visionOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-visionos.md)
- Dashboards already forbid color-only exceptions and hidden unit or timezone scope. Accessibility already requires a non-color cue for chart series (WCAG 1.4.1). — [patterns/dashboards.md](../../skills/neuroscience-design/patterns/dashboards.md), [references/accessibility.md](../../skills/neuroscience-design/references/accessibility.md)

### Inferences

Playbook shape for the writer. User, then three failures, then probe, acceptance, transfer limit, opened source. Severity words match the skill: critical means irreversible loss or a duplicate consequential action.

**1. Realtime collaboration and shared editing**

- User: two or more people editing one object, often mixed expertise, pointer and keyboard, concurrent or briefly offline. Stakes are high when the object is a contract, a design, or a record someone else will act on. Not the single-user offline queue in `offline-and-sync`.
- Failures: (1) The permission sentence does not match the fixture access list, so a person believes they invited an editor and sent a copy, or the reverse. (2) A concurrent edit to the same field disappears with no statement of whose value remains and no preserved copy of the lost text. (3) On visionOS, one person enters a Full Space and the others’ shared view pauses with no statement that the stream stopped.
- Probe: two fixture users, one synthetic document, no live iCloud or vendor. Edit different fields, then the same field. Drop one client’s response after a write. Compare the permission sentence to the fixture access list. Set a fixture flag that stands in for Full Space and record what the other client is told. Count stored versions.
- Acceptance: different fields both remain; the same field keeps one value, names that outcome, and still shows the other person’s text as not applied; a lost response is “unknown,” not “saved”; the permission sentence matches the access list before send.
- Transfer limit: the HIG specifies system chrome and honesty of sharing state. It does not specify CRDTs, operational transformation, or a safe merge for a given data type. Do not claim the document converged because the algorithm is named.
- Opened source: [Apple HIG, Collaboration and sharing](https://developer.apple.com/design/human-interface-guidelines/collaboration-and-sharing).

**2. Identity and account recovery**

- User: the account holder who has lost the authenticator, often novice at this flow, stressed, keyboard, sometimes a second device. Stakes are account takeover and lockout. Distinct from a session timeout.
- Failures: (1) Knowledge questions or a puzzle are still the way back in, which the opened HTML forbids at password choice and does not list as a recovery class. (2) The product labels “forgot password” as recovery even when another factor still works, or it shows the account as recovered before a new authenticator is bound. (3) A saved code works twice, is shown again after enrollment, or a recovery completes with no notification on a channel other than the one that carried the code.
- Probe: fixture accounts only. Never a real account. Path A, a second factor still works: record that the UI calls it adding or replacing an authenticator, not recovery. Path B, no factor works: record every method offered. Reject the run if a security question appears. Use one saved code, submit it again, count accepts. Count notifications to an address that did not receive the code.
- Acceptance: path A does not issue recovery codes; path B offers only the methods the product’s own policy lists from the four NIST classes and sends an independent notice; the used saved code fails on the second submit.
- Transfer limit: this is not a conformance review of SP 800-63B-4. Federal verifier rules are stricter than a private app. The opened HTML does not say the recovery path is as strong as the authenticator it replaces. Do not claim phishing resistance from the screen. Not legal advice.
- Opened source: [NIST SP 800-63B-4 HTML](https://pages.nist.gov/800-63-4/sp800-63b.html).

**3. Medication-order UI in a clinical record**

- User: a clinician in hospital care, expert at the task, repeated entry, keyboard and pointer, high stakes. Not a patient using a portal. Not an industrial operator.
- Failures, taken from the review’s themes and background, not from a single effect size: (1) Excessive or undifferentiated alerts, which the background links to overload and error. (2) Data entry and search that make the drug, dose, unit, or patient hard to find, which the review places under searchability and data entry. (3) Automation or a default that fills an order the clinician cannot see was machine-filled, which the review places under automation and user guidance.
- Probe: synthetic patients only, two with similar names, a fixture order log. Place one target order among routine rows. Fire a burst of alerts and record whether the dose-related alert is distinguishable as text. Prefill a unit (mg versus mcg) and record whether the field shows that it was prefilled and requires a confirm. Submit the same order twice. Count log rows. Never use a live record.
- Acceptance: the commit line shows patient, drug, dose, unit, and route in text; a second submit does not add a second order; a prefilled unit is labeled as prefilled; alert text, not color alone, marks the one that can change a dose.
- Transfer limit: the review is narrative, hospital-provider, and not a patient app. It is not ISO 9241 certification, not IEC 62366, not an FDA human-factors file, and not proof that a theme lowers overdose rates. The skill must say it does not replace domain regulation or clinical validation. Case reports of overdoses cited by the review were not opened here.
- Opened source: [Cahill et al., 2025](https://link.springer.com/article/10.1186/s12913-024-12060-2).

**4. Internationalization and bidirectional text**

- User: a person reading or typing Arabic, Hebrew, or a mix with Latin text and numbers. Expertise varies. Keyboard and pointer. Stakes rise when the string is an amount, a phone number, a dose, or a back control.
- Failures: (1) Digits inside one number are reversed, or a phone number or count jumps to the wrong side of a name because the opposite-direction phrase was not isolated. (2) A paragraph is aligned to the interface rather than to its own language, or a list mixes alignments. (3) Back, next, and progress flip the wrong way, or a photo, logo, clock, or physical-direction control is mirrored.
- Probe: fixture locale `ar` and `he`, plus an LTR UI with injected RTL names. Strings: a paragraph of each language, a name followed by a count, a phone number, a rating, a back control, a clock icon, a photo. Record visual order, not only the Unicode storage order. Include one string that starts with a digit under `dir=auto`.
- Acceptance: digits inside the phone number stay in storage order; the count stays on the correct side of the name; Back points with the reading direction; the clock and photo do not flip; an English paragraph of three or more lines stays left-aligned inside an RTL layout.
- Transfer limit: Apple’s rules are for its platforms’ mirrored layouts. The W3C article is HTML inline text, not a full locale model. Do not treat one screenshot as proof for dates, currencies, or plural rules. `dir=auto` mis-detects when the first strong character is not the language of the phrase.
- Opened sources: [Apple HIG, Right to left](https://developer.apple.com/design/human-interface-guidelines/right-to-left.md), [W3C inline bidi](https://www.w3.org/International/articles/inline-bidi-markup/).

**5. Spatial computing, visionOS windowed UI only**

- User: a person wearing Vision Pro, often new to gaze-plus-pinch even if expert at the task, indirect gesture, comfort and physical-safety stakes. Not a phone user with a large canvas.
- Failures: (1) A control activates on look alone, with no confirming gesture. (2) Primary content sits where the person must turn their head, or motion plays with no stationary reference and no reduced-motion path. (3) The app opens in a fully immersive space for an ordinary task, or asks the wearer to hold a hand out to a distant control for a long time.
- Probe: the browser runner cannot wear the device. Mark a device pass unexecuted. On a layout fixture, record whether each primary control has a separate confirm from hover or look, whether the default presentation is a window, and whether reduced motion removes the moving scene while the state remains in text. Repeat the safety line if the product encourages walking or use in a vehicle.
- Acceptance: look or hover does not commit; commit requires the documented gesture or an accessibility alternative; the ordinary task starts in a window; reduced motion leaves the task readable.
- Transfer limit: the opened page is platform guidance from 2023–2024, not an incident series and not a comfort study. A screenshot cannot show vergence demand, sickness, or Fit. Do not claim the layout is safe. The HIG already forbids use while driving or near stairs and streets; the skill must repeat that and not design around it.
- Opened source: [Apple HIG, Designing for visionOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-visionos.md).

**6. Data visualization for a decision, short file, after the five above**

- User: a person judging a difference or a trend in order to act, not an operator scanning a live dashboard. Graphical literacy varies. Stakes depend on the decision. Pointer, sometimes keyboard.
- Failures the skill can already probe without the unread 2021 review: (1) Series or thresholds differ by color only, already a WCAG 1.4.1 check. (2) The unit, zero, or time range is off the graphic, already a dashboard “hidden scope” failure. (3) A truncated axis or a dual axis is drawn with no text statement of the scale, so the picture and the numbers can disagree. The third item is a known risk in the unread Franconeri review. Do not cite a specific experiment from that paper in the playbook until someone opens it.
- Probe: one fixture series, two encodings. Remove color. Record whether the series is still named. State the axis minimum in text next to the chart. Ask what changed if the minimum moves from zero to near the data. Record the answer. This is a comprehension check, not a proof of the 2021 effect sizes.
- Acceptance: with color removed, each series has a text or pattern label; the axis minimum and unit are visible without a tooltip; the playbook does not tell the agent that “start at zero” is always correct.
- Transfer limit: do not turn this into a general dashboard file. Do not claim a bar-versus-line law. If the Franconeri PDF cannot be opened, keep the file to the three checks above.
- Opened sources for the checks that are safe to write now: [references/accessibility.md](../../skills/neuroscience-design/references/accessibility.md), [patterns/dashboards.md](../../skills/neuroscience-design/patterns/dashboards.md). The decision-science review was not opened.

### Gaps

- No opened measurement of how often collaborative conflicts occur in 2020–2026 products.
- NIST HTML slice did not include the AAL-specific recovery procedure paragraphs. The playbook should point at section 4.2 and tell the agent to read it, not paraphrase the unread paragraphs as requirements.
- Cahill discussion section (whether any included study measured patient health outcomes) was not in the opened window. Do not add that sentence as a finding.
- No opened source for a chart acceptance threshold such as a maximum axis truncation.

## Which domains should not get a playbook?

### Takeaway

Do not add messaging, feeds, creator tools, developer tools, learning products, industrial HMI, automotive and wearables, maps, calendars, or file version history. They are either already covered, or the evidence that would make a coding-agent probe was not opened and does not transfer.

### Cited Findings

- Notifications already separate handed-off, delivered, and seen, and already cover a message that lands on the wrong object. Dashboards already cover a live exception list, alarm salience, stale data, and wrong-row actions. Offline sync already covers conflict, retry, and unknown writes. Data tables already cover undo of a cell. Enterprise ERP already covers expert repeated entry. — [patterns/notifications.md](../../skills/neuroscience-design/patterns/notifications.md), [patterns/dashboards.md](../../skills/neuroscience-design/patterns/dashboards.md), [patterns/offline-and-sync.md](../../skills/neuroscience-design/patterns/offline-and-sync.md), [patterns/data-tables.md](../../skills/neuroscience-design/patterns/data-tables.md), [patterns/enterprise-erp.md](../../skills/neuroscience-design/patterns/enterprise-erp.md)
- Accessibility already requires a single-pointer alternative to dragging (WCAG 2.2 success criterion 2.5.7), which is the part of map interaction a web agent can check. — [W3C, What’s new in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/), [references/accessibility.md](../../skills/neuroscience-design/references/accessibility.md)
- COGA, opened as the current TR, is still the Working Group Note of 29 April 2021. It is supplemental to WCAG, not a conformance standard. Its objectives already match onboarding, forms, and wizards: clear purpose, findable controls, short text, error recovery, focus, memory, help, and personalization. The note says memory barriers include passwords and that voice menus must not depend on remembering a digit. — [W3C COGA, Making Content Usable](https://www.w3.org/TR/coga-usable/)
- The skill’s voice playbook and COGA objective 6 already cover voice menus that depend on memory. A learning-product file would restate that. — [W3C COGA](https://www.w3.org/TR/coga-usable/)
- EEMUA Publication 191 4th edition (November 2024) and ISA-18.2 / IEC 62682 were not opened. Vendor and symposium pages in search describe alarm-flood counts. Those counts were not verified from the guide. The skill must not copy them into a SaaS dashboard.
- NHTSA’s visual-manual driver distraction guidelines were not opened as a full document. Search extracts describe a voluntary Phase 1 guideline from 2013 with a 2-second glance and a 12-second total eyes-off-road criterion. That is a classic, and it needs an instrumented drive, which the agent’s fixture runner does not do.

### Inferences

Do not add these ten:

- Messaging and presence. Read receipts, typing, and “delivered versus seen” are already the notification honesty rules. Presence dots belong in the collaboration file as “who is here,” not a second playbook.
- Feeds and infinite scroll. Position loss and unreachable footers are real complaints, but no 2020–2026 primary study was opened. The testable parts are back-restoration and keyboard reach, which search, mobile, and empty states can hold as a paragraph. A file would mostly repeat deceptive endless consumption without a new probe.
- Creator and design tools. Direct manipulation, history, and non-destructive edit are tool-specific. No opened UIST result transfers to a generic playbook. Shared editing goes in collaboration. Generated edits go in the existing AI playbook.
- Developer tools and IDEs. The user is an expert doing repeated symbolic entry, which is the ERP playbook’s counterexample, plus search and tables. No opened failure corpus transfers to a customer-facing product.
- Learning products. COGA and the onboarding and wizard playbooks already say to keep steps visible, avoid memory tests, and test with the people affected. A “learning science” file would overclaim transfer from instructional studies that were not opened.
- Safety-critical and industrial HMI. Dashboards and notifications already forbid undifferentiated alarms and stale-as-current. The quantitative alarm rules live in EEMUA 191 and IEC 62682, which were not opened and do not transfer to ordinary web apps. The skill should refuse the domain in one limit paragraph on the dashboard file, not grow a playbook agents will treat as a safety case.
- Automotive and wearables. Glance criteria need a driving study. Wearable glanceability overlaps mobile and notifications. Combining them would mix a driver, a wrist glance, and a desk user.
- Maps and spatial navigation. The web-checkable piece is the dragging alternative already in WCAG 2.5.7. Turn-by-turn evidence was not opened. In-vehicle map entry is the automotive refusal, not a maps playbook.
- Calendar and scheduling. No scheduling study was opened. Ambiguous numeric dates and time zones are locale failures and belong as cases inside the bidirectional and locale playbook, not as a separate product file.
- File management and version history. Single-user version restore is offline sync plus undo. A second editor’s version list belongs in collaboration. A third file would repeat both.

### Gaps

- Infinite-scroll accessibility notes from web.dev and WordPress were seen only as search extracts, not opened. That absence is why feeds stay off the add list, not a finding that the problem is small.
- No opened primary source on calendar timezone incidents. The skip is for lack of an opened source, not a claim that timezone bugs are rare.
- Industrial alarm numbers in search snippets conflict across secondary pages and were not checked against EEMUA 191. Do not publish a rate.

## What changed in Apple HIG, Material, and WCAG-related cognitive guidance from 2023 through December 2026 that the skill has not absorbed?

### Takeaway

WCAG 2.2’s A and AA additions are already in the accessibility reference. COGA has not published a newer note than 29 April 2021. The unabsorbed changes that are worth a file are Apple’s collaboration, right-to-left, and visionOS pages. Material 3 Expressive motion could not be verified from the pages fetched. Do not add a playbook for it until the motion page is opened.

### Cited Findings

- WCAG 2.2 became a W3C Recommendation on 5 October 2023. It adds nine success criteria and removes 4.1.1 Parsing. The new criteria are 2.4.11 and 2.4.12 Focus Not Obscured, 2.4.13 Focus Appearance, 2.5.7 Dragging Movements, 2.5.8 Target Size (Minimum), 3.2.6 Consistent Help, 3.3.7 Redundant Entry, 3.3.8 Accessible Authentication (Minimum), and 3.3.9 Accessible Authentication (Enhanced). The What’s New page also says 2.2 includes notes about different languages and points to the WCAG 2 FAQ. — [W3C, What’s new in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/)
- The skill’s accessibility reference already cites 2.4.11, 2.5.7, 2.5.8, 3.2.6, 3.3.7, and 3.3.8, plus older 2.2.1, 2.2.5, 2.2.6, and 4.1.3. It treats AAA as not the usual target. It does not name 2.4.12, 2.4.13, or 3.3.9. — [references/accessibility.md](../../skills/neuroscience-design/references/accessibility.md)
- The COGA note’s latest published version, opened 16 December 2026, is still the 29 April 2021 Working Group Note. The status section says it may be updated and that it is not required for WCAG conformance. The easy-language summary still lists understanding, finding, clear content, mistakes, focus, memory, help, and personalization. — [W3C COGA](https://www.w3.org/TR/coga-usable/)
- A December 2024 COGA task-force minute in search describes a proposed restructure of the note. That minute was not opened in full, and the TR page does not show a 2024 or 2025 republication. Do not treat version 2 as published.
- Apple collaboration HIG changes inside the window: visionOS behavior on 21 June 2023 and artwork on 5 December 2023. The skill has no collaboration playbook. — [Apple HIG, Collaboration and sharing](https://developer.apple.com/design/human-interface-guidelines/collaboration-and-sharing)
- Apple visionOS HIG: new 21 June 2023, user-guide link 2 February 2024. Eyes and hands, field of view, motion, immersion, and the machinery and age limits are not in the mobile playbook. — [Apple HIG, Designing for visionOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-visionos.md)
- The right-to-left HIG markdown was opened in full and has no changelog table. Its mirroring rules are not in the skill. A search hit about “Natural Selection” and dynamic writing direction at WWDC was a 2025 LinkedIn post and was not opened. Do not cite it as an HIG change.
- Fetching `https://m3.material.io/styles/motion/overview/how-it-works` and `https://m3.material.io/blog/building-with-m3-expressive` returned titles only (“Motion – Material Design 3” and “M3 Expressive: Engaging UX Design”). Search excerpts describe a May 2025 spring-physics system, expressive versus standard schemes, and interruptible motion. Those excerpts are not an opened page. The skill already checks reduced motion under WCAG 2.3.3 (AAA) and 2.2.2. — [references/accessibility.md](../../skills/neuroscience-design/references/accessibility.md)
- NIST SP 800-63B-4 is an identity standard, not an HIG or WCAG change, but it is the 2025 text that makes the skill’s timeout note incomplete. Final publication date on the HTML and on CSRC search records is 31 July 2025. It supersedes SP 800-63B. — [NIST SP 800-63B-4 HTML](https://pages.nist.gov/800-63-4/sp800-63b.html)

### Inferences

- Do not spend a playbook on WCAG 2.2. Fold the three missing AAA criteria (2.4.12, 2.4.13, 3.3.9) into `references/accessibility.md` as named criteria with the same “read the exceptions” rule. The i18n notes mentioned on the What’s New page were not opened; they belong in the bidirectional playbook only after the FAQ is opened.
- Do not rewrite COGA into a new file. The 2021 note is already the skill’s cognitive supplement. A v2 restructure was not published on the TR page that was opened.
- The HIG changes the skill has not absorbed, and that justify files, are collaboration, right-to-left, and visionOS. Liquid Glass and later visionOS release notes were not opened. Do not describe glass, materials, or 2025–2026 visionOS features in the playbook.
- Material spring motion is a candidate paragraph for `references/feedback.md` (an interrupted spring is not the same as a duration set to zero; reduced motion must kill overshoot, not only duration). It is not a product-domain playbook, and it stays out until the Material page is opened and quoted.
- Account recovery is the standards change that most affects agents, and it is not covered by 3.3.8. 3.3.8 is the sign-in step. Recovery is the lost-authenticator step.

### Gaps

- Apple newsroom text on Liquid Glass (15 September 2025) and later visionOS release notes were not opened. Any claim about a 2025 or 2026 visual redesign would be from search snippets.
- The WCAG 2 FAQ section on internationalization, linked from What’s New, was not opened.
- Material Design 3 Expressive was not readable through fetch. Whether `prefers-reduced-motion` is specified for springs is unverified.
- No opened changelog shows a COGA note newer than 29 April 2021. A draft restructure may exist; it is not guidance for the skill until it is a published TR.
