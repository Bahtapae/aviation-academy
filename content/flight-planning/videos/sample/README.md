# The 20-second style sample

A mini "Why it matters" for weight and balance that shows the look and sound all 50 videos will use. Nothing else gets
made until saz approves it (brief: `flight-planning/videos/brief.md` in the project files).

| File | What it is |
|---|---|
| `fp-sample-v1.mp4` | Version 1: final voice, music, sound effects, captions, TEACH shot and end card; the two SCENE shots are placeholder cards because the AI clips do not exist yet |
| `SCRIPT.md` | Narration with FAA sources, shot list, the TEACH shot's data; Pending CFI review |
| `PROMPTS.md` | Ready-to-paste Higgsfield prompts and settings for the reference images and the two SCENE clips, plus the settings used for everything else |
| `sample.vtt` | The captions as WebVTT (word for word) |
| `lines.json`, `audio/` | Narration input and output, music, sound effects, the mix plan |
| `teach/` | The recorded TEACH shot (`cg-tail`) and the end card |
| `cards/`, `cards.json` | Caption overlays and the two placeholder cards |
| `clips/` | Where `scene1.mp4` and `scene2.mp4` go |
| `edit.json` | The edit: shots, dissolves, captions, audio |

Rebuild after the clips arrive (from this folder): `python3 ../tools/mix.py audio/plan.json audio/mix.wav`, then set
`out` in `edit.json` to the next version and run `python3 ../tools/assemble.py edit.json`.
