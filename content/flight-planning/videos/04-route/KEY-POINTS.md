# Module 4 key points: Route on the sectional

**Pending CFI review.** Checked against the FAA sources below on Dec 15, 2026: PHAK FAA-H-8083-25C (2023) chapter 16;
the eCFR text of 14 CFR 61.95, 91.119, 91.129, 91.130, 91.131, 91.159, 91.215 and 91.225; AIM chapter 3 (effective
July 9, 2026, Change 3); the Aeronautical Chart Users' Guide (July 9, 2026); the testing supplement FAA-CT-8080-2H,
Figure 78. These are the same facts the site's Step 4 uses (planning/data/sources.json), re-read for the videos. The
route numbers come from the practice scenario (planning/data/scenarios/practice-tqe-sux.json), made up for training on
the FAA's Figure 78 chart excerpt, which the FAA marks "not to scale and should not be used for navigation".

## Terms (spoken, captioned and defined the same way in the lessons and checks)

| Term | Plain words first | FAA wording and source |
|---|---|---|
| Sectional chart | The pilot's map for flying by what you see | Drawn at 1:500,000: 1 inch is 6.86 NM (about 8 SM). PHAK 16-12; Figure 78 prints its own scale bar |
| Latitude and longitude | The grid that pins down any point | Parallels of latitude run east and west and measure degrees north or south of the equator; meridians of longitude run pole to pole and measure degrees east or west. PHAK 16-3 |
| Meridian | A line of longitude, pointing at true north | "Meridians of longitude are drawn from the North Pole to the South Pole". PHAK 16-3 |
| True course | The line's direction, measured from true north | The angle the course line makes with a meridian, clockwise from true north. PHAK 16-5 |
| Plotter | A protractor and a ruler in one | "Most plotters have a ruler that measures in both NM and SM and has a scale for a sectional chart on one side". PHAK 16-12 and 16-20 |
| Checkpoint | A landmark you plan to see on the way | Prominent features: roads, rivers, railroad tracks, lakes, power lines; towns with an airport or with highways and railroads. PHAK 16-12 and 16-18 |
| Pilotage | Finding your way by landmarks | "navigation by reference to landmarks or checkpoints". PHAK 16-12 |
| Dead reckoning | Finding your way by numbers: heading, speed, time | "navigation solely by means of computations based on time, airspeed, distance, and direction". PHAK 16-13 |
| Airspace classes | Blocks of sky with their own entry rules | Classes A to E controlled, G uncontrolled. AIM 3-1, 3-2, 3-3 |
| Special use airspace | Areas set aside for special activity | Prohibited, restricted, military operations areas (MOAs), warning, alert and controlled firing areas. AIM 3-1-1, 3-4 |
| Maximum elevation figure (MEF) | The highest thing in a box of the chart | The highest elevation in the quadrangle (terrain or obstacles), rounded up to the next 100 ft, printed in thousands and hundreds of feet MSL: 24 means 2,400 ft. Chart Users' Guide, VFR Terms and Symbols, p. 12 |
| Isogonic line | A magenta dashed line showing the compass difference | Joins places with the same variation. PHAK 16-6; Figure 78 shows 3°E near Sioux City |
| VFR cruising altitude | The altitude rule for your direction | 14 CFR 91.159(a) |

## Must know

1. Scale: a sectional is 1:500,000, about 6.86 NM per inch. Measure distance on the plotter's sectional scale, in
   nautical miles. PHAK 16-12.
2. One minute of latitude is about 1 nautical mile, so the latitude scale on a meridian works as a ruler.
   **VERIFY:** the only FAA wording found is AC 90-92 (1993, about LORAN-C); the PHAK does not say it in these words
   (same finding as Section 9). The videos say "about one nautical mile" and show it only as a cross-check.
3. Measure true course at a meridian near the middle of the route, "because meridians converge toward the poles".
   PHAK 16-5.
4. Pilotage is navigating by landmarks; dead reckoning is navigating by computed heading, groundspeed and time. Pilotage
   "is more commonly used in conjunction with dead reckoning and VFR radio navigation". PHAK 16-12 and 16-13.
