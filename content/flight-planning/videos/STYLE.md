# Aviationary video style (STYLE.md)

Version 1, Dec 15 2026. Status: **draft until saz approves the 20-second style sample** (`sample/`). Once approved,
this file is locked: every one of the 50 "Plan a Complete Flight" videos follows it, and any change makes a new version
of this file and is listed in the next stage report.

The sample shows everything below except the SCENE look, which needs the AI clips from `sample/PROMPTS.md`.

## 1. Format

| Item | Setting |
|---|---|
| Picture | 1920×1080, 30 fps constant, H.264 High profile, yuv420p, CRF 18, `-preset slow`, `+faststart` |
| Sound | AAC 192 kb/s, 48 kHz stereo |
| Length | 1:55 to 2:05, including the 2-second end card |
| Narration | 260 to 290 words; about 140 words a minute counting the pauses |
| Safe area | Nothing important within 96 px of the left and right edges or 64 px of the top. The bottom 200 px belong to the captions while a caption shows. |
| Files | `<module>/v<n>/fp-<mm>-v<n>.mp4`, `.vtt`, `-transcript.md`, `-poster.jpg` |

## 2. Colours

Taken from the site (`assets/studio-app.css`), so the videos look like part of the course.

| Name | Hex | Use in video |
|---|---|---|
| Studio navy | `#07101A` | TEACH background, caption box (at 80%), end card |
| Paper navy | `#0D1A26` | TEACH panels and rows |
| Ink | `#E9EFF3` | Body text |
| Muted | `#A3B4C0` | Secondary text, subtitles |
| Magenta | `#E0559F` | **The one highlight colour**: the value or item being explained right now |
| Magenta button | `#C93A86` | Buttons in the live demo page only |
| Pink kicker | `#F48CC4` | Small uppercase labels above titles |
| Amber | `#F2B65A` | The training-only label; warm light in SCENE shots |
| Blue | `#8BBDF2` | Sky in SCENE shots, links, the dot in the brand mark |
| Teal | `#5FC9D6` | Secondary accent in SCENE shots |
| Within limits | `#62D396` | Good or legal state (for example the CG dot inside the envelope) |
| Outside limits | `#F05A4F` (fill), `#FF8A80` (text) | Bad or illegal state |

A TEACH shot uses magenta for the one thing being explained, green and red only for pass and fail, and nothing else
in colour.

## 3. Fonts

| Font | Where | Licence |
|---|---|---|
| Inter Tight 600 and 700 | Titles, values, captions, end card name | SIL Open Font License 1.1 (Google Fonts) |
| B612 400 | Subtitles, small labels | SIL Open Font License 1.1 (Google Fonts, made by Airbus for cockpit screens) |

TEACH text sizes at 1080p: titles 76 px, values and row names 34 px or more, nothing smaller than 24 px. Anything the
student must read is 34 px or more, about 14 px tall on a phone held sideways. On a phone held upright only titles and
captions are readable, so the narration and the captions always carry the point too.

## 4. SCENE shots (AI-generated)

SCENE shots set the mood and tell the story. They never teach a fact, and they never show readable text, numbers,
letters, instruments, gauges, screens, charts, maps, checklists or paperwork, because AI video makes those look
plausible but wrong.

Every SCENE prompt is built from the blocks below, pasted word for word, in this order:
STYLE, then the references the shot uses (AIRPLANE, PILOT, PASSENGERS, BAGS, a SETTING), then the shot, then AVOID.

