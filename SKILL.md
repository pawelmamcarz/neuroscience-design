---
name: neuroscience-design
description: Apply 5 neuroscience and psychology principles (Cross-modal Perception, Habituation, Predictive Processing, Occupied vs. Unoccupied Time, and Hick's Law) when designing, reviewing, or building user interfaces, interactions, loading states, and product flows. Use when creating UI/UX specs, frontend components, design systems, or auditing why an app feels clunky, stale, or overwhelming.
---

# Neuroscience-Driven Product & UI Design

Use these five principles—derived from neuroscience and behavioral psychology—to make digital products feel calm, effortless, premium, and intuitive without high implementation cost.

---

## 1. Cross-modal Perception (Tiny Details Signal Quality)

**Mechanism:** The brain judges overall product quality based on subtle, multi-sensory details (visual, tactile/haptic, and auditory cues) rather than just core functionality.

**Design Rules:**
- Pair key user actions with crisp, subtle feedback across senses where supported (e.g., tactile micro-animations, haptic feedback on mobile keyboards/toggles, subtle sound cues for confirmations).
- Polish the "feel" of frequent interactions (scrolling, tapping, toggling, closing modals) so they feel intentional and sturdy rather than flat or lifeless.
- Prioritize high-frequency touchpoints—small refinements on actions users repeat dozens of times create a disproportionate perception of premium quality.

**Avoid:**
- Leaving primary interactions completely silent, static, or lacking state transitions.
- Overusing heavy, distracting effects that slow down the interaction.

---

## 2. Habituation / Sensory Processing (Prevent Stale Experiences)

**Mechanism:** The brain tunes out anything that repeats unchanged over time. When an interface or content stream never evolves, users stop noticing its value and the product begins to feel old and stale.

**Design Rules:**
- Keep the experience feeling alive through regular, visible iteration—fresh content, updated lessons/announcements, and periodic UI refinements.
- Surface new features, improvements, or dynamic content thoughtfully so returning users experience novelty rather than complete repetition.
- Audit long-lived screens for "visual staleness" where users have habituated to clutter or outdated patterns.

**Avoid:**
- Leaving a product's UI, copy, and content static for long periods without visible updates.
- Letting repetitive clutter accumulate in primary views where users tune it out or feel subconsciously fatigued.

---

## 3. Predictive Processing (Leverage Familiarity Over Novelty)

**Mechanism:** The brain constantly predicts what will happen next. When a prediction is right, the experience feels calming and effortless; when it is wrong, it feels uneasy and broken.

**Design Rules:**
- Default to established, familiar interaction patterns rather than inventing custom gestures or controls just to look different.
  - Standard mobile patterns: swipe left/right to navigate, swipe up to interact with bottom navigation, long press for context menus.
- Ensure visual affordances match their actual behavior (e.g., elements that look clickable must behave like buttons/links; controls should match users' mental models).
- Preserve muscle memory and physical/platform conventions for critical or safety-sensitive actions.

**Avoid:**
- Inventing non-standard navigation or hidden gestures where familiar patterns already exist.
- Mismatched affordances (controls that look like one interaction type but trigger another).

---

## 4. Occupied vs. Unoccupied Time (Design the Wait)

**Mechanism:** Unexplained, passive waiting makes wait times feel significantly longer. When users know *why* they are waiting and see active progress, the exact same duration feels much shorter.

**Design Rules:**
- Never show a static, silent spinner for multi-step or long-running operations.
- Occupy the wait state with meaningful, dynamic feedback:
  - Step-by-step progress indicators showing exactly where in the process the system is.
  - Live, changing status copy that narrates current work (e.g., *"Searching through your folders..."* → *"Identifying your needs..."*).
  - Lightweight, purposeful animations or micro-activities that keep the user informed.

**Avoid:**
- Blank screens, frozen UI, or generic infinite spinners without context or changing status text.

---

## 5. Hick's Law (Reduce Choices to Remove Overwhelm)

**Mechanism:** Decision time and cognitive overwhelm increase with the number of options. Curated, constrained choices feel calmer, faster, and more luxurious.

**Design Rules:**
- Display only what is relevant to the user in the current moment.
- Hide or progressively disclose features and settings that 90% of users never interact with.
- Remove unneeded features rather than keeping them "just in case."
- Guide users through complex workflows step-by-step using structured sequences (e.g., focused checklists) instead of presenting every option at once.

**Avoid:**
- Crowded dashboards, sprawling menus, or exposing power-user/edge-case controls in primary flows.
- Asking users to make multiple unrelated decisions on a single screen.

---

## Design Review & Implementation Workflow

When designing a new feature or auditing an existing interface:

1. **Audit Cognitive Load (Hick's Law):** Identify what can be removed, hidden behind progressive disclosure, or turned into a guided checklist.
2. **Verify Mental Models (Predictive Processing):** Check every control, gesture, and navigation pattern against platform standards. Replace clever/novel mechanics with familiar ones.
3. **Inspect Wait States (Occupied Time):** Find every loading state, API wait, or transition > 300ms and add dynamic status copy or clear stage indicators.
4. **Add Sensory Polish (Cross-modal Perception):** Add subtle micro-interactions, state transitions, haptics (where applicable), and crisp visual feedback on core actions.
5. **Plan for Freshness (Habituation):** Ensure the layout supports dynamic updates, fresh content, or periodic visual/functional iteration so it doesn't feel static over time.

---

## Pre-Ship Checklist

- [ ] **Cross-modal Perception:** Do primary actions have crisp visual, tactile/haptic, or micro-interaction feedback?
- [ ] **Habituation:** Does the experience avoid feeling static or stale, with room for fresh content or iterative updates?
- [ ] **Predictive Processing:** Do all gestures, controls, and navigation patterns match familiar platform conventions?
- [ ] **Occupied Time:** Do all loading/processing states show active progress or changing status copy instead of unexplained waiting?
- [ ] **Hick's Law:** Are non-essential options hidden, unneeded features removed, and multi-step flows guided (e.g., via checklists)?
