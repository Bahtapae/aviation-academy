# ab-2-v3: How the engine, fuel and electrics work

**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.

- ID: ab-2-v3
- Module 2, video 3 of 5: How it works
- Title: How the engine, fuel and electrics work
- Target length: 2:00
- Made: 1:59.967 (119.967 s), 242 words of narration as spoken (241 as captioned, numbers as numerals), mix -16.0 LUFS, true peak -1.9 dBTP

## VERIFY

- VERIFY: That this airplane's engine is fuel injected (an engine-driven pump feeding injector nozzles, no carburetor) is from the Cessna 172S POH as Section 2 uses it, and from the model's own parts; the POH was not re-opened for this video.

## Narration

Each line with its sources. Words in captions match the voice word for word.

- Here's what happens inside each cylinder, over and over.
- Intake: the piston moves down and draws in fuel and air. Compression: it moves up and squeezes them. Power: the spark plug fires, and the burning mixture drives the piston down. Exhaust: the piston pushes the burned gases out.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 7, p. 7-3_
- The pistons turn the crankshaft, and the crankshaft turns the propeller.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 7, p. 7-2; PHAK, FAA-H-8083-25C (2023), ch. 7, p. 7-4_
- The spark comes from two magnetos. Each one fires one of the two spark plugs in every cylinder, which makes the ignition more reliable.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 7, p. 7-15_
- And because a magneto makes its own electricity, the engine can fire with the master switch off, if the ignition is left on and someone moves the propeller.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 7, p. 7-16_
- The fuel starts in the tanks in the wings. Vents let air in as it's used. Gravity brings it down to the fuel selector, then through the strainer to the engine.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 7, p. 7-25; PHAK, FAA-H-8083-25C (2023), ch. 7, p. 7-26; PHAK, FAA-H-8083-25C (2023), ch. 7, p. 7-27_
- This engine is fuel injected. An engine-driven pump sends the fuel to a nozzle at each cylinder, with no carburetor.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 7, p. 7-11; Cessna 172S Information Manual (POH), Rev. 5, as Section 2 cites it (VERIFY: not re-opened for this video)_
- Air comes in through the air filter at the front. The exhaust leaves through the muffler. Exhaust gas carries carbon monoxide: no color, no smell, and deadly.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 7, p. 7-7; PHAK, FAA-H-8083-25C (2023), ch. 7, p. 7-18_
- The electrical system has a battery and an alternator. The master switch turns it on. Once the engine runs, the alternator powers everything and recharges the battery.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 7, p. 7-30_
- The ammeter shows how it's going: on the plus side, the battery is charging; on the minus side, you're using more than the alternator makes.  
  _Source: PHAK, FAA-H-8083-25C (2023), ch. 7, p. 7-31_

## Shot list

All shots are 3D renders of the site's own Cessna model (models/c172s.glb), in the Section 3 airport or in the air, or boards drawn by the site's demo mode; all recorded frame by frame (no AI footage; saz, Dec 15 2026). No scenario data is used. Numbers on boards and labels are the ones the voice says; placards and dial markings printed on the model are part of the airplane.

| # | Kind | Starts | Length | Shows | Narration |
|---|---|---|---|---|---|
| 1 | TEACH | 0.00 s | 31.04 s | 3D: the cowling lifted, the cylinders lit; the four strokes named in turn; then the propeller turning | "Here's what happens inside each cylinder, over and over." "Intake: the piston moves down and draws in fuel and air. Compression: it moves up and squeezes them. Power: the spark plug fires, and the burning mixture drives the piston down. Exhaust: the piston pushes the burned gases out." "The pistons turn the crankshaft, and the crankshaft turns the propeller." |
| 2 | TEACH | 30.54 s | 24.72 s | 3D: the two magnetos and the spark plugs lit at the back of the engine, then the propeller with the master and ignition named | "The spark comes from two magnetos. Each one fires one of the two spark plugs in every cylinder, which makes the ignition more reliable." "And because a magneto makes its own electricity, the engine can fire with the master switch off, if the ignition is left on and someone moves the propeller." |
| 3 | TEACH | 54.77 s | 23.88 s | 3D from high on the left: the wings lit, then the fuel lines and parts lit through the skin from the selector to the injector nozzles | "The fuel starts in the tanks in the wings. Vents let air in as it's used. Gravity brings it down to the fuel selector, then through the strainer to the engine." "This engine is fuel injected. An engine-driven pump sends the fuel to a nozzle at each cylinder, with no carburetor." |
| 4 | TEACH | 78.15 s | 14.68 s | 3D: the air filter in the nose lit, then the muffler and tailpipe under the engine | "Air comes in through the air filter at the front. The exhaust leaves through the muffler. Exhaust gas carries carbon monoxide: no color, no smell, and deadly." |
| 5 | TEACH | 92.33 s | 25.88 s | 3D: the battery and alternator lit through the cowling, then the ammeter ringed on the panel | "The electrical system has a battery and an alternator. The master switch turns it on. Once the engine runs, the alternator powers everything and recharges the battery." "The ammeter shows how it's going: on the plus side, the battery is charging; on the minus side, you're using more than the alternator makes." |
| 6 | END | 117.71 s | 2.25 s | The Aviationary end card | (none) |

