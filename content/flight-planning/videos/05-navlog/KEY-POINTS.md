# Module 5 key points: Navigation log and E6B

**Pending CFI review.** Checked against the FAA sources below on Dec 15, 2026: PHAK FAA-H-8083-25C (2023) chapters 8,
13 and 16; the testing supplement FAA-CT-8080-2H. These are the facts the site's Step 5 uses
(planning/data/sources.json), re-read for the videos. The trip's numbers are the practice scenario's
(planning/data/scenarios/practice-tqe-sux.json): the wind at 4,500 ft is from a made-up winds aloft forecast, and the
true airspeed and fuel burn come from the testing supplement's sample airplane.

## Terms

| Term | Plain words first | FAA wording and source |
|---|---|---|
| True airspeed (TAS) | How fast the airplane moves through the air | About 2% more than indicated per 1,000 ft of altitude; a flight computer gives the exact figure. PHAK 8-9 |
| Groundspeed (GS) | How fast it moves over the ground | One side of the wind triangle: track and groundspeed over the ground. PHAK 16-13 to 16-15 |
| Wind correction angle (WCA) | How far you point into the wind | "the angle between the desired track and the heading" needed to stay on it. PHAK glossary; 16-16 |
| True heading (TH) | Where the nose points, from true north | TC ± WCA = TH. PHAK 16-20 |
| Variation | The difference between true north and magnetic north | "the angle between TN and magnetic north (MN)"; isogonic lines join equal variation. PHAK 16-6 |
| Magnetic heading (MH) | The heading from magnetic north | TH ± variation = MH. PHAK 16-20 |
| Deviation | The compass's own error in this airplane | Error from the airplane's own magnetic fields, different on each heading, on the deviation card. PHAK 16-8 |
| Compass heading (CH) | The number you fly on the compass | MH ± deviation = CH. PHAK 16-20 |
| Estimated time en route (ETE) | How long a leg takes | Time = distance ÷ groundspeed. PHAK 16-12 |
| Navigation log (navlog) | The trip's worksheet | Each checkpoint with distance, time, course, headings, groundspeed and fuel, then totals. PHAK 16-20 to 16-21, Figure 16-26 |
| E6B (flight computer) | The pilot's slide rule | Time, speed, distance and fuel on one side, the wind triangle on the other. PHAK 16-11 to 16-12 |

## Must know

1. The wind triangle: the airplane's heading and TAS, plus the wind, give the track and groundspeed over the ground.
   PHAK 16-13 to 16-15. Everyday comparison (not FAA wording): swimming across a river with a current.
2. Winds aloft forecasts give the direction from true north (PHAK 13-12 to 13-13), so solve the wind triangle against
   the true course, and convert to magnetic afterward. (A METAR or TAF wind is also true; ATIS and ASOS/AWOS voice
   broadcasts are magnetic. AIM 7-1.)
3. The heading chain: TC ± WCA = TH ± V = MH ± D = CH. PHAK 16-20.
4. Variation comes from the isogonic lines on the sectional (magenta dashed lines). "East is least (subtract) and west
   is best (add)." PHAK 16-6 and 16-8.
5. Deviation comes from the compass deviation card in the airplane. PHAK 16-8.
6. Wind from the right: add the WCA (heading number larger than the course); wind from the left: subtract it.
   PHAK glossary, 16-16.
7. Time = distance ÷ groundspeed; fuel = time × burn. Add the time, fuel and distance to climb; the PHAK's worked
   example adds 5 minutes for the climb. PHAK 16-12, 16-21.
8. The navlog is a living document: the private pilot test asks you to "prepare and use a flight log" and to "arrive at
   the en route checkpoints within five minutes of the initial or revised estimated time of arrival (ETA)". So in flight,
   write down the actual time at each checkpoint and revise the groundspeed and the estimates. ACS FAA-S-ACS-6C,
   PA.VI.A.S1 and S6.

## The practice leg (scenario data)

| Item | Value |
|---|---|
| True course | 347° (346.6) |
| Wind at 4,500 ft | 305° true at 13 knots, 15 °C (made-up forecast) |
| TAS | 158 knots (testing supplement sample airplane, cruise table) |
| WCA | 3° left (wind from the left front) |
| True heading | 344° (343.5) |
| Variation | 3°E: subtract |
| Magnetic heading | 341° (340.5) |
| Deviation | 0° in this practice airplane, so compass heading 341° |
| Groundspeed | 148 knots |
| Legs | Decatur 14.8 NM 6 min; Lakeport 16 NM 6.5 min; Sergeant Bluff 5.9 NM 2.4 min; SUX 2.8 NM 1.1 min |
| Climb | 5 min, 1 gal (scenario allowance, VERIFY: not FAA data for this airplane) |
| Total | 39.4 NM, about 21 min, about 4 gal at 11.5 gal/h |

## VERIFY and simplifications

- The climb allowance and taxi fuel are scenario values (the testing supplement has no climb or taxi data).
- The practice airplane's deviation is 0° on every heading; a real card is different on each heading.
- The river comparison is ours, not FAA wording.
- VERIFY: the heading chain uses the PHAK's worked example (PHAK 16-20). The site's note (planning/data/sources.json, PHAK worked example): "the PHAK reads the variation as 6.30°E and then uses 7°E"; the video, like the site's #/5/chain, copies the PHAK's own numbers.
