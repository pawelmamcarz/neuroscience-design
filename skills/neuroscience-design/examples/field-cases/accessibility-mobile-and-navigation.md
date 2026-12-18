# Field cases: Accessibility, mobile and navigation

> Real fixes, anonymized. Each case is taken from a real change in a working codebase; where a defect was caught before release, the Evidence line says so. Systems, labels, data and wording are generalized so the source cannot be recognized. No number here is a measurement. Use the cases to recognize a defect and to choose a check, not as evidence that a fix works elsewhere.

In each case the content or the action existed, but a keyboard, a screen reader, a narrow screen or a fixed overlay stood between it and the person. Read this when reviewing dialogs, regions that reload, script-enhanced navigation, fixed banners and any desktop layout that also ships to phones.

## Cases

### 1. Scroll animation left sections invisible when the script could not reveal them

- **System and surface:** marketing site · long content sections with a fade-in on scroll
- **Before:** Sections started fully transparent. Without the script, after a script error, or without the browser feature it used, they stayed blank. Very tall sections on phones also stayed blank.
- **Cause:** The hidden state was unconditional in the stylesheet; un-hiding depended on script. The reveal waited for a visible fraction that a section several screens tall cannot reach. Introduced by a visual-refinement change that re-enabled the animation; found in review of that change.
- **Fix:** Hide only under a root marker the script sets after confirming the feature exists. Reveal as soon as any part of a section enters the trigger area. The existing reduced-motion rule (no hiding, no transition) is kept.
- **Evidence:** no test in the change. The diff scopes the hidden rule to the marker and changes the reveal condition.
- **Severity if unfixed:** high · whole sections could be unreadable with no way to show them.
- **Check to reuse:** Given scripts are blocked, when the page loads, then every section's text is visible.
- **See:** [mobile](../../patterns/mobile.md), [accessibility](../../references/accessibility.md)

### 2. Script-on marker set before the menu elements were checked broke the header on older pages

- **System and surface:** marketing site · header on narrow screens, pages with older header markup
- **Before:** Inferred from the code: on pages with the older header markup the marker switched off the plain fallback layout, so the link list rendered as a permanently open panel laid over the top of the page, with no control to close it.
- **Cause:** Fallback layout rules applied only while a "script is on" root marker was absent. The script set the marker before checking that the toggle and menu existed on the page.
- **Fix:** Set the marker only inside the navigation setup, after the element check. Pages without the new elements keep the plain fallback layout.
- **Evidence:** regression test added with the fix. Static checks require the element check to precede the marker and protect the fallback style rules; no browser run on an old-markup page.
- **Severity if unfixed:** medium · the open link panel could cover the top of the page content on a phone.
- **Check to reuse:** Given a page without the menu toggle, when it loads on a narrow screen with scripts on, then the link list is in normal flow and covers no page content.
- **See:** [mobile](../../patterns/mobile.md), [attention](../../references/attention.md)

### 3. Dialogs let focus escape, table inputs had no name, buttons showed for roles that could not use them

- **System and surface:** external-user portal with back office · picker dialogs, generated tables, role-dependent actions
- **Before:** Focus stayed behind an opened dialog, Tab could leave it, closing did not return focus. Generated table inputs had no accessible name. A read-only role saw write controls, and an approver role saw actions reserved for another role; the server refused both. One admin role never saw an edit action.
- **Cause:** Dialogs declared a role but managed no focus. Inputs relied on column headers or placeholders. Visibility was decided from role names, one spelled differently from the server's.
- **Fix:** One dialog helper adds initial focus, Tab containment, inert background and focus return (Escape already worked). Names derived from column and row, authored labels kept. Visibility driven by capabilities sent with the session.
- **Evidence:** no test in the change for focus handling. A script test covers label preservation; the repair notes leave browser acceptance open.
- **Severity if unfixed:** high · one admin role could not reach an edit action at all; keyboard users could lose their place in dialogs.
- **Check to reuse:** Given a read-only role, when any screen renders, then no write action shows.
- **See:** [accessibility](../../references/accessibility.md), [enterprise ERP](../../patterns/enterprise-erp.md), [data tables](../../patterns/data-tables.md)

