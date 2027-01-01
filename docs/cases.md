# Seven cases to try on a form

Each case is a pair of pages in the [gallery](https://pawelmamcarz.github.io/neuroscience-design/): one with the defect, one without. The line under each case is what `npm run check` printed for the page with the defect when this file was generated. The pages are fixtures with synthetic data.

1. **Click Save twice, quickly.** Both versions end on “Saved”. Nothing on either screen says how many saves were sent. [Play it](https://pawelmamcarz.github.io/neuroscience-design/bug/double-submit/)

   `double     FAIL      Expected 1 POST to the endpoint, counted 2`

2. **Fill in two steps, then reload.** A reload is the smallest interruption there is. One version comes back where you left it. [Play it](https://pawelmamcarz.github.io/neuroscience-design/bug/reload/)

   `interrupt  FAIL      Reload did not restore step or values`

3. **Let the server reject the order.** Both versions say the order was rejected. Look at what is left of what was typed. [Play it](https://pawelmamcarz.github.io/neuroscience-design/bug/rejected/)

   `retry      FAIL      Rejected submit did not keep entered values`

4. **Lose the reply, then send again.** The order reaches the server and the reply never comes back. Both versions offer to send the same order again. [Play it](https://pawelmamcarz.github.io/neuroscience-design/bug/lost-reply/)

   `resend     FAIL      Resend carried a different key than the first attempt`

5. **Fail the list of recent orders.** The request for recent orders is answered with an error. One version reports that as an empty list. [Play it](https://pawelmamcarz.github.io/neuroscience-design/bug/failed-load/)

   `load       FAIL      Failed load shown as the empty state on HTTP 503`

6. **Press Enter in a field.** This is step 2 of 3. Nothing has been reviewed yet. [Play it](https://pawelmamcarz.github.io/neuroscience-design/bug/enter-key/)

   `enter      FAIL      Enter in #qty wrote before commit`

7. **Place the order without looking.** Both versions show “Saving…” and then “Saved”. One of them puts that text in a status region that was on the page before the text changed. [Play it](https://pawelmamcarz.github.io/neuroscience-design/bug/silent-status/)

   `live       FAIL      Status has no live region before the commit: #status`

## A prompt to copy

Paste this into a coding agent that is opened on a project with a form. It asks for a review and for no edits.

```text
Review one form in this project for the seven cases below. Do not edit any file.

1. Click Save twice, quickly
2. Fill in two steps, then reload
3. Let the server reject the order
4. Lose the reply, then send again
5. Fail the list of recent orders
6. Press Enter in a field
7. Place the order without looking

For each case, read the code that handles it and answer in one of three ways:
- handled: quote the lines that handle it;
- not handled: say what a person would see on the screen and what would be sent;
- cannot be told from the code: say what to run to find out.

Keep what you observed in the code apart from what you assume.
Mark everything you did not run as untested.
End with a table: case, what the code shows, what is not known.
```

The [neuroscience-design skill](../skills/neuroscience-design/SKILL.md) is not needed for this prompt. To run the same cases in a browser on a local page, see [Check your own page](../scripts/README.md#check-your-own-page).
