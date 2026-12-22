# Section 5 videos, module 2 key points: the CG envelope, the three checks and moving weight

**Pending CFI review.** Checked against the FAA sources below on Dec 21, 2026: Pilot's Handbook of Aeronautical
Knowledge FAA-H-8083-25C, chapter 10; Weight and Balance Handbook FAA-H-8083-1B, chapter 1; Type Certificate Data Sheet
3A12 Rev. 80 (Cessna 172S, normal category); 14 CFR 91.9; and the Private Pilot ACS FAA-S-ACS-6C (Nov 2023), Area I
Task F. VERIFY every arm, weight and limit in the POH/AFM and the records of the airplane you fly.

Covers the second half of Section 5 lesson 2 (The envelope) and lesson 3 (Same weight, different balance).

## Terms (spoken, captioned and defined the same way as the Section 5 lessons)

| Term | Plain words first | Source |
|---|---|---|
| CG limits | The farthest forward and farthest aft the CG may be | PHAK 10-5 |
| CG envelope | The limits on a graph, weight up and CG across: a point inside is allowed | PHAK 10-7; TCDS 3A12 |
| Moment envelope | The same limits with moments along the bottom | PHAK 10-7, 10-8 |
| Loading graph | A graph that does weight times arm for you | PHAK 10-7, 10-8 |
| Baggage area limits | Pounds allowed in each area, and in both together | PHAK 10-5; TCDS 3A12 |
| Weight shift | Moving something that is already on board: same total weight, different balance | PHAK 10-10 |

## Must know

1. CG too far forward: the tail pushes down harder, stalling speed goes up, the nose is hard to raise, and there may not be enough elevator to flare. WBH 1-4; PHAK 10-3.
2. CG too far aft: less stable, light controls that make it easy to overstress the airplane, and stalls and spins that may be impossible to recover from. WBH 1-4; PHAK 10-3.
3. Every loading must pass every check: weight, CG and each baggage area. 14 CFR 91.9; WBH 1-2.
4. The forward limit of the 172S changes with weight; read it at your own takeoff weight. TCDS 3A12.
5. Shift rule: change in CG = weight moved × distance moved ÷ total weight. PHAK 10-10.
6. A shift never changes the total weight. Move weight before you leave weight behind, then check everything again. PHAK 10-10.
7. Fuel burn moves the CG: check takeoff and landing. PHAK 10-3; ACS PA.I.F (limits in all phases of flight).

## VERIFY (POH/AFM and the airplane's records)

- 172S normal category limits from TCDS 3A12: 2,550 lb maximum; aft 47.3 in; forward 35.0 in at 1,950 lb or less, moving in a straight line to 41.0 in at 2,550 lb; baggage 120 lb in Area 1, 50 lb in Area 2, 120 lb in both.
- The failing loadings: 2,585 lb (35 lb too heavy); 2,451 lb with the CG at 47.60 in; 70 lb in Area 2.
- The fix: 50 lb moved 28 in forward, 0.57 in of CG, 47.02 in on the full worksheet.
- The trip: 25.5 gallons burned moves the CG 0.4 in forward.

## Videos

| ID | Type | Title | Prepares the student for (Study step) |
|---|---|---|---|
| wb-2-v1 | Why it matters | Nose heavy, tail heavy: why the CG has limits | Lesson 2 step 3; lesson 3 steps 1 and 6 |
| wb-2-v2 | Key terms | The envelope, and the other limits | Lesson 2 steps 2 and 3 |
| wb-2-v3 | How it works | Pass every check, and the weight shift rule | Lesson 2 steps 6 to 8; lesson 3 steps 2 and 5 |
| wb-2-v4 | Watch it done | One bag moves, and the airplane is legal | Lesson 3 steps 1 to 4 |
| wb-2-v5 | Mistakes and recap | Five ways to miss a bad loading | Lesson 2 steps 6 to 8; lesson 3 steps 5 and 6 |

The airplane is the site's own 3D 172S; the worksheet and the envelope are the same data the Study steps use
(`walkaround/src/wb/data.js`), so the numbers match what a student sees after pressing Study.
