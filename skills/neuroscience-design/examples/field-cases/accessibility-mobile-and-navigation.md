# Field cases: Accessibility, mobile and navigation

> Real fixes, anonymized. Each case is taken from a real change in a working codebase; where a defect was caught before release, the Evidence line says so. Systems, labels, data and wording are generalized so the source cannot be recognized. No number here is a measurement. Use the cases to recognize a defect and to choose a check, not as evidence that a fix works elsewhere.

In each case the content or the action existed, but a keyboard, a screen reader, a narrow screen, a fixed overlay, a missing script or the way the page was served or laid out stood between it and the person. Read this when reviewing dialogs, regions that reload, script-enhanced navigation and search, entry addresses, embedded frames, pages in a second language, fixed banners and any desktop layout that also ships to phones.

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

### 5. Asking about an item from an embedded view threw away the person's place

- **System and surface:** public site · question about an item selected in an embedded component
- **Before:** The action left for another page, losing the selection and view. The question took its context from the page address, not the selection. Result cards had no keyboard access.
- **Cause:** An event in the component caused a full page change; the host page never read the selection.
- **Fix:** The question opens in a dialog over the still-mounted component; every way of closing returns to the same view. Context is read from the selection and must be confirmed. Cards get key handling.
- **Second attempt:** Closing ran after the dialog was removed, so focus fell to the document. A follow-up refocuses the item.
- **Evidence:** regression test added with the fix. Unit tests cover the helpers; the follow-up adds a browser test of focus return, component stubbed.
- **Severity if unfixed:** high · a selection was lost; a question could carry the wrong context.
- **Check to reuse:** Given an item chosen in the embedded component, when the dialog closes, then focus is on that item in the same view.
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

### 8. Tapping a row to switch the active workspace appeared to do nothing

- **System and surface:** mobile app · list for switching the active workspace
- **Before:** Switching seemed to do nothing: tapping a row only opened details; switching needed a small separate button, the result sentence rendered out of view, success had no confirmation. Related confirmation dialogs were worded differently.
- **Cause:** The primary action was not on the primary touch target; feedback sat below the fold.
- **Fix:** Tapping a row switches; details move to an icon. Related confirmations share one dialog with cancel as the focused default.
- **Second attempt:** In-change review: a result sentence at the top was still missed after scrolling and went stale; it became a transient message.
- **Evidence:** regression test added with the fix. Screen tests cover switched, already active, refused and the confirmation.
- **Severity if unfixed:** high · the person could not tell which workspace was active after trying to switch.
- **Check to reuse:** Given the list scrolled to its end, when a row is tapped, then a visible message names the active workspace or the refusal reason.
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

### 11. Phone users got the wide layout; the narrow view then used part of the width

- **System and surface:** mobile web app · form on a phone
- **Before:** The default wide view did not fit: some controls sat in a narrow column and the form scrolled sideways. After the first fix, the narrow view left a wide unused margin and one label showed twice.
- **Cause:** The default view ignored screen width. Then insets from nested containers added up, and fixed or shrink-to-fit controls did not stretch.
- **Fix:** Below the large breakpoint, force the narrow view and hide the view toggle.
- **Second attempt:** Stacked insets removed; controls stretch to content width; duplicate label removed.
- **Evidence:** regression test added with the fix. A unit test for the view choice and a phone-size browser test for the narrow view; the width pass added no test of rendered width.
- **Severity if unfixed:** medium · the form stayed usable but needed sideways scrolling.
- **Check to reuse:** Given a phone-width screen, when the form opens, then the page has no horizontal scroll and each input spans the content width.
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

### 14. Fixing the search form's address removed its fallback without script

- **System and surface:** online shop · search forms in the header, the mobile menu and a shared search bar
- **Before:** The site was served under a path prefix. The forms submitted to an address without it, so a search left the application.
- **Cause:** The form target was a raw absolute path. The router adds the prefix; a native form submit does not.
- **Fix:** A submit handler sends the query through the router, and the native target was removed.
- **Second attempt:** Inferred from the markup: with no target, a submit before the script attached, or with scripts blocked, reloaded the current page instead of opening results. A later change put a working native target back next to the handler in the header and menu. The shared search bar kept the script-only form, and at that point the menu itself still needed script to open.
- **Evidence:** regression test added with the second change; the first had none. A browser test with scripts disabled searches from the header and expects the results page with the query and a matching item.
- **Severity if unfixed:** medium · search could appear to do nothing; browsing still worked.
- **Check to reuse:** Given scripts are disabled, when a query is submitted from the header search on a page other than results, then the results page opens with that query.
- **See:** [search and filtering](../../patterns/search-and-filtering.md), [mobile](../../patterns/mobile.md), [how first fixes fail](../../references/fix-pitfalls.md)

### 15. The bare site address answered with a blank page

- **System and surface:** back-office panel · the site's bare address, typed without a path
- **Before:** Opening the bare address showed a white screen: an empty not-found response. The panel answered only under a sub-path.
- **Cause:** The server had no route for the root. Inferred: inner addresses loaded the panel with a not-found status, because the page shell was served as the not-found fallback.
- **Fix:** The root and the sub-path without its trailing slash redirect to the panel. Inner addresses return the page shell with a success status.
- **Evidence:** regression test added with the fix (an existing test, extended). It checks the redirect from the root and the page shell on one inner address, not the slashless variant or a browser.
- **Severity if unfixed:** high · a person who knows only the bare address could be stopped there, with nothing pointing to the panel.
- **Check to reuse:** Given a signed-out browser, when the bare address is opened, then the login form appears.
- **See:** [empty and error states](../../patterns/empty-and-error-states.md), [feedback](../../references/feedback.md)

