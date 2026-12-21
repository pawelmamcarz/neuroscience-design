# Field cases: Accessibility, mobile and navigation

Anonymized examples. These are checks to reuse, not evidence about another product.
[Full cases and evidence](https://github.com/pawelmamcarz/neuroscience-design/blob/v2.4.0/skills/neuroscience-design/examples/field-cases/accessibility-mobile-and-navigation.md)

### 1. Scroll animation left sections invisible when the script could not reveal them

- **Fix:** Hide only under a root marker the script sets after confirming the feature exists. Reveal as soon as any part of a section enters the trigger area. The existing reduced-motion rule (no hiding, no transition) is kept.
- **Check to reuse:** Given scripts are blocked, when the page loads, then every section's text is visible.

### 2. Script-on marker set before the menu elements were checked broke the header on older pages

- **Fix:** Set the marker only inside the navigation setup, after the element check. Pages without the new elements keep the plain fallback layout.
- **Check to reuse:** Given a page without the menu toggle, when it loads on a narrow screen with scripts on, then the link list is in normal flow and covers no page content.

### 3. Dialogs let focus escape, table inputs had no name, buttons showed for roles that could not use them

- **Fix:** One dialog helper adds initial focus, Tab containment, inert background and focus return (Escape already worked). Names derived from column and row, authored labels kept. Visibility driven by capabilities sent with the session.
- **Check to reuse:** Given a read-only role, when any screen renders, then no write action shows.

### 4. Details dialog unusable by keyboard; the first fix stole focus on every reload

- **Fix:** Dialog role with a labelled title, named close button, Escape, Tab containment, focus in on open and back to the opener on close.
- **Check to reuse:** Given the dialog is open with focus on its last control, when its content reloads, then focus stays on that control.

### 5. Asking about an item from an embedded widget threw away the person's place

- **Fix:** The question opens in a dialog over the mounted widget; every way of closing returns to the same view. Context is read from the widget and must be confirmed. Cards get key handling.
- **Check to reuse:** Given an item chosen in the widget, when the dialog closes, then focus is on that item in the same view.

### 6. Fixed consent banner covered the contact form

- **Fix:** Banner right after the skip link, shorter phone text, two equal buttons, page padding reserves banner height.
- **Check to reuse:** Given the banner shows, when the page jumps to the form, then no form control intersects the banner.

### 7. Inline request form inside a scrolling table was clipped on phones

- **Fix:** Render the form below the table under a heading repeating the booking's date and time. One form at a time: same booking and type refocuses, anything else replaces it. The form wraps within the container.
- **Check to reuse:** Given a phone-width screen, when a row's request form opens, then it fits the screen width and its submit label shows in full.

### 8. Tapping a row to switch account appeared to do nothing

- **Fix:** Tapping a row switches; details move to an icon. Every sign-out variant uses one shared confirmation with cancel as the focused default.
- **Check to reuse:** Given the list scrolled to its end, when a row is tapped, then a visible message names the active organisation or the refusal reason.

### 9. Day shortcut dropped keyboard focus, announced nothing and went dead at the limit

- **Fix:** After reload, focus goes to the new shortcut or the first free slot, only if focus was lost. A hidden status region announces date and count, the reason for none, or an error. On the last day a sentence replaces the button.
- **Check to reuse:** Given focus on the shortcut, when the slots reload, then focus is inside the slot area and one announcement states the result.

### 10. Results appeared below the fold with a scroll only; a later change undid the focus move

- **Fix:** A reveal helper focuses the result without a jump, then scrolls according to the motion setting. Results became labelled, focusable regions with a polite announcement. The ramp became a few fixed classes.
- **Check to reuse:** Given focus on the submit button, when results render, then the active element is the result region.

### 11. Phone users got the wide sheet layout; the card view then used part of the width

- **Fix:** Below the large breakpoint, force cards and hide the sheet toggle.
- **Check to reuse:** Given a phone-width screen, when the form opens, then the page has no horizontal scroll and each input spans the card's content width.

### 12. Mobile menu opened without moving focus; fixed header and long words broke the first screen

- **Fix:** On open, focus moves to the first menu item. Top padding accounts for the header. The chip row left absolute positioning. Narrow screens may break long words.
- **Check to reuse:** Given a narrow screen, when the menu toggle is activated, then the active element is the first menu item.

### 13. Consent notice in source had drifted from the live choice; stored consent was then applied too late

- **Fix:** Two explicit choices of equal standing, one declining and one accepting analytics, accurate texts, a reopen control in the footer, denied by default.
- **Check to reuse:** Given a stored grant, when the page loads, then the grant is queued before the start-up call.
