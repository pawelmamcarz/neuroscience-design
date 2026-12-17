# Cognitive mechanisms worth adding to the neuroscience-design coding-agent skill, and mechanisms to refuse

Notes for the report writer. Date: 2026-12-16. Psychology is a hypothesis source only. Do not infer diagnosis, emotion, brain state, need satisfaction, or a population effect from a screen. The skill already covers, and these notes do not recommend as new sections: cognitive load (Sweller), working memory, recognition versus recall, Hick–Hyman, prospective memory, goal gradient, loss aversion, serial position, task switching, default effect, anchoring, slips versus mistakes, Fitts, Gestalt, visual attention, change blindness, signal detection, habituation, von Restorff, reading load, predictive processing, cross-modal perception, perceived waiting, peak-end, processing fluency, familiar conventions, and system response time. Goal gradient and endowed-progress warnings already exist.

Page-open cap was 15. A claim below is confirmed only when the page was opened and returned readable text. Search snippets were not treated as confirmation. Blocked or empty pages are labeled and are not evidence.

## Which candidates should be added, and what UI decision would actually change?

### Takeaway
Add three mechanisms, in this order: inattentional blindness as a different claim from change blindness; a narrow vigilance-decrement rule for long rare-signal watches; and a short self-determination motivation rule about autonomy- and competence-supportive wording. Do not add expertise reversal. Its review pages did not open.

### Cited Findings

#### 1. Inattentional blindness, not a repeat of change blindness

