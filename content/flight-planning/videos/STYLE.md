# Aviationary video style (STYLE.md)

Version 2, Dec 15 2026. Version 1 went with the 20-second style sample. saz approved the sample on Dec 15 2026
(08:45Z) with two changes: every shot with an airplane uses the site's own 3D airplane model, and the videos are 3D.
Version 2 makes those changes (section 4 is new) and is the version every video follows. "Changes from version 1" at
the end lists every difference. Any later change makes version 3 and goes in that stage's report.

## 1. Format

| Item | Setting |
|---|---|
| Picture | 1920×1080, 30 fps constant, H.264 High profile, yuv420p, CRF 27, `-preset slow`, `+faststart` (about 11 MB for 2 minutes) |
| Sound | AAC 192 kb/s, 48 kHz stereo |
| Length | 1:55 to 2:05, including the 2-second end card |
| Narration | 260 to 290 words; about 140 words a minute counting the pauses |
| Safe area | Nothing important within 96 px of the left and right edges or 64 px of the top. The bottom 200 px belong to the captions while a caption shows. |
| Files | `<module>/v<n>/`: `fp-<mm>-v<n>.mp4`, `fp-<mm>-v<n>.vtt`, `transcript.txt`, `poster.jpg`, `SCRIPT.md` (the script with sources), `meta.json` (lengths, chapters, loudness), `video.json` (the edit, which `tools/make.py` builds from) |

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

## 4. SCENE shots (our own 3D)

SCENE shots set the mood and tell the story. They never teach a fact. Since version 2 they are **3D renders of the
site's own models**, not AI video: the Blender Cessna 172S the course already uses (`models/c172s.glb`), with Section 5's
people, bags and fuel (`models/c172s-loading.glb`), on the Section 3 airport (ramp, runway 18-36, grass, farmland). saz
asked for this on Dec 15 2026: "use the plane model we already have ... the vids better be 3d". The AI prompts of
version 1 are kept in the sample folder for the record only; no AI clip is used.

Rules:
- **The same airplane in every video**: the site's 172S model, white with the magenta stripe. The tail registration is
  hidden in video (it is a made-up number and would read as a real one). The livery's "AVIATIONARY" name stays: it is
  the course's own name.
- **No readable facts in a SCENE**: no numbers, instruments, charts or paperwork in shot. A phone, when the story needs
  one, shows shapes only (`phone`), never text.
- **Camera**: slow, eased moves only (a push-in, a slow arc, a rise over the wing). Ramp shots at 38 to 46 degrees of
  field of view from 2 to 8 m away. Shots of the airplane moving on the runway use a long lens from beside the runway
  that keeps the wingspan at a set share of the frame (`fit` 0.24 to 0.46), so the airplane never gets small.
- **Light**: the Section 3 morning sun; ramp scenes get a warmer morning look (`grade`: `saturate(1.05) sepia(.05)`).
- **A rewind** (going back to before the flight) plays the shot's own time backwards with a cooler, flatter picture and a
  plain "◀◀" mark, no words (`remap` + `rewind`), with the rewind sound.
- **Render**: three.js through the site's own scene code, recorded frame by frame (`tools/record-demo.cjs plane3d`) at
  0.75 of 1080p (1440×810) and scaled up to 1920×1080. This keeps a 3D shot to about 1.2 s a frame on the build machine;
  the picture is slightly softer than a native 1080p render.

### Making a SCENE shot

A SCENE shot is a settings block in the video's `video.json`, played by the `plane3d` demo
(`walkaround/src/plan/demo/plane3d.js`; its header lists every setting):

| Setting | What it does |
|---|---|
| `place` / `world` | where the airplane stands in the Section 3 world (default: the Tekamah tie-down on the ramp) |
| `load`, `fades`, `moves`, `rig` | who sits where, bags, fuel; people fading in, bags carried to a station, doors |
| `fly`, `prop`, `propStart` | taxi, takeoff roll, rotation and climb; the propeller |
| `cam` | camera keys in the airplane's frame (or the world's), with `fov` or `fit` |
| `labels`, `zones`, `datum`, `cutaway` | TEACH-only extras: words tied to the airplane, glowing stations, the datum plane, the cabin cut open |
| `grade`, `remap`, `rewind`, `phone` | the look, a rewind, a buzzing phone |

