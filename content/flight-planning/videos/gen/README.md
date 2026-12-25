# The 20 newer videos of Section 11 (parts 3, 6, 9 and 10)

The 30 videos of December 15 (parts 1, 2, 4, 5, 7, 8) have their scripts in `../<part>/vN/video.json` and their MP4 files in the repo.
The 20 of December 25, 2026 (weather, performance, airports and NOTAMs, file and fly) are on Bunny Stream, because the site is near its
size limit: `upload.py` writes the addresses into `../bunny.json`, and `../tools/index.py` puts them into the list for the players.

- `fp.py`: helpers on top of Section 10's `jd.py`; `fp3.py`, `fp6.py`, `fp9.py`, `fp10.py`: the scripts, one file per part.
- The flight is the course's own practice flight: Tekamah (KTQE) to Sioux City (KSUX), with the numbers of the planning app. Its weather,
  NOTAMs and airplane numbers are made up for practice and say so.
- `charts.mjs` reads the performance charts with the planning app's own chart reader and writes `charts.json`: the numbers in the videos
  are the numbers a student gets in the app.
- `mkrefs_fp.py`: their sources, added to `../refs.json`. Key points per part: `python3 content/key-points.py flight-planning/videos/03-weather`.
- Cards for these videos: `walkaround/src/plan/demo/fpcards.js` (photo of a chart page, the flight plan form).

Record one: `python3 content/flight-planning/videos/tools/make.py content/flight-planning/videos/03-weather/v1`. Length 1:55 to 2:05.
Not checked by a flight instructor yet, and not heard by a person: the voices were checked by their text and timing only.
