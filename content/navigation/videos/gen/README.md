# Section 9 (Charts and Navigation) videos

Finding your way from zero, in 15 parts of 5 videos, each about 2 minutes.

- `nav.py` helpers, `nav1.py` .. `nav15.py` the scripts of each part. `python3 nav5.py 2` writes `05-wind/v2/video.json`.
- Pictures, all our own (no AI footage):
  - `nav(...)`: the practice region in 3D, demo `rxf` with `world: 'nav'` (`walkaround/src/plan/demo/nvworld.js`). Places are nautical miles east and north of Aviationary Field and feet above sea level. Heights are stretched 2 times, landmarks and airplanes are drawn larger; both are written on the picture.
  - `sec(...)`: the chart Study uses, with VOR, landmarks, degrees and the plotter (`ascards.js`).
  - Cards (`nvcards.js`): compass circle, magnetic compass, VOR instrument, flight computer, navigation log, watch, GPS box.
  - The land: `export_heights.mjs` reads the heights Study uses, `land_height.py`, `land_paint.py`, `land_roads.py`, `land_airports.py`, `land_int16.py` turn them into the pictures in `../art/`. They are not in the repo (size): keep a copy, or run the scripts again.
  After a change: `cd walkaround && node build-plan-demo.mjs`.
- Record: `python3 content/flight-planning/videos/tools/make.py content/navigation/videos/05-wind/v2` (needs `KOKORO_DIR`, `CHROME`; `FP_BASE` = a server of a frozen copy of `planning/demo`). `--plan` makes only the voices and the timing. `ADOPT=1` uses shots again that did not change.
- `kp.py` writes KEY-POINTS.md (`--check DIR` looks up every quote in the FAA texts), `mkrefs.py` the list of sources, `dodnv.py` checks length, loudness, captions and cites, `upload.py` sends the MP4s to Bunny (they are never in the repo), `../index.py` lists a part once all five of its videos are ready.
- `scannv.py CFGS VIDEO` lists numbers that show before a voice says them; `emptynv.py CFGS` lists drawn shots that stay empty for a while. CFGS comes from `make.py --plan --cfgs out.json`.
- `~276` in a text is read digit by digit: two seven six. A cue needs exactly the words of its line.
- The practice leg (Aviationary to Cedar Flats: true course 276, magnetic 286, wind 320 at 30, heading 297, 27.1 NM, 90 knots) is the one from Study, so all numbers agree with it.
- The region, its airports, frequencies and VOR are fictional. Facts and rules are from the FAA texts in `../refs.json`. `VERIFY` notes in each SCRIPT.md are for the flight instructor who reviews them.
- The voice says the verb "use" like the noun: write `{use|yooz}`. The verb "close" the other way round: `{close|cloze}`.
