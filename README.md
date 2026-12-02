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

## Commands

| Command | What it does |
|---|---|
| `npm install` | Installs the two build dependencies (`marked`, `yaml`) |
| `node scripts/build.mjs --check` | Validates the vault and writes nothing. Fails on broken links, bad answer keys, missing explanations, unverified ACS codes, concepts with fewer than 3 standalone questions, missing lesson sections, or uncited lessons. |
| `node scripts/build.mjs` | Validates, then writes `data/curriculum.json` |
| `node scripts/verify-numbers.mjs` | Recomputes every number in worked examples and answer keys (density altitude, load factor, chart interpolation, margins) and checks the notes state them |
| `python3 scripts/diagrams.py` | Regenerates the SVG diagrams from computed geometry |
| `node tests/journey.mjs [url]` | End-to-end browser test of the learner journey. Needs Playwright and a static server on the repo root (e.g. `python3 -m http.server 8765`). |

## Progress and privacy

Progress is stored in the learner's browser (`localStorage`) and never leaves it. Clearing site data resets it.

## Content status

Phase 1 of 4 (10 of 40 lessons). See `vault/Ground School/01 Milestones.md` for what each phase adds and the definition of "done."

This is study material. It supports, and never replaces, training with a certificated flight instructor and the FAA's own publications.