### 4. Details dialog unusable by keyboard; the first fix stole focus on every reload

- **System and surface:** B2B workflow tool · order details dialog opened from a list of order cards
- **Before:** The dialog had no role or name, an unnamed icon-only close button, no Escape, no focus containment and no focus return. The cards that open it reacted to clicks only.
- **Cause:** Dialog and cards were plain containers with click handlers.
- **Fix:** Dialog role with a labelled title, named close button, Escape, Tab containment, focus in on open and back to the opener on close.
- **Second attempt:** The open routine also runs when content reloads, so focus jumped to the close button on every reload; the cards were still click-only. Focus now moves only on first open; cards take focus and activate with Enter and Space.
- **Evidence:** regression test added with the fix. A browser test covers Escape, containment and return; the follow-up adds a reload while open and both keys.
- **Severity if unfixed:** high · a keyboard user could not open order details.
- **Check to reuse:** Given the dialog is open with focus on its last control, when its content reloads, then focus stays on that control.
- **See:** [accessibility](../../references/accessibility.md), [dashboards](../../patterns/dashboards.md)

### 5. Asking about an item from an embedded widget threw away the person's place

- **System and surface:** online shop · embedded third-party browsing widget, asking about one item
- **Before:** The action left for a search page, losing the selection and view in the widget. The question took its context from the page address, not the widget. Result cards had no keyboard access.
- **Cause:** A widget event caused a full page change; the host never read the selection.
- **Fix:** The question opens in a dialog over the mounted widget; every way of closing returns to the same view. Context is read from the widget and must be confirmed. Cards get key handling.
- **Second attempt:** Closing ran after the dialog was removed, so focus fell to the document. A follow-up refocuses the item.
- **Evidence:** regression test added with the fix. Unit tests cover the helpers; the follow-up adds a browser test of focus return, widget stubbed.
- **Severity if unfixed:** high · a selection was lost; a question could carry the wrong context.
- **Check to reuse:** Given an item chosen in the widget, when the dialog closes, then focus is on that item in the same view.
- **See:** [search and filtering](../../patterns/search-and-filtering.md), [accessibility](../../references/accessibility.md)

### 6. Fixed consent banner covered the contact form

- **System and surface:** public site · bottom-fixed consent banner on a page with a form
- **Before:** The banner took a large share of a phone screen and came after the footer in keyboard order.
- **Cause:** A fixed overlay sized without regard to the page: tall on phones, wide and centred on desktop, no space reserved.
- **Fix:** Banner right after the skip link, shorter phone text, two equal buttons, page padding reserves banner height.
- **Second attempt:** The banner still overlapped form controls; on desktop a wide centred banner sat over the form. Scroll padding was not reserved. Closed by a lower phone bar, a desktop corner card, and the reserve (height plus offset) applied to scroll padding too.
- **Evidence:** regression test added with the fix. Second pass: a browser test at phone and desktop sizes: named controls in view, clear of the banner.
- **Severity if unfixed:** high · a form control could be unreachable until a consent choice was made.
- **Check to reuse:** Given the banner shows, when the page jumps to the form, then no form control intersects the banner.
- **See:** [permissions and consent](../../patterns/permissions-and-consent.md), [forms](../../patterns/forms.md), [mobile](../../patterns/mobile.md)

### 7. Inline request form inside a scrolling table was clipped on phones

- **System and surface:** booking system · customer account, bookings table with per-row change and cancel requests
- **Before:** On a phone the table scrolls sideways, unwrapped. The request form was injected into a cell: the question was cut off and the submit label truncated. A second entry point only focused whichever form was open, even for another request type.
- **Cause:** The form inherited the table's no-wrap, scrolling layout. Form identity was not keyed by booking and request type.
- **Fix:** Render the form below the table under a heading repeating the booking's date and time. One form at a time: same booking and type refocuses, anything else replaces it. The form wraps within the container.
- **Evidence:** regression test added with the fix. The script runs on a simulated page; style rules are asserted as text, not rendered.
- **Severity if unfixed:** medium · a customer on a phone may have to scroll sideways to read the question and submit label.
- **Check to reuse:** Given a phone-width screen, when a row's request form opens, then it fits the screen width and its submit label shows in full.
- **See:** [data tables](../../patterns/data-tables.md), [mobile](../../patterns/mobile.md), [forms](../../patterns/forms.md)

