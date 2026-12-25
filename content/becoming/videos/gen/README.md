# How the Section 1 videos are made

30 videos in six parts (`../01-start` to `../06-report`), December 25, 2026. They start from zero, and after them Study and the Test
of Section 1 use only words and rules that the student has seen.

- `bc.py`: the helpers (papers, months, letters, people). It builds on the kit of Section 10 (`content/judgment/videos/gen/jd.py`).
- `bc1.py` to `bc6.py`: the scripts, one file per part. `python3 bc3.py` writes `../03-current/vN/video.json`.
- `mkrefs.py`: every source, by the short key that the scripts cite, into `../refs.json`.
- `upload.py`: sends a finished MP4 to Bunny Stream and writes its address into `../bunny.json`. The MP4 files are not in git.
- `../index.py`: the list that the player reads. A part appears when all its videos are recorded and playable.
- Key points per part: `python3 content/key-points.py becoming/videos/03-current` (from the scripts, for the flight instructor).

The pictures: `walkaround/src/plan/demo/bccards.js` (certificate, medical, logbook pages, permit, months), the people and rooms of
Section 10 (`jdfolk.js`, `jdstage.js`), the Cessna of `nvworld.js`. The papers are our own samples, not copies of real ones.

Record a video: `python3 content/flight-planning/videos/tools/make.py content/becoming/videos/03-current/v1` (voices, pictures, sound,
captions). The length must be 1:55 to 2:05. A word or a number stands on the screen only when the voice says it.

Not checked by a flight instructor yet. Not heard by a person: the voices were checked by their text and timing only.
