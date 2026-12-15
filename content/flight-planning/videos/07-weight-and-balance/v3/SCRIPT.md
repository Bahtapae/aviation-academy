# fp-07-v3: How weight and balance works

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: fp-07-v3
- Module 7, video 3 of 5: How it works
- Title: How weight and balance works
- Target length: 2:00
- Made: 2:02.169 (122.169 s), 283 words of narration as spoken (268 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.9 dBTP

## Narration

Each line with its sources. Words in captions match the voice word for word.

- You can't hang a loaded airplane from a hook to find its balance point. So how do you find it before you fly? With simple arithmetic.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 10, pp. 10-4 to 10-5 (Terms and Definitions)_
- The FAA's method has four steps. One: list the weight and arm of everything aboard.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 10, p. 10-7 (Computational Method, Figure 10-5)_
- Two: multiply each weight by its arm to get its moment.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 10, p. 10-7 (Computational Method, Figure 10-5)_
- Three: add up all the weights, and all the moments.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 10, p. 10-7 (Computational Method, Figure 10-5)_
- Four: divide the total moment by the total weight. That's the CG, in inches from the datum.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 10, p. 10-7 (Computational Method, Figure 10-5)_
- Why the limits? With the CG too far forward, the airplane stalls at a higher speed, needs more elevator force, and may be hard to flare.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, pp. 5-43 to 5-44; PHAK, FAA-H-8083-25C (2023), ch. 10, p. 10-3_
- Too far aft, it becomes less stable, and stall and spin recovery get harder, or even impossible.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 5, pp. 5-43 to 5-44; PHAK, FAA-H-8083-25C (2023), ch. 10, p. 10-3_
- Fuel is weight too. Avgas weighs six pounds a gallon, so thirty gallons may weigh more than one passenger. Oil weighs seven and a half. Our 44 gallons weigh 264 pounds: more than Sam, at 175.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 10, p. 10-2; PHAK, FAA-H-8083-25C (2023), ch. 10, pp. 10-4 to 10-5 (Terms and Definitions); Practice scenario loading and the module's worked answer (practice-tqe-sux.json, load and expected.wb), with the FAA sample airplane of FAA-CT-8080-2H Figures 32 and 33_
- As fuel burns, the airplane gets lighter and the CG moves, so check it at landing as well as takeoff. In most small airplanes the tanks sit near the CG, so the move is small.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 10, p. 10-3; Private Pilot ACS, FAA-S-ACS-6C (Nov 2023), PA.I.F_
- Moving weight doesn't change the total, but it moves the CG. The FAA's formula: weight shifted over total weight equals the CG change over the distance moved.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 10, pp. 10-10 to 10-11 (Weight Shifting)_
- In the FAA's example, 100 pounds moved 120 inches in an 8,000-pound airplane moves the CG 1.5 inches.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 10, pp. 10-10 to 10-11 (Weight Shifting)_
- So: weight times arm is moment. Total moment over total weight is the CG. Keep it inside the limits at takeoff and landing. And to move the CG, move weight.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 10, p. 10-7 (Computational Method, Figure 10-5); PHAK, FAA-H-8083-25C (2023), ch. 10, pp. 10-10 to 10-11 (Weight Shifting)_

## Shot list

SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | SCENE | 0.00 s | 9.95 s | 3D: the loaded airplane on the ramp from low behind the tail, the camera rising slowly | "You can't hang a loaded airplane from a hook to find its balance point. So how do you find it before you fly? With simple arithmetic." |
| 2 | TEACH | 9.45 s | 21.86 s | Board: the FAA's computational method, one step at a time | "The FAA's method has four steps. One: list the weight and arm of everything aboard." "Two: multiply each weight by its arm to get its moment." "Three: add up all the weights, and all the moments." "Four: divide the total moment by the total weight. That's the CG, in inches from the datum." |
| 3 | TEACH | 30.81 s | 18.65 s | 3D in flight over farmland: the label Forward CG at the nose, then Aft CG at the tail | "Why the limits? With the CG too far forward, the airplane stalls at a higher speed, needs more elevator force, and may be hard to flare." "Too far aft, it becomes less stable, and stall and spin recovery get harder, or even impossible." |
| 4 | TEACH | 48.96 s | 18.99 s | The real Learn page: the fuel slider moves from 0 to 44 gallons and the readout gives the pounds | "Fuel is weight too. Avgas weighs six pounds a gallon, so thirty gallons may weigh more than one passenger. Oil weighs seven and a half. Our 44 gallons weigh 264 pounds: more than Sam, at 175." |
| 5 | TEACH | 67.45 s | 14.39 s | The real Learn page: the fuel-burn line on the envelope from Takeoff to Landing | "As fuel burns, the airplane gets lighter and the CG moves, so check it at landing as well as takeoff. In most small airplanes the tanks sit near the CG, so the move is small." |
| 6 | TEACH | 81.34 s | 25.57 s | Board: the FAA's weight-shift formula and its worked example (PHAK 10-11) | "Moving weight doesn't change the total, but it moves the CG. The FAA's formula: weight shifted over total weight equals the CG change over the distance moved." "In the FAA's example, 100 pounds moved 120 inches in an 8,000-pound airplane moves the CG 1.5 inches." |
| 7 | TEACH | 106.41 s | 14.01 s | Board: how it works in four lines | "So: weight times arm is moment. Total moment over total weight is the CG. Keep it inside the limits at takeoff and landing. And to move the CG, move weight." |
| 8 | END | 119.92 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: SCENE, demo `plane3d`

```json
{"load": {"seats": {"pilot": 1, "front": 1, "rearL": 1, "rearR": 0}, "bags": [{"id": "duffel", "at": "b1"}, {"id": "carryon", "at": "b1"}, {"id": "backpack", "at": "b1"}], "fuelGal": 44}, "cam": [{"t": 0, "pos": [4.5, 0.7, -12.5], "at": [0, 1.1, -3.0], "fov": 38}, {"t": 9.95, "pos": [6.5, 3.0, -11.0], "at": [0, 1.0, -3.0], "fov": 38}], "grade": "saturate(1.05) sepia(.05)", "duration": 10.3, "scale": 0.75}
```

### Shot 2: TEACH, demo `board`

```json
{"kicker": "Weight and balance · How it works", "title": "The FAA's four steps", "layout": "list", "items": [{"t": 3.68, "big": "1", "head": "List each item's weight and arm"}, {"t": 7.263, "big": "2", "head": "Weight × arm = moment"}, {"t": 11.345, "big": "3", "head": "Add the weights; add the moments"}, {"t": 14.428, "big": "4", "head": "CG = total moment ÷ total weight", "body": "Inches from the datum"}], "out": 21.888, "duration": 22.208}
```

### Shot 3: TEACH, demo `plane3d`

```json
{"place": {"x": -2400, "z": 2600, "h": 1050, "hdg": 0.6}, "fly": {"v": 55}, "prop": 2100, "load": {"seats": {"pilot": 1, "front": 1, "rearL": 1, "rearR": 0}, "bags": [], "fuelGal": 44}, "cam": [{"t": 0, "pos": [11.5, 1.4, -1.5], "at": [0, 1.0, -2.6], "fov": 34}, {"t": 18.653, "pos": [11.0, 2.0, -4.6], "at": [0, 1.0, -3.4], "fov": 34}], "labels": [{"t": [3.72, 10.783], "text": "Forward CG: higher stall speed, heavier controls", "at": {"st": -20, "y": 2.3}, "dx": 120}, {"t": [10.983, 18.653], "text": "Aft CG: less stable, harder stall and spin recovery", "at": {"st": 160, "y": 2.4}, "dx": -100, "kind": "no"}], "duration": 19.003, "scale": 0.75}
```

### Shot 4: TEACH, demo `tour`

```json
{"page": "#/7/learn", "keys": [{"t": 0, "view": {"sel": "#lesson-wb-learn-fuel .fuelcard", "pad": 18, "max": 1.9}, "move": 0.01, "spot": "#lesson-wb-learn-fuel .fuelcard", "do": [{"type": "value", "sel": "#fuel-g", "value": "0"}]}, {"t": 3.4, "do": [{"type": "class", "sel": "body", "cls": "f6"}]}, {"t": 11.22, "do": [{"type": "slide", "sel": "#fuel-g", "from": 0, "to": 44, "dur": 1.6}, {"type": "class", "sel": "body", "cls": "fs"}]}, {"t": 16.44, "do": [{"type": "class", "sel": "body", "cls": "fr"}]}], "css": ".cite{visibility:hidden}body:not(.fs) #fuel-o{visibility:hidden}body:not(.fr) #fuel-ro{visibility:hidden}body:not(.f6) .fuelcard p:has(.kind){visibility:hidden}", "duration": 19.34}
```

### Shot 5: TEACH, demo `tour`

```json
{"page": "#/7/learn", "keys": [{"t": 0, "view": {"sel": "#lesson-wb-learn-landing .envcard", "pad": 16}, "move": 0.01, "spot": "#env-b"}], "css": ".cite{visibility:hidden}.envcard svg text.ax,.envcard svg text.maxt{visibility:hidden}", "duration": 14.74}
```

### Shot 6: TEACH, demo `board`

```json
{"kicker": "Weight and balance · How it works", "title": "Moving weight moves the CG", "layout": "list", "items": [{"t": 6.56, "head": "Weight shifted ÷ total weight = CG change ÷ distance moved"}, {"t": 13.763, "head": "The FAA's example", "body": "100 lb moved 120 in, airplane 8,000 lb", "num": "CG moves 1.5 in", "tn": 23.863}], "duration": 25.923}
```

### Shot 7: TEACH, demo `board`

```json
{"kicker": "Weight and balance · Recap", "title": "How it works", "layout": "list", "items": [{"t": 2.66, "head": "Weight × arm = moment", "tone": "ok"}, {"t": 6.62, "head": "Total moment ÷ total weight = CG", "tone": "ok"}, {"t": 8.76, "head": "Inside the limits at takeoff and landing", "tone": "ok"}, {"t": 12.54, "head": "Move weight to move the CG", "tone": "ok"}], "out": 14.0, "duration": 14.355}
```