## Demo-mode sequences

Each shot's settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.

### Shot 1: TEACH, demo `plane3d`

```json
{"load": {"seats": {"pilot": 0, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "grade": "saturate(1.05) sepia(.05)", "rig": [{"k": "cowl_lift", "t": [0, 0.01], "to": 1}], "prop": 900, "propStart": 25.755, "cam": [{"t": 0, "pos": [1.55, 2.35, 0.3], "at": [0, 1.2, -0.65], "fov": 46}, {"t": 25.255, "pos": [1.35, 2.25, 0.5], "at": [0, 1.2, -0.65], "fov": 44}, {"t": 26.755, "pos": [2.0, 1.75, 2.9], "at": [0, 1.2, -0.4], "fov": 44}, {"t": 31.044, "pos": [2.2, 1.75, 3.1], "at": [0, 1.2, -0.4], "fov": 44}], "parts": [{"t": [1.212, 25.955], "names": ["Cylinder_1", "Cylinder_2", "Cylinder_3", "Cylinder_4", "Crankcase", "Rocker_Cover_1_Top", "Engine_Assembly", "Engine_Baffles", "Oil_Sump"]}, {"t": [14.114, 21.114], "names": ["Spark_Plug_1_Top", "Spark_Plug_1_Bottom", "Spark_Plug_2_Top", "Spark_Plug_2_Bottom", "Spark_Plug_3_Top", "Spark_Plug_3_Bottom", "Spark_Plug_4_Top", "Spark_Plug_4_Bottom"]}], "labels": [{"t": [6.354, 10.774], "text": "Intake", "at": [0.45, 1.6, -0.8], "dx": 0, "dy": -40}, {"t": [10.774, 14.114], "text": "Compression", "at": [0.45, 1.6, -0.8], "dx": 0, "dy": -40}, {"t": [14.114, 21.114], "text": "Power", "at": [0.45, 1.6, -0.8], "dx": 0, "dy": -40}, {"t": [21.114, 25.355], "text": "Exhaust", "at": [0.45, 1.6, -0.8], "dx": 0, "dy": -40}], "duration": 31.394, "scale": 0.75}
```

### Shot 2: TEACH, demo `plane3d`

```json
{"load": {"seats": {"pilot": 0, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "grade": "saturate(1.05) sepia(.05)", "rig": [{"k": "cowl_lift", "t": [0, 0.01], "to": 1}], "cam": [{"t": 0, "pos": [-1.35, 1.75, -1.85], "at": [0, 1.15, -1.0], "fov": 44}, {"t": 11.894, "pos": [-1.3, 1.8, -1.75], "at": [0, 1.15, -1.0], "fov": 44}, {"t": 12.694, "pos": [-0.6, 2.9, 1.0], "at": [0, 1.2, -0.6], "fov": 44}, {"t": 13.494, "pos": [1.8, 1.5, 2.9], "at": [0, 1.24, -0.15], "fov": 42}, {"t": 24.722, "pos": [1.6, 1.45, 2.6], "at": [0, 1.24, -0.15], "fov": 42}], "parts": [{"t": [1.212, 12.094], "names": ["Magneto_Left", "Magneto_Right", "Magneto_P_Leads"], "through": true}, {"t": [6.692, 12.094], "names": ["Spark_Plug_1_Top", "Spark_Plug_1_Bottom", "Spark_Plug_2_Top", "Spark_Plug_2_Bottom", "Spark_Plug_3_Top", "Spark_Plug_3_Bottom", "Spark_Plug_4_Top", "Spark_Plug_4_Bottom"], "through": true}, {"t": [20.094, 24.722], "names": ["Propeller", "Spinner", "Propeller_Assembly"]}], "labels": [{"t": [1.212, 12.094], "text": "Magnetos", "at": [0, 1.35, -1.35], "dx": 0, "dy": -40}, {"t": [20.094, 24.722], "text": "Treat it as live", "at": [0, 1.6, 0.05], "dx": 0, "dy": -60, "kind": "no"}], "duration": 25.072, "scale": 0.75}
```

### Shot 3: TEACH, demo `plane3d`