5. Good checkpoints are prominent and hard to confuse: a town with a bridge or an airport, a river, a highway junction.
   Never rely on a single checkpoint. Pick towns shown as yellow patches, not small circles, which "these may turn out to be only a half-dozen houses". PHAK 16-12 and 16-18.
6. Airspace: Class B needs an ATC clearance (91.131(a)(1)); Class C and D need two-way radio communication established
   before entering (91.130(c)(1), 91.129(c)(1)); Class E is controlled but needs no VFR entry clearance or radio
   (AIM 3-2-6); Class G is uncontrolled (AIM 3-3-1). A student pilot needs the 61.95 training and endorsements for
   Class B (91.131(b), 61.95). Transponder: Class A, B, C, the 30 NM Mode C veil, above B and C up to 10,000 ft, and at
   or above 10,000 ft MSL except at or below 2,500 ft AGL (91.215(b)); ADS-B Out in about the same places (91.225(d)).
7. Special use airspace (AIM 3-4): prohibited (no flight), restricted (unusual, often invisible hazards; permission
   needed when active), MOAs (VFR may enter, with extreme caution), warning, alert and controlled firing areas.
8. MEF: the highest terrain or obstacle in the quadrangle, rounded up, in thousands and hundreds of feet MSL.
   Chart Users' Guide p. 12. Use MEFs to work out safe altitudes in advance (PHAK 2-9).
9. Minimum safe altitudes, 91.119: over a congested area, 1,000 ft above the highest obstacle within 2,000 ft
   horizontally; elsewhere 500 ft above the surface; over open water or sparsely populated areas, no closer than 500 ft
   to any person, vessel, vehicle or structure.
10. VFR cruising altitudes, 91.159(a): more than 3,000 ft above the surface, a **magnetic** course of 0° to 179° uses odd
    thousands plus 500 ft; 180° to 359° uses even thousands plus 500 ft. "East is odd, west is even" is an instructor
    memory aid, not FAA wording.
11. On the practical test (Private Pilot ACS FAA-S-ACS-6C, PA.VI.A) the applicant selects the route, altitudes and
    checkpoints (K4), navigates by pilotage and by pre-computed headings, groundspeeds and times (S2, S3), and verifies
    position within three nautical miles of the flight-planned route (S5).

## The practice route (scenario data, made up for training on Figure 78)

| Item | Value | Where it comes from |
|---|---|---|
| Route | Tekamah (TQE) to Sioux Gateway (SUX), alternate Le Mars (LRJ) | scenario |
| True course | 346.6°, about 347° | measured by the site's plotter on Figure 78 (expected.route.tc) |
| Distance | 39.4 NM | Figure 78's own NM scale bar |
| Variation | 3°E (isogonic line near Sioux City) | Figure 78 |
| Magnetic course | about 344° (347 − 3): west of north, so even thousands plus 500 | 91.159(a) |
| Checkpoints | Decatur and the Missouri River bridge (14.8 NM), Lakeport (30.8 NM), Sergeant Bluff (36.7 NM), SUX (39.4 NM) | scenario, read off Figure 78 (VERIFY by eye, about 0.3 NM) |
| Airspace | Class G under Class E from 700 ft AGL at Tekamah; en route Class E from 1,200 ft AGL; a Class E surface extension about 7 NM out; Sioux Gateway Class D (ceiling 3,600 ft MSL) about 4.3 NM out, tower hours 1200-0330Z | Figure 78, Chart Supplement |
| MEFs | 19 (1,900 ft) south of 42°N, 24 (2,400 ft) north of it | Figure 78 |
| Cruise altitude | 4,500 ft MSL | scenario cruise; fits 91.159 for a magnetic course of about 344° |

## VERIFY and simplifications

- One minute of latitude = 1 NM (see 2).
- Checkpoint positions and airspace crossings read off Figure 78 by eye (scenario notes).
- "East is odd, west is even" is a memory aid, not FAA wording.
- The 3D scenes are drawings: the towns in them are not the real Decatur, Lakeport or Sergeant Bluff.