### 16. Site's own security header left embedded panels blank; the frames then cut their content

- **System and surface:** marketing site · content page with panels from the same site shown in frames
- **Before:** The browser refused to show the panels, so visitors got frames without content.
- **Cause:** A site-wide response header, older than the panels, forbade framing by any page, including the site's own.
- **Fix:** The header now allows framing by the same site and still refuses other sites.
- **Second attempt:** The frames had fixed heights that were too short, and a layout change had dropped the taller ones for narrow screens. Inferred: one frame with scrolling switched off cut its content; the others needed scrolling inside the frame. A follow-up raised most heights, set taller ones again for narrow screens, where content stacks in one column, and allowed scrolling. The heights are still fixed values, so longer content could outgrow them again.
- **Evidence:** no test in either change. The diffs show the header value, the heights and the scrolling setting.
- **Severity if unfixed:** medium · the embedded content could not be read on the page, though the text around it could.
- **Check to reuse:** Given the page served with its production response headers, when it loads at phone and desktop widths, then every frame shows its content and the last line can be reached.
- **See:** [mobile](../../patterns/mobile.md), [empty and error states](../../patterns/empty-and-error-states.md)

### 17. Second-language pages showed two navigation bars and a footer in the wrong language

- **System and surface:** public site · header and footer on pages in the second language
- **Before:** Every second-language page showed the default-language navigation bar, then its own bar below it. The footer stayed in the default language, and the page declared the default language to assistive technology.
- **Cause:** The outer layout wraps every page and always drew the default-language header and footer. The nested layout for the second language added its own bar instead of replacing the outer one.
- **Fix:** One shared shell picks the language from the address and draws one bar and one footer. The nested layout draws nothing.
- **Second attempt:** The first change corrected the declared page language only by script after load, so the page as served still named the default language. A later change gave each language its own outer layout that declares it from the start.
- **Evidence:** test added later, with the second pass. A source-level check asserts the language each outer layout declares; it does not count navigation bars. The first change had no test.
- **Severity if unfixed:** medium · the extra bar could lead readers out of their language. Inferred: a screen reader could use the wrong pronunciation.
- **Check to reuse:** Given a second-language page with scripts blocked, when it loads, then it has one navigation bar, a footer in that language and a matching declared page language.
- **See:** [accessibility](../../references/accessibility.md), [attention](../../references/attention.md)

### 18. Long labels left their cards; the first fix did not cover text typed by people

- **System and surface:** web panel · chart labels and a text card of limited height
- **Before:** Long category labels ran past the edge of their cards. Inferred from the style rules: a long entry, or one long string without spaces, could also outgrow the text card, which hides whatever does not fit.
- **Cause:** Labels were forbidden to wrap. The text card chose between two text sizes by character count and never measured whether the text fitted.
- **Fix:** Labels wrap and may shrink with their column.
- **Second attempt:** The first pass covered the fixed labels only. The next one lets typed text break anywhere, adds a smaller size for the longest entries, then reduces the size step by step until the text fits or reaches a minimum.
- **Evidence:** no test of the layout in either change. The diffs show the wrapping rules and the measuring step.
- **Severity if unfixed:** low · part of a long label or entry could be unreadable; shorter ones were not affected.
- **Check to reuse:** Given an entry at the maximum permitted length, once as normal words and once as a single unbroken string, when the card renders, then all of the text is inside the card and nothing around it is pushed out.
- **See:** [dashboards](../../patterns/dashboards.md), [forms](../../patterns/forms.md)

## What repeats

- Cases 1, 2: styles changed the page on the assumption that a script feature was in place. Both fixes made the script confirm that before setting the switch. Cases 14, 17: the first fix worked only after script had run. The second put the native form target back in the header and menu (14) and the page language in the page as served (17).
- Cases 5, 9: a dialog or region was removed or re-rendered and focus went with it. Cases 4, 10: new content appeared and nothing moved focus to it. Each fix names where focus lands; cases 4 and 9 also had to stop moving focus when the person had not lost it.
- Cases 4, 5, 6, 8, 10, 11, 14, 16, 17, 18: the first fix was partial or was undone. The gap sat on a path the first fix did not cover: a reload while open, a close after removal, the form under the banner, a scrolled list, a rebuilt wrapper, nested insets, a submit without script, content taller than its frame, the page before script ran, text typed by people.
- Cases 7, 11: a layout built for a wide screen reached phones unchanged, and the control the person needed ended up clipped or off to the side. Case 6: a fixed overlay covered form controls at both phone and desktop sizes.
- Cases 16, 18: a box of fixed or limited size hid content that outgrew it. In both the clipping is inferred from the markup or style rules.
- Cases 4, 5: clickable containers without button semantics could not be reached or activated by keyboard.
- Cases 1, 3, 16 and 18 shipped without a test of the failing behaviour. Tests in cases 2, 7, 9, 10, 12, 15 and 17 run on stubs, simulated pages, server responses, source, markup or style text, not on rendered layout or real focus in a browser.
