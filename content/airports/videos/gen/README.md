# Section 7 (Airports and Radio Communication) videos

The airport first (parts 12 to 14: paint, signs, lights, 12 videos), then radio communication from zero (parts 1 to 11, 55 videos), each 1:55 to 2:05.

- Parts 12 to 14 (December 25, 2026): `pf.py` helpers, `ap12.py` .. `ap14.py` scripts, `mkrefs_pf.py` their sources. The airport is `walkaround/src/plan/demo/jdfield.js`: every line, sign and light can be switched on and off. They stand first in `../index.py`, because the radio calls name these lines and signs.

- `rx.py` helpers, `rx1.py` .. `rx11.py` the scripts of each part. `python3 rx3.py v2` writes `03-call/v2/video.json`.
- Pictures: the demo `rxf` in `walkaround/src/plan/demo/` (`rxf.js` shot player, `rxworld.js` the airports and airplanes, `rxcards.js` cards, `rxenv.js` sky and land, `rxart.js` small art). After a change: `cd walkaround && node build-plan-demo.mjs`.
- Record: `python3 content/flight-planning/videos/tools/make.py content/airports/videos/03-call/v2` (needs `KOKORO_DIR`, `CHROME`; `FP_BASE` = a server of a frozen copy of `planning/demo`). `--plan` makes only the voices and the timing.
- `kp.py` writes KEY-POINTS.md, `dodrx.py` checks length, loudness, captions and cites, `upload.py` sends the MP4s to Bunny (they are never in the repo), `../index.py` lists a part once all five of its videos are ready.
- Voices: `VOICE` in `rx.py`. Radio lines go through `sfxlib.radio`. All airports, frequencies and call signs are fictional.
- Sources: `../refs.json` (AIM, Pilot/Controller Glossary, 14 CFR, AC 90-66C). `VERIFY` notes in each SCRIPT.md are for the flight instructor who reviews them.
- `scanrx.py CFGS VIDEO` lists numbers that show before a voice says them; `emptyrx.py CFGS` lists drawn shots that stay empty for a while (fill them with `intro()`). CFGS comes from `make.py --plan --cfgs out.json`.
- The voice says the verb "use" like the noun: write `{use|yooz}` and `{uses|yoozes}`. Check a new word with `kokoro_onnx.tokenizer.Tokenizer().phonemize(text, 'en-us')`.