### 8. Tapping a row to switch account appeared to do nothing

- **System and surface:** field app for mobile workers · list of organisations the worker can act for, sign-out confirmations
- **Before:** A tester reported that switching did nothing: tapping a row only opened details; switching needed a small separate button, the result sentence rendered out of view, success had no confirmation. Each sign-out variant had its own confirmation dialog, worded differently.
- **Cause:** The primary action was not on the primary touch target; feedback sat below the fold.
- **Fix:** Tapping a row switches; details move to an icon. Every sign-out variant uses one shared confirmation with cancel as the focused default.
- **Second attempt:** In-change review: a result sentence at the top was still missed after scrolling and went stale; it became a transient message.
- **Evidence:** regression test added with the fix. Screen tests cover switched, already active, refused and the confirmation.
- **Severity if unfixed:** high · the worker could not tell which organisation was active after trying to switch.
- **Check to reuse:** Given the list scrolled to its end, when a row is tapped, then a visible message names the active organisation or the refusal reason.
- **See:** [mobile](../../patterns/mobile.md), [feedback](../../references/feedback.md), [settings](../../patterns/settings.md)

### 9. Day shortcut dropped keyboard focus, announced nothing and went dead at the limit

- **System and surface:** booking system · time-slot picker with a date field and a one-day-forward shortcut
- **Before:** Activating the shortcut reloaded the slot area and destroyed the focused button; focus fell to the page. Screen readers heard no result. On the last bookable day the shortcut looked active and did nothing.
- **Cause:** A region holding the focused control was re-rendered without restoring focus. No status region. A boundary handled by a silent return.
- **Fix:** After reload, focus goes to the new shortcut or the first free slot, only if focus was lost. A hidden status region announces date and count, the reason for none, or an error. On the last day a sentence replaces the button.
- **Evidence:** regression test added with the fix. The real script runs on a simulated page: restore, no stealing, announcements, last day.
- **Severity if unfixed:** medium · a keyboard user would have to walk back to the picker after every day change.
- **Check to reuse:** Given focus on the shortcut, when the slots reload, then focus is inside the slot area and one announcement states the result.
- **See:** [accessibility](../../references/accessibility.md), [feedback](../../references/feedback.md)

### 10. Results appeared below the fold with a scroll only; a later change undid the focus move

- **System and surface:** public self-service tool · result panels shown after the submit button
- **Before:** The page smooth-scrolled to the result. Focus stayed on the button and screen readers got no notice. Smooth scrolling ignored the reduced-motion setting. A result table tinted each figure on a computed color ramp, so ranking was carried by color alone, with no contrast guarantee.
- **Cause:** A bare scroll to an unlabelled, non-focusable container. No status region. Tints computed per value.
- **Fix:** A reveal helper focuses the result without a jump, then scrolls according to the motion setting. Results became labelled, focusable regions with a polite announcement. The ramp became a few fixed classes.
- **Second attempt:** A follow-up change rebuilt the result wrapper and lost the focusability attribute, so the focus call silently did nothing. One line restored it.
- **Evidence:** regression test added with the fix, covering only the scroll choice. The follow-up asserts role, label and focusability on one element, in markup.
- **Severity if unfixed:** medium · a screen-reader user may get no signal that a result appeared and have to search the page for it.
- **Check to reuse:** Given focus on the submit button, when results render, then the active element is the result region.
- **See:** [accessibility](../../references/accessibility.md), [feedback](../../references/feedback.md), [forms](../../patterns/forms.md)

### 11. Phone users got the wide sheet layout; the card view then used part of the width

