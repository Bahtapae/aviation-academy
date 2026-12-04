# Study for This Flight: words, cards and sources

Study for This Flight (flight/?start=study) is built from the guided flight. Each of its 16 cards prepares one moment of the flight, in the order the flight reaches it, and every underlined word in the flight is defined on the card that comes before the moment it is used. `node walkaround/check-study.mjs` checks that ordering from the source text, and `node tests/study-flight.cjs` checks it again in the browser during a real flight.

The flight is the same every time (fixed checkpoints, choices in a fixed order), so there is no scenario set to choose or save: the briefing always matches the flight.

Definitions were checked against the FAA sources linked below on December 4, 2026. Notes on what could not be fully confirmed:

- **AFH Chapter 6** (rotate, the runway the wind favours) is linked to the copy of the chapter hosted on the FAA Safety Team site (faasafety.gov), not to faa.gov.
- **Pilot/Controller Glossary, letter A** (apron, alternate airport): the page found is dated 2015, so a newer edition may word these differently.
- **AFH glossary** (attitude, crosswind component, go-around, round out, stabilized approach): the glossary file labels itself FAA-H-8083-3A, an older edition than the chapters cited (8083-3C).
- **PAPI**: the AIM text confirms that two white and two red means on the glide path. The other light pictures are shown only in an AIM figure, so the Study practice says what they mean only by pointing to AIM Figure 2-1-5.
- **Plain-language definitions** (marked so on the card) have no FAA source linked: the scenario's invented people and places (Maya, Sam, Ridgeview, Cedar Flats), FAA itself, en route, divert, level-off, land short, intercom, right seat, landing traffic, ahead of the airplane and closing speed.

## Cards in flight order

| # | Card | Where it is used | Words |
|---|---|---|---|
| 1 | Your flight today | Every card of the guided flight. These people and places appear from the first screen to the debrief. | Maya, Sam, Ridgeview, Cedar Flats, pilot in command, private pilot |
| 2 | Where the answers come from | Every explanation in the flight ends with an “FAA source” line, and the debrief names the FAA idea behind each decision. | FAA, 14 CFR, AIM, PHAK, AFH, Risk Management Handbook, ACS |
| 3 | Reading a weather briefing | The first card of the flight, “Weather briefing” tab. The same words come back in the update from Flight Service in the air. | weather briefing, Flight Service, ceiling, broken, visibility, wind direction and speed, knots, gusting, en route, thunderstorm, line of thunderstorms, in the vicinity |
| 4 | Personal minimums | The first card of the flight, “Maya’s minimums” tab: you compare each line of her briefing with her list. | personal minimums, VFR weather minimums, crosswind |
| 5 | External pressure | The first card of the flight, “Message from Sam” tab, and the plan you choose after reading it. It comes back before the descent. | external pressure, get-there-itis |
| 6 | A plan with a way out | The first card of the flight, when you choose Maya’s plan. The en-route card shows the plan you chose. | alternate airport, decision point, level-off, land short |
| 7 | The fuel sample | Before you board: the walkaround asks you to sample the fuel, and a question follows about what you see in the cup. | fuel sample, sump, 100LL, water in the fuel, contaminants |
| 8 | A passenger who helps | On the ramp, at engine start, with Sam in the right seat: a question about keeping a chatty passenger from distracting you. | passenger briefing, right seat, intercom, ramp, taxi, 5P check |
| 9 | Taxi to the runway | While you taxi: the captions name the taxiways, the yellow line and the hold-short point, and the airplane stops at the hold-short line for Runway 27. | taxiway, centre line, hold-short line, runway holding position sign, runway number, run-up |
| 10 | Listening to the tower | At the hold-short line the tower calls you, and the question there is about what you heard. On the runway, the tower clears you for takeoff. | tower, controller, call sign, clearance, hold short, landing traffic, read back, line up and wait, expectation bias, impulsivity |
| 11 | Takeoff and the first 300 feet | The takeoff captions, then a card at 300 feet above the runway, when the altimeter reads 1,100 feet. | rotate, altimeter, above the ground, ahead of the airplane, attitude, stall, turn back, heading |
| 12 | Thunderstorms you can see | In cruise: the captions say the sky ahead is darkening, another pilot radios that he is going under, and the update card asks you to look through the windshield. | tops, cloud base, turbulence, severe thunderstorm |
| 13 | Reassessing in flight | The en-route update: Flight Service reports the line ahead, you reopen your plan and the alternate, and decide. If you press on, a second decision comes later. | closing speed, divert |
| 14 | Landing somewhere you didn’t plan | Before the descent into an airport you did not plan to use, a card asks which three things are worth checking. | landing distance, the runway the wind favours, traffic pattern, fuel reserve, VFR |
| 15 | The picture on final | On final at Cedar Flats: the card asks you to look at the runway, then which illusion to expect. | approach, final, flaps, illusion, glide path |
| 16 | Short final: stable, or go around | On short final at Cedar Flats, 200 feet up: the card describes the lights beside the runway and asks about go-arounds. Then the round out and touchdown. | PAPI, stabilized approach, go-around, round out (flare) |