- UI decision that changes: if a fully visible object is unexpected and is not the thing the person is already tracking, do not treat “it is on screen” or “it is near the focus” as enough for them to notice it. Put the required action on the attended task, or make the critical object similar to the objects they are already following. — [Simons and Chabris, 1999, PDF](http://www.chabris.com/Simons1999.pdf)
- Mechanism: without attention, an unexpected object may not be consciously perceived at all. The opened paper separates this from change blindness, which is failure to notice a large change across views. The authors call the inattentional-blindness claim stronger: change-blindness studies still assume that, with attention, features can be encoded, whereas inattentional blindness is a failure of conscious perception of something that is present now. — [Simons and Chabris, 1999, PDF](http://www.chabris.com/Simons1999.pdf)
- Their own dynamic-scene result, as stated in the abstract: the chance of noticing an unexpected object depends on how similar it is to other objects in the display and on how hard the monitoring task is. Spatial proximity of the unexpected object to attended locations did not appear to affect detection. They interpret that as attention to objects and events, not to positions. — [Simons and Chabris, 1999, PDF](http://www.chabris.com/Simons1999.pdf)
- The same paper says the miss is not only a memory failure after the fact. In earlier selective-looking work that they review, people still often failed to report the unexpected event when tested immediately, which the authors use against an “inattentional amnesia” account. — [Simons and Chabris, 1999, PDF](http://www.chabris.com/Simons1999.pdf)
- Boundary inside the opened paper: some meaningful unexpected stimuli are noticed. Summarizing Mack and Rock, the authors say people typically notice their own name or a smiley face, and do not notice their own name if one letter is changed. — [Simons and Chabris, 1999, PDF](http://www.chabris.com/Simons1999.pdf)
- Probe: a fixture in which the user tracks one stream, a fully visible unexpected object appears, and notice rate is compared across three builds: unlike the attended set and off the task path; similar to the attended set; and the same object when it is the instructed target. Nearness to the focus is not a passing condition.
- What not to claim: do not call a missed change across a refresh, navigation, or blink “inattentional blindness”; that claim is already the skill’s change-blindness entry. Do not infer inattention, blindness, or a mental state from one miss. Do not quote a product-UI miss rate. The gorilla percentage was not in the extracted passages, so it is not reported here.
- Population, task, outcome: lab observers in selective-looking and brief static displays. The outcome is a report of an unexpected object, not task time and not preference.
- Transfer limit: the effect is about an unexpected object while attention is committed to another event. It does not apply when the user is already searching for that object. Similarity and task difficulty change the result, so a single salience rule will not travel. Do not extend it to “users see nothing.”

#### 2. Vigilance decrement for long rare-signal monitoring only

- UI decision that changes: for a long watch whose job is to detect occasional brief targets, do not design as if detection stays flat, and do not use “stay alert” copy as the fix. In the opened review’s account of Mackworth, a salient interruption or performance feedback could reduce or remove the decrement, and urging the person to be especially attentive did not. — [Klein and Feltmate, 2025](https://www.frontiersin.org/journals/cognition/articles/10.3389/fcogn.2025.1632885/full)
- Mechanism: Mackworth’s 1948 studies, as reviewed here, found a decline in the probability of detecting brief targets as time on task increased. Later work split that decline into a loss of sensitivity, a more conservative decision criterion, both, or periods of not attending the signal source. — [Klein and Feltmate, 2025](https://www.frontiersin.org/journals/cognition/articles/10.3389/fcogn.2025.1632885/full)
- The review reports that sensitivity loss is real in some tasks and not in others. See et al. (1995), as summarized, covered 138 conditions from 42 studies. The opened figure caption gives mean effect size 0.73, median 0.55, SD 0.75, N = 138. The opened summary row for all conditions prints 0.71. Treat “about 0.7” as the review’s central summary, not a cleaner number than the page prints. Parasuraman’s earlier taxonomy had confined sensitivity loss mainly to high event rate plus a successive discrimination; See et al. argued the sensitivity drop was broader, with event rate, successive versus simultaneous discrimination, and sensory versus cognitive stimuli interacting. — [Klein and Feltmate, 2025](https://www.frontiersin.org/journals/cognition/articles/10.3389/fcogn.2025.1632885/full)
- The same review then limits that summary. A measured drop in sensitivity can be an artifact when false-alarm rates are at floor, or when the observer stops responding or guesses. The authors say a wholesale rejection of sensitivity loss is also unwarranted. Their recommendation is to redo the taxonomy with methods that avoid artifactual sensitivity declines, and not to generalize psychophysical vigils to real tasks that do not match those paradigms. — [Klein and Feltmate, 2025](https://www.frontiersin.org/journals/cognition/articles/10.3389/fcogn.2025.1632885/full)
- Probe: a long rare-target monitor fixture that logs hits and false alarms in the first period versus the last. A second arm uses only an exhortation to stay alert and should not be treated as a fix. Do not pass the fixture by restyling the screen or by labeling the user fatigued.
- What not to claim: do not claim that every dashboard loses sensitivity. Do not read d′, criterion, fatigue, or mind-wandering off the screen. Do not equate this with the skill’s signal-detection entry, which is the measurement frame, or with habituation, which the review treats as one historical explanation among several. The review names road safety, radiology, air-traffic control, and civil defense as applied stakes. It does not test software dashboards.
- Population, task, outcome: adults in laboratory vigils and some applied watchkeeping. Outcome is detection, and sometimes reaction time, over time on task.
- Transfer limit: high. Use it only when the task is prolonged monitoring for occasional signals. Ordinary coding, conversation, and form-filling are not vigils. A hit-rate drop with almost no false alarms is not, by itself, evidence of a sensitivity loss.

#### 3. Self-determination theory, as the missing motivation section

- UI decision that changes: in the agent’s own prompts and controls, prefer a short reason, a real option, and informational feedback. Do not use controlling language, surveillance framing, threats, or rewards whose point is pressure. Do not add points, streaks, or praise that evaluates the person as a motivation feature. — [Ryan and Deci, brick-by-brick preprint PDF](https://selfdeterminationtheory.org/wp-content/uploads/2019/06/2019_RyanDeci_BrickByBrick_PrePrint.pdf)
- Mechanism: the opened review says supports for autonomy, competence, and relatedness predict more autonomous motivation and wellness indicators, and that frustrating those needs undermines them. Cognitive evaluation theory, as summarized there, says rewards, praise, surveillance, threats, grades, and even tone of voice can be experienced as controlling and can reduce intrinsic motivation, while informational feedback and meaningful choice can support perceived competence or autonomy. — [Ryan and Deci, brick-by-brick preprint PDF](https://selfdeterminationtheory.org/wp-content/uploads/2019/06/2019_RyanDeci_BrickByBrick_PrePrint.pdf)
- The review is explicit that this is not one narrow reward effect. It lists meta-analyses and names applied domains including work, parenting, education, sport, health, psychotherapy, and technology. Those meta-analyses were not opened. The technology subsection is in the table of contents, but its body was not in the extracted passages, so no technology result is claimed here. — [Ryan and Deci, brick-by-brick preprint PDF](https://selfdeterminationtheory.org/wp-content/uploads/2019/06/2019_RyanDeci_BrickByBrick_PrePrint.pdf)
- Probe: a wording fixture with the same task in a controlling frame (“you must,” a threatened score, surveillance of compliance) versus a frame that gives the reason and a genuine option. Score the text and whether the option is real. Fail the fixture if the only motivational change is a progress badge, a streak, or a guess about how the user feels.
- What not to claim: do not infer autonomy, competence, relatedness, enjoyment, or wellness from the screen. Do not claim a session-level gain in intrinsic motivation or coding success. Do not treat “add a choice” as always helpful; the skill already has Hick–Hyman, and the choice meta-analysis cited in the review was not opened. Do not repeat goal gradient or endowed progress.
- Population, task, outcome: the reviewed evidence is mostly experiments and field studies of interesting or required activities in social settings. Outcomes are motivation quality, persistence, and wellness indicators, not interface error rates.
- Transfer limit: needs are about the meaning of an activity in a social context over time. One extra control on one screen is not autonomy support. The 2022 meta-review of SDT meta-analyses was not readable: the PsyArXiv page returned only a title. — [PsyArXiv shell, unusable](https://psyarxiv.org/gk5cy_v1)

### Inferences
- Inattentional blindness changes a different fixture from change blindness. Change blindness asks whether a difference across a disruption is seen. Inattentional blindness asks whether an unexpected object that is present during the task is reported at all.
- The vigilance addition should be implemented as a task constraint, not as a new emotion or fatigue detector. The opened review’s own recommendation is methodological caution.
- The motivation addition is a constraint on the agent’s language and on controlling rewards. It is not a license to infer why the user continued or quit.
- Expertise reversal would have been the first addition if a Kalyuga review had opened, because it is the standard warning against novice guidance for experts. It is not recommended, because that did not happen.

### Gaps
- Expertise reversal was not confirmed. The Springer article page redirected to a login host, and the ResearchGate page failed to load. No effect size, no expert-versus-novice reversal, and no progressive-disclosure result is claimed. — [Springer Kalyuga 2007, blocked redirect](https://link.springer.com/article/10.1007/s10648-007-9054-3); [ResearchGate, failed](https://www.researchgate.net/publication/225767816_Expertise_Reversal_Effect_and_Its_Implications_for_Learner-Tailored_Instruction)
- The gorilla notice rate, the exact See et al. contrast for each taxonomy cell, and the body of Ryan and Deci’s technology section were not extracted. Do not fill those in.
- No opened source tested these three additions on a coding-agent interface. Transfer to that UI is a hypothesis.

## Which candidates should be refused, and why?

### Takeaway
Six refusals are sourced to pages that opened. Miller’s 7±2 is not a menu law, and neither is Cowan’s four. A smooth power law is not a UI law. Zeigarnik is not a memory law for unfinished tasks, and Ovsiankina resumption is not a progress-bar law. Telling a monitor to “stay alert” is not a vigilance fix. Ego depletion, aesthetic-usability, situation awareness, Jakob’s law, Tesler’s law, banner blindness, social proof, filled-duration, and mental models were not confirmed either way.

### Cited Findings

#### 1. Refuse Miller’s 7±2 as a menu-size law

- Miller’s 1956 paper, as described on the opened page, reported a coincidence between two limits: one-dimensional absolute judgment, about 2 to 3 bits, roughly four to eight alternatives, and immediate memory span, about seven items for young adults. Span was similar across materials with very different information content, so Miller treated the limit as chunks, not bits. He treated the shared “seven” as a coincidence and used “magical” rhetorically. — [Wikipedia, “The Magical Number Seven, Plus or Minus Two”](https://en.wikipedia.org/wiki/The_Magical_Number_Seven,_Plus_or_Minus_Two)
- The opened page also says the paper is often interpreted as “people can hold 7±2 objects in short-term memory,” and that this reading has been called Miller’s law. That interpretation is not a claim about visible menus. The page never mentions menus. — [Wikipedia, “The Magical Number Seven, Plus or Minus Two”](https://en.wikipedia.org/wiki/The_Magical_Number_Seven,_Plus_or_Minus_Two)
- Why refuse: a menu that stays visible is not an immediate recall span and not a one-dimensional absolute judgment. The skill already covers working memory, recognition versus recall, and Hick–Hyman. A new “seven items” section would teach the misreading.

#### 2. Refuse Cowan’s four as the corrected menu-size law

- The same opened page reports Cowan’s 2001 correction: working memory of about four chunks in young adults, and fewer in children and older adults. It cites Cowan, Behavioral and Brain Sciences, 24, 87–114, doi 10.1017/S0140525X01003922. — [Wikipedia, “The Magical Number Seven, Plus or Minus Two”](https://en.wikipedia.org/wiki/The_Magical_Number_Seven,_Plus_or_Minus_Two)
- Why refuse: four chunks is still a short-term storage claim. It does not become a menu-length rule because seven was wrong. Cowan 2001 itself did not open. PubMed returned an empty page. — [PubMed 11515286, unusable](https://pubmed.ncbi.nlm.nih.gov/11515286)
- The Wikipedia page links Derek M. Jones, “The 7±2 Urban Legend,” but that PDF was not opened. No NN/g page was opened. The menu myth is refused here because Miller’s actual claim, as reported, is not about menus, not because an NN/g article was read.

#### 3. Refuse the power law of practice as a UI law

- The assignment allowed this only if a post-2015 review supported a UI claim. The opened post-2015 paper is not a review and not a UI paper. Donner and Hardy fitted 25,280 individual learning curves, each with at least 500 measurements, from four cognitive tasks. A piecewise power law fit individual curves better than one smooth power law. They say the smooth power law is what appears when curves are averaged, and that individual curves combine gradual gains inside a strategy with discrete strategy shifts. — [Donner and Hardy, 2015, PDF](https://link.springer.com/content/pdf/10.3758/s13423-015-0811-x.pdf)
- The implications they state are for skill acquisition and theories of learning, including data-driven training. They state no interface rule. — [Donner and Hardy, 2015, PDF](https://link.springer.com/content/pdf/10.3758/s13423-015-0811-x.pdf)
- Why refuse: do not schedule onboarding, progressive disclosure, or feature unlocks on one smooth power curve, and do not tell the agent that practice time falls as a power of repetitions for every user. The Springer HTML for this paper redirected to a login host; the open-access PDF is the source that was read. — [Springer article page, blocked redirect](https://link.springer.com/article/10.3758/s13423-015-0811-x)
- Gap inside this refusal: Heathcote, Brown, and Mewhort (2000), the NN/g power-law article, and the small adaptive-interface study found in search were not opened. Do not cite them.

#### 4. Refuse the Zeigarnik effect as an unfinished-task memory law

- The opened meta-analysis of the interrupted-task paradigm says the memory advantage for unfinished tasks has been hard to replicate. The authors’ synthesis found no memory advantage for unfinished tasks. They conclude that the Zeigarnik effect lacks universal validity and may depend on conditions that were more common historically, including the experimenter’s authority, situational demands, and task involvement. — [Ghibellini and Meier, 2025, PDF](https://link.springer.com/content/pdf/10.1057/s41599-025-05000-w.pdf)
- Why refuse: do not leave a task unfinished, open, or interrupted so that the user will remember it better. Do not cite Zeigarnik as the mechanism for badges, drafts, or nagging.
- The pooled recall ratio was not in the extracted passages. Do not invent one.

#### 5. Refuse the Ovsiankina effect as a progress or completion law

- The same meta-analysis says there is a general tendency to resume interrupted tasks, and that this resumption effect has been more consistent than the memory effect. — [Ghibellini and Meier, 2025, PDF](https://link.springer.com/content/pdf/10.1057/s41599-025-05000-w.pdf)
- The opened paper also says resumption is not the same thing as intrinsic motivation. Summarizing Reeve, Reeve, and colleagues’ puzzle study, it says competence feedback affected both a resumption index and a time-on-task intrinsic-motivation index, the intrinsic-motivation index moved more, and people still showed intrinsically motivated behavior after tasks were completed. — [Ghibellini and Meier, 2025, PDF](https://link.springer.com/content/pdf/10.1057/s41599-025-05000-w.pdf)
- Why refuse: a lab tendency to pick up an interrupted task is not evidence that progress chrome, open loops, or unfinished-task UI increases completion. Goal gradient and endowed progress already cover progress-toward-a-goal. The resumption percentage was not in the extracted passages. Do not invent one.

#### 6. Refuse “stay alert” as the design response to a vigilance decrement

- The opened review says that, in Mackworth’s monograph, urging the watcher to be especially attentive had no effect, whereas a salient interruption or feedback could reduce or eliminate the decrement. — [Klein and Feltmate, 2025](https://www.frontiersin.org/journals/cognition/articles/10.3389/fcogn.2025.1632885/full)
- Why refuse: do not add motivational copy as the fix for a long rare-signal monitor. This refusal is the design half of addition 2. It does not cancel the decrement itself.

### Inferences
- The menu refusal and the power-law refusal are the same kind of mistake: a number from a memory or practice curve is being used as a layout constant. Visible options and individual learners do not obey that constant.
- Zeigarnik and Ovsiankina are often sold as one “unfinished tasks stick” law. The opened meta-analysis splits them. The memory half fails as a general effect. The resumption half is real enough to mention and still too weak, and too overlapping, to add.
- A vigilance section that only says “detection can fall over a long rare-signal watch” is worth adding. A vigilance section that says “the user is fatigued, so tell them to concentrate” is not.

### Gaps
- Ego depletion and decision fatigue: not confirmed. PubMed for Vohs et al. (2021) returned an empty page, and the APS abstract page failed. Do not report an effect size. Do not add a willpower-tank section, and do not write that the effect has been refuted, because these notes did not read the replication. Ryan and Deci’s opened review mentions “vitality and depletion” as an SDT topic. That sentence is not a replication test and does not settle the resource model. — [PubMed 34520296, unusable](https://pubmed.ncbi.nlm.nih.gov/34520296); [APS page, failed](https://www.psychologicalscience.org/journals/psychological-science/0956797621989733/)
- Aesthetic-usability effect: the ACM HTML page returned only a bot wall (“Just a moment…”). Blocked. Do not claim that beauty raises perceived usability, and do not claim that the effect reverses after use or shrinks when fluency is controlled. Processing fluency is already in the skill, so a future section would need a decision fluency does not already cover. — [ACM page, blocked](https://dl.acm.org/doi/fullHtml/10.1145/3544549.3585739)
- Situation awareness: no Endsley or Dekker page opened. Refuse it as a design law the agent can apply, because “awareness” is a mental state and the skill forbids inferring mental state from a screen. Do not confirm or deny Endsley’s display principles or Dekker’s critique. Those pages were not read.
- Jakob’s law, Tesler’s law, and banner blindness: no page opened. Do not add them. Do not label them practice or evidence. A later pass needs a primary or a critical review for each, separately. Banner blindness may or may not be distinct from habituation, visual attention, and von Restorff. That comparison was not made from an opened source.
- Social proof and informational cascades: no page opened. Do not add a “show what others did” rule, and do not claim that herding is too unreliable to matter. Both claims are unread.
- Filled versus unfilled time: no page opened. Do not add it beside perceived waiting. A later pass has to check the direction of the effect, because a filled interval is not automatically a shorter wait.
- Mental models: no Norman page opened. Do not add a mental-models section. Whether the system-image claim is more than familiar conventions plus predictive processing is unread. Do not infer a user’s model from the screen in any case.

## Should a motivation section exist?

### Takeaway
Yes, add a short motivation section limited to autonomy- and competence-supportive reasons, real choice, and informational feedback, and do not let it diagnose motivation or repeat goal gradient.

### Cited Findings
- The skill mentions motivation and has no motivation section. The opened 2019 Ryan and Deci review is inside the requested 2018–2026 window and is the only motivation review that returned readable text. It supports a needs framework, not a screen measure. — [Ryan and Deci, brick-by-brick preprint PDF](https://selfdeterminationtheory.org/wp-content/uploads/2019/06/2019_RyanDeci_BrickByBrick_PrePrint.pdf)
- Goal gradient and endowed progress remain the progress rules. The new section should fail a fixture whose only change is a progress indicator. — [Ghibellini and Meier, 2025, PDF](https://link.springer.com/content/pdf/10.1057/s41599-025-05000-w.pdf); [Ryan and Deci, brick-by-brick preprint PDF](https://selfdeterminationtheory.org/wp-content/uploads/2019/06/2019_RyanDeci_BrickByBrick_PrePrint.pdf)

### Inferences
- Without the wording rule, “motivation” in the router will be implemented as streaks, guilt, or unfinished-task tricks. Those are the patterns the opened SDT and Zeigarnik sources do not support.
- The section should be written as hypotheses the agent can apply to its own UI and prompts. It should not be written as a way to explain the user.

### Gaps
- Ryan, Duineveld, and colleagues’ 2022 meta-review of 60 SDT meta-analyses was not readable, so the strength of the meta-analytic case is not confirmed here. — [PsyArXiv shell, unusable](https://psyarxiv.org/gk5cy_v1)
- No opened study measured autonomy or competence support in a coding-agent interface.
- Ego depletion’s replication status is a separate unread question and should not be folded into the motivation section.
