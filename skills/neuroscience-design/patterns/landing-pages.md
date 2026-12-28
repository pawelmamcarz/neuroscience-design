# Landing pages

Covers marketing homepages, product pages for services and campaign pages: whether a first-time visitor can tell what is offered, why to believe it and what to do next, and whether the visuals help with that. Load [checkout](checkout.md) once payment starts, [forms](forms.md) for a sign-up or contact form, [onboarding](onboarding.md) after an account exists, [permissions and consent](permissions-and-consent.md) for a cookie banner, and [deceptive patterns](../references/deceptive-patterns.md) for false urgency or scarcity and hidden costs.

A page can be polished and still say nothing. Judge the message first, with the visuals taken away, then judge what each visual adds. Do not reject a visual for being elaborate, and do not call a page untrustworthy because it looks good or looks generated.

## Order of work

The first five steps follow a practitioner's method, not a tested protocol. See [Evidence](#evidence).

1. **Strip it.** Hide images, video, 3D, gradients and motion. Read only the text and controls. If the offer is unclear now, no visual will repair it.
2. **Say what it does.** Write one plain sentence: what the product or service does, for whom. Replace slogans that would fit a company in any trade.
3. **Name the next step.** Replace "Get started" or "Learn more" with what happens after the press: "See prices", "Book a 20-minute call".
4. **Answer one doubt beside the action.** Find the doubt that stops people at this button and put one specific, checkable fact next to it. Longer testimonials can follow lower down.
5. **Place emphasis last.** Give the strongest accent to the primary action only.
6. **Bring visuals back one at a time.** Keep each one that shows the product, the result, the work or the people behind it, or makes the claim easier to grasp. For the rest, name the job it does or remove it.

## States to design

| What the system knows | What the person sees | What to verify |
| --- | --- | --- |
| First visit. Hero media is still loading or has not started. | The offer and the primary action as real text and controls at once. Media fills in without moving them. | With media blocked or slowed, the offer and action are readable and usable. |
| An intro animation or video is playing. | The offer already readable. Motion that starts by itself, lasts more than five seconds and runs beside other content can be paused, stopped or hidden, unless it is essential. Sound stays off until requested. Video with speech has captions. | The message does not wait for the animation. The control works by keyboard. Nothing flashes more than three times in a second. See [WCAG 2.2, 2.2.2 Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html), Level A. |
| Reduced motion is requested. | The same message and order with a still image. Where the video is itself the content, such as a trailer, the still has a play control and nothing starts alone. | No content is missing or stays invisible because its reveal never ran. The video can still be played on request. |
| The visitor arrived from an ad, search result or email with a specific promise. | That promise, or a plain correction, on the first screen. | The price, product and condition match the source that sent them. |
| The offer is unavailable: sold out, closed, not in this region. | That fact before the action, with a real alternative. | The primary action does not lead to a dead end. |
| A form on the page was sent. | A result that matches what the server confirmed, and what happens next. | See the states in [forms](forms.md). |

## Common failures