## Words and their sources

| Word | Full name | Card | Source |
|---|---|---|---|
| Maya |  | Your flight today | Plain-language definition |
| Sam |  | Your flight today | Plain-language definition |
| Ridgeview |  | Your flight today | Plain-language definition |
| Cedar Flats |  | Your flight today | Plain-language definition |
| pilot in command |  | Your flight today | [14 CFR 1.1, General definitions](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-A/part-1/section-1.1) |
| private pilot |  | Your flight today | [14 CFR 61.113, Private pilot privileges and limitations](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-D/part-61/subpart-E/section-61.113) |
| FAA | Federal Aviation Administration | Where the answers come from | Plain-language definition |
| 14 CFR | Title 14 of the Code of Federal Regulations | Where the answers come from | [14 CFR 1.1, General definitions](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-A/part-1/section-1.1) |
| AIM | Aeronautical Information Manual | Where the answers come from | [AIM 7-1-27, Thunderstorm Flying](https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap7_section_1.html) |
| PHAK | Pilot’s Handbook of Aeronautical Knowledge (FAA-H-8083-25C) | Where the answers come from | [PHAK (FAA-H-8083-25C), Glossary](https://www.faa.gov/sites/faa.gov/files/21_phak_glossary.pdf) |
| AFH | Airplane Flying Handbook (FAA-H-8083-3C) | Where the answers come from | [Airplane Flying Handbook, Glossary](https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/20_afh_glossary.pdf) |
| Risk Management Handbook | FAA-H-8083-2A | Where the answers come from | [Risk Management Handbook (FAA-H-8083-2A)](https://www.faa.gov/sites/faa.gov/files/2022-06/risk_management_handbook_2A.pdf) |
| ACS | Airman Certification Standards | Where the answers come from | [Private Pilot Airplane Airman Certification Standards (FAA-S-ACS-6C)](https://www.faa.gov/training_testing/testing/acs/private_airplane_acs_6.pdf) |
| weather briefing |  | Reading a weather briefing | [PHAK (FAA-H-8083-25C), Ch. 13, Aviation Weather Services, pp. 13-4 to 13-7](https://www.faa.gov/sites/faa.gov/files/15_phak_ch13.pdf) |
| Flight Service |  | Reading a weather briefing | [PHAK (FAA-H-8083-25C), Ch. 13, Aviation Weather Services, pp. 13-4 to 13-7](https://www.faa.gov/sites/faa.gov/files/15_phak_ch13.pdf) |
| ceiling |  | Reading a weather briefing | [PHAK (FAA-H-8083-25C), Glossary](https://www.faa.gov/sites/faa.gov/files/21_phak_glossary.pdf) |
| broken |  | Reading a weather briefing | [PHAK (FAA-H-8083-25C), Ch. 13, Aviation Weather Services, pp. 13-4 to 13-7](https://www.faa.gov/sites/faa.gov/files/15_phak_ch13.pdf) |
| visibility |  | Reading a weather briefing | [PHAK (FAA-H-8083-25C), Ch. 13, Aviation Weather Services, pp. 13-4 to 13-7](https://www.faa.gov/sites/faa.gov/files/15_phak_ch13.pdf) |
| wind direction and speed |  | Reading a weather briefing | [PHAK (FAA-H-8083-25C), Ch. 13, Aviation Weather Services, pp. 13-4 to 13-7](https://www.faa.gov/sites/faa.gov/files/15_phak_ch13.pdf) |
| knots |  | Reading a weather briefing | [PHAK (FAA-H-8083-25C), Glossary](https://www.faa.gov/sites/faa.gov/files/21_phak_glossary.pdf) |
| gusting |  | Reading a weather briefing | [PHAK (FAA-H-8083-25C), Ch. 13, Aviation Weather Services, pp. 13-4 to 13-7](https://www.faa.gov/sites/faa.gov/files/15_phak_ch13.pdf) |
| en route |  | Reading a weather briefing | Plain-language definition |
| thunderstorm |  | Reading a weather briefing | [PHAK (FAA-H-8083-25C), Ch. 12, Weather Theory, pp. 12-23 to 12-25](https://www.faa.gov/sites/faa.gov/files/14_phak_ch12.pdf) |
| line of thunderstorms |  | Reading a weather briefing | [PHAK (FAA-H-8083-25C), Ch. 12, Weather Theory, pp. 12-23 to 12-25](https://www.faa.gov/sites/faa.gov/files/14_phak_ch12.pdf) |
| in the vicinity |  | Reading a weather briefing | [PHAK (FAA-H-8083-25C), Ch. 13, Aviation Weather Services, pp. 13-4 to 13-7](https://www.faa.gov/sites/faa.gov/files/15_phak_ch13.pdf) |
| personal minimums |  | Personal minimums | [Risk Management Handbook (FAA-H-8083-2A)](https://www.faa.gov/sites/faa.gov/files/2022-06/risk_management_handbook_2A.pdf) |
| VFR weather minimums |  | Personal minimums | [14 CFR 91.155, Basic VFR weather minimums](https://www.ecfr.gov/current/title-14/section-91.155) |
| crosswind |  | Personal minimums | [Airplane Flying Handbook, Glossary](https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/20_afh_glossary.pdf) |
| external pressure |  | External pressure | [PHAK (FAA-H-8083-25C), Ch. 2, Aeronautical Decision-Making](https://www.faa.gov/sites/faa.gov/files/04_phak_ch2.pdf) |
| get-there-itis |  | External pressure | [PHAK (FAA-H-8083-25C), Ch. 2, Aeronautical Decision-Making](https://www.faa.gov/sites/faa.gov/files/04_phak_ch2.pdf) |
| alternate airport |  | A plan with a way out | [Pilot/Controller Glossary (A): Apron, Alternate airport, Altitude](https://www.faa.gov/air_traffic/publications/ATPubs/ATC/PCG/A.HTM) |
| decision point |  | A plan with a way out | [PHAK (FAA-H-8083-25C), Ch. 2, Aeronautical Decision-Making](https://www.faa.gov/sites/faa.gov/files/04_phak_ch2.pdf) |
| level-off |  | A plan with a way out | Plain-language definition |
| land short |  | A plan with a way out | Plain-language definition |
| fuel sample |  | The fuel sample | [Airplane Flying Handbook (FAA-H-8083-3C), Ch. 2, Ground Operations, pp. 2-7 to 2-21](https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/03_afh_ch2.pdf) |
| sump |  | The fuel sample | [PHAK (FAA-H-8083-25C), Ch. 7, Aircraft Systems, p. 7-27](https://www.faa.gov/sites/faa.gov/files/09_phak_ch7.pdf) |
| 100LL | aviation gasoline, grade 100LL | The fuel sample | [Airplane Flying Handbook (FAA-H-8083-3C), Ch. 2, Ground Operations, pp. 2-7 to 2-21](https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/03_afh_ch2.pdf) |
| water in the fuel |  | The fuel sample | [PHAK (FAA-H-8083-25C), Ch. 7, Aircraft Systems, p. 7-27](https://www.faa.gov/sites/faa.gov/files/09_phak_ch7.pdf) |
| contaminants |  | The fuel sample | [PHAK (FAA-H-8083-25C), Ch. 7, Aircraft Systems, p. 7-27](https://www.faa.gov/sites/faa.gov/files/09_phak_ch7.pdf) |
| passenger briefing |  | A passenger who helps | [14 CFR 91.107(a), Use of safety belts](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-F/part-91/subpart-B/subject-group-ECFRe4c59b5f5506932/section-91.107) |
| right seat |  | A passenger who helps | Plain-language definition |
| intercom |  | A passenger who helps | Plain-language definition |
| ramp |  | A passenger who helps | [Pilot/Controller Glossary (A): Apron, Alternate airport, Altitude](https://www.faa.gov/air_traffic/publications/ATPubs/ATC/PCG/A.HTM) |
| taxi |  | A passenger who helps | [AIM 4-3, Airport Operations (4-3-2, 4-3-3, 4-3-18)](https://www.faa.gov/air_traffic/publications/aim_html/chap4_section_3.html) |
| 5P check |  | A passenger who helps | [PHAK (FAA-H-8083-25C), Ch. 2, Aeronautical Decision-Making](https://www.faa.gov/sites/faa.gov/files/04_phak_ch2.pdf) |
| taxiway |  | Taxi to the runway | [AIM 2-3, Airport Marking Aids and Signs (2-3-3, 2-3-4, 2-3-5, 2-3-8)](https://www.faa.gov/Air_Traffic/publications/atpubs/aim_html/chap2_section_3.html) |
| centre line |  | Taxi to the runway | [AIM 2-3, Airport Marking Aids and Signs (2-3-3, 2-3-4, 2-3-5, 2-3-8)](https://www.faa.gov/Air_Traffic/publications/atpubs/aim_html/chap2_section_3.html) |
| hold-short line |  | Taxi to the runway | [AIM 2-3, Airport Marking Aids and Signs (2-3-3, 2-3-4, 2-3-5, 2-3-8)](https://www.faa.gov/Air_Traffic/publications/atpubs/aim_html/chap2_section_3.html) |
| runway holding position sign |  | Taxi to the runway | [AIM 2-3, Airport Marking Aids and Signs (2-3-3, 2-3-4, 2-3-5, 2-3-8)](https://www.faa.gov/Air_Traffic/publications/atpubs/aim_html/chap2_section_3.html) |
| runway number |  | Taxi to the runway | [AIM 2-3, Airport Marking Aids and Signs (2-3-3, 2-3-4, 2-3-5, 2-3-8)](https://www.faa.gov/Air_Traffic/publications/atpubs/aim_html/chap2_section_3.html) |
| run-up |  | Taxi to the runway | [Airplane Flying Handbook (FAA-H-8083-3C), Ch. 2, Ground Operations, pp. 2-7 to 2-21](https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/03_afh_ch2.pdf) |
| tower | airport traffic control tower | Listening to the tower | [AIM 4-3, Airport Operations (4-3-2, 4-3-3, 4-3-18)](https://www.faa.gov/air_traffic/publications/aim_html/chap4_section_3.html) |
| controller |  | Listening to the tower | [AIM 4-3, Airport Operations (4-3-2, 4-3-3, 4-3-18)](https://www.faa.gov/air_traffic/publications/aim_html/chap4_section_3.html) |
| call sign |  | Listening to the tower | [AIM 4-2-4, Aircraft Call Signs](https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_2.html) |
| clearance |  | Listening to the tower | [14 CFR 1.1, General definitions](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-A/part-1/section-1.1) |
| hold short |  | Listening to the tower | [AIM 4-3, Airport Operations (4-3-2, 4-3-3, 4-3-18)](https://www.faa.gov/air_traffic/publications/aim_html/chap4_section_3.html) |
| landing traffic |  | Listening to the tower | Plain-language definition |
| read back |  | Listening to the tower | [AIM 4-3, Airport Operations (4-3-2, 4-3-3, 4-3-18)](https://www.faa.gov/air_traffic/publications/aim_html/chap4_section_3.html) |
| line up and wait |  | Listening to the tower | [Pilot/Controller Glossary: Line up and wait](https://www.faa.gov/air_traffic/publications/atpubs/pcg_html/glossary-l.html) |
| expectation bias |  | Listening to the tower | [FAA Safety Briefing, July/August 2020, p. 11 (expectation bias)](https://www.faa.gov/sites/faa.gov/files/2024-12/just_a_bit_biased_FAA.pdf) |
| impulsivity |  | Listening to the tower | [PHAK (FAA-H-8083-25C), Ch. 2, Aeronautical Decision-Making](https://www.faa.gov/sites/faa.gov/files/04_phak_ch2.pdf) |
| rotate |  | Takeoff and the first 300 feet | [Airplane Flying Handbook (FAA-H-8083-3C), Ch. 6, Takeoffs and Departure Climbs, pp. 6-3 to 6-5 (copy on the FAA Safety Team site)](https://www.faasafety.gov/files/events/SO/SO15/2022/SO15112841/Chapter6TakeoffsAndDepartureClimbs.pdf) |
| altimeter |  | Takeoff and the first 300 feet | [PHAK (FAA-H-8083-25C), Ch. 8, Flight Instruments, pp. 8-3 to 8-7](https://www.faa.gov/sites/faa.gov/files/10_phak_ch8.pdf) |
| above the ground | AGL, above ground level | Takeoff and the first 300 feet | [PHAK (FAA-H-8083-25C), Ch. 8, Flight Instruments, pp. 8-3 to 8-7](https://www.faa.gov/sites/faa.gov/files/10_phak_ch8.pdf) |
| ahead of the airplane |  | Takeoff and the first 300 feet | Plain-language definition |
| attitude |  | Takeoff and the first 300 feet | [Airplane Flying Handbook, Glossary](https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/20_afh_glossary.pdf) |
| stall |  | Takeoff and the first 300 feet | [PHAK (FAA-H-8083-25C), Ch. 5, Aerodynamics of Flight, p. 5-25](https://www.faa.gov/sites/faa.gov/files/07_phak_ch5_0.pdf) |
| turn back |  | Takeoff and the first 300 feet | [Airplane Flying Handbook (FAA-H-8083-3C), Ch. 18, Emergency Procedures, pp. 18-7 to 18-8](https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/19_afh_ch18.pdf) |
| heading |  | Takeoff and the first 300 feet | [PHAK (FAA-H-8083-25C), Glossary](https://www.faa.gov/sites/faa.gov/files/21_phak_glossary.pdf) |
| tops |  | Thunderstorms you can see | [AIM 7-1-27, Thunderstorm Flying](https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap7_section_1.html) |
| cloud base |  | Thunderstorms you can see | [AIM 7-1-27, Thunderstorm Flying](https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap7_section_1.html) |
| turbulence |  | Thunderstorms you can see | [PHAK (FAA-H-8083-25C), Ch. 12, Weather Theory, pp. 12-23 to 12-25](https://www.faa.gov/sites/faa.gov/files/14_phak_ch12.pdf) |
| severe thunderstorm |  | Thunderstorms you can see | [AIM 7-1-27, Thunderstorm Flying](https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap7_section_1.html) |
| closing speed |  | Reassessing in flight | Plain-language definition |
| divert |  | Reassessing in flight | Plain-language definition |
| landing distance |  | Landing somewhere you didn’t plan | [14 CFR 91.103, Preflight action](https://www.ecfr.gov/current/title-14/section-91.103) |
| the runway the wind favours |  | Landing somewhere you didn’t plan | [Airplane Flying Handbook (FAA-H-8083-3C), Ch. 6, Takeoffs and Departure Climbs, pp. 6-3 to 6-5 (copy on the FAA Safety Team site)](https://www.faasafety.gov/files/events/SO/SO15/2022/SO15112841/Chapter6TakeoffsAndDepartureClimbs.pdf) |
| traffic pattern |  | Landing somewhere you didn’t plan | [AIM 4-3, Airport Operations (4-3-2, 4-3-3, 4-3-18)](https://www.faa.gov/air_traffic/publications/aim_html/chap4_section_3.html) |
| fuel reserve |  | Landing somewhere you didn’t plan | [14 CFR 91.151, Fuel requirements for flight in VFR conditions](https://www.ecfr.gov/current/title-14/section-91.151) |
| VFR | visual flight rules | Landing somewhere you didn’t plan | [PHAK (FAA-H-8083-25C), Glossary](https://www.faa.gov/sites/faa.gov/files/21_phak_glossary.pdf) |
| approach |  | The picture on final | [Airplane Flying Handbook (FAA-H-8083-3C), Ch. 9, Approaches and Landings](https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/10_afh_ch9.pdf) |
| final | final approach | The picture on final | [AIM 4-3, Airport Operations (4-3-2, 4-3-3, 4-3-18)](https://www.faa.gov/air_traffic/publications/aim_html/chap4_section_3.html) |
| flaps |  | The picture on final | [Airplane Flying Handbook (FAA-H-8083-3C), Ch. 9, Approaches and Landings](https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/10_afh_ch9.pdf) |
| illusion |  | The picture on final | [AIM 8-1-5, Illusions in Flight](https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap8_section_1.html) |
| glide path |  | The picture on final | [Airplane Flying Handbook, Glossary](https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/20_afh_glossary.pdf) |
| PAPI | precision approach path indicator | Short final: stable, or go around | [PHAK (FAA-H-8083-25C), Glossary](https://www.faa.gov/sites/faa.gov/files/21_phak_glossary.pdf) |
| stabilized approach |  | Short final: stable, or go around | [Airplane Flying Handbook, Glossary](https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/20_afh_glossary.pdf) |
| go-around |  | Short final: stable, or go around | [Airplane Flying Handbook, Glossary](https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/20_afh_glossary.pdf) |
| round out (flare) |  | Short final: stable, or go around | [Airplane Flying Handbook (FAA-H-8083-3C), Ch. 9, Approaches and Landings](https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/10_afh_ch9.pdf) |
