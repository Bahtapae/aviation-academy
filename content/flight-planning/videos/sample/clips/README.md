# SCENE clips for the style sample

Put the two Higgsfield clips here, named exactly:

- `scene1.mp4`: sunrise on the ramp, loading (7 s clip; the edit uses 0.3 s to 6.55 s)
- `scene2.mp4`: liftoff into clear sky (6 s clip; the edit uses 0.3 s to 5.8 s)

Prompts and settings: `../PROMPTS.md`. Any 16:9 clip at 1080p or more works; the edit scales and crops to
1920x1080 and drops the clip's own sound. Then `python3 ../../tools/assemble.py ../edit.json` (with `out` set to the
next version number) swaps them in place of the placeholder cards.
