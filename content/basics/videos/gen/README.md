# Builders for the Section 2 (Airplane basics) videos

The `video.json` file in each `../0N-*/vN/` folder is the source of truth for a video; these scripts write those files and check the results.

- `python3 ab1.py [1 2 3 4 5]` writes module 1's video.json files (`ab2.py`, `ab3.py` for modules 2 and 3). `ab.py` holds the shared views, rings and labels; `parts.json` is Section 2's part list (walkaround/src/basics/parts.js) as data; `vb.py` is the video.json writer shared with Section 11.
- Render a video: `python3 content/flight-planning/videos/tools/make.py content/basics/videos/01-airframe/v1` (needs KOKORO_DIR, CHROME and a static server on :8765 at the repo root; see that folder's STYLE.md).
- `python3 dodab.py 01-airframe 02-engine 03-instruments` checks length (1:55 to 2:05), loudness (-16 LUFS, true peak), captions against the transcript, sources and the CFI flag.
- `python3 fixscripts.py` brings each SCRIPT.md and meta.json in line with its video.json and refs.json (sources, VERIFY notes, shot note) without re-rendering.
- Then `python3 ../index.py` rebuilds index.json for the player (assets/basics-videos.js).