- **Polish hides an empty message.** Potential high where people cannot tell what is offered, otherwise medium. The page impresses, but the text would fit any company. Visitors may leave or contact support to ask what the product does. Reviewers miss it because the visuals hold attention. Run the strip test and rewrite the sentence before touching the visuals.
- **The message waits for the show.** Potential high where the offer or action cannot be reached without finishing the sequence, otherwise medium. A fly-through, loader or scroll sequence runs before the headline or action appears. Show the offer in the first rendered view and let motion follow.
- **Decoration unrelated to the claim.** Potential medium. Space scenes, floating shapes or glass effects say nothing about the offer and compete with it. Tie the visual to a claim in the copy, or remove it. An ambitious visual is fine when a visitor can say what it has to do with the offer.
- **Vague action.** Potential medium. The button does not say what happens, what it costs or how long it takes. Name the result. State payment, card or call requirements before the press.
- **Proof nobody can check.** Potential high where the figure is invented, otherwise medium. Round totals, unnamed praise and logos without a relationship. Use a real, specific and current fact with its source or scope. If none exists, leave the space out. Never write a placeholder figure or testimonial that could be published.
- **Proof far from the doubt.** Potential low. Reassurance sits in a separate section while the question arises at the button. Move one fact that answers that question beside the action.
- **Stock or generated people shown as the team.** Potential high where it misrepresents who does the work, otherwise low. Show the real people, workplace, product or process, with permission. Light retouching differs from inventing a person, a customer or a result. If an image is illustrative, do not present it as the team or a customer.
- **Everything is emphasized.** Potential medium. Several accents, badges and buttons compete, so the next step has no visual priority. Keep one primary action for each view.
- **Text over a busy image.** Potential high where the offer or action cannot be read. Contrast holds in the mockup and fails on another crop or video frame. Check the least favorable part behind the letters against [WCAG 2.2, 1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), Level AA: at least 4.5:1, or 3:1 for large text. [W3C describes this for still images](https://www.w3.org/WAI/WCAG22/Techniques/failures/F83). Checking video frames the same way is an inference.
- **Scrolling is taken over.** Potential medium. The page changes scroll speed or direction, or text must be read while it moves. Keep native scrolling. Reserve a short sequence for something that needs it, such as a before and after.

## Probes

Use a local or staging copy. Do not submit real leads, trigger real campaigns or alter live analytics. Mark unexecuted probes.

1. Hide all media and motion. Record the offer, audience and next step from the text alone. Quote the words that state each.
2. Put the name of a company in a different trade in the headline. If the sentence still fits, it does not state the offer. A direct competitor that truthfully offers the same service is not a finding.
3. Slow the connection and record when the offer and the primary action become readable and usable, separately from when the media appears.
4. Repeat with media blocked, with reduced motion and with scripts for effects disabled. List content that never appears.
5. For each visual write the claim it supports. List those with none.
6. For each number, logo, quote and portrait ask for its source and permission. List those without one. Do not assume they are false.
7. Press each action. Compare its label with what happened.
8. Scroll by wheel, touch, keyboard and page keys. Record where speed, direction or position is changed.
9. Check text contrast at narrow and wide crops, and on the least favorable video frame.
10. With people who do not know the product, show the first screen briefly, hide it, and ask what is offered, for whom and what they would do next. Then ask what they would want to know before going on. Mark this unexecuted until people have taken part.

## Acceptance checks

- Given all images, video and motion are hidden, when a reviewer reads the first screen, then the offer and the next step can each be quoted from the text, and the audience is stated or evident from the offer.
- Given slow or blocked hero media, when the page opens, then the offer and the primary action are readable and usable without waiting for it.
- Given motion that starts by itself and lasts more than five seconds beside other content, when the visitor uses keyboard, touch or pointer, then it can be paused, stopped or hidden.
- Given reduced motion, when the visitor scrolls the whole page, then all content is present and none depends on an animation having run.
- Given any figure used as proof, testimonial, logo or team portrait, when its source is requested, then a named record supports it and, where it belongs to someone else or shows a person, permits its use. Prices match what is charged.
- Given the primary action, when it is used, then what happens is what the label said, and any payment, card or call requirement was stated beforehand. A phone number is also readable as text.

## Measuring a redesign

Compare versions that differ in one thing, such as the message with the same visuals. A redesign that changes both cannot show which one helped. Count completed next steps by qualified visitors, not time on page: a long intro raises time without helping anyone. Track later cancellations, refunds and "what do you do?" questions as guardrails. See [instrumentation](../references/instrumentation.md).

## Evidence

- **Source of the method.** The strip test, the order message then proof then accent, and the advice to show the real people behind a company come from a designer's [video on polished pages that do not sell](https://www.youtube.com/watch?v=iEw_jwQGr5s). It is practice opinion from someone who sells this service. It gives no data for its claims about how soon visitors leave or how much photographs raise trust, so do not quote those as findings.
- **Looks count early.** Ratings of visual appeal were already consistent after [50 ms](https://doi.org/10.1080/01449290500330448). That is a rating of appeal, not a decision to leave. People in a study of two live sites mentioned [design look](https://doi.org/10.1145/997078.997097) more often than anything else when explaining credibility. Mentions are not causal weight.
- **Looks did not make up for a weak source.** In one experiment a more appealing design [could not compensate for low sponsor credibility](https://doi.org/10.1111/jcc4.12006). It measured the credibility of information, not sales, and the abstract does not say whether design had an effect of its own.
- **Plain statement of purpose.** Usability guidance asks a homepage to say quickly [what the organization does](https://www.nngroup.com/articles/homepage-design-principles/) and advises against animating the main headline. It is expert guidance without an effect size.
- **Photographs of people: mixed.** Visitors tended to look at [photos of real people and relevant products](https://www.nngroup.com/articles/photos-as-web-content/) and to ignore decorative ones. That is attention, from a 2010 practitioner article that gives no sample size. For trust, one early study of a bank site found [a positive effect](https://doi.org/10.1145/506443.506578), another across 12 shops found [none on average](https://doi.org/10.1145/642611.642634), with photos raising trust in poor vendors and lowering it in good ones, and a third found [no direct link](https://doi.org/10.2307/20650308), only modelled links through image appeal and social presence. Treat "add a face" as a hypothesis to test.
- **Irrelevant extras.** In learning materials, interesting but irrelevant details had [a small negative effect](https://link.springer.com/article/10.1007/s10648-025-10099-z) on learning. Transfer to a landing page is an inference.
- **Taking over scrolling.** Most participants in one set of usability sessions were [at least mildly disoriented](https://www.nngroup.com/articles/scrolljacking-101/). Short sequences that revealed relevant information were tolerated. The report gives no sample size.

The academic studies cited here were read as abstracts only. Those on trust and credibility date from 2002 to 2013.

## Limits and counterexamples

- A portfolio, film, game, fashion or event page may be selling the experience itself. The visual is then the offer. Still state what, when and how to get it.
- A known brand or a visitor who arrives to buy a specific item needs less explanation. A headline that explains the category may be in their way.
- A plain page can be honest and still forgettable. Clear text does not prove the page will persuade. Removing visuals is a diagnostic step, not the goal.
- Real photographs can be impossible for privacy, safety or cost. A clear product image or diagram is better than a pretended team.
- Regulated offers may fix wording, order and proof. Record the requirement and its source.
- A screenshot supports findings on wording, emphasis and contrast in one state. It cannot show loading order, motion, truth of a claim or whether anyone trusts the page. Do not predict conversion from it.

## Related

- [Attention and action](../references/attention.md) for visual search, distinctive emphasis and reading load.
- [Cognition](../references/cognition.md) for choices and anchors in price presentation.
- [Deceptive patterns](../references/deceptive-patterns.md) for false urgency and scarcity and hidden costs.
- [Accessibility and ethics](../references/accessibility.md) for motion preferences, contrast and keyboard use.
- [Evidence guide](../references/scientific-sources.md) for source types and transfer limits.
- Sibling playbooks: [checkout](checkout.md), [forms](forms.md), [onboarding](onboarding.md), [mobile](mobile.md), [AI interfaces](ai-interfaces.md) when the page demonstrates an assistant.
