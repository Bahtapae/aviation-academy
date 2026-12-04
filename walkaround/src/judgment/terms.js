// The words a first-time student meets in the guided flight, defined once and used everywhere: in Study for This
// Flight, on every card of the flight, in the captions and in the debrief. Each entry has the word as it is shown,
// its full name when it is an abbreviation, one short plain definition, an example of what it looks like in this
// flight, the study card that teaches it, and the FAA source the definition was checked against (December 4, 2026).
// "plain: true" marks an everyday definition with no FAA rule behind it.
//
// A definition never gives away the answer to a flight decision: it says what a word means, not what to do.
// markTerms() finds the words in a piece of text and underlines them; createDefs() opens a definition beside the
// word that was tapped, and closes it again without moving the student's place.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const AIM = 'https://www.faa.gov/air_traffic/publications/atpubs/aim_html/';
export const SRC = {
  PHAK2: ['PHAK (FAA-H-8083-25C), Ch. 2, Aeronautical Decision-Making', 'https://www.faa.gov/sites/faa.gov/files/04_phak_ch2.pdf'],
  PHAK5: ['PHAK (FAA-H-8083-25C), Ch. 5, Aerodynamics of Flight, p. 5-25', 'https://www.faa.gov/sites/faa.gov/files/07_phak_ch5_0.pdf'],
  PHAK7: ['PHAK (FAA-H-8083-25C), Ch. 7, Aircraft Systems, p. 7-27', 'https://www.faa.gov/sites/faa.gov/files/09_phak_ch7.pdf'],
  PHAK8: ['PHAK (FAA-H-8083-25C), Ch. 8, Flight Instruments, pp. 8-3 to 8-7', 'https://www.faa.gov/sites/faa.gov/files/10_phak_ch8.pdf'],
  PHAK12: ['PHAK (FAA-H-8083-25C), Ch. 12, Weather Theory, pp. 12-23 to 12-25', 'https://www.faa.gov/sites/faa.gov/files/14_phak_ch12.pdf'],
  PHAK13: ['PHAK (FAA-H-8083-25C), Ch. 13, Aviation Weather Services, pp. 13-4 to 13-7', 'https://www.faa.gov/sites/faa.gov/files/15_phak_ch13.pdf'],
  PHAKG: ['PHAK (FAA-H-8083-25C), Glossary', 'https://www.faa.gov/sites/faa.gov/files/21_phak_glossary.pdf'],
  AFH2: ['Airplane Flying Handbook (FAA-H-8083-3C), Ch. 2, Ground Operations, pp. 2-7 to 2-21', 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/03_afh_ch2.pdf'],
  AFH6: ['Airplane Flying Handbook (FAA-H-8083-3C), Ch. 6, Takeoffs and Departure Climbs, pp. 6-3 to 6-5 (copy on the FAA Safety Team site)', 'https://www.faasafety.gov/files/events/SO/SO15/2022/SO15112841/Chapter6TakeoffsAndDepartureClimbs.pdf'],
  AFH9: ['Airplane Flying Handbook (FAA-H-8083-3C), Ch. 9, Approaches and Landings', 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/10_afh_ch9.pdf'],
  AFH18: ['Airplane Flying Handbook (FAA-H-8083-3C), Ch. 18, Emergency Procedures, pp. 18-7 to 18-8', 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/19_afh_ch18.pdf'],
  AFHG: ['Airplane Flying Handbook, Glossary', 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/20_afh_glossary.pdf'],
  AIM21: ['AIM 2-1-2, Visual Glideslope Indicators', AIM + 'chap2_section_1.html'],
  AIM23: ['AIM 2-3, Airport Marking Aids and Signs (2-3-3, 2-3-4, 2-3-5, 2-3-8)', 'https://www.faa.gov/Air_Traffic/publications/atpubs/aim_html/chap2_section_3.html'],
  AIM42: ['AIM 4-2-4, Aircraft Call Signs', AIM + 'chap4_section_2.html'],
  AIM43: ['AIM 4-3, Airport Operations (4-3-2, 4-3-3, 4-3-18)', 'https://www.faa.gov/air_traffic/publications/aim_html/chap4_section_3.html'],
  AIM71: ['AIM 7-1-27, Thunderstorm Flying', AIM + 'chap7_section_1.html'],
  AIM81: ['AIM 8-1-5, Illusions in Flight', AIM + 'chap8_section_1.html'],
  PCGL: ['Pilot/Controller Glossary: Line up and wait', 'https://www.faa.gov/air_traffic/publications/atpubs/pcg_html/glossary-l.html'],
  PCGA: ['Pilot/Controller Glossary (A): Apron, Alternate airport, Altitude', 'https://www.faa.gov/air_traffic/publications/ATPubs/ATC/PCG/A.HTM'],
  CFR1: ['14 CFR 1.1, General definitions', 'https://www.ecfr.gov/current/title-14/chapter-I/subchapter-A/part-1/section-1.1'],
  CFR103: ['14 CFR 91.103, Preflight action', 'https://www.ecfr.gov/current/title-14/section-91.103'],
  CFR107: ['14 CFR 91.107(a), Use of safety belts', 'https://www.ecfr.gov/current/title-14/chapter-I/subchapter-F/part-91/subpart-B/subject-group-ECFRe4c59b5f5506932/section-91.107'],
  CFR151: ['14 CFR 91.151, Fuel requirements for flight in VFR conditions', 'https://www.ecfr.gov/current/title-14/section-91.151'],
  CFR155: ['14 CFR 91.155, Basic VFR weather minimums', 'https://www.ecfr.gov/current/title-14/section-91.155'],
  CFR61: ['14 CFR 61.113, Private pilot privileges and limitations', 'https://www.ecfr.gov/current/title-14/chapter-I/subchapter-D/part-61/subpart-E/section-61.113'],
  RMH: ['Risk Management Handbook (FAA-H-8083-2A)', 'https://www.faa.gov/sites/faa.gov/files/2022-06/risk_management_handbook_2A.pdf'],
  FSB: ['FAA Safety Briefing, July/August 2020, p. 11 (expectation bias)', 'https://www.faa.gov/sites/faa.gov/files/2024-12/just_a_bit_biased_FAA.pdf'],
  ACS: ['Private Pilot Airplane Airman Certification Standards (FAA-S-ACS-6C)', 'https://www.faa.gov/training_testing/testing/acs/private_airplane_acs_6.pdf'],
};

// match: the forms the word takes in the flight's text. They are tried in order; the earliest, longest match wins.
export const GLOSSARY = {
  // ---- your flight: people, places, the airplane ----
  maya: { label: 'Maya', def: 'The pilot you play in the guided flight: a private pilot with 85 hours of flying. She is invented for the lesson.', ex: 'Every decision card asks what Maya does.', card: 'flight', plain: true, match: [/\bMaya\b/] },
  sam: { label: 'Sam', def: 'Maya’s passenger, a friend on the way to a family lunch. Invented for the lesson.', ex: 'Sam’s text message arrives before departure, and Sam rides in the right seat.', card: 'flight', plain: true, match: [/\bSam\b/] },
  ridgeview: { label: 'Ridgeview', def: 'The destination: an invented airport about 1 hour 10 minutes away.', ex: 'The briefing lists Ridgeview’s forecast for late morning.', card: 'flight', plain: true, match: [/\bRidgeview\b/] },
  cedarflats: { label: 'Cedar Flats', def: 'An invented small airport about 12 miles south of the route, with one runway, 2,950 feet long and 60 feet wide.', ex: 'The briefing gives its weather, and the flight’s alternate tab describes its runway.', card: 'flight', plain: true, match: [/\bCedar Flats\b/] },
  pic: { label: 'pilot in command', def: 'The pilot with final authority and responsibility for the operation and safety of the flight.', ex: 'Maya is pilot in command, so every go, wait or turn decision is hers.', card: 'flight', src: SRC.CFR1, match: [/\bpilot in command\b/i] },
  privatepilot: { label: 'private pilot', def: 'A pilot certificate for flying yourself and passengers, but not for pay. Passengers may share only the fuel, oil, airport and rental costs, and the pilot must pay at least an equal share.', ex: 'Maya holds a private pilot certificate.', card: 'flight', src: SRC.CFR61, match: [/\bprivate pilot\b/i] },
  // ---- where the answers come from ----
  faa: { label: 'FAA', full: 'Federal Aviation Administration', def: 'The U.S. government agency that writes the rules for flying and publishes the handbooks quoted in this flight.', ex: 'Every explanation ends with an “FAA source” line.', card: 'sources', plain: true, match: [/\bFAA\b/] },
  acs: { label: 'ACS', full: 'Airman Certification Standards', def: 'The FAA’s list of what you must know, manage and do to pass the private pilot test. A code such as PA.I.B.R1 points to one item on that list.', ex: 'A source line ends with a code like “ACS PA.I.H.R4”.', card: 'sources', src: SRC.ACS, match: [/\bACS\b/] },
  phak: { label: 'PHAK', full: 'Pilot’s Handbook of Aeronautical Knowledge (FAA-H-8083-25C)', def: 'The FAA’s main textbook for pilots: decision-making, weather, airplane systems and more.', ex: 'The fuel sample explanation quotes PHAK Chapter 7.', card: 'sources', src: SRC.PHAKG, match: [/\bPHAK\b/, /\bPilot’s Handbook of Aeronautical Knowledge\b/] },
  afh: { label: 'AFH', full: 'Airplane Flying Handbook (FAA-H-8083-3C)', def: 'The FAA’s handbook on how to fly the airplane: takeoffs, landings, go-arounds and emergencies.', ex: 'The questions after takeoff and on short final cite it.', card: 'sources', src: SRC.AFHG, match: [/\bAFH\b/, /\bAirplane Flying Handbook\b/] },
  aim: { label: 'AIM', full: 'Aeronautical Information Manual', def: 'The FAA’s guide to flying in U.S. airspace: airport signs and lights, radio calls, weather hazards and pilot health. It is guidance rather than law.', ex: 'The thunderstorm advice in the flight comes from AIM 7-1-27.', card: 'sources', src: SRC.AIM71, match: [/\bAIM\b/] },
  rmh: { label: 'Risk Management Handbook', full: 'FAA-H-8083-2A', def: 'The FAA’s handbook on spotting hazards and managing risk, including how to set and use personal minimums.', ex: 'The plan feedback before departure quotes it.', card: 'sources', src: SRC.RMH, match: [/\bRisk Management Handbook\b/] },
  cfr: { label: '14 CFR', full: 'Title 14 of the Code of Federal Regulations', def: 'The FAA’s rules, which are law. “14 CFR 91.103” means Part 91, section 103.', ex: 'The arrival check cites 14 CFR 91.103 and 91.151.', card: 'sources', src: SRC.CFR1, match: [/\b14 CFR\b/] },
  // ---- the weather briefing ----
  briefing: { label: 'weather briefing', def: 'A summary of the weather for your airports and route, now and forecast, collected before you fly.', ex: 'The first tab of the first card is Maya’s weather briefing.', card: 'briefing', src: SRC.PHAK13, match: [/\bweather briefing\b/i] },
  flightservice: { label: 'Flight Service', def: 'The FAA’s main source of weather briefings for pilots.', ex: 'In this flight, Flight Service also passes Maya an update in the air.', card: 'briefing', src: SRC.PHAK13, match: [/\bFlight Service\b/] },
  ceiling: { label: 'ceiling', def: 'The height above the ground of the lowest cloud layer reported as broken or overcast, which means it covers more than half the sky. Thinner layers below it do not count.', ex: 'The briefing gives a ceiling for each airport, written like “ceiling broken at 3,500 feet”.', card: 'briefing', src: SRC.PHAKG, match: [/\bceilings?\b/i] },
  broken: { label: 'broken', def: 'A cloud layer covering five to seven eighths of the sky. Overcast is the whole sky; scattered is three to four eighths; few is less.', ex: '“Broken at 3,500 feet” means a layer that covers most of the sky, with its base at 3,500 feet.', card: 'briefing', src: SRC.PHAK13, match: [/\bbroken(?= at \d)/i, /\bovercast\b/i, /\bscattered\b/i] },
  visibility: { label: 'visibility', def: 'How far you can see, in statute miles: the ordinary mile on a road sign.', ex: '“Visibility 6 miles” in a forecast.', card: 'briefing', src: SRC.PHAK13, match: [/\bvisibility\b/i] },
  wind: { label: 'wind direction and speed', def: 'Written as direction, then speed: “250 at 8” means the wind blows from 250 degrees (a little south of west) at 8 knots. Written reports give the direction from true north.', ex: 'Each airport in the briefing has a wind written this way.', card: 'briefing', src: SRC.PHAK13, match: [/\bwind \d{3} at \d+ knots\b/i, /\bwind \d{3} at \d+\b/i, /\b\d{3} at \d+ knots\b/i] },
  knots: { label: 'knots', def: 'Speed in nautical miles per hour. One knot is about 1.15 miles per hour.', ex: 'Wind, the airplane’s speed and the storm’s movement are all in knots.', card: 'briefing', src: SRC.PHAKG, match: [/\bknots?\b/i] },
  gusting: { label: 'gusting', def: 'The wind comes in gusts, rising at times to the speed given. A written report marks it with the letter G.', ex: 'An update reports a wind “gusting to 28 knots”.', card: 'briefing', src: SRC.PHAK13, match: [/\bgusting\b/i, /\bgusts?\b/i] },
  enroute: { label: 'en route', def: 'Along the way: the part of a flight between the departure and the destination.', ex: 'One line of the briefing starts “En route:”.', card: 'briefing', plain: true, match: [/\ben route\b/i] },
  thunderstorm: { label: 'thunderstorm', def: 'A storm cloud with lightning and thunder. Every thunderstorm holds hazards for an airplane: turbulence, lightning, hail, icing, and almost no visibility inside.', ex: 'The briefing forecasts thunderstorms; later you see them through the windshield.', card: 'briefing', src: SRC.PHAK12, match: [/\bthunderstorms?\b/i] },
  stormline: { label: 'line of thunderstorms', def: 'Thunderstorms side by side in a narrow band. The FAA calls an active one a squall line. A line can block a whole route.', ex: 'The briefing forecasts a line of thunderstorms across the route.', card: 'briefing', src: SRC.PHAK12, match: [/\bline of (thunder)?storms\b/i, /\bsquall line\b/i] },
  vicinity: { label: 'in the vicinity', def: 'In a weather report: within about 5 to 10 miles of the airport, not at the airport itself.', ex: '“Thunderstorms in the vicinity” in a destination forecast.', card: 'briefing', src: SRC.PHAK13, match: [/\bin the vicinity\b/i] },
  // ---- personal minimums ----
  minimums: { label: 'personal minimums', def: 'A pilot’s own written limits for weather, wind and other conditions, set on the ground, usually with an instructor, and stricter than the legal minimums.', ex: 'The second tab of the first card is Maya’s minimums.', card: 'minimums', src: SRC.RMH, match: [/\bpersonal minimums?\b/i, /\bwritten (minimums?|limits?)\b/i, /\bMaya’s (minimums|limits?|own minimum)\b/, /\bher minimums\b/i, /\ba limit you wrote down\b/i] },
  vfrmin: { label: 'VFR weather minimums', def: 'The legal floor for flying by sight: the least visibility and distance from clouds the rules allow.', ex: 'Maya’s personal minimums sit above these.', card: 'minimums', src: SRC.CFR155, match: [/\bVFR weather minimums\b/i] },
  crosswind: { label: 'crosswind', def: 'Wind blowing across the runway instead of straight along it. It pushes the airplane sideways on takeoff and landing.', ex: 'Maya’s minimums set a crosswind limit in knots.', card: 'minimums', src: SRC.AFHG, match: [/\bcrosswind\b/i] },
  // ---- outside pressure ----
  pressure: { label: 'external pressure', def: 'When someone’s expectations or a deadline influence your decision to fly.', ex: 'A text from a passenger about arriving on time.', card: 'pressure', src: SRC.PHAK2, match: [/\bexternal pressures?\b/i, /\boutside pressure\b/i] },
  getthereitis: { label: 'get-there-itis', def: 'The urge to reach the destination no matter what. The PHAK lists it among the traps pilots most often fall into.', ex: 'The pull of a family lunch waiting at the other end.', card: 'pressure', src: SRC.PHAK2, match: [/\bget-there-itis\b/i] },
  // ---- plans with a way out ----
  alternate: { label: 'alternate airport', def: 'Another airport where you can land if landing at your destination becomes unwise.', ex: 'One of the plans before departure names Cedar Flats as the alternate.', card: 'plans', src: SRC.PCGA, match: [/\balternate airports?\b/i, /\balternates?\b/i] },
  decisionpoint: { label: 'decision point', def: 'A point chosen in advance where you stop and check whether to continue, change the plan or divert. The PHAK suggests several: before the flight, before takeoff, about midway, before the descent, and before entering the traffic pattern.', ex: 'A plan before departure can set “a decision at level-off”.', card: 'plans', src: SRC.PHAK2, match: [/\bdecision points?\b/i] },
  divert: { label: 'divert', def: 'To change course for an airport other than the one you planned, usually the alternate.', ex: 'One choice en route is to divert.', card: 'reassess', plain: true, match: [/\bdivert(ed|ing|s)?\b/i, /\bdiversion\b/i] },
  leveloff: { label: 'level-off', def: 'The moment the airplane stops climbing and settles at its cruising altitude.', ex: 'In this flight, level-off is at 2,000 feet.', card: 'plans', plain: true, match: [/\blevel-off\b/i, /\blevel off\b/i] },
  landshort: { label: 'land short', def: 'Here: land at an airport before your destination, such as the alternate.', ex: '“Tell Sam now that you may land short.”', card: 'plans', plain: true, match: [/\bland short\b/i] },
  // ---- the fuel sample ----
  fuelsample: { label: 'fuel sample', def: 'Fuel drained into a clear cup from small valves under the wings and engine before every flight, to check its color and look for water and dirt.', ex: 'Before boarding, you take a fuel sample and look at the cup.', card: 'fuel', src: SRC.AFH2, match: [/\bfuel samples?\b/i] },
  sump: { label: 'sump', def: 'The lowest point of a fuel tank or fuel strainer, with a drain valve. Water and dirt are heavier than fuel, so they collect there.', ex: 'An explanation says water “in the sump” means more is likely in the tank.', card: 'fuel', src: SRC.PHAK7, match: [/\bsumps?\b/i, /\bfuel drains?\b/i, /\bquick drain\b/i] },
  avgas: { label: '100LL', full: 'aviation gasoline, grade 100LL', def: 'The usual fuel for small piston airplanes like the Cessna 172. It is dyed blue so you can recognize it.', ex: 'The blue in the sample cup is the fuel.', card: 'fuel', src: SRC.AFH2, match: [/\b100LL\b/, /\bblue fuel\b/i] },
  water: { label: 'water in the fuel', def: 'Water sinks below fuel and shows as clear beads or a clear layer at the bottom of the cup. It does not burn: if it reaches the engine it can stop it, or freeze in the fuel lines.', ex: 'The cue at the fuel sample asks what is under the blue.', card: 'fuel', src: SRC.PHAK7, match: [/\bwater\b/i] },
  contaminants: { label: 'contaminants', def: 'Anything in the fuel that should not be there, such as water, dirt or rust.', ex: 'The PHAK quote: “all water and contaminants”.', card: 'fuel', src: SRC.PHAK7, match: [/\bcontaminants?\b/i, /\bcontamination\b/i] },
  // ---- a passenger who helps ----
  paxbrief: { label: 'passenger briefing', def: 'What the pilot tells passengers before the flight. The rules require at least how to fasten and unfasten the seat belt, and a reminder to wear it for taxi, takeoff and landing. Pilots add anything else that helps.', ex: 'Engine start is the last moment on the ground to brief Sam.', card: 'passenger', src: SRC.CFR107, match: [/\bpassenger briefing\b/i, /\bbrief (them|your passengers?|passengers)\b/i] },
  intercom: { label: 'intercom', def: 'The headset system that lets the people in the airplane talk to each other over the engine noise.', ex: 'One answer choice mentions switching off the passenger’s intercom.', card: 'passenger', plain: true, match: [/\bintercom\b/i] },
  rightseat: { label: 'right seat', def: 'The seat beside the pilot. In this Cessna, Maya flies from the left seat.', ex: 'Sam sits in the right seat.', card: 'passenger', plain: true, match: [/\bright seat\b/i] },
  ramp: { label: 'ramp', def: 'The paved area where airplanes park, load and refuel; also called the apron.', ex: 'The engine is started on the ramp.', card: 'passenger', src: SRC.PCGA, match: [/\bramp\b/i] },
  fivep: { label: '5P check', def: 'A check the PHAK suggests at each decision point: Plan, Plane, Pilot, Passengers and Programming (the avionics).', ex: 'Before the descent you run it again.', card: 'passenger', src: SRC.PHAK2, match: [/\b5 ?Ps?\b(?: check)?/i] },
  // ---- taxi ----
  taxi: { label: 'taxi', def: 'To move the airplane along the ground under its own power.', ex: 'You taxi from the ramp to the runway.', card: 'passenger', src: SRC.AIM43, match: [/\btaxi(ing)?\b/i] },
  taxiway: { label: 'taxiway', def: 'A path for airplanes between the ramp and the runway, with a yellow line down the middle. Taxiways have letter names, such as A and A2.', ex: 'You taxi on taxiway A, then A2.', card: 'taxi', src: SRC.AIM23, match: [/\btaxiways?\b/i] },
  centreline: { label: 'centre line', def: 'The painted line down the middle of a taxiway or runway. Pilots keep the airplane on it.', ex: 'The captions say “Follow the yellow line” and “Lined up on the centre line”.', card: 'taxi', src: SRC.AIM23, match: [/\bcent(re|er) ?line\b/i, /\byellow line\b/i] },
  holdline: { label: 'hold-short line', def: 'Four yellow lines across a taxiway before a runway: two solid, two dashed. You stop on the side with the solid lines.', ex: 'You stop at the hold-short line for Runway 27.', card: 'taxi', src: SRC.AIM23, match: [/\bhold[- ]short (line|point)\b/i, /\bhold line\b/i, /\bfour yellow lines\b/i] },
  redsign: { label: 'runway holding position sign', def: 'A red sign with white numbers beside the hold-short line. It names the runway ahead and marks where you must stop.', ex: 'A red “27” sign at the hold-short point.', card: 'taxi', src: SRC.AIM23, match: [/\bred sign\b/i] },
  runwaynumber: { label: 'runway number', def: 'A runway is numbered by its direction: the magnetic heading to the nearest 10 degrees, with the last zero dropped. Runway 27 points about 270°, west. The other end of the same strip is Runway 9.', ex: 'You take off on Runway 27; Cedar Flats has Runway 9/27.', card: 'taxi', src: SRC.AIM23, match: [/\bRunways? \d{1,2}(\/\d{1,2})?\b/] },
  runup: { label: 'run-up', def: 'The before-takeoff check of the engine, controls, systems and instruments, done from the airplane’s checklist near the end of the runway.', ex: 'At the hold-short line the run-up is already done.', card: 'taxi', src: SRC.AFH2, match: [/\brun-?up\b/i] },
  // ---- the tower ----
  tower: { label: 'tower', full: 'airport traffic control tower', def: 'The controllers who direct traffic on and around a busy airport by radio. You need their clearance to enter or cross a runway there.', ex: 'The tower speaks to you at the hold-short line.', card: 'radio', src: SRC.AIM43, match: [/\bTower\b/, /\bthe tower\b/i] },
  controller: { label: 'controller', def: 'A person in air traffic control who gives pilots instructions and clearances by radio.', ex: 'The controller in the tower.', card: 'radio', src: SRC.AIM43, match: [/\bcontrollers?\b/i] },
  callsign: { label: 'call sign', def: 'The name an airplane uses on the radio: its type and registration number, such as “Cessna 12345”. It tells you a call is meant for you.', ex: 'Every tower call to you starts with “Cessna 12345”.', card: 'radio', src: SRC.AIM42, match: [/\bCessna 12345\b/, /\bcall signs?\b/i] },
  clearance: { label: 'clearance', def: 'Permission from air traffic control to do something specific, such as take off or cross a runway.', ex: 'At the hold-short line you are waiting for a takeoff clearance.', card: 'radio', src: SRC.CFR1, match: [/\bclearances?\b/i, /\bcleared for takeoff\b/i] },
  holdshort: { label: 'hold short', def: 'An instruction to stop before the hold-short line and stay there until you are cleared onto the runway.', ex: '“Cessna 12345, hold short Runway 27.”', card: 'radio', src: SRC.AIM43, match: [/\bhold short\b/i, /\bholding short\b/i] },
  landingtraffic: { label: 'landing traffic', def: 'Another airplane is landing on that runway.', ex: '“… hold short Runway 27, landing traffic.”', card: 'radio', plain: true, match: [/\blanding traffic\b/i] },
  readback: { label: 'read back', def: 'Repeat an instruction to the controller, with your call sign, so both of you know it was heard correctly.', ex: 'A hold-short instruction is one the AIM says to always read back.', card: 'radio', src: SRC.AIM43, match: [/\bread ?backs?\b/i, /\breads? back\b/i] },
  luaw: { label: 'line up and wait', def: 'Taxi onto the runway, line up, and stop there. It is not permission to take off.', ex: 'The tower’s call before your takeoff clearance.', card: 'radio', src: SRC.PCGL, match: [/\bline up and wait\b/i] },
  bias: { label: 'expectation bias', def: 'Seeing or hearing what you expect instead of what is there, for example taxiing to the runway you usually use instead of the one you were given.', ex: 'An answer choice at the hold-short line names it.', card: 'radio', src: SRC.FSB, match: [/\bexpectation bias\b/i] },
  impulsivity: { label: 'impulsivity', def: 'A hazardous attitude: the urge to do something, anything, right away. The FAA’s antidote: “Not so fast. Think first.”', ex: 'An answer choice at the hold-short line names it.', card: 'radio', src: SRC.PHAK2, match: [/\bimpulsivity\b/i] },
  // ---- takeoff and the first minutes ----
  rotate: { label: 'rotate', def: 'At flying speed on the takeoff roll, the pilot raises the nose so the airplane lifts off.', ex: '“55 knots: rotate.”', card: 'takeoff', src: SRC.AFH6, match: [/\brotate\b/i] },
  altimeter: { label: 'altimeter', def: 'The instrument that shows altitude: height above sea level, not above the ground.', ex: 'After takeoff the altimeter passes 1,100 feet.', card: 'takeoff', src: SRC.PHAK8, match: [/\baltimeter\b/i] },
  agl: { label: 'above the ground', full: 'AGL, above ground level', def: 'Height above the ground under you. An altimeter shows height above sea level (MSL), so subtract the ground’s own elevation.', ex: 'The home airport is 800 feet above sea level: 1,100 on the altimeter is 300 feet above the runway.', card: 'takeoff', src: SRC.PHAK8, match: [/\babove the (ground|runway)\b/i, /\bAGL\b/, /\bMSL\b/] },
  ahead: { label: 'ahead of the airplane', def: 'Thinking through what comes next, and what you will do if it goes wrong, before it happens.', ex: 'The cue at 300 feet after takeoff.', card: 'takeoff', plain: true, match: [/\bahead of the airplane\b/i] },
  turnback: { label: 'turn back', def: 'Turning around after a problem soon after takeoff, to land on the runway you just left.', ex: 'An answer choice after takeoff.', card: 'takeoff', src: SRC.AFH18, match: [/\bturn(ing)? back\b/i, /\bturnback\b/i] },
  stall: { label: 'stall', def: 'When the wing meets the air at too steep an angle and loses much of its lift. It is about the wing, not the engine, and it can happen at any airspeed or attitude.', ex: 'An answer choice after takeoff ends in a stall.', card: 'takeoff', src: SRC.PHAK5, match: [/\bstall(s|ed)?\b/i] },
  attitude: { label: 'attitude', def: 'For an airplane: where its nose points compared with the horizon, nose up for a climb, level for cruise. (In “hazardous attitude” the word means a frame of mind.)', ex: '“Hold the climb attitude” is an answer choice after takeoff.', card: 'takeoff', src: SRC.AFHG, match: [/\bclimb attitude\b/i, /\bglide attitude\b/i, /\blanding attitude\b/i] },
  heading: { label: 'heading', def: 'The direction the nose points, in degrees: 360 is north, 090 east, 180 south, 270 west.', ex: '“On course, heading 300.”', card: 'takeoff', src: SRC.PHAKG, match: [/\bheading \d{3}\b/i] },
  // ---- thunderstorms ----
  tops: { label: 'tops', def: 'How high a storm cloud reaches. The AIM treats a thunderstorm with tops at 35,000 feet or higher as extremely hazardous.', ex: 'The update gives the storm’s tops.', card: 'storms', src: SRC.AIM71, match: [/\btops\b/i] },
  base: { label: 'cloud base', def: 'The bottom of a cloud. The AIM warns never to fly under a thunderstorm, even if you can see through to the other side, because of turbulence and wind shear beneath it.', ex: 'A radio call from another pilot: “I’m going under.”', card: 'storms', src: SRC.AIM71, match: [/\bcloud base\b/i, /\bthe base\b/i] },
  turbulence: { label: 'turbulence', def: 'Rough, bumpy air that jolts the airplane. In and near thunderstorms it can be strong enough to damage it.', ex: '“The air is getting rough.”', card: 'storms', src: SRC.PHAK12, match: [/\bturbulence\b/i, /\brough(er)? air\b/i, /\bair is getting rough\b/i] },
  severe: { label: 'severe thunderstorm', def: 'A thunderstorm the AIM says to avoid by at least 20 miles. Frequent, vivid lightning and very high tops are signs a storm is severe.', ex: 'The update describes the line’s tops and lightning.', card: 'storms', src: SRC.AIM71, match: [/\bsevere (thunder)?storms?\b/i] },
  // ---- reassessing in flight ----
  closing: { label: 'closing speed', def: 'How fast the gap between you and something ahead is shrinking: your speed toward it plus its speed toward you.', ex: 'The update says the line is moving toward you.', card: 'reassess', plain: true, match: [/\bclosing speed\b/i, /\band closing\b/i] },
  // ---- landing somewhere you did not plan ----
  landingdistance: { label: 'landing distance', def: 'How much runway the airplane needs to land and stop, from the performance charts in its handbook.', ex: 'Before the descent you compare it with Cedar Flats’ runway.', card: 'newairport', src: SRC.CFR103, match: [/\blanding distances?\b/i] },
  favoured: { label: 'the runway the wind favours', def: 'The runway that points most nearly into the wind. Into the wind, the airplane’s speed over the ground is lower, so takeoffs and landings are shorter.', ex: 'The arrival check asks about the runway the wind favours.', card: 'newairport', src: SRC.AFH6, match: [/\bthe runway it favou?rs\b/i, /\bfavou?rs Runway\b/i] },
  pattern: { label: 'traffic pattern', def: 'The standard path around an airport for landing: a rectangle of legs called upwind, crosswind, downwind, base and final. Turns are to the left unless marked otherwise.', ex: 'Before the descent you think about the pattern at Cedar Flats.', card: 'newairport', src: SRC.AIM43, match: [/\btraffic pattern\b/i, /\bpattern\b/i] },
  reserve: { label: 'fuel reserve', def: 'Fuel you plan never to use. For a VFR flight by day, the rules require enough to reach the first planned landing and fly 30 more minutes at normal cruise.', ex: 'The arrival check asks about fuel with reserve.', card: 'newairport', src: SRC.CFR151, match: [/\breserves?\b/i] },
  vfr: { label: 'VFR', full: 'visual flight rules', def: 'Flying by looking outside, in weather good enough to see where you are going. This whole flight is VFR.', ex: '“The legal day VFR reserve”.', card: 'newairport', src: SRC.PHAKG, match: [/\b(day )?VFR\b/] },
  // ---- final approach ----
  approach: { label: 'approach', def: 'The path an airplane flies down toward the runway to land.', ex: '“The approach is stable.”', card: 'final', src: SRC.AFH9, match: [/\bapproach(es)?\b/i] },
  final: { label: 'final', full: 'final approach', def: 'The last straight leg before landing, lined up with the runway. Short final is the last part of it, close to the runway.', ex: '“Left turn onto final for Runway 9.”', card: 'final', src: SRC.AIM43, match: [/\bshort final\b/i, /\bonto final\b/i, /\bon final\b/i, /\bfinal approach\b/i] },
  flaps: { label: 'flaps', def: 'Panels on the back of the wings that the pilot lowers for landing. They let the airplane fly slower and descend more steeply.', ex: '“Flaps 10”, then “Full flaps”.', card: 'final', src: SRC.AFH9, match: [/\bflaps\b/i] },
  illusion: { label: 'illusion', def: 'When your eyes or body give you a wrong picture of where the airplane is, for example of how high you are.', ex: 'The question on final asks which illusion to expect.', card: 'final', src: SRC.AIM81, match: [/\billusions?\b/i] },
  glidepath: { label: 'glide path', def: 'The steady downhill line an airplane follows to its touchdown point on the runway.', ex: 'Lights beside the runway show whether you are on it.', card: 'final', src: SRC.AFHG, match: [/\bglide ?paths?( lights)?\b/i, /\bglideslope\b/i] },
  // ---- short final ----
  papi: { label: 'PAPI', full: 'precision approach path indicator', def: 'A row of lights beside the runway that shows whether you are on the glide path. On the glide path you see two white lights and two red lights.', ex: 'The lights at Cedar Flats are on the left side of Runway 9.', card: 'shortfinal', src: SRC.PHAKG, match: [/\bPAPI\b/, /\btwo red and two white lights\b/i] },
  stable: { label: 'stabilized approach', def: 'An approach flown at a steady angle, speed and rate of descent, lined up with the runway, all set well before landing.', ex: '“This approach is stable.”', card: 'shortfinal', src: SRC.AFHG, match: [/\bstabili[sz]ed approach\b/i, /\bstable\b/i] },
  goaround: { label: 'go-around', def: 'Abandoning a landing approach: full power, climb away from the runway, and come around to try again.', ex: 'The question on short final is about go-arounds.', card: 'shortfinal', src: SRC.AFHG, match: [/\bgo[- ]arounds?\b/i, /\bgo around\b/i] },
  flare: { label: 'round out (flare)', def: 'Just above the runway, the pilot raises the nose gently to slow the descent and touch down softly.', ex: '“Round out and hold it off.”', card: 'shortfinal', src: SRC.AFH9, match: [/\b(landing )?flare\b/i, /\bround out\b/i] },
};

// ---- finding the words in a text ----
const RULES = Object.entries(GLOSSARY).flatMap(([k, g], order) => g.match.map((re, n) => ({ k, re: new RegExp(re.source, re.flags.replace('g', '') + 'g'), order: order * 10 + n })));
export function findTerms(text) {
  const s = String(text), hits = [];
  for (const r of RULES) { r.re.lastIndex = 0; let m, n = 0; while ((m = r.re.exec(s)) && n++ < 6) hits.push({ k: r.k, i: m.index, j: m.index + m[0].length, order: r.order }); }
  return hits.sort((a, b) => a.i - b.i || (b.j - b.i) - (a.j - a.i) || a.order - b.order);
}
// Returns HTML with each word underlined the first time it appears. seen carries over within one card, so a word is
// marked once per card. inControl: the text sits inside a button or a label, where a nested button is not allowed,
// so the word becomes a span; a tap on it still opens the definition (createDefs catches it first).
export function markTerms(text, seen = new Set(), { inControl = false, skip = [] } = {}) {
  const s = String(text ?? ''); let out = '', pos = 0;
  for (const h of findTerms(s)) {
    if (h.i < pos || seen.has(h.k) || skip.includes(h.k)) continue;
    const shown = esc(s.slice(h.i, h.j));
    if (inControl) { out += esc(s.slice(pos, h.i)) + `<span class="jterm" data-term="${h.k}">${shown}</span>`; pos = h.j; seen.add(h.k); continue; }
    // a button is an atomic inline, so the line could break between it and the punctuation touching it: keep them together
    const pre = s.slice(pos, h.i), open = (pre.match(/[“‘"'(\[]+$/) || [''])[0], close = (s.slice(h.j).match(/^[.,;:!?’”"')\]]+/) || [''])[0];
    const btn = `<button type="button" class="jterm" data-term="${h.k}" aria-expanded="false">${shown}</button>`;
    out += esc(pre.slice(0, pre.length - open.length)) + (open || close ? `<span class="jnw">${esc(open)}${btn}${esc(close)}</span>` : btn);
    pos = h.j + close.length; seen.add(h.k);
  }
  return out + esc(s.slice(pos));
}
export const termLabel = (k) => GLOSSARY[k]?.label || k;

// ---- definitions beside the word ----
// One instance per page. hostFor(el) finds where the note is placed: the nearest [data-defhost] (a card, a panel),
// positioned under the word; data-defhost="up" places it above (the caption bar at the bottom of the screen).
export function createDefs({ cardTitle = () => '', onStudy = null, onOpen = () => {}, onClose = () => {} } = {}) {
  let cur = null, n = 0;
  function close(refocus) {
    if (!cur) return; const { el, term } = cur; el.remove(); term.setAttribute('aria-expanded', 'false'); term.removeAttribute('aria-describedby'); term.classList.remove('open'); cur = null; onClose();
    if (refocus && term.isConnected && term.tagName === 'BUTTON') term.focus({ preventScroll: true });
  }
  function open(term) {
    const k = term.dataset.term, g = GLOSSARY[k]; if (!g) return;
    close(); const host = term.closest('[data-defhost]') || document.body, up = host.dataset.defhost === 'up';
    const el = document.createElement('div'); el.className = 'jdef' + (up ? ' up' : ''); el.id = 'jdef' + ++n; el.setAttribute('role', 'note'); el.setAttribute('aria-label', 'Definition: ' + g.label);
    const study = onStudy && g.card && cardTitle(g.card) && !term.closest('[data-nostudy]') ? `<button type="button" class="jdstudy" data-card="${g.card}">Study card: ${esc(cardTitle(g.card))}</button>` : '';
    el.innerHTML = `<p class="jdh"><b>${esc(g.label)}</b>${g.full ? `<span>${esc(g.full)}</span>` : ''}</p><p class="jdd">${esc(g.def)}</p><p class="jdf">${study}<button type="button" class="jx">Close</button></p>`;
    host.appendChild(el); term.setAttribute('aria-expanded', 'true'); term.setAttribute('aria-describedby', el.id); term.classList.add('open'); cur = { el, term, host };
    place(); onOpen(k);
    el.querySelector('.jx').addEventListener('click', (e) => { e.stopPropagation(); close(true); });
    el.querySelector('.jdstudy')?.addEventListener('click', (e) => { e.stopPropagation(); const c = e.currentTarget.dataset.card; close(); onStudy(c); });
  }
  // under the word (or above it), inside the host, never past its edges
  function place() {
    if (!cur) return; const { el, term, host } = cur, hr = host.getBoundingClientRect(), tr = term.getClientRects()[0] || term.getBoundingClientRect();
    const up = el.classList.contains('up');
    // a caption bar is narrow: the note there is centred on it and may be wider than the bar
    const w = up ? Math.min(340, innerWidth - 32) : Math.min(360, host.clientWidth - 16), left = up ? (hr.width - w) / 2 : Math.max(8, Math.min(tr.left - hr.left - 16, host.clientWidth - w - 8));
    el.style.width = w + 'px'; el.style.left = left + 'px'; el.style.setProperty('--tip', Math.max(12, Math.min(w - 24, tr.left - hr.left - left + Math.min(tr.width, 60) / 2 - 6)) + 'px');
    if (up) { el.style.top = ''; el.style.bottom = (hr.bottom - tr.top + 10) + 'px'; }
    else { el.style.bottom = ''; el.style.top = (tr.bottom - hr.top + host.scrollTop + 10) + 'px'; el.scrollIntoView?.({ block: 'nearest' }); }
  }
  // one listener for the whole page, in the capture phase, so a word inside a button opens its definition instead of
  // pressing the button
  document.addEventListener('click', (e) => {
    const t = e.target.closest?.('.jterm[data-term]');
    if (t) { e.preventDefault(); e.stopPropagation(); if (cur && cur.term === t) close(true); else open(t); return; }
    if (cur && !e.target.closest('.jdef')) close();
  }, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && cur) { e.preventDefault(); e.stopPropagation(); close(true); } }, true);
  addEventListener('resize', () => place());
  return { close, get isOpen() { return !!cur; }, open };
}

// "Words on this card": every word marked on a card, as buttons, so they can be reached by keyboard even when the
// word itself sits inside a choice. Call again whenever the card's content changes; it rewrites only on a change.
export function refreshWords(card, box) {
  if (!card || !box) return;
  const keys = [...new Set([...card.querySelectorAll('.jterm[data-term]')].filter((t) => !box.contains(t)).map((t) => t.dataset.term))];
  const sig = keys.join(','); if (box.dataset.sig === sig) return; box.dataset.sig = sig;
  box.hidden = !keys.length;
  box.innerHTML = keys.length ? `<span>Words on this card:</span> ${keys.map((k) => `<button type="button" class="jterm chip" data-term="${k}" aria-expanded="false">${esc(GLOSSARY[k].label)}</button>`).join(' ')}` : '';
}