- **System and surface:** field app for mobile workers · question form on a phone, installed web app
- **Before:** The default sheet view did not fit: media controls sat in a narrow column and the form scrolled sideways. After the first fix, cards left a wide unused margin and one label showed twice.
- **Cause:** The default view ignored screen width. Then insets from nested containers added up, and fixed or shrink-to-fit controls did not stretch.
- **Fix:** Below the large breakpoint, force cards and hide the sheet toggle.
- **Second attempt:** Stacked insets removed; inputs, option tiles and media controls stretch to content width; duplicate label removed. Two visual variants shipped behind a switch; one was chosen and the other was deleted.
- **Evidence:** regression test added with the fix. A unit test for the view choice and a phone-size browser test for the card view; the width pass added only a unit test for the variant switch and component-test adjustments, nothing asserts rendered width.
- **Severity if unfixed:** medium · the form stayed usable but needed sideways scrolling.
- **Check to reuse:** Given a phone-width screen, when the form opens, then the page has no horizontal scroll and each input spans the card's content width.
- **See:** [mobile](../../patterns/mobile.md), [forms](../../patterns/forms.md)

### 12. Mobile menu opened without moving focus; fixed header and long words broke the first screen

- **System and surface:** marketing site · mobile navigation menu and first screen of the home page
- **Before:** Opening the menu left focus on the toggle. Inferred from the style change: first-screen text sat under the fixed header on narrow screens, a row of link chips was positioned over the image, and long unbroken strings could overflow.
- **Cause:** The toggle changed classes and the expanded state only. Top padding ignored the header height. No wrapping rule for narrow widths.
- **Fix:** On open, focus moves to the first menu item. Top padding accounts for the header. The chip row left absolute positioning. Narrow screens may break long words.
- **Evidence:** regression test added with the fix for the focus move, against a stubbed element. The layout changes have no behavioural test.
- **Severity if unfixed:** medium · extra steps to reach the links by keyboard; first-screen text could be partly covered.
- **Check to reuse:** Given a narrow screen, when the menu toggle is activated, then the active element is the first menu item.
- **See:** [mobile](../../patterns/mobile.md), [accessibility](../../references/accessibility.md)

### 13. Consent notice in source had drifted from the live choice; stored consent was then applied too late

- **System and surface:** online shop · site-wide consent banner and analytics start-up
- **Before:** The source held a single-acknowledgement notice stating that no analytics was used, with no way to reopen it. The live site ran analytics with two choices. Inferred: a release from source would have removed the choice.
- **Cause:** The repository had drifted from the deployed build; the banner was recovered from production.
- **Fix:** Two explicit choices of equal standing, one declining and one accepting analytics, accurate texts, a reopen control in the footer, denied by default.
- **Second attempt:** Stored consent was applied after the analytics start-up call, so a returning visitor's first page view went out as denied, and a first acceptor's landing view was never re-sent. Both corrected. Inferred: no visible change.
- **Evidence:** regression test added with the fix. Unit tests for the consent module; the follow-up asserts ordering and a single re-send.
- **Severity if unfixed:** medium · the notice could misstate what was collected; the ordering defect affected measurement only.
- **Check to reuse:** Given a stored grant, when the page loads, then the grant is queued before the start-up call.
- **See:** [permissions and consent](../../patterns/permissions-and-consent.md), [instrumentation](../../references/instrumentation.md)

## What repeats

- Cases 1, 2: styles changed the page on the assumption that a script feature was in place. Both fixes made the script confirm that before setting the switch.
- Cases 5, 9: a dialog or region was removed or re-rendered and focus went with it. Cases 4, 10: new content appeared and nothing moved focus to it. Each fix names where focus lands; cases 4 and 9 also had to stop moving focus when the person had not lost it.
- Cases 4, 5, 6, 8, 10, 11: the first fix was partial or was undone. The gap sat on a path the first fix did not cover: a reload while open, a close after removal, the form under the banner, a scrolled list, a rebuilt wrapper, nested insets.
- Cases 7, 11: a layout built for a wide screen reached phones unchanged, and the control the person needed ended up clipped or off to the side. Case 6: a fixed overlay covered form controls at both phone and desktop sizes.
- Cases 4, 5: clickable containers without button semantics could not be reached or activated by keyboard.
- Cases 1 and 3 shipped without a test of the failing behaviour. Tests in cases 2, 7, 9, 10 and 12 run on stubs, simulated pages, markup or style text, not on rendered layout or real focus in a browser.
