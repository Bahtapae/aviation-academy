---
id: MILESTONES
title: Milestones — what 25%, 50%, 75%, and 100% mean
checked: 2026-12-01
---

# Milestones

Each milestone is defined by **named lessons** and **features you can test**. A lesson only counts when it meets the definition of done below. Partial work does not count.

Back to [[00 Curriculum Map]].

## Definition of done (applies to every lesson)

A lesson counts toward a milestone only when **all** of these are true:

1. It has: a decision hook, "what you'll be able to do" (explain / decide / practice with your instructor), short segments each ending in a question, a worked example or step-by-step reasoning, an independent scenario, a legal-vs-guidance-vs-rule-of-thumb breakdown, and a sources list with page numbers and a check date.
2. Every concept it teaches has a concept note and **at least two** original practice questions, so a missed question can be retried with a different one.
3. Every wrong answer choice has an explanation of why it's tempting and why it's wrong.
4. Every number in a worked example or answer key has been recomputed by a script.
5. It passes the automated validator (links, IDs, answer keys, ACS codes, sources).
6. It has had a technical accuracy review against the FAA sources.
7. It renders correctly on the website on desktop and phone.

## Phase 1 — 25% ✅ (this build)

**Lessons (10):** GS-01, ATM-01, ATM-02, INS-01, INS-02, AERO-01, AERO-02, AERO-03, PERF-01, PERF-02

**Theme:** the physics and performance foundation, ending in a real takeoff go/no-go decision with a performance chart.

**Testable features:**
- [x] Home page with a clear start, and **Resume** that returns you to the exact segment you left
- [x] Lesson player: decision hook → prediction → segments with a question each → worked example → scenario
- [x] Feedback on every answer explaining the right answer and the trap in the option you picked
- [x] Wrong answer → **one click to the concept** you missed → **try a different question** on it
- [x] "Not sure" option that changes scheduling
- [x] End-of-lesson re-check of anything missed in that lesson
- [x] **Review queue** with spaced scheduling (same day, 1, 3, 7, 16, 35 days)
- [x] Progress showing **Studied** and **Demonstrated** separately
- [x] Curriculum map page showing all 40 lessons and phases
- [x] Source index page with links and check dates
- [x] Works on desktop and phone, light and dark
- [x] Obsidian vault: curriculum map, milestones, source index, learning design, 10 lesson notes, concept notes, diagrams
- [x] One build script that turns the vault into the website, plus a validator
- [x] Tested end-to-end: first lesson → wrong answer → concept → retry → review queue

### Phase 1 verification record (2026-12-01)

- **Validator:** `scripts/build.mjs --check` passes: every link resolves, every answer key is a valid choice, every choice has an explanation, every ACS code is on the verified list, and every concept has at least 3 standalone questions.
- **Numbers:** `scripts/verify-numbers.mjs` recomputes 91 values (pressure and density altitude, load factor, stall speeds, TAS, every chart interpolation and margin) and checks the notes state them.
- **Browser test:** `tests/journey.mjs` passes 47 checks: first lesson → wrong answer → concept → different question → end-of-lesson recheck → resume → review a day later (time-shifted) → missed item returns in the session → Demonstrated count. Every lesson completes, all 99 questions render, and no page scrolls sideways at phone width.
- **Accessibility:** automated WCAG 2 A/AA check (axe-core) shows no violations on any page, light or dark.
- **Independent technical review** against PHAK, AFH, ACS, 14 CFR, and FAA safety publications found 4 errors and 7 minor issues, all fixed:
  - PERF-01's prediction key said "test pilot in ideal conditions"; the PHAK says average piloting skill.
  - VA was presented as absolute protection; it now carries the PHAK's limits (one input, one axis, smooth air; gusts can exceed limits at any speed).
  - The 14 CFR 61.39 rule was worded backwards; the example was right.
  - The suggestion that only VA varies with weight was wrong; VS0 and VS1 are marked at maximum weights.
  - Minor fixes: 91.103(b)(1) vs (b)(2) scope, the density-altitude error band, the rule-of-thumb definition, three page citations, the stall-recovery wording, the full VA definition, and two editorial fixes.

## Phase 2 — 50%

**Lessons (10):** INS-03, AERO-04, PERF-03, PERF-04, SYS-01, SYS-02, REG-01, REG-02, REG-03, ADM-01

**Theme:** the airplane itself and the rules for the pilot and the aircraft.

**Testable features:**
- [ ] Interactive weight-and-balance worksheet inside PERF-04, with results checked against hand calculations
- [ ] Mixed review sessions that interleave concepts across modules
- [ ] Progress backup: export and import a file, since progress lives in one browser
- [ ] Search across lessons and concepts
- [ ] ACS coverage page: every ACS element touched so far, marked studied / demonstrated

## Phase 3 — 75%

**Lessons (10):** NAV-01, APT-01, APT-02, ASP-01, ASP-02, ASP-03, WX-01, WX-02, WX-03, WX-04

**Theme:** where you can fly, how to talk, and how to read the weather.

**Testable features:**
- [ ] METAR/TAF decoding drill using the real formats
- [ ] Airspace "tell them apart" drill (interleaved practice where it helps most)
- [ ] Sectional chart excerpts with labeled callouts
- [ ] "Weak areas" report grouped by ACS code, the way the real test report lists missed areas

## Phase 4 — 100%

**Lessons (10):** WX-05, REG-04, NAV-02, NAV-03, NAV-04, HF-01, MAN-01, MAN-02, MAN-03, CHK-01

**Theme:** putting it together: navigation, decision-making, maneuvers, and the checkride.

**Testable features:**
- [ ] Timed 60-question practice knowledge test (2 hours, 70% to pass) drawn from all lessons, with missed questions reported by ACS code
- [ ] Oral-exam scenario mode: an examiner-style question chain that branches on your answers
- [ ] End-to-end cross-country planning project (route, weather, performance, weight & balance, go/no-go)
- [ ] Full content re-check of every source and check date
- [ ] Accessibility pass (keyboard, screen reader, contrast)
