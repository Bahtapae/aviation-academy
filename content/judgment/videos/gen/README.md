# Section 10 (Pilot judgment and risk) videos

Deciding well from zero, in 17 parts of 5 videos, each about 2 minutes.

- `jd.py` helpers, `jd1.py` .. `jd17.py` the scripts of each part. `python3 jd6.py 2` writes `06-weather/v2/video.json`.
- Pictures, all our own (no AI footage). The code is in `walkaround/src/plan/demo/`, after a change: `cd walkaround && node build-plan-demo.mjs`.
  - `ramp(...)`, `room(...)`, `studio(...)`, `cabin(...)`, `parked(...)`, `final(...)`: a small stage with people, things and the site's Cessna (`jdstage.js`, `jdfolk.js`, `jdactors.js`, `jdthings.js`, `jdfinal.js`). Lengths are meters. `who(...)` stands on the floor, `seat(...)` sits in the airplane.
  - `nav(...)`: Section 9's practice region in 3D with weather on top (`nvworld.js`, `jdwx.js`).
  - Cards (`jdcards.js`): the risk table, letters with words, a table of minimums, phone, chain, cheese, fuel bar, dial, line of a flight.
- People look at places: `look=` with three numbers is a place in the world. In `cabin()` write it with `inp(x, y, z)` (airplane coordinates: back, right, up).
- Record: `python3 content/flight-planning/videos/tools/make.py content/judgment/videos/06-weather/v2` (needs `KOKORO_DIR`, `CHROME`; `FP_BASE` = a server of a frozen copy of `planning/demo`). `--plan` makes only the voices and the timing. `ADOPT=1` uses shots again that did not change. Do not move the camera in ramp shots: everything has to be drawn new for each picture then.
- `kp.py` writes KEY-POINTS.md (`--check DIR` looks up every quote in the FAA texts), `mkrefs.py` the list of sources, `dodjd.py` checks length, loudness, captions and cites, `upload.py` sends the MP4s to Bunny (they are never in the repo), `../index.py` lists a part once all five of its videos are ready.
- `scanjd.py CFGS VIDEO` lists numbers that show before a voice says them; `emptyjd.py CFGS` lists drawn shots that stay empty for a while. CFGS comes from `make.py --plan --cfgs out.json`.
- A cue needs exactly the words of its line, and finds the first place where they stand.
- The people, airports, weather reports and flights are fictional; Maya, Sam, Cedar Flats and the lunch at Ridgeview are the ones from Study and the guided flight, so all numbers agree with them. Facts and rules are from the FAA texts in `../refs.json`. `VERIFY` notes in each SCRIPT.md are for the flight instructor who reviews them.
- The voice says the verb "use" like the noun: write `{use|yooz}`. The verb "close" the other way round: `{close|cloze}`.
