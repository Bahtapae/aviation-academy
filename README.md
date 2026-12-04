# Aviation Academy

A private pilot ground school (FAA Private Pilot, Airplane Single-Engine Land), built from an Obsidian vault.

**Live site:** https://bahtapae.github.io/aviation-academy/

## How it fits together

```
vault/Ground School/     ← source of truth (Obsidian notes: lessons, concepts, sources, diagrams)
        │  node scripts/build.mjs   (validates, then builds)
        ▼
data/curriculum.json     ← what the website reads
index.html + assets/     ← the static web app (GitHub Pages serves this folder as-is)
```

The same `Ground School` folder lives in the Obsidian vault on the author's computer. Edit it there, copy it into `vault/`, then rebuild.

## Site layout (December 2026 redesign)

| Route | What it is |
|---|---|
| `#/` | Home: **Start here — Becoming a private pilot**, the 11-section path ahead, and Explore the Cessna |
| `#/course/1` (`/1`–`/4` for each part) | Section 1, fully interactive. Content and sources live in `assets/course.js` |
| Course outline button | Opens the 11-section outline from any page |
| `#/drafts` (also `#/map`) | The earlier 10 vault-built lessons, still working with their progress, to be reworked into the new sections |
| `walkaround/` | The 3D Cessna simulator (Explore the Cessna) |
| `#/course/2` → `flight/` | Section 2, Pilot judgment and risk. Two ways in, side by side: **Study for This Flight** (16 cards built from the flight, in flight order) and **Start Guided Flight** (one flight in the Cessna 172 where the student makes the pilot's decisions). See `walkaround/src/flight/README.md` |
| `#/course/2` → `cockpit/` | Section 2 practice: Enter cockpit fades into the left seat in cruise, with the full question bank in a side panel (bottom sheet on phones) |

### The Section 2 cockpit (`cockpit/`)

- Built by `cd walkaround && node build-cockpit.mjs` from `walkaround/src/cockpit/` and `walkaround/cockpit.html` into one self-contained page, `cockpit/index.html`.
- It imports the same airplane model code as the walkaround (`plane.js` and what it uses), so the aircraft, cockpit, windows, wings, materials and textures are identical.
- Its renderer, camera, look controls, sky, ground, clouds and sound are its own. Building or changing it never rewrites `walkaround/index.html`.
- The airplane never moves. The farmland (procedural, `ground.js`) and the clouds (`clouds.js`) slide backward at 110 knots, about 2,000 ft below and around it.
- **Test:** `node tests/cockpit.cjs` enters from Section 2, looks left at the wing for 30 s of scene time, checks that the seat and the wing stay put on screen while the ground and clouds move, then exits back to Section 2.

### The Pilot Judgment and Risk question bank

- **Data:** `walkaround/src/cockpit/bank/`. `official.js` holds the FAA sample questions word for word, with test, question number, page, printed code and how the answer was settled (the FAA publishes them without keys). `original-a.js` to `original-e.js` hold the original practice questions. `objectives.js` lists the FAA-S-ACS-6C objectives in scope (and the ones left out, with reasons). `sources.js` lists every document, AIM paragraph, CFR section and handbook heading a question may cite.
- **Every question** has an ID, a source label, an exact reference, an ACS objective, three choices, one best answer, an explanation for each choice, a phase and a weather setting (`clear` or `storm`). Questions sharing a `scenario` are shown back to back and share the weather.
- **Storm only when tagged:** `storm` is used only when the question puts you in flight with a thunderstorm in view and the decision is about it. A storm that is only mentioned (a forecast, a report, a fact) stays `clear`.
- **Check:** `cd walkaround && node validate-bank.mjs` checks shape, unique IDs, near-duplicates, objective codes and coverage, citations against the verified lists, official-question sourcing, the storm rules, and that nothing claims a question appeared on a real exam. `--report` also writes `docs/pilot-judgment-bank.md` (coverage table, official samples, storm list, books needed).
- **Panel and storm code:** `study.js` (sessions, saved progress in `localStorage` key `aviation-academy-judgment-v1`) and `storm.js` (cumulonimbus, rain shaft, lightning, darkened sky and haze ahead, optional sound). `build-cockpit.mjs` also writes `cockpit/bank-summary.json` for the Section 2 page.
- **Test:** `node tests/judgment.cjs` answers every question through the live panel (topic by topic), checks marking, explanations and sources, filters, missed review, saved progress and keyboard use, then runs clear → storm → clear on a desktop window and a phone, including restart and exit.

### What the 3D simulator depends on (don't break these)

- **`walkaround/index.html`**: one self-contained page (three.js and all simulator code bundled in). It's built from `walkaround/src/` by `walkaround/build.mjs --site .` and uses `walkaround/template.html`.
- **Google Fonts (B612)**: the simulator's only outside request.
- **Two links**: the site links to `walkaround/` from the top bar and home page, and the simulator links back to `../`.
- **Nothing else is shared.** The simulator reads nothing from `assets/`, `data/` or the course code, and the course code never touches `walkaround/`.
- **Regression test:** `node tests/simulator.cjs` checks free flight, the Fly-to moves, the door, getting in, slow motion, replay, getting out and the back link, starting from the home page link.

## Commands

| Command | What it does |
|---|---|
| `npm install` | Installs the two build dependencies (`marked`, `yaml`) |
| `node scripts/build.mjs --check` | Validates the vault and writes nothing. Fails on broken links, bad answer keys, missing explanations, unverified ACS codes, concepts with fewer than 3 standalone questions, missing lesson sections, or uncited lessons. |
| `node scripts/build.mjs` | Validates, then writes `data/curriculum.json` |
| `node scripts/verify-numbers.mjs` | Recomputes every number in worked examples and answer keys (density altitude, load factor, chart interpolation, margins) and checks the notes state them |
| `python3 scripts/diagrams.py` | Regenerates the SVG diagrams from computed geometry |
| `node tests/section1.mjs [url]` | A brand-new student's journey through the new home page and Section 1: mouse, keyboard-only sorting, phone with bottom sheet, reduced motion, dark theme |
| `node tests/journey.mjs [url]` | End-to-end browser test of the learner journey. Needs Playwright and a static server on the repo root (e.g. `python3 -m http.server 8765`). |
| `node walkaround/validate-bank.mjs [--report]` | Validates the Pilot Judgment and Risk question bank (run from `walkaround/`) |
| `node walkaround/check-study.mjs [--text out.txt]` | Traces every word and decision in the guided flight back to the Study card that teaches it (cards, words and their FAA sources: `docs/study-for-this-flight.md`), and fails if the flight uses a word before Study teaches it or if Study gives away a flight answer (run from `walkaround/`) |
| `node tests/study-flight.cjs` | Study for This Flight, then the flight it prepares, in one sitting: every card and its practice, Start Guided Flight, words opened mid-decision, Review this concept after misses, and every underlined word in the flight traced to its card |
| `node tests/study.cjs`, `node tests/guided-delay.cjs`, `node tests/guided-flight.cjs` | Section 2 as a student uses it: the Study cards (definitions, practice, sources, resume, keyboard, phone, reduced motion) and the guided flight's branches (delay on the ground, divert early, press on and turn late), with the debriefs |
| `node tests/judgment.cjs [url] [bank\|weather\|page]` | The question bank in the live cockpit: every question reachable, answering, progress, and clear → storm → clear on desktop and phone |

## Progress and privacy

Progress is stored in the learner's browser (`localStorage`) and never leaves it. Clearing site data resets it.

## Content status

Phase 1 of 4 (10 of 40 lessons). See `vault/Ground School/01 Milestones.md` for what each phase adds and the definition of "done."

This is study material. It supports, and never replaces, training with a certificated flight instructor and the FAA's own publications.