```json
{"load": {"seats": {"pilot": 0, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "grade": "saturate(1.05) sepia(.05)", "rig": [{"k": "cowl_lift", "t": [0, 0.01], "to": 1}], "cam": [{"t": 0, "pos": [7.0, 5.6, 1.5], "at": [0, 1.4, -2.6], "fov": 44}, {"t": 6.792, "pos": [6.6, 5.2, 1.2], "at": [0, 1.4, -2.6], "fov": 44}, {"t": 7.892, "pos": [2.6, 2.1, 0.4], "at": [0, 1.0, -1.4], "fov": 46}, {"t": 23.882, "pos": [2.4, 2.2, 0.6], "at": [0, 1.05, -1.1], "fov": 46}], "parts": [{"t": [1.212, 6.992], "names": ["Wing_L", "Wing_R"]}, {"t": [4.352, 6.992], "names": ["Fuel_Vent"], "through": true}, {"t": [9.452, 23.882], "names": ["Fuel_Selector_Handle", "Fuel_Selector_Valve", "Fuel_Selector_Valve_Body"], "through": true}, {"t": [11.132, 23.882], "names": ["Fuel_Strainer"], "through": true}, {"t": [17.214, 23.882], "names": ["Fuel_Selector_Valve", "Fuel_Selector_Valve_Body", "Fuel_Hose_Firewall_To_Strainer", "Fuel_Strainer", "Fuel_Hose_Strainer_To_Pump", "Engine_Driven_Fuel_Pump", "Fuel_Hose_Pump_To_Servo", "Fuel_Hose_Servo_To_Divider", "Fuel_Flow_Divider", "Fuel_Injector_Line_1", "Fuel_Injector_Line_2", "Fuel_Injector_Line_3", "Fuel_Injector_Line_4", "Fuel_Injector_Nozzle_1", "Fuel_Injector_Nozzle_2", "Fuel_Injector_Nozzle_3", "Fuel_Injector_Nozzle_4"], "through": true}], "labels": [{"t": [9.452, 23.882], "text": "Selector", "at": [0, 0.84, -2.16], "dx": -90, "dy": -30}, {"t": [11.132, 23.882], "text": "Strainer", "at": [0.12, 0.9, -1.5], "dx": 60, "dy": 45}, {"t": [17.214, 23.882], "text": "Pump and nozzles", "at": [0, 1.45, -0.75], "dx": 0, "dy": -50}], "duration": 24.232, "scale": 0.75}
```

### Shot 4: TEACH, demo `plane3d`

```json
{"load": {"seats": {"pilot": 0, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "grade": "saturate(1.05) sepia(.05)", "farNear": 0.3, "cam": [{"t": 0, "pos": [0.75, 0.95, 1.4], "at": [0, 1.0, -0.3], "fov": 40}, {"t": 4.852, "pos": [0.8, 0.95, 1.5], "at": [0, 1.0, -0.3], "fov": 40}, {"t": 5.752, "pos": [-1.35, 0.5, -1.05], "at": [-0.08, 0.9, -1.18], "fov": 46}, {"t": 14.681, "pos": [-1.45, 0.55, -1.0], "at": [-0.08, 0.9, -1.18], "fov": 46}], "parts": [{"t": [1.212, 5.052], "names": ["Induction_Air_Filter"]}, {"t": [5.752, 14.681], "names": ["Muffler", "Muffler_Heat_Shroud", "Exhaust_Tailpipe", "Exhaust_Riser_1", "Exhaust_Riser_2", "Exhaust_Riser_3", "Exhaust_Riser_4"], "through": true}], "labels": [{"t": [8.632, 14.681], "text": "Carbon monoxide", "at": [-0.3, 0.7, -1.3], "dx": 0, "dy": 60, "kind": "no"}], "duration": 15.031, "scale": 0.75}
```

### Shot 5: TEACH, demo `plane3d`

```json
{"load": {"seats": {"pilot": 0, "front": 0, "rearL": 0, "rearR": 0}, "bags": [], "fuelGal": 44}, "grade": "saturate(1.05) sepia(.05)", "rig": [{"k": "cowl_lift", "t": [0, 0.01], "to": 1}], "prop": 900, "propStart": 9.352, "cam": [{"t": 0, "pos": [-1.4, 1.5, 0.9], "at": [-0.1, 1.05, -0.6], "fov": 42}, {"t": 14.534, "pos": [-1.5, 1.55, 1.0], "at": [-0.1, 1.05, -0.6], "fov": 42}, {"t": 15.334, "pos": [0.43, 1.68, -2.82], "at": [0.49, 1.27, -1.86], "fov": 22}, {"t": 25.882, "pos": [0.43, 1.68, -2.82], "at": [0.49, 1.27, -1.86], "fov": 22}], "parts": [{"t": [1.212, 14.734], "names": ["Battery", "Battery_Box", "Battery_Cable", "Alternator", "Alternator_Belt", "Alternator_Output_Cable"], "through": true}, {"t": [15.334, 25.882], "names": ["Vacuum_Ammeter_Gauge"], "ring": true}], "labels": [{"t": [3.552, 14.734], "text": "Battery", "at": [0, 1.2, -1.7], "dx": 40, "dy": -30}, {"t": [4.572, 14.734], "text": "Alternator", "at": [-0.34, 1.08, -0.16], "dx": -60, "dy": -20}], "duration": 26.232, "scale": 0.75}
```

