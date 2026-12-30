# Covers and video thumbnails

How the pictures of the 12 sections, "Explore the Cessna", "Test Yourself" and the 598 videos are made (Dec 30, 2026).
Everything is our own 3D: the course's Cessna, people and things, rendered with Blender (Cycles). Nothing here runs on the site.

The scripts work in one folder outside the repo, `/root/bl`. Copy this folder there first.

1. `python3 -m venv env && env/bin/pip install bpy` (Blender 5.2 as a Python module), `pip install pillow`, Playwright.
2. Models: `ex/dec.mjs` unpacks `walkaround/models/*.glb` into `glb/` (Blender's module does not read Draco);
   `ex/b.mjs`, `ex/xw.mjs` and `ex/run.cjs` write people and things from `walkaround/src/plan/demo/` into `glb/t/`.
   `imp.py` makes `c172.blend` from `glb/c172s.glb`. `archivo.ttf` is `assets/fonts/archivo.woff2`, unpacked.
3. Papers, screens and charts on the pictures: `node pap.cjs`, `node pap2.cjs` (writes `pap/`).

## Section covers
- `cov.py <id> std,card,wide 40` renders one cover in three shapes (`OUT=/root/bl/fin/`). One function per section.
- `python3 excov.py` writes `assets/home/sec-<id>*.webp` and prints three colors per section: put them into `SEC_TINT`
  in `assets/course.js`. The shade that lies on a picture is as light as it can be with white words at 5.4 : 1.
- Then `node walkaround/capture-share.cjs` (share pictures) and all `walkaround/build*.mjs` (the lessons start with the cover).
- `ready.py <out.png> 1600 60 point` is the examiner beside "Ready for the real test?" (`assets/home/ready-l.webp`, `ready-s.webp`).

## Video thumbnails
- `spec1.py` to `spec5.py`: one line per video: id, the words (`*orange*`, `|` = new line), the scene and its settings.
  Scenes are in `plk.py`, things in `props.py`, light and airplane in `kit.py`.
- `./run.sh all 7 1024x576 /root/bl/pl/` renders the pictures with four workers (about two hours on 4 cores).
  `plates.py <ids>` does single ones; a picture that is there already is skipped unless `FORCE=1`.
- `env/bin/python hooks.py`, then `Q=76 node comp.cjs /root/bl/pl /root/bl/out 1120` puts the words on.
- `python3 posters.py` copies them to `content/<section>/videos/<module>/v<n>/poster.jpg`.

Rules: one to six big words, one of them orange, the subject on the right. Numbers and papers on a picture come from the
video or the FAA text, never made up. Look at every picture before it goes on the site.
