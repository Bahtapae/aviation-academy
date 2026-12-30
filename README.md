# Aviation Academy

A private pilot ground school (FAA Private Pilot, Airplane Single-Engine Land), built from an Obsidian vault.

**Live site:** https://bahtapae.github.io/aviation-academy/

## How it fits together

A static site: GitHub Pages serves this folder as it is, there is no server and no account. Every student's progress stays in their own browser.

| Address | What it is |
|---|---|
| `/` (`index.html`) | The front page. It is also the master for every other course page |
| `course/<id>/` | One page for each of the twelve sections, always in three steps: 1 Watch (videos), 2 Study, 3 Test. **Made by `node scripts/build-pages.mjs`, never by hand.** Ids: `becoming basics flight systems performance weather airports airspace navigation judgment planning maneuvers` |
| `how-it-works/`, `sources/`, `404.html` | The text pages, made by the same script |
| `practice-test/`, `oral-exam/`, `mistakes/`, `words/`, `search/` | "Ready for the real test?": pages for the whole course, made by the same script and drawn by the modules in `assets/ready/` |
| `becoming/ basics/ aero/ systems/ performance/ weather/ airports/ airspace/ navigation/ flight/ cockpit/ planning/ maneuvers/` | The lesson apps of Sections 1 to 12. Study is `#study`, the test is `#test` (Section 10: `flight/?start=study`, `cockpit/#test`) |
| `emergencies/` | "When something goes wrong", 36 more exercises of Section 10. The same engine as Section 1 (`walkaround/src/becoming/`), with its own lessons in `walkaround/src/emergency/`; built by `node walkaround/build-emergencies.mjs` (run it inside `walkaround/`) |
| `maneuvers/` | Section 12, Flying exercises: the engine of Section 1 with a 3D picture and flights that the student flies. 17 parts; the first eight (four basics, engine start and taxi, takeoff, pattern, landing, slow flight, spins, emergency descent) have the ids 10 to 17, because the ids are in the saved progress of students. Lessons in `walkaround/src/maneuvers/` (`first.js` and `bank1.js` are the first eight parts), the flights in `walkaround/src/fly/` (flown by the flight model of Test Yourself); built by `node build-maneuvers.mjs` inside `walkaround/` (again after new videos, because it only links to videos that exist); still pictures from `capture-maneuvers.cjs` |
| `about/ contact/ privacy/ terms/ story/` | Drafts. The texts are in `content/pages/`; `{{TODO:...}}` is an empty place that only the owner can fill in. As long as a name stands in `DRAFTS` in `scripts/build-pages.mjs`, nothing links to the page and search engines are asked to leave it out. When it is ready: take the name out of `DRAFTS`, put a link into the footer of `index.html`, run the script |
| `for-instructors/` | For a flight instructor who checks the course: every sentence with its source, the questions, the open doubts, the FAA's list, and marks and notes that can be saved as a file. Nothing links to it. `node scripts/build-instructor.mjs [tests.json]` makes the lists in `assets/instructor/` (again after new videos or lessons, after `build-search`); `content/instructor/core.json` says what comes first; the page is `assets/ready/review.js` |
| `walkaround/`, `test-yourself/` | Explore the Cessna, and the whole flight on your own |
| `#/course/3` and other old addresses | Sent on to the new ones by `assets/site.js` |
| `#/drafts` | The first ten lesson drafts (built from `vault/` into `data/curriculum.json`). Only the owner sees them, with developer mode on in Settings |

Where things are:

