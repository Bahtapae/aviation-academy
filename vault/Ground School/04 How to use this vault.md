---
id: VAULT-GUIDE
title: How to use this vault
---

# How to use this vault

This folder is the **source of truth** for the Aviation Academy website. The site is built from these exact notes, so a correction made here shows up on the site after the next build.

Back to [[00 Curriculum Map]].

## Folder layout

| Folder or note | What's in it |
|---|---|
| [[00 Curriculum Map]] | All 40 lessons, their IDs, prerequisites, and ACS codes |
| [[01 Milestones]] | What 25%, 50%, 75%, and 100% mean, and the definition of "done" |
| [[02 Source Index]] | Every FAA source, with edition, URL, pages used, and check date |
| [[03 Learning Design]] | The research behind how lessons are built |
| `Lessons/` | One note per lesson, named `ID Title` (e.g. `ATM-02 Pressure altitude and density altitude`) |
| `Concepts/` | One short note per concept, with extra practice questions at the bottom |
| `Diagrams/` | SVG diagrams embedded in lessons and concepts |

## How to study with it

- Open [[GS-01 The path to your certificate]] and follow the "Next" link at the end of each lesson.
- Missed a question on the site? Open the **concept note** with the same name. Every question is tagged with exactly one concept.
- Use Obsidian's **graph view** and **backlinks** to see what a concept builds on and where it's used.
- The website is better for practice and review, because it tracks what you've missed and schedules it to come back. The vault is better for reading, linking, and adding your own notes.

## Rules that keep the vault and the site in sync

1. **Never change an ID.** Lesson IDs (`ATM-02`), concept IDs (in frontmatter), and question IDs (`ATM-02-Q1`) are permanent, because the site's progress tracking depends on them. Titles can change.
2. **Lesson files must start with their ID**, followed by a space and the title.
3. **Questions live in ` ```quiz ` blocks** with exactly three choices (like the FAA test), an `answer`, and a `why` for every choice.
4. **Every concept needs at least three questions** that make sense on their own (no "using the table above"), so the site can always offer a fresh one on a retry.
5. **Cite sources** with a link to a heading in [[02 Source Index]], plus the page number and the date you checked it.
6. Label every claim as **legal**, **FAA guidance**, or **rule of thumb**.

The build script (`scripts/build.mjs` in the GitHub repo) refuses to build if any of these rules is broken, and it lists what to fix.

## Your own notes

Add personal notes anywhere outside the `Lessons/` and `Concepts/` folders (for example, in your `PPL/` folder). The build only reads `Ground School/`.
