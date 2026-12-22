# Section 5 videos: how they are built

25 videos, five modules of five (Why it matters, Key terms, How it works, Watch it done, Mistakes and recap). The scripts
are Python: `wb.py` (helpers) and `wb1.py` to `wb5.py` (one per module). `python3 wb1.py` writes all five `video.json`
files of a module, `python3 wb1.py 3` writes one.

1. Pictures: the demo page `planning/demo/` (`walkaround/src/plan/demo/wbf.js`, `wbcards.js`, `wbf.css.js`): the site's own
   3D Cessna 172S under white cards that hold Study's own worksheet, envelope, tables and graphs. Rebuild with
   `cd walkaround && node build-plan-demo.mjs`. A rebuild changes every shot, so finish it before recording.
2. Timing and voice: `python3 content/flight-planning/videos/tools/make.py content/performance/videos/01-weight/v1 --plan`.
   Every video must land between 116.5 and 123.5 s.
3. Test pictures: the same command with `--stills "1:2.5,8;2:4"` (shot:seconds).
4. Record: the same command without `--plan`. MP4s are not kept in git (`.gitignore`).
5. Checks: `python3 dodwb.py 01-weight` (length, loudness, captions, cites, VERIFY notes), `python3 scanwb.py` (no number on
   screen before it is spoken; the values come from `cells.mjs`) and `python3 scanwb.py --flat FILE.mp4` (blank stretches).
6. Publish: `BUNNY_CDN_HOST=... python3 upload.py 01-weight` (the key comes from the environment, never from a file), then
   `python3 ../index.py`. A video is listed as ready only when its address, length and encoding are confirmed.
7. Player test: `node tests/performance-videos.cjs`.

Every fact carries a cite key from `../refs.json`. Numbers from the airplane's own book or records are marked VERIFY.
