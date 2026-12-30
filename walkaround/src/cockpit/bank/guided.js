// Guided start (trial): the first 10 questions of the bank, in bank order, for a student who is brand new to aviation.
// A short lesson with one worked example comes before each new concept; a concept tested by more than one question is
// taught once. Each of the 10 questions also carries a study note (the rule, why it applies here, something to
// remember, and a source to check) and feedback specific to each choice.
// Every note and lesson was written after reading its source on 2 December 2026; the wording paraphrases the source.
// Regulation links go to the exact paragraph in the current eCFR.

const ecfr = (sec, par) => `https://www.ecfr.gov/current/title-14/part-${sec.split('.')[0]}/section-${sec}#p-${sec}${par}`;
export const LINKS = {
  cfr91_3a: { label: '14 CFR § 91.3(a)', url: ecfr('91.3', '(a)') },
  cfr91_107a: { label: '14 CFR § 91.107(a)(1)–(2)', url: ecfr('91.107', '(a)(1)') },
  cfr91_103b: { label: '14 CFR § 91.103(b)', url: ecfr('91.103', '(b)') },
  jo5_2_5: { label: 'FAA Order JO 7110.10EE, Flight Services, para. 5-2-5a', url: 'https://www.faa.gov/air_traffic/publications/atpubs/fs_html/chap5_section_2.html' },
  aim7_1_5: { label: 'AIM 7-1-5, Preflight Briefing', url: 'https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap7_section_1.html' },
  phak12: { label: 'Pilot’s Handbook of Aeronautical Knowledge, Ch. 12, Weather Theory', url: 'https://www.faa.gov/regulationspolicies/handbooksmanuals/aviation/phak/chapter-12-weather-theory' },
  phak11: { label: 'Pilot’s Handbook of Aeronautical Knowledge, Ch. 11, Aircraft Performance', url: 'https://www.faa.gov/regulationspolicies/handbooksmanuals/aviation/phak/chapter-11-aircraft-performance' },
  phak17: { label: 'Pilot’s Handbook of Aeronautical Knowledge, Ch. 17, Aeromedical Factors', url: 'https://www.faa.gov/regulationspolicies/handbooksmanuals/aviation/phak/chapter-17-aeromedical-factors' },
  aim4_3_11: { label: 'AIM 4-3-11, Pilot Responsibilities When Conducting LAHSO', url: 'https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_3.html' },
  aim4_3_24: { label: 'AIM 4-3-24, Use of Aircraft Lights', url: 'https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_3.html' },
  aim6_3_1: { label: 'AIM 6-3-1, Distress and Urgency Communications', url: 'https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap6_section_3.html' },
  aim8_1_3: { label: 'AIM 8-1-3, Hyperventilation in Flight', url: 'https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap8_section_1.html' },
  afh9: { label: 'Airplane Flying Handbook, Ch. 9, Emergency Approaches and Landings (Simulated)', url: 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/10_afh_ch9.pdf' },
};
const L = (...keys) => keys.map((k) => LINKS[k]);

export const GUIDED = {
  id: 'first10', title: 'Guided start: the first 10',
  ids: ['FAA-PAR-08', 'FAA-PAR-10', 'FAA-PAR-11', 'FAA-PAR-13', 'FAA-PAR-22', 'FAA-PAR-34', 'FAA-PAR-37', 'FAA-PAR-41', 'FAA-PAR-45', 'FAA-PAR-47'],
};

// Lessons, in the order they are met. `before` is the question each lesson comes before; `practice` lists every
// question in the set that uses it.
export const LESSONS = [
  {
    id: 'pic', before: 'FAA-PAR-08', practice: ['FAA-PAR-08', 'FAA-PAR-22'], title: 'Who is in charge: the pilot in command',
    body: [
      'Every flight has one <b>pilot in command</b> (PIC): the pilot responsible for the flight. The regulations say the PIC “is directly responsible for, and is the final authority as to, the operation of that aircraft.”',
      'So when a job is about the safety of the flight, such as briefing passengers or accepting an instruction from <b>air traffic control</b> (ATC, the controllers who direct traffic by radio), it belongs to the PIC. Others can help, but the duty stays with the PIC.',
      'You’ll meet one ATC example later: a <b>land and hold short</b> (LAHSO) clearance, where the tower asks you to land and stop before a crossing runway.',
    ],
    example: {
      q: 'You are the pilot in command. Your friend, also a pilot, sits beside you and offers to check that the fuel caps are on. Who is responsible if a cap is left off?',
      steps: ['Who is the pilot in command? You.', 'Is the fuel cap about the safe operation of the flight? Yes.'],
      a: 'You are. Your friend can help, but you must make sure it’s done.',
    },
    sources: L('cfr91_3a'),
  },
  {
    id: 'briefing', before: 'FAA-PAR-10', practice: ['FAA-PAR-10'], title: 'Getting a weather briefing',
    body: [
      'Before a trip, pilots get a <b>weather briefing</b> from <b>Flight Service</b>, the FAA’s weather and flight-planning service, by phone or online.',
      'The briefer first collects background about your flight. Their list starts with the <b>type of flight</b>: <b>VFR</b> (visual flight rules: you fly by looking outside and stay clear of clouds) or <b>IFR</b> (instrument flight rules: you fly by instruments under ATC’s control). Then: aircraft identification or your name, aircraft type, departure point, route, destination, altitude, departure time and time en route.',
    ],
    example: {
      q: 'You’re about to call Flight Service. Which belongs in your opening: your home address, or your aircraft type?',
      steps: ['Check the briefer’s list: type of flight, identification or name, aircraft type, departure, route, destination, altitude, times.', 'Aircraft type is on it. A home address isn’t.'],
      a: 'Your aircraft type, after you’ve said VFR or IFR.',
    },
    sources: L('jo5_2_5'),
  },
  {
    id: 'frost', before: 'FAA-PAR-11', practice: ['FAA-PAR-11'], title: 'Frost on the wings',
    body: [
      'A wing makes <b>lift</b>, the upward force that holds the airplane up, from air flowing smoothly over it.',
      '<b>Frost</b> forms when moist air cools to its <b>dew point</b> (the temperature at which it can’t hold its water vapor) on a surface that is below freezing, often on a clear, cold night. The FAA’s handbook says frost disrupts the flow of air over the wing and can drastically reduce lift.',
    ],
    example: {
      q: 'On a cold morning there’s a thin white coating on the wings. Is it just cosmetic?',
      steps: ['A white coating on a freezing morning is frost.', 'Frost disrupts the airflow over the wing.', 'Disrupted airflow means less lift.'],
      a: 'No. It affects how much lift the wing can make.',
    },
    sources: L('phak12'),
  },
  {
    id: 'storm', before: 'FAA-PAR-13', practice: ['FAA-PAR-13'], title: 'How a thunderstorm grows',
    body: [
      'A thunderstorm needs enough water vapor, unstable air, and something to start the air rising. It then goes through three stages:',
      '<b>Cumulus:</b> strong <b>updrafts</b> (rising air) keep the moisture from falling while the cloud grows taller.<br><b>Mature:</b> rain or hail becomes too heavy for the cloud to hold and starts to fall. The falling rain drags air down, so <b>downdrafts</b> (sinking air) and updrafts exist side by side. This is the most violent stage.<br><b>Dissipating:</b> the updrafts weaken, the top spreads into an anvil shape, and downdrafts take over.',
    ],
    example: {
      q: 'You see a tall, growing cloud with rising, bubbling tops and no rain under it yet. Which stage is it in?',
      steps: ['Is rain falling? Not yet.', 'Are the updrafts still building the cloud? Yes.'],
      a: 'The cumulus stage. Once rain starts to fall, it has reached the mature stage.',
    },
    sources: L('phak12'),
  },
  {
    id: 'density', before: 'FAA-PAR-34', practice: ['FAA-PAR-34'], title: 'Density altitude and your takeoff',
    body: [
      '<b>Density altitude</b> is how high the airplane “feels” it is, given how thin the air is. High elevation, high temperature and high humidity all raise it.',
      'In thinner air the engine makes less power, the propeller makes less thrust, and the airplane must reach a higher speed to lift off. So the takeoff run gets longer and the climb gets weaker.',
      'Before any flight, the rules require you to know the runway lengths and your takeoff and landing distances, from your airplane’s flight manual or other reliable performance information.',
    ],
    example: {
      q: 'Your airplane’s chart gives 1,400 feet to clear a 50-foot obstacle at 15 °C. This afternoon it is 30 °C. Will the distance be shorter or longer?',
      steps: ['Hotter air is thinner air.', 'Thinner air means a higher density altitude.', 'Higher density altitude lengthens the takeoff.'],
      a: 'Longer. Work it out again with today’s temperature before deciding to go.',
    },
    sources: L('phak11', 'cfr91_103b'),
  },
  {
    id: 'engineout', before: 'FAA-PAR-37', practice: ['FAA-PAR-37', 'FAA-PAR-41'], title: 'When the engine quits: glide, then call',
    body: [
      '<b>Glide.</b> Without power, the airplane glides down. Set <b>best glide speed</b> (listed in your airplane’s handbook) and hold it steady. The Airplane Flying Handbook says changes in glide speed spoil your judgment of how far you’ll glide and where you’ll land. If you’re too high or too low, change your path, for example where you turn toward the field, rather than your speed.',
      '<b>Call.</b> If you’re already talking to a controller, call for help on that frequency. If you aren’t in contact with anyone, use <b>121.5 MHz</b>, an emergency frequency that direction-finding stations, most civil towers, radar facilities and some aircraft monitor.',
    ],
    example: {
      q: 'Gliding toward a field at best glide speed, you raise the nose a little to “stretch” the glide, and the speed drops 10 knots. Does that help?',
      steps: ['The handbook says to hold a steady glide speed.', 'Changing the speed makes your judgment of the landing spot unreliable.', 'If you’re below best glide speed, the handbook says to lower the nose right away to get back to it.'],
      a: 'No. Lower the nose back to best glide speed, and adjust your path instead.',
    },
    sources: L('afh9', 'aim6_3_1'),
  },
  {
    id: 'lights', before: 'FAA-PAR-45', practice: ['FAA-PAR-45'], title: 'Being seen: landing lights',
    body: [
      'Pilots avoid collisions mainly by seeing and being seen. The <b>Aeronautical Information Manual</b> (AIM, the FAA’s guide to procedures) encourages turning on your landing lights whenever you are below 10,000 feet, day or night.',
      'It names three situations especially: within 10 miles of any airport, in <b>reduced visibility</b> (for example haze or rain), and where flocks of birds may be expected, such as coasts, lakes and refuse dumps.',
    ],
    example: {
      q: 'You’re cruising at 4,500 feet in haze, 25 miles from the nearest airport. Does the AIM encourage landing lights?',
      steps: ['Below 10,000 feet? Yes.', 'One of the special situations? Haze reduces visibility, so yes.'],
      a: 'Yes, even though you’re far from any airport.',
    },
    sources: L('aim4_3_24'),
  },
  {
    id: 'hypervent', before: 'FAA-PAR-47', practice: ['FAA-PAR-47'], title: 'Hyperventilation',
    body: [
      '<b>Hyperventilation</b> is breathing too fast or too deeply, often without noticing, during stress. It “blows off” too much <b>carbon dioxide</b>, the gas your body normally breathes out.',
      'Signs include lightheadedness, drowsiness, tingling in the hands and feet, and coolness; it can lead to loss of coordination. Early signs look like <b>hypoxia</b> (too little oxygen), so think about the situation: stress at low altitude points to hyperventilation.',
      'The fix is to restore carbon dioxide by slowing your breathing. Breathing into a paper bag or talking aloud helps.',
    ],
    example: {
      q: 'At 2,500 feet on a bumpy day, a nervous passenger is breathing fast and says her fingers tingle. What do you suggest?',
      steps: ['Low altitude and obvious stress point to hyperventilation, not hypoxia.', 'Hyperventilation is fixed by slowing the breathing.'],
      a: 'Help her slow her breathing, for example by talking with her.',
    },
    sources: L('aim8_1_3', 'phak17'),
  },
];

// Study notes: the rule, why it applies here, something to remember, and the sources to check.
export const NOTES = {
  'FAA-PAR-08': {
    rule: 'Before takeoff, the pilot in command must make sure everyone on board has been shown how to fasten and unfasten their seat belt (and shoulder harness, if fitted). Before taxi, takeoff and landing, the PIC must make sure everyone has been told to fasten it.',
    here: 'The question asks who is responsible for the briefing, not who wears a belt. The rule names the pilot in command.',
    remember: 'When a rule says the pilot in command “ensures” something, others may help, but the duty stays with the PIC.',
    sources: L('cfr91_107a'),
  },
  'FAA-PAR-10': {
    rule: 'Flight Service briefers start by collecting background about your flight. First on their list is the type of flight: VFR (flying by looking outside, clear of clouds) or IFR (flying by instruments under ATC). Then your aircraft identification or name, aircraft type, route and times.',
    here: 'Of the three choices, only “VFR or IFR” is on the briefer’s list. Your address and qualifications aren’t.',
    remember: 'Give the briefer facts about the flight, starting with VFR or IFR.',
    sources: L('jo5_2_5'),
  },
  'FAA-PAR-11': {
    rule: 'Frost is ice that forms when moist air cools to its dew point on a surface below freezing. The FAA’s handbook says frost disrupts the flow of air over the wing and can drastically reduce the lift it makes.',
    here: 'Two choices say frost improves something (more lift, better control). Frost only takes away.',
    remember: 'Anything that roughens the wing’s surface disturbs the airflow, and disturbed airflow means less lift.',
    sources: L('phak12'),
  },
  'FAA-PAR-13': {
    rule: 'Thunderstorms have three stages. Cumulus: updrafts (rising air) keep rain from falling while the cloud grows. Mature: rain or hail gets too heavy for the cloud to hold and starts to fall, so downdrafts (sinking air) form beside the updrafts. Dissipating: downdrafts take over.',
    here: 'The question asks what starts the mature stage: precipitation beginning to fall.',
    remember: 'Rising air only: cumulus. Rising and sinking together: mature. Mostly sinking: dissipating.',
    sources: L('phak12'),
  },
  'FAA-PAR-22': {
    rule: 'A land and hold short (LAHSO) clearance asks you to land and stop before a crossing runway or another point. The AIM gives the pilot in command final authority to accept or decline it. Accept only if you’re sure you can land and stop in the distance available; student pilots or pilots unfamiliar with LAHSO shouldn’t take part.',
    here: 'The question asks who decides. The controller offers the clearance; the pilot in command decides.',
    remember: 'ATC can ask, and you can answer “unable.” The PIC is the final authority for the flight.',
    sources: L('aim4_3_11', 'cfr91_3a'),
  },
  'FAA-PAR-34': {
    rule: 'Heat raises density altitude: the air is thinner, so the engine and propeller produce less and the airplane needs more speed to lift off. The takeoff run gets longer. Before any flight you must know the runway length and your takeoff distance.',
    here: 'The recalculated takeoff needs 1,980 feet of a 2,100-foot gravel strip. Hoping for a headwind or “trying” a takeoff accepts that thin margin; waiting for cooler air changes the cause and lets you recompute.',
    remember: 'If the numbers barely fit, change the conditions and recompute. Don’t test the margin with a takeoff.',
    sources: L('phak11', 'cfr91_103b'),
  },
  'FAA-PAR-37': {
    rule: 'If you’re already talking to a controller, call for help on that frequency. If you aren’t in contact with anyone, use 121.5 MHz, an emergency frequency monitored by direction-finding stations, most civil towers, radar facilities and some aircraft.',
    here: 'The key detail is “not in contact with ATC.” With no frequency in use, 121.5 MHz is the one to use.',
    remember: 'In contact: stay on that frequency. Not in contact: 121.5.',
    sources: L('aim6_3_1'),
  },
  'FAA-PAR-41': {
    rule: 'After an engine failure, set best glide speed, the speed your handbook lists for gliding the farthest, and hold it steady. The Airplane Flying Handbook says changes in glide speed make it impossible to judge accurately how far you’ll glide and where you’ll land.',
    here: 'The question asks why the speed must stay constant. The answer is about judging the landing spot, not about the engine.',
    remember: 'Hold the speed. If you’re too high or too low, change your path, not your speed.',
    sources: L('afh9'),
  },
  'FAA-PAR-45': {
    rule: 'The AIM encourages landing lights on below 10,000 feet, day or night, especially within 10 miles of any airport, in reduced visibility, and where flocks of birds may be expected.',
    here: 'Of the three choices, only “reduced visibility” is one of the AIM’s situations. The airport distance it names is 10 miles from any airport, not 15 from a towered one.',
    remember: 'Below 10,000 feet: lights on, especially near airports, in poor visibility and near birds.',
    sources: L('aim4_3_24'),
  },
  'FAA-PAR-47': {
    rule: 'Hyperventilation is breathing too fast or too deeply, often from stress. It blows off carbon dioxide, causing lightheadedness and tingling. The cure is to restore carbon dioxide: slow the breathing rate; breathing into a paper bag or talking aloud helps.',
    here: 'All three choices are about breathing. Only A slows it down.',
    remember: 'Early signs look like hypoxia. Stress at low altitude points to hyperventilation: slow down.',
    sources: L('aim8_1_3', 'phak17'),
  },
};

// Feedback for the choice the student picked, in A, B, C order.
export const FEEDBACK = {
  'FAA-PAR-08': [
    'Passengers do have to buckle up, but the rule puts the briefing itself on the pilot in command.',
    'You’ve got it. The pilot in command must make sure every person on board is briefed on their belt.',
    'A right-seat pilot can give the briefing for you, but the duty to make sure it happens stays with the pilot in command.',
  ],
  'FAA-PAR-10': [
    'Identifying yourself is part of the background, but the briefer needs your name or aircraft identification, not your address.',
    'Your experience doesn’t change the weather. The briefer needs facts about the flight, starting with VFR or IFR.',
    'You’ve got it. VFR or IFR comes first on the briefer’s list.',
  ],
  'FAA-PAR-11': [
    'You noticed that frost changes the wing’s surface. The effect is the opposite, though: less lift, not more.',
    'Disturbed airflow doesn’t improve the controls. The danger is lost lift.',
    'You’ve got it. Frost disrupts the airflow over the wing and can drastically reduce lift.',
  ],
  'FAA-PAR-13': [
    'The handbook ties the anvil to weakening updrafts late in the storm. The mature stage starts earlier, when rain begins to fall.',
    'You’ve got it. When rain or hail starts to fall, the storm has reached the mature stage.',
    'You remembered that downdrafts matter. When downdrafts take over, though, the storm is dissipating; in the mature stage they share the cloud with updrafts.',
  ],
  'FAA-PAR-22': [
    'You’ve got it. The AIM gives the pilot in command final authority to accept or decline a LAHSO clearance.',
    'The controller offers the clearance, but only you know whether you can stop in the distance available. You decide.',
    'A second pilot can advise you, but final authority stays with the pilot in command.',
  ],
  'FAA-PAR-34': [
    'A headwind does shorten the takeoff, but you can’t count on it holding. You’d still be accepting a 120-foot margin on gravel.',
    'Lighter is better, but this “tries” a takeoff you’ve already calculated as too tight. Change the conditions first, then recompute.',
    'You’ve got it. Cooler air lowers density altitude and shortens the takeoff; recompute before deciding.',
  ],
  'FAA-PAR-37': [
    'You’ve got it. With no frequency in use, 121.5 MHz is the emergency frequency to use.',
    '122.5 MHz isn’t an emergency frequency. When you aren’t talking to anyone, use 121.5.',
    '128.725 MHz isn’t an emergency frequency. When you aren’t talking to anyone, use 121.5.',
  ],
  'FAA-PAR-41': [
    'Shock cooling is about engine care. With the engine stopped, the reason for a steady speed is judging where you’ll land.',
    'It’s the other way around: a changing speed changes the glide path. A steady speed is what lets you judge it.',
    'You’ve got it. A steady glide speed is what lets you judge how far you’ll glide and where you’ll land.',
  ],
  'FAA-PAR-45': [
    'Class B isn’t one of the AIM’s situations. It names reduced visibility, the area within 10 miles of any airport, and places with birds.',
    'You’ve got it. Reduced visibility is one of the situations the AIM names.',
    'Close: the AIM says within 10 miles of any airport, towered or not, rather than 15 miles of a towered one.',
  ],
  'FAA-PAR-47': [
    'You’ve got it. Each of these slows the breathing so carbon dioxide can build back up.',
    'Breathing deeply is what causes hyperventilation. Gaining control helps only if it slows your breathing.',
    'Breathing faster blows off even more carbon dioxide and makes it worse.',
  ],
};
