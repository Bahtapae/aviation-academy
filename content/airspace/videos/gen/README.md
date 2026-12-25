# Section 8 (Airspace and the Rules of the Air) videos

Airspace from zero, in parts of 5 videos, each 1:55 to 2:05.

- `air.py` helpers, `air1.py` .. `air13.py` the scripts of each part. `python3 air3.py 2` writes `03-class-d/v2/video.json`.
- Pictures, all our own (no AI footage):
  - `reg(...)`: Section 8's region in 3D, demo `rxf` with `world: 'region'` (`walkaround/src/plan/demo/asworld.js`). Places are miles east and north of Aviationary Field and feet above sea level. Heights are stretched 8 times.
  - `chart(...)`: the chart Study uses, as large as the picture (`ascards.js`, `walkaround/src/airspace/chart.js`).
  - `W.scene(...)`: Section 6's cloud pictures (demo `wxf`, `content/weather/videos/gen/wxn.py`), 1 unit = 1,000 ft.
  - `Six`, `Tall`: the six classes from the side, drawn.
  - `../art/`: the land as a picture for moving cameras, made by `bakeland.cjs`.
  After a change: `cd walkaround && node build-plan-demo.mjs`.
- Record: `python3 content/flight-planning/videos/tools/make.py content/airspace/videos/03-class-d/v2` (needs `KOKORO_DIR`, `CHROME`; `FP_BASE` = a server of a frozen copy of `planning/demo`). `--plan` makes only the voices and the timing. `ADOPT=1` uses shots again that did not change.
- `kp.py` writes KEY-POINTS.md, `mkrefs.py` the list of sources, `dodas.py` checks length, loudness, captions and cites, `upload.py` sends the MP4s to Bunny (they are never in the repo), `../index.py` lists a part once all five of its videos are ready.
- `scanas.py CFGS VIDEO` lists numbers that show before a voice says them; `emptyas.py CFGS` lists drawn shots that stay empty for a while. CFGS comes from `make.py --plan --cfgs out.json`.
- The region, its airports, frequencies and hours are fictional (Section 8's own chart). Rules are from the AIM and 14 CFR (`../refs.json`). `VERIFY` notes in each SCRIPT.md are for the flight instructor who reviews them.
- The voice says the verb "use" like the noun: write `{use|yooz}`. The verb "close" the other way round: `{close|cloze}`.
- Part 14 (`air14.py`, December 25, 2026) is about interceptions: the jet and the helicopter are `walkaround/src/plan/demo/military.js`, flown in `nvworld.js`. Facts: AIM 5-6-13, 5-6-14 and 5-6-16. The same jet flies beside the student in Study, part 6 (`walkaround/src/airspace/scene3d-jet.js`).