**STYLE**
> Stylized 3D animated illustration, clean and simple, not photorealistic. Smooth rounded shapes, soft matte materials,
> soft lighting with gentle gradients, gentle depth of field, calm cinematic framing. Limited palette: deep navy
> (#07101A, #0D1A26) shadows, magenta (#E0559F) and soft pink (#F48CC4) accents, warm amber (#F2B65A) light, sky blue
> (#8BBDF2), teal (#5FC9D6) and off-white (#E9EFF3). Slow, smooth camera motion only.

**AIRPLANE** (the same airplane in all 50 videos)
> A small generic single-engine high-wing training airplane with four seats: white body with one thin magenta stripe
> along each side, a straight wing on top of the cabin with one diagonal strut under each wing, fixed tricycle landing
> gear with small rounded wheel fairings, a two-blade propeller with a rounded white spinner, a wide band of cabin
> windows, a simple swept vertical tail. Clean, slightly toy-like proportions with softly rounded edges. No lettering,
> no registration number, no logos, no brand markings anywhere on the airplane.

**PILOT**
> An adult pilot in the same simple stylized look: minimal facial features (small dark dot eyes, a simple soft mouth,
> no detailed nose), short dark hair, navy blue jacket over a light grey shirt, khaki trousers, dark shoes, a simple
> dark over-ear headset resting around the neck. Calm, friendly, unhurried body language.

**PASSENGERS**
> Two adult passengers in the same simple stylized look with minimal facial features: one in a teal sweater and dark
> trousers, one in an amber jacket and jeans.

**BAGS** (the three bags of the weight and balance lessons)
> A navy duffel bag, a small grey carry-on suitcase with a short handle, and a magenta backpack. Plain, with no labels,
> tags or writing.

**SETTING: RAMP AT SUNRISE**
> A small rural airport ramp at sunrise in flat farmland: smooth grey concrete apron, one low simple hangar with plain
> walls and no signs, short grass at the edges, fields reaching a flat horizon, a clear sky fading from navy at the top
> to magenta and warm amber at the horizon, long soft shadows, light morning haze.

**SETTING: RUNWAY AND CLIMB-OUT**
> A long straight runway through flat green and golden farmland under a clear blue morning sky, a few small rounded
> trees, soft haze at the horizon. The runway has only plain dashed centre line stripes: no numbers, letters or signs.

**SETTING: CRUISE OVER FARMLAND**
> Seen from the air on a clear morning: a patchwork of green and golden fields, a wide slow river with gentle bends, a
> few small towns as simple clusters of roofs, soft haze toward a flat horizon.

**AVOID** (end of every prompt)
> Avoid: readable text, letters, numbers, logos, registration marks, signs, instrument panels, gauges, screens, phone
> screens, charts, maps, checklists, paperwork; photorealism; fast motion; camera shake; quick cuts; extra people;
> distorted hands or faces; extra wings, struts or propellers.

New settings for later modules (for example clouds building ahead) are written in the same way, added here, and
listed in that stage's report.

### Making a SCENE clip (Higgsfield)

| Step | Model | Settings |
|---|---|---|
| Reference images, made once for all 50 videos and kept in `refs/` | Nano Banana 2.1 (`nano_banana_2_1`) | resolution `2k`, aspect `16:9`, thinking_level `high`, fixed seed per image (in `sample/PROMPTS.md`) |
| Each clip | Seedance 2.5 (`seedance_2_5`) | mode `omni_reference`, the shot's reference images as `image_references`, resolution `1080p`, aspect `16:9`, `generate_audio` **false** (all sound is ours), bitrate_mode `high`, duration = the shot length + 0.5 s, rounded up to a whole second |

Seedance has no seed setting, so make two or three takes, keep the best, and note its job id next to the prompt.
To save credits, try takes as 480p drafts (`draft` true) and finalize the chosen one at 1080p with `draft_job_id`.
Clips go in the video's `clips/` folder as `scene<n>.mp4`; the edit uses each clip from 0.3 s in.

## 5. TEACH shots (recorded from the site)

TEACH shots are the site's real components in a demo mode (`planning/demo/?demo=<id>`, source
`walkaround/src/plan/demo/`), driven by the practice scenario data, recorded frame by frame with
`tools/record-demo.cjs`. Rules:

- Layout: kicker, title and subtitle at top left (left 120 px, top 80 px); the label
  **"Training only. Not for actual flight planning or navigation."** in amber at top right (right 96 px, top 64 px);
  the component on the left two-thirds; the list or values on the right.
- A number appears on screen only while or after the narration says it. Scale numbers are hidden in video
  (`envelopeSVG(..., {numbers: false})`).
- One highlight colour (magenta) for the thing being explained; green and red only for within and outside limits.
- Motion: the whole shot pushes in slowly from 1.000 to 1.035; an item moves in 0.9 s with ease-in-out; a label
  fades in over 0.35 s. Nothing snaps or flashes.
- Every number comes from `planning/data/` (scenario, aircraft) through the module's own calculation code, and each
  script lists the data it uses.

## 6. Transitions and motion

- **One transition everywhere: a 0.5-second cross-dissolve centred on each cut.** No wipes, slides, zooms or flashes.
- SCENE motion: slow push-ins, slow pans and gentle parallax; no handheld shake, no whip pans, no cuts inside a clip.
- Narration may start up to 0.5 s before a cut (a J-cut) so the story flows.

## 7. Voice

| Setting | Value |
|---|---|
| Engine | Kokoro-82M v1.0 (`kokoro-v1.0.onnx` sha256 `7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5`, `voices-v1.0.bin` sha256 `bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d`) through kokoro-onnx 0.6.1 |
| Voice | `af_heart` (American English, warm and calm). Second choice `af_bella`; male option `am_michael` (weaker) |
| Speed | 0.8 (about 153 words a minute while speaking; with the pauses between lines a script averages about 140) |
| Language | `en-us` |
| Processing | Each line made on its own, trimmed to the speech at −45 dBFS, placed by `tools/mix.py` |
| Pauses | About 0.6 s between sentences and about 1 s after a key term is introduced |
| Tool | `tools/narrate.py` (applies the pronunciation list and the `{shown|said}` markup) |

Numbers are spoken the FAA way where the AIM sets one (AIM, effective July 9 2026 with Change 3, paragraphs 4-2-8 to
4-2-10): altitudes below 10,000 ft as "four thousand five hundred"; headings, courses and wind directions digit by digit
("two seven six"); frequencies with "point" ("one two two point eight"). In a script that looks like
`heading {276|two seven six}`: the caption shows 276 and the voice says "two seven six". Weights, distances and arms
are said as plain numbers ("two thousand nine hundred fifty pounds"). The narration says "nine", not the radio
"niner", except when it plays a radio call.

## 8. Pronunciation list

The full list, with the voice's phonetic output for each entry, is `pronounce.json`; `tools/narrate.py` applies it to
every line, and the captions keep the normal spelling. Each entry was checked on Dec 15 2026 by reading what the voice's
phonemizer makes of it (I cannot listen to audio, so this is a phonetic check, not a listening test).

<!-- pron:start (generated from pronounce.json) -->
| Written | Sounds like | Voice is given | Note |
|---|---|---|---|
| METARs | MEE-tars | mee-tars | Fixes the default: mˈɛɾɚ (MEH-ter, and the s is dropped) |
| METAR | MEE-tar | mee-tar | Fixes the default: mˈɛɾɚ (MEH-ter) |
| TAFs | taffs | taffs | Fixes the default: tˈæf (the s is dropped) |
| TAF | taff | taff |  |
| NOTAMs | NO-tams | no-tams | Fixes the default: nˈoʊɾæm (the s is dropped) |
| NOTAM | NO-tam | no-tam |  |
| PIREPs | PIE-reps | pie-reps | Fixes the default: pˈaɪɚp |
| PIREP | PIE-rep | pie-rep | Fixes the default: pˈaɪɚp (PIE-erp) |
| G-AIRMETs | G AIR-mets | G air-mets |  |
| G-AIRMET | G AIR-met | G air-met |  |
| AIRMETs | AIR-mets | air-mets | Fixes the default: ˈɛɹmɪt (the s is dropped) |
| AIRMET | AIR-met | air-met |  |
| SIGMETs | SIG-mets | sig-mets | Fixes the default: sˈɪɡmɪt (the s is dropped) |
| SIGMET | SIG-met | sig-met |  |
| ATIS | AY-tis | A-tiss | Fixes the default: ˈæɾiz (AT-iz) |
| ASOS | AY-soss | A-sos | Fixes the default: ɐsˈoʊz |
| AWOS | AY-wass | A-woss | Fixes the default: ˈæwoʊz |
| CTAF | SEE-taff | (as written) |  |
| UNICOM | YOU-nih-com | (as written) |  |
| E6B | E six B | (as written) |  |
| IMSAFE | I'm safe | I'm safe | Fixes the default: ɪmsˈeɪf (im-SAFE) |
| PAVE | pave | (as written) |  |
| NWKRAFT | N, W, craft | (as written) | No FAA pronunciation exists for this memory aid; letters N and W, then 'craft'. Change here if your instructors say it another way. |
| ADS-B | A D S B | A-D-S-B | Fixes the default: ˈædzbˈiː |
| VFR | V F R | V-F-R |  |
| IFR | I F R | I-F-R | Fixes the default: ˈɪfɚ (IFF-er) |
| IMC | I M C | I-M-C | Fixes the default: ˈɪmk |
| VMC | V M C | (as written) |  |
| PIC | P I C | P-I-C | Fixes the default: pˈɪk (pick) |
| ADM | A D M | A-D-M | Fixes the default: ˈædəm (Adam) |
| ETE | E T E | E-T-E | Fixes the default: ˈiːt (eat) |
| TAS | T A S | T, A, S | Fixes the default: tˈæs (tass) |
| WCA | W C A | (as written) |  |
| MEF | M E F | M-E-F | Fixes the default: mˈɛf |
| MOA | M O A | M-O-A | Fixes the default: mˈoʊə |
| MOAs | M O A's | M-O-A's | Fixes the default: M-O-As gives ˈɛmˈoʊæz |
| TFR | T F R | (as written) |  |
| AGL | A G L | A-G-L | Fixes the default: ˈæɡəl |
| MSL | M S L | (as written) |  |
| CG | C G | (as written) |  |
| ACS | A C S | A-C-S | Fixes the default: ˈæks (axe) |
| AIM | A I M | A-I-M | Fixes the default: ˈeɪm (aim) |
| AKTS | A K T S | A-K-T-S | Fixes the default: ˈækts (acts) |
| PHAK | P H A K | P, H, A, K | Scripts should say the full name, Pilot's Handbook of Aeronautical Knowledge, where they can. |
| Vx | V X | V-X |  |
| Vy | V Y | V-Y | Fixes the default: vˈaɪ (vie) |
| SCT | S C T | S-C-T | Only when spelling the code; the narration says 'scattered'. |
| BKN | B K N | B-K-N | Only when spelling the code; the narration says 'broken'. |
| OVC | O V C | O-V-C | Only when spelling the code; the narration says 'overcast'. |
| TQE | T Q E | T-Q-E |  |
| SUX | S U X | S-U-X | Fixes the default: sˈʌks |
| LRJ | L R J | L-R-J |  |
| Tekamah | tuh-KAY-muh | tuh-kay-muh | VERIFY: local pronunciation of Tekamah, Nebraska; no FAA source gives it. |
| lb | pounds | pounds | Scripts write units out; this only catches a slip. |
| gal | gallons | gallons | Fixes the default: ɡˈæl |
| kt | knots | knots | Fixes the default: kˌeɪtˈiː (K T) |
<!-- pron:end -->

## 9. Music

| Item | Value |
|---|---|
| Piece | Original, written for Aviationary (`tools/music.py` writes the MIDI): D major, 60 beats a minute, a slow warm progression (Dmaj9, Dmaj9/F#, Bm9, Gmaj9, Em9, A7sus4, Dmaj9) |
| Instruments | Warm pad, soft acoustic bass, a slow piano arpeggio, strings that swell under a liftoff or the end card |
| Render | `fluidsynth -ni -q -g 0.5 -r 48000 -F music.wav FluidR3_GM.sf2 music.mid` (FluidSynth 2.3.4) |
| Level | About 12 dB under the voice, ducked a further 7 dB while the voice speaks |
| Every video | The same instruments, key family and tempo; longer videos repeat and vary the progression |

## 10. Sound effects

All synthesized by `tools/sfx.py` (original, no recordings), 48 kHz:

| Sound | Use | Level in the mix |
|---|---|---|
| Wind | Soft outdoor air under ramp and ground SCENE shots | −14 dB, ducked 4 dB under the voice |
| Click | A value locks in or a bag lands in its station | −14 dB |
| Engine | The one airplane: 4-cylinder at 2,400 RPM (80 firing pulses a second), two-blade propeller; full level at liftoff, about 9 dB quieter as it climbs away | −9 dB, ducked 6 dB under the voice |

The engine always comes from the same generator with the same settings, so it is the same airplane in every video.

## 11. Captions

- Captions match the narration word for word (the caption text is the script text; only the voice gets the
  pronunciation respellings).
- Look: Inter Tight 600, 46 px at 1080p, white, on studio navy at 80% with 16 px rounded corners, centred, bottom
  edge 66 px above the bottom, at most 1380 px wide, at most two lines.
- Real videos ship clean video plus a WebVTT file, and the site's player draws the captions in this look (on by
  default). The style sample has them burned in so the look can be judged.
- One caption per narration line; a line longer than two caption lines is split at a comma or full stop.

## 12. Mix and loudness

`tools/mix.py`: voice on top; music and sound effects ducked under it; the whole mix set to **−16 LUFS integrated**,
true peak at or below −1.5 dBTP (ffmpeg EBU R128 meter); 0.35 s fade at the end. Every video is measured and the
reading goes in its stage report.

## 13. End card

2 seconds on screen (a 2.25 s clip, the first 0.25 s under the dissolve). Studio navy background with soft blue and
magenta glows; the brand mark (a magenta ring around a blue dot) above the name **Aviationary** in Inter Tight 700,
120 px; "Plan a Complete Flight" in B612 below. The mark and name settle from 97% to 100% size in 1.2 s and the subtitle
fades in. No sound effect; the music resolves under it. Identical in all 50 videos (`planning/demo/?demo=endcard`).

## 14. Licences

| What | Source | Licence | Notes |
|---|---|---|---|
| Voice model | Kokoro-82M v1.0 (hexgrad), model files from github.com/thewh1teagle/kokoro-onnx release model-files-v1.0 | Apache-2.0 (model card on Hugging Face) | Commercial use allowed. The model card says its training audio was permissive or non-copyrighted, including synthetic audio from closed TTS providers and CC BY sets (Koniwa, SIWIS); the licence on the model and its output is Apache-2.0. |
| Voice software | kokoro-onnx 0.6.1 (MIT); phonemizer 3.6 and espeak-ng (GPL-3.0) | MIT, GPL-3.0 | Tools only, run offline; the GPL covers the software, not the audio it makes. Nothing of them ships with the course. |
| Music | Original composition (this repo) | Ours | Rendered with the FluidR3_GM soundfont by Frank Wen: MIT licence (Debian fluid-soundfont-gm copyright file) |
| Sound effects | Synthesized by `tools/sfx.py` | Ours | No third-party recordings |
| Fonts | Inter Tight, B612 | SIL OFL 1.1 | Allowed in video and commercial work |
| TEACH shots | The site's own code and FAA public-domain data | Ours / public domain | FAA documents are US government works |
| SCENE clips and reference images | Higgsfield (Nano Banana 2.1, Seedance 2.5) | **VERIFY:** the commercial-use terms of the Higgsfield plan used | Record the plan and date here before the first real video ships |
