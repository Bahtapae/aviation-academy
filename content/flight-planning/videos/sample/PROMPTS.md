# Style sample: generation prompts and settings

Everything needed to make the two SCENE clips of the style sample, and to make them look the same in all 50 videos.
The prompts below are built from the blocks in `../STYLE.md` (section 4), pasted word for word; paste each prompt
whole. The narration, music, sound effects, TEACH shot and end card are already made (settings at the end).

I cannot generate images or video from here: the Higgsfield connector in this project is read-only. Either connect
the full Higgsfield connector (https://higgsfield.ai/mcp?tab=claude) and I make all of this, or make it in Higgsfield
yourself with the steps below and put the files where step 4 says.

## Step 1. Three reference images (once, reused for all 50 videos)

Model **Nano Banana 2.1** (`nano_banana_2_1`) · resolution `2k` · aspect ratio `16:9` · thinking level `high` ·
the seed given for each image. Make two or three, keep the one that best matches the descriptions, and note its
seed if you changed it.

### R1. The airplane (seed 7101) → save as `refs/ref-plane.png`
```text
Stylized 3D animated illustration, clean and simple, not photorealistic. Smooth rounded shapes, soft matte materials, soft lighting with gentle gradients, gentle depth of field, calm cinematic framing. Limited palette: deep navy (#07101A, #0D1A26) shadows, magenta (#E0559F) and soft pink (#F48CC4) accents, warm amber (#F2B65A) light, sky blue (#8BBDF2), teal (#5FC9D6) and off-white (#E9EFF3). Slow, smooth camera motion only.

Reference sheet of one airplane, shown three times on a plain soft gradient background from navy to blue: a left side view, a front three-quarter view and a rear three-quarter view, evenly lit, the same airplane in all three views, nothing else in the frame.

A small generic single-engine high-wing training airplane with four seats: white body with one thin magenta stripe along each side, a straight wing on top of the cabin with one diagonal strut under each wing, fixed tricycle landing gear with small rounded wheel fairings, a two-blade propeller with a rounded white spinner, a wide band of cabin windows, a simple swept vertical tail. Clean, slightly toy-like proportions with softly rounded edges. No lettering, no registration number, no logos, no brand markings anywhere on the airplane.

Avoid: readable text, letters, numbers, logos, registration marks, signs, instrument panels, gauges, screens, phone screens, charts, maps, checklists, paperwork; photorealism; fast motion; camera shake; quick cuts; extra people; distorted hands or faces; extra wings, struts or propellers.
```

### R2. The pilot, passengers and bags (seed 7102) → save as `refs/ref-cast.png`
```text
Stylized 3D animated illustration, clean and simple, not photorealistic. Smooth rounded shapes, soft matte materials, soft lighting with gentle gradients, gentle depth of field, calm cinematic framing. Limited palette: deep navy (#07101A, #0D1A26) shadows, magenta (#E0559F) and soft pink (#F48CC4) accents, warm amber (#F2B65A) light, sky blue (#8BBDF2), teal (#5FC9D6) and off-white (#E9EFF3). Slow, smooth camera motion only.

Character reference sheet on a plain soft gradient background, even lighting, full bodies visible, nothing else in the frame. In the middle, the pilot, shown from the front and in three-quarter view:

An adult pilot in the same simple stylized look: minimal facial features (small dark dot eyes, a simple soft mouth, no detailed nose), short dark hair, navy blue jacket over a light grey shirt, khaki trousers, dark shoes, a simple dark over-ear headset resting around the neck. Calm, friendly, unhurried body language.

On either side, the two passengers, front view:

Two adult passengers in the same simple stylized look with minimal facial features: one in a teal sweater and dark trousers, one in an amber jacket and jeans.

On the ground in front of them, the three bags:

A navy duffel bag, a small grey carry-on suitcase with a short handle, and a magenta backpack. Plain, with no labels, tags or writing.

Avoid: readable text, letters, numbers, logos, registration marks, signs, instrument panels, gauges, screens, phone screens, charts, maps, checklists, paperwork; photorealism; fast motion; camera shake; quick cuts; extra people; distorted hands or faces; extra wings, struts or propellers.
```

### R3. The ramp at sunrise (seed 7103) → save as `refs/ref-ramp.png`
```text
Stylized 3D animated illustration, clean and simple, not photorealistic. Smooth rounded shapes, soft matte materials, soft lighting with gentle gradients, gentle depth of field, calm cinematic framing. Limited palette: deep navy (#07101A, #0D1A26) shadows, magenta (#E0559F) and soft pink (#F48CC4) accents, warm amber (#F2B65A) light, sky blue (#8BBDF2), teal (#5FC9D6) and off-white (#E9EFF3). Slow, smooth camera motion only.

A small rural airport ramp at sunrise in flat farmland: smooth grey concrete apron, one low simple hangar with plain walls and no signs, short grass at the edges, fields reaching a flat horizon, a clear sky fading from navy at the top to magenta and warm amber at the horizon, long soft shadows, light morning haze.

Wide establishing view of the empty ramp: no airplane, no people.

Avoid: readable text, letters, numbers, logos, registration marks, signs, instrument panels, gauges, screens, phone screens, charts, maps, checklists, paperwork; photorealism; fast motion; camera shake; quick cuts; extra people; distorted hands or faces; extra wings, struts or propellers.
```

Check before going on: no letters, numbers or logos anywhere (the airplane's side and tail especially); faces simple;
the airplane is high-wing with one strut a side, fixed tricycle gear and a two-blade propeller.

## Step 2. Scene 1, sunrise on the ramp (sample 0:00 to 0:06)

Model **Seedance 2.5** (`seedance_2_5`) · mode `omni_reference` · image references: `ref-plane.png`, `ref-cast.png`,
`ref-ramp.png` · duration `7` s · resolution `1080p` · aspect ratio `16:9` · generate audio **off** · bitrate `high`.
Save as `sample/clips/scene1.mp4`.
```text
Stylized 3D animated illustration, clean and simple, not photorealistic. Smooth rounded shapes, soft matte materials, soft lighting with gentle gradients, gentle depth of field, calm cinematic framing. Limited palette: deep navy (#07101A, #0D1A26) shadows, magenta (#E0559F) and soft pink (#F48CC4) accents, warm amber (#F2B65A) light, sky blue (#8BBDF2), teal (#5FC9D6) and off-white (#E9EFF3). Slow, smooth camera motion only.

The airplane:

A small generic single-engine high-wing training airplane with four seats: white body with one thin magenta stripe along each side, a straight wing on top of the cabin with one diagonal strut under each wing, fixed tricycle landing gear with small rounded wheel fairings, a two-blade propeller with a rounded white spinner, a wide band of cabin windows, a simple swept vertical tail. Clean, slightly toy-like proportions with softly rounded edges. No lettering, no registration number, no logos, no brand markings anywhere on the airplane.

The pilot:

An adult pilot in the same simple stylized look: minimal facial features (small dark dot eyes, a simple soft mouth, no detailed nose), short dark hair, navy blue jacket over a light grey shirt, khaki trousers, dark shoes, a simple dark over-ear headset resting around the neck. Calm, friendly, unhurried body language.

The passengers:

Two adult passengers in the same simple stylized look with minimal facial features: one in a teal sweater and dark trousers, one in an amber jacket and jeans.

The bags:

A navy duffel bag, a small grey carry-on suitcase with a short handle, and a magenta backpack. Plain, with no labels, tags or writing.

The setting:

A small rural airport ramp at sunrise in flat farmland: smooth grey concrete apron, one low simple hangar with plain walls and no signs, short grass at the edges, fields reaching a flat horizon, a clear sky fading from navy at the top to magenta and warm amber at the horizon, long soft shadows, light morning haze.

Shot: a wide three-quarter view of the airplane parked on the ramp at sunrise, its cabin door open. The pilot lifts the navy duffel bag through the small baggage door on the side of the airplane behind the cabin, while the two passengers walk toward the airplane carrying the grey carry-on and the magenta backpack. Keep the airplane, the people, the bags and the ramp exactly as in the reference images. Camera: a very slow, steady push-in toward the airplane with gentle parallax; no cuts. Mood: calm, warm, unhurried morning.

Avoid: readable text, letters, numbers, logos, registration marks, signs, instrument panels, gauges, screens, phone screens, charts, maps, checklists, paperwork; photorealism; fast motion; camera shake; quick cuts; extra people; distorted hands or faces; extra wings, struts or propellers.
```

## Step 3. Scene 2, liftoff into clear sky (sample 0:13 to 0:18)

Model **Seedance 2.5** (`seedance_2_5`) · mode `omni_reference` · image reference: `ref-plane.png` · duration `6` s ·
resolution `1080p` · aspect ratio `16:9` · generate audio **off** · bitrate `high`. Save as `sample/clips/scene2.mp4`.
```text
Stylized 3D animated illustration, clean and simple, not photorealistic. Smooth rounded shapes, soft matte materials, soft lighting with gentle gradients, gentle depth of field, calm cinematic framing. Limited palette: deep navy (#07101A, #0D1A26) shadows, magenta (#E0559F) and soft pink (#F48CC4) accents, warm amber (#F2B65A) light, sky blue (#8BBDF2), teal (#5FC9D6) and off-white (#E9EFF3). Slow, smooth camera motion only.

The airplane:

A small generic single-engine high-wing training airplane with four seats: white body with one thin magenta stripe along each side, a straight wing on top of the cabin with one diagonal strut under each wing, fixed tricycle landing gear with small rounded wheel fairings, a two-blade propeller with a rounded white spinner, a wide band of cabin windows, a simple swept vertical tail. Clean, slightly toy-like proportions with softly rounded edges. No lettering, no registration number, no logos, no brand markings anywhere on the airplane.

The setting:

A long straight runway through flat green and golden farmland under a clear blue morning sky, a few small rounded trees, soft haze at the horizon. The runway has only plain dashed centre line stripes: no numbers, letters or signs.

Shot: a side view of the airplane near the end of its takeoff run; it lifts off smoothly with a gentle nose-up attitude and climbs away steadily into the clear blue morning sky, wings level, as the runway and the farmland drop away below. Keep the airplane exactly as in the reference image. Camera: a slow, steady pan that follows the airplane; no cuts. Mood: smooth, confident and light.

Avoid: readable text, letters, numbers, logos, registration marks, signs, instrument panels, gauges, screens, phone screens, charts, maps, checklists, paperwork; photorealism; fast motion; camera shake; quick cuts; extra people; distorted hands or faces; extra wings, struts or propellers. Also avoid: a steep climb, banking, smoke, other aircraft.
```

Seedance has no seed, so make two or three takes of each scene and keep the best. To save credits, make the takes as
480p drafts (`draft` on) and finalize only the chosen one at 1080p (`draft_job_id`). Reject a take that shows any
writing, numbers, a panel or gauges, a changed airplane, or warped hands or faces.

## Step 4. Where the files go

- `content/flight-planning/videos/refs/ref-plane.png`, `ref-cast.png`, `ref-ramp.png`
- `content/flight-planning/videos/sample/clips/scene1.mp4` and `scene2.mp4`

Upload them to the repo (or send them here) and tell me; I swap them in for the placeholder cards and make sample v2.
Please also note which Higgsfield plan made them, so the licence can be recorded (STYLE.md section 14).

## Record of takes

| Clip | Model | Seed or job id | Date | Kept |
|---|---|---|---|---|
| R1 ref-plane | Nano Banana 2.1 | 7101 | | |
| R2 ref-cast | Nano Banana 2.1 | 7102 | | |
| R3 ref-ramp | Nano Banana 2.1 | 7103 | | |
| S1 scene1 | Seedance 2.5 | | | |
| S2 scene2 | Seedance 2.5 | | | |

## Settings used for the parts already made (v1)

| Part | Tool and settings | Files |
|---|---|---|
| Narration | Kokoro-82M v1.0, voice `af_heart`, speed 0.8, `en-us`, trimmed at −45 dBFS: `python3 ../tools/narrate.py lines.json audio --models <dir>` | `lines.json` → `audio/n1.wav` to `n3.wav`, `audio/lines.json` (4.70 s, 4.40 s, 5.38 s; "outside" at 2.68 s into n2) |
| Music | `python3 ../tools/music.py`, then `fluidsynth -ni -q -g 0.5 -r 48000 -F music.wav FluidR3_GM.sf2 music.mid` | `audio/music.mid`, `audio/music.flac` |
| Sound effects | `python3 ../tools/sfx.py` (seeded) | `audio/wind.flac`, `click.flac`, `engine.flac` |
| TEACH shot | `node ../tools/record-demo.cjs cg-tail teach/teach-cg.mp4` (static server on the repo root at port 8765) | `teach/teach-cg.mp4` (7.5 s, 225 frames) |
| End card | `node ../tools/record-demo.cjs endcard teach/endcard.mp4` | `teach/endcard.mp4` (2.25 s) |
| Captions | `node ../tools/cards.cjs cards.json cards` (burned in for the sample) and `sample.vtt` | `cards/cap1.png` to `cap3.png` |
| Mix | `python3 ../tools/mix.py audio/plan.json audio/mix.wav`: music +2 dB ducked 7 dB, wind −14 dB ducked 4 dB, clicks −14 dB, engine −9 dB ducked 6 dB, then the whole mix to −16 LUFS | v1: −16.1 LUFS integrated, −2.0 dBTP peak, music and effects 12.5 dB under the voice |
| Edit | `python3 ../tools/assemble.py edit.json`: 0.5 s dissolves centred on 6, 13 and 18 s; clips used from 0.3 s in | `fp-sample-v1.mp4` (20.000 s, 1920×1080, 30 fps, H.264, AAC 48 kHz) |