- `assets/course.js`: the list of sections, a student's progress (`placeOf`), the front page and the section pages. `assets/sections.js`: what each section page says. `assets/site.js`: the router, the outline and Settings. `assets/basics-videos.js`: the video list and player of every section. `assets/drafts.js`: the old drafts.
- A section is finished when its test is passed with 70 percent (`PASS` in `assets/course.js`; the lesson apps use `walkaround/src/passline.js`).
- **Practice test:** `content/practice/bank/a.mjs` to `i.mjs` (355 questions, 60 kinds, at least five of each, so five tests repeat nothing). `node scripts/build-practice.mjs` writes `assets/practice/bank.json` and `oral.json`; with `--check <folder>` it looks up every quotation in the FAA texts of that folder (plain text files named as in `content/practice/sources.mjs`). The figures in `assets/practice/fig/` come from the FAA's test book, FAA-CT-8080-2H.
- **Oral exam:** `content/practice/oral/` (63 questions, each with the points of a good answer). `content/practice/voice.py` records the examiner (Kokoro) into `assets/practice/voice/`; `assets/ready/hear.js` finds the points in what the student said.
- **Mistakes:** one list for all sections, `assets/ready/store.js` (`localStorage` key `aviation-academy-mistakes-v1`). The tests of the lesson apps write to it too. A mistake comes back after 2 days, then 5, then 14; right three times and it is known.
- **Words and search:** `content/words/words.mjs`, then `node scripts/build-words.mjs [--check <folder>]`, `node scripts/build-search.mjs` and `node scripts/build-pages.mjs`, in this order. Run the last two after every new lesson or video. `course/<id>/#video-<video>@<seconds>` opens a video at that second.
- `content/<section>/videos/`: scripts, captions and covers of the videos (Section 11: `content/flight-planning/videos`). Most video files are on Bunny Stream, not in this repo. `python3 content/key-points.py <part>` writes the page for the flight instructor: every sentence of a part with its source.
- **The short way:** `content/short-way.json` names the videos a student must see. `node scripts/build-pages.mjs` puts the counts and times into `assets/video-counts.js`; the switch is in `assets/basics-videos.js`. A new video that a student must see goes into that list by hand.
- **Before a test:** how many questions, how many you need and how long it takes come from one place, `assets/ready/testfacts.js`. The section pages and the first screen of every test read it.
- **3D for the videos:** `walkaround/src/plan/demo/` (`node build-plan-demo.mjs`). `flyworld.js` is the Cessna over the fields, `stunts.js` the biplane, the parachutes and the things that fall, `glcards.js` the two screens of the glass cockpit. `walkaround/src/fly/pattern-line.json` is the real way of the flight around the pattern: the lesson and the videos draw it, so the airplane stays on its line.
- `docs/acs-coverage.md`: the course compared with every knowledge and risk point of the FAA's private pilot standards: taught, in part, missing. Written by `python3 content/acs/build.py`; change the lists there when a lesson is added.
- After a change to `index.html`, `assets/sections.js`, the list of sections or a videos `index.json`, run `node scripts/build-pages.mjs`. When the site moves to another address, change `SITE` in `scripts/site.mjs`, run it again and build every lesson app again.
- **One question card:** every section, both kinds of tests, the mistakes list and the oral exam ask with the same card: `assets/ready/qcard.js` (the pieces, as plain HTML) and `styles/question.css` (how it looks). The order never changes: count, situation, question, what to do, answers, result, one orange button. One click answers; only where a student must do more than one thing is there a Check button. After the answer nothing moves: the result comes below, and after a mistake a link to the exercise or video that teaches it. Pages bring their own data attributes and keep their own scoring. Where a picture matters the card stands beside it (`has-pic`), otherwise in the middle. The words (Right. / Not quite. / Check / Next question / Stop for now) are in `WORDS`.
- **One look:** the course pages and the lesson pages share light panels, black text, one orange button for the next step, blue links. Colors: `:root` in `styles/styles.css`; the lesson pages take the same values in `styles/studio-app.css`, `walkaround/flight-studio.css`, `walkaround/src/plan/css/` and in the `:root` of their own page.
- **Light and dark:** the styles are written in light colors only. `scripts/dark-css.mjs` puts a dark color beside each one (`light-dark()`), and `assets/theme.js`, loaded first on every page, says which look is on (the button in the bar, kept in this browser as `aa-theme`; a new visitor gets the light look). The shared style sheets are in `styles/` and are made into `assets/` by `scripts/build-css.mjs`; the lesson pages get theirs in `walkaround/build*.mjs`. A dark color of your own: write it in a comment after the value, `#fff /*dark:#000*/`, or `/*dark:keep*/`. A chart or a page of a handbook stays light with `color-scheme: light`. On the front page the dark look shows the same scene at night.
- Share pictures (`assets/share/`) come from `node walkaround/capture-share.cjs`.
- The section covers (`assets/home/sec-*.webp`) and the thumbnails of the 598 videos (`poster.jpg`) are Blender pictures of the course's own Cessna: `walkaround/covers/README.md` says how to make a new one.

### The Section 10 cockpit (`cockpit/`)