## 5. TEACH shots (recorded from the site)

TEACH shots are the site's real components in a demo mode (`planning/demo/?demo=<id>`, source
`walkaround/src/plan/demo/`), driven by the practice scenario data, recorded frame by frame with
`tools/record-demo.cjs`. There are four kinds: `tour` (the real planning page, zoomed and lit part by part, with clicks
and slider moves played as the voice names them), `board` (a title and items that appear on cue), the demo components
(the envelope, the seesaw, the beam) and `plane3d` with labels (the 3D airplane teaching a point, such as the datum or
a station). Rules:

- Layout: kicker, title and subtitle at top left (left 120 px, top 80 px); the label
  **"Training only. Not for actual flight planning or navigation."** in amber at top right (right 96 px, top 64 px);
  the component on the left two-thirds; the list or values on the right.
- A number appears on screen only while or after the narration says it. Scale numbers are hidden in video
  (`envelopeSVG(..., {numbers: false})`). On page tours, a stylesheet hides what the voice does not say: source
  lines, worked examples and any number not yet narrated. The envelope keeps its axis tick marks (no numbers on them).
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
| Cues | Each word's time is read from the voice model (`tools/cuetimes.py`, `kokoro-dur.onnx` made from the model above); a label comes 0.2 s before its word |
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
| Piece | Original, written for Aviationary (`tools/music.py` writes the MIDI; `tools/bed.py` lays it under a whole video in one of four chord orders, all ending on the same chord under the end card): D major, 60 beats a minute, a slow warm progression (Dmaj9, Dmaj9/F#, Bm9, Gmaj9, Em9, A7sus4, Dmaj9) |
| Instruments | Warm pad, soft acoustic bass, a slow piano arpeggio, strings that swell under a liftoff or the end card |
| Render | `fluidsynth -ni -q -g 0.5 -r 48000 -F music.wav FluidR3_GM.sf2 music.mid` (FluidSynth 2.3.4) |
| Level | About 12 dB under the voice, ducked a further 7 dB while the voice speaks |
| Every video | The same instruments, key family and tempo; longer videos repeat and vary the progression |

## 10. Sound effects

All synthesized by `tools/sfx.py` and `tools/sfxlib.py` (original, no recordings), 48 kHz:

| Sound | Use | Level in the mix |
|---|---|---|
| Wind | Soft outdoor air under ramp and ground SCENE shots | −16 or −17 dB, ducked 4 dB under the voice |
| Click | A value locks in or a bag lands in its station | −14 dB |
| Taxi | The same engine at taxi power (1,000 RPM) under a taxi shot | −20 dB, ducked 6 dB under the voice |
| Phone buzz | Two short buzzes (a 172 Hz tone with a rattle) when the story's phone buzzes | −15 dB |
| Rewind | A rising whoosh, 1.4 s, under a rewind | −14 dB |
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
| 3D airplane, people and bags | The site's own Blender models (`models/c172s.glb`, `models/c172s-loading.glb`), made for this course | Ours | Used since version 2 for every SCENE shot |
| 3D airport | The site's own Section 3 world (code-built ground, runway, sky) | Ours | |
| 3D engine | three.js (r170 bundle in the site) | MIT | |
| SCENE clips from AI | Not used (version 1 planned Higgsfield clips; version 2 replaced them with our own 3D) | n/a | Nothing from Higgsfield is in any video |

## Changes from version 1

| Item | Version 1 | Version 2 | Why |
|---|---|---|---|
| SCENE shots | AI video (Higgsfield) from prompts | Our own 3D: the site's Cessna 172S model on the Section 3 airport | saz, Dec 15 2026: use the plane model we have; the videos must be 3D |
| Tail registration | (AI airplane had no markings) | Hidden in video | A made-up number would read as a real one |
| Video quality | CRF 18 | CRF 27 | 50 videos at CRF 18 would be about 1.5 GB in the site; CRF 27 is about 11 MB a video |
| 3D render size | n/a | 1440×810 scaled to 1080p | about 1.2 s a frame on the build machine |
| Sounds | wind, click, engine | plus taxi, phone buzz, rewind | new story beats |
| Builder | assemble.py by hand | `tools/make.py <video folder>` builds narration, music, sounds, shots and the final files from `video.json` | one command per video, cached shots |