- Built by `cd walkaround && node build-cockpit.mjs` from `walkaround/src/cockpit/` and `walkaround/cockpit.html` into one self-contained page, `cockpit/index.html`.
- It imports the same airplane model code as the walkaround (`plane.js` and what it uses), so the aircraft, cockpit, windows, wings, materials and textures are identical.
- Its renderer, camera, look controls, sky, ground, clouds and sound are its own. Building or changing it never rewrites `walkaround/index.html`.
- The airplane never moves. The farmland (procedural, `ground.js`) and the clouds (`clouds.js`) slide backward at 110 knots, about 2,000 ft below and around it.
- **Test:** `node tests/cockpit.cjs` enters from Section 10, looks left at the wing for 30 s of scene time, checks that the seat and the wing stay put on screen while the ground and clouds move, then exits back to Section 10.

### The Pilot Judgment and Risk question bank

- **Data:** `walkaround/src/cockpit/bank/`. `official.js` holds the FAA sample questions word for word, with test, question number, page, printed code and how the answer was settled (the FAA publishes them without keys). `original-a.js` to `original-e.js` hold the original practice questions. `objectives.js` lists the FAA-S-ACS-6C objectives in scope (and the ones left out, with reasons). `sources.js` lists every document, AIM paragraph, CFR section and handbook heading a question may cite.
- **Every question** has an ID, a source label, an exact reference, an ACS objective, three choices, one best answer, an explanation for each choice, a phase and a weather setting (`clear` or `storm`). Questions sharing a `scenario` are shown back to back and share the weather.
- **Storm only when tagged:** `storm` is used only when the question puts you in flight with a thunderstorm in view and the decision is about it. A storm that is only mentioned (a forecast, a report, a fact) stays `clear`.
- **Check:** `cd walkaround && node validate-bank.mjs` checks shape, unique IDs, near-duplicates, objective codes and coverage, citations against the verified lists, official-question sourcing, the storm rules, and that nothing claims a question appeared on a real exam. `--report` also writes `docs/pilot-judgment-bank.md` (coverage table, official samples, storm list, books needed).
- **Panel and storm code:** `study.js` (sessions, saved progress in `localStorage` key `aviation-academy-judgment-v1`) and `storm.js` (cumulonimbus, rain shaft, lightning, darkened sky and haze ahead, optional sound). `build-cockpit.mjs` also writes `cockpit/bank-summary.json` for the Section 10 page.
- **Test:** `node tests/judgment.cjs` answers every question through the live panel (topic by topic), checks marking, explanations and sources, filters, missed review, saved progress and keyboard use, then runs clear → storm → clear on a desktop window and a phone, including restart and exit.

### What the 3D simulator depends on (don't break these)

- **`walkaround/index.html` and `basics/index.html`**: two self-contained pages built by `cd walkaround && node build.mjs` from `walkaround/src/walk/` (scene, camera, airplane, one part panel) and `walkaround/src/basics/` (Section 2), with `walkaround/walk.html` as the page. Both load the model from `walkaround/models/` (`c172s.glb`, `c172s-rig.json`, `draco/`).
- **The guided flight** (`flight/`) uses the same airplane since December 2026 (`walkaround/src/flight/app.js`). Loading waits for `walkaround/models/`.
- **Links**: the site links to `walkaround/` from the top bar and home page and to `basics/` from Section 2; the pages link back to `../`.
- **Nothing else is shared.** The pages read nothing from `assets/`, `data/` or the course code, except that the course page reads saved progress (`aviation-academy-basics-v1` for Section 2, `aviation-academy-flight-v1` for Section 3) to show it.
- **Regression tests:** `node tests/walkaround.cjs` (Explore the Cessna) and `node tests/basics.cjs` (Section 2).

## Commands

| Command | What it does |
|---|---|
| `npm install` | Installs the two build dependencies (`marked`, `yaml`) |
| `node scripts/build.mjs --check` | Validates the vault and writes nothing. Fails on broken links, bad answer keys, missing explanations, unverified ACS codes, concepts with fewer than 3 standalone questions, missing lesson sections, or uncited lessons. |
| `node scripts/build.mjs` | Validates, then writes `data/curriculum.json` |
| `node scripts/build-css.mjs` | Makes `assets/*.css` from `styles/`, with the dark look |
| `node scripts/build-pages.mjs` | Writes every course page, the text pages, the video counts and the site map |
| `node tests/section-pages.cjs` | Every section page, the front page and the text pages at six screen sizes (`SIZES=390x844` for one) |
| `node tests/theme.cjs [switch pages home] [computer\|phone]` | The dark look: the button and what it remembers, and every page read in the dark (contrast, white areas, width) |
| `node tests/progress.cjs [computer\|phone]` | Many made-up students: what the front page and the section pages say for each of them |
| `node tests/videos.cjs [ids]` | The video player in every section: next video, going on where the student stopped, watched marks, progress |
| `node tests/ready.cjs [test mistakes oral words search links] [computer\|phone]` | The practice test (five in a row, no question twice), the list of mistakes over 21 days, the oral exam, the word list, the search, and that every link of a question leads somewhere |
| `node tests/oral-answers.mjs` | Does the oral exam find the points in answers that use other words than ours |
| `node tests/mistakes.cjs` | A wrong answer in the test of every section reaches the one list of mistakes |
| `node scripts/verify-numbers.mjs` | Recomputes every number in worked examples and answer keys (density altitude, load factor, chart interpolation, margins) and checks the notes state them |
| `python3 scripts/diagrams.py` | Regenerates the SVG diagrams from computed geometry |
| `node tests/section1.mjs [url]` | A brand-new student's way from the front page through Section 1 |
| `node tests/becoming.cjs` | Section 1: every exercise of Study and the test of 50 questions |
| `node tests/maneuvers.mjs`, `node tests/maneuvers.cjs` | Section 12: every film against the FAA's limits and every flight of the student with a robot pilot (without a page); all 168 exercises (one wrong and one right answer each) and the test of 45 questions out of 85 on a computer and a phone (`computer`, `phone`, `small`, `3d` run one part) |
| `node tests/emergencies.cjs` | Section 10, "When something goes wrong": every exercise, on a computer and a phone |
| `node tests/airspace.cjs`, `node tests/airspace-jet.cjs [computer\|phone]`, `node tests/airspace-show.cjs [computer\|phone]` | Section 8: Study and the test; the part with the military jet; the part on aerobatics and parachutes |
| `node tests/journey.mjs [url]` | End-to-end browser test of the learner journey. Needs Playwright and a static server on the repo root (e.g. `python3 -m http.server 8765`). |
| `node walkaround/validate-bank.mjs [--report]` | Validates the Pilot Judgment and Risk question bank (run from `walkaround/`) |
| `node walkaround/check-basics.mjs [--doc]` | Checks Section 2's 55 parts (views, Study text, sources, a Test question that never names its part, and that every model part they use exists); `--doc` writes `docs/airplane-basics.md` |
| `node tests/walkaround.cjs` | Explore the Cessna as a student uses it: one airplane, no replay, the name under the pointer, one panel per part, Look closer, door, Get in and out, the engine, phone |
| `node tests/basics.cjs` | Section 2: two choices beside the airplane, a new order on every start, every part once before repeats, every camera view measured on its part, labels hidden in Test until the answer, phone |
| `node walkaround/check-study.mjs [--text out.txt]` | Traces every word and decision in the guided flight back to the Study card that teaches it (cards, words and their FAA sources: `docs/study-for-this-flight.md`), and fails if the flight uses a word before Study teaches it or if Study gives away a flight answer (run from `walkaround/`) |
| `node tests/study-flight.cjs` | Study for This Flight, then the flight it prepares, in one sitting: every card and its practice, Start Guided Flight, words opened mid-decision, Review this concept after misses, and every underlined word in the flight traced to its card |
| `node tests/study.cjs`, `node tests/guided-delay.cjs`, `node tests/guided-flight.cjs` | Section 10 as a student uses it: the Study cards (definitions, practice, sources, resume, keyboard, phone, reduced motion) and the guided flight's branches (delay on the ground, divert early, press on and turn late), with the debriefs |
| `node tests/judgment.cjs [url] [bank\|weather\|page]` | The question bank in the live cockpit: every question reachable, answering, progress, and clear → storm → clear on desktop and phone |

## Progress and privacy

Progress is stored in the learner's browser (`localStorage`) and never leaves it. Clearing site data resets it.

This is study material. It supports, and never replaces, training with a certificated flight instructor and the FAA's own publications.
