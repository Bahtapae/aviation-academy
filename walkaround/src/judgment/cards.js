// Study for This Flight: a briefing built from the guided flight itself. One card for each moment of the flight where
// the student meets new words or a new kind of decision, in the order the flight reaches them. Every card answers
// one question first: where will you use this during the flight? (uses: the flight checkpoints it prepares.)
// Each card groups its words around one example (the picture), lets the student try the idea on an example that is
// not the flight's own question, and keeps the wider FAA reading one click deeper.
// Words are defined in terms.js; terms lists the ones this card teaches, in the order the picture shows them.
// Facts were checked against the FAA sources on December 4, 2026 (see terms.js and docs/study-for-this-flight.md).
import { SRC } from './terms.js';

const link = ([label, url], page) => ({ label: label + (page ? `, ${page}` : ''), url });
const pg = ([label, url], n) => [label, `${url}#page=${n}`];

export const PHASES = [['preflight', 'Preflight'], ['taxi', 'Taxi'], ['takeoff', 'Takeoff'], ['enroute', 'In flight'], ['approach', 'Approach'], ['landing', 'Landing']];

export const CARDS = [
  {
    id: 'flight', phase: 'preflight', minutes: 2, title: 'Your flight today',
    where: 'Every card of the guided flight. These people and places appear from the first screen to the debrief.', uses: ['briefing'],
    intro: 'You are Maya, a private pilot with 85 hours. This morning you are flying your friend Sam from the home airport to a family lunch at Ridgeview, about 1 hour 10 minutes away, in the Cessna 172S you can explore on this site. As pilot in command, every decision is yours: whether to go, when to change the plan, and where to land. The airplane flies itself on a set path; you make the calls.',
    terms: ['maya', 'sam', 'ridgeview', 'cedarflats', 'pic', 'privatepilot'],
    visual: { type: 'route', caption: 'The planned route. All the people and places are invented for the lesson; the airplane is the site’s own Cessna 172S.',
      alt: 'A map of the planned route: from the home airport in the southeast to Ridgeview in the northwest, about 1 hour 10 minutes of flying. Cedar Flats, a small airport, lies about 12 miles south of the route, near its middle.' },
    task: { type: 'zone', prompt: 'If Ridgeview became a bad place to land, which place on the map could you use instead? Tap it on the map.', hint: 'Tap a place on the map above, or use these buttons.',
      options: [{ label: 'Home airport', why: 'You could go back, but by the middle of the route it is behind you. Look for a place near the route ahead.' }, { label: 'Cedar Flats', ok: true, why: 'Yes. A field near the route like Cedar Flats is what pilots call an alternate. You will meet that word, and Cedar Flats, on the first card of the flight.' }, { label: 'Ridgeview', why: 'That is the destination itself. The question is where to go if landing there becomes a bad idea.' }] },
    remember: ['You are Maya, the pilot in command.', 'Ridgeview is the destination; Cedar Flats is a small airport near the route.', 'The airplane’s path is guided. The decisions are yours.'],
    source: link(SRC.CFR1), deeper: {
      paras: ['As pilot in command you are directly responsible for, and are the final authority as to, the operation of the airplane (14 CFR 91.3).', 'A private pilot may carry passengers but may not fly for pay. Passengers may share only the fuel, oil, airport and rental costs, and the pilot must pay at least an equal share (14 CFR 61.113(c)).'],
      links: [link(SRC.CFR61), { label: '14 CFR 91.3, Responsibility and authority of the pilot in command', url: 'https://www.ecfr.gov/current/title-14/section-91.3' }], lesson: 'risk' },
  },
  {
    id: 'sources', phase: 'preflight', minutes: 2, title: 'Where the answers come from',
    where: 'Every explanation in the flight ends with an “FAA source” line, and the debrief names the FAA idea behind each decision.', uses: ['briefing', 'fuel-sample'],
    intro: 'The answers in this flight come from FAA publications, not opinion. Knowing what each name means tells you whether you are reading a rule you must follow or guidance on how to fly safely.',
    terms: ['faa', 'cfr', 'aim', 'phak', 'afh', 'rmh', 'acs'],
    visual: { type: 'citation', caption: 'An FAA source line like the ones under each explanation in the flight, taken apart.',
      alt: 'An example source line, “PHAK (FAA-H-8083-25C), Ch. 7, Aircraft Systems · ACS PA.I.B.R1”, with labels: the book, its edition, the chapter, and the item of the private pilot test. Below it, the publications are sorted into law (14 CFR), guidance (PHAK, AFH, AIM, Risk Management Handbook) and the test standards (ACS).' },
    task: { type: 'pick', prompt: 'Which of these is law, not guidance?',
      options: [{ label: '14 CFR 91.103, Preflight action', ok: true, why: 'Yes. 14 CFR is the Code of Federal Regulations: the FAA’s rules, which are law.' }, { label: 'AIM 7-1-27, Thunderstorm Flying', why: 'The AIM is guidance: strongly worded advice, but not regulation.' }, { label: 'PHAK Chapter 2, Aeronautical Decision-Making', why: 'The PHAK is a handbook: it teaches, it does not make rules.' }] },
    remember: ['14 CFR is the law; the handbooks and the AIM explain how to fly safely.', 'The ACS code says which part of the private pilot test a question is about.', 'Every source line is a link you can open.'],
    source: link(SRC.ACS), deeper: {
      paras: ['ACS codes read from left to right: PA is Private Pilot Airplane, the Roman numeral is the area of operation, the letter is the task, and the last part is a knowledge (K), risk management (R) or skill (S) element.'],
      links: [link(SRC.PHAKG), link(SRC.AFHG), link(SRC.RMH)] },
  },
  {
    id: 'briefing', phase: 'preflight', minutes: 3, title: 'Reading a weather briefing',
    where: 'The first card of the flight, “Weather briefing” tab. The same words come back in the update from Flight Service in the air.', uses: ['briefing', 'storm-update'],
    intro: 'A weather briefing describes the airports and the route, now and forecast. Read each line for four things: where, when, the clouds and visibility, and the wind. This practice briefing is for a different flight; Maya’s own briefing waits for you in the cockpit.',
    terms: ['briefing', 'flightservice', 'ceiling', 'broken', 'visibility', 'wind', 'knots', 'gusting', 'enroute', 'thunderstorm', 'stormline', 'vicinity'],
    visual: { type: 'brief', caption: 'A practice briefing with its words labeled. The highlighted line is the kind you will need to read most closely: weather between the airports, with a time.',
      title: 'Practice briefing: Lakeport to Pine Hill, departing 2 PM',
      lines: [
        { text: 'Now, at Lakeport: few clouds at 6,000 feet, visibility 10 miles, wind 180 at 7 knots.', notes: [['visibility', 'How far you can see: 10 statute miles'], ['wind', 'From 180° (south), 7 knots']] },
        { text: 'Pine Hill at 3 PM: ceiling broken at 4,000 feet, visibility 7 miles, wind 210 at 12 knots, gusting to 20.', notes: [['ceiling', 'Lowest broken or overcast layer: 4,000 feet'], ['gusting', 'At times the wind rises to 20 knots']] },
        { text: 'En route: isolated thunderstorms forecast after 4 PM, moving northeast.', key: true, notes: [['enroute', 'Between the two airports'], ['thunderstorm', 'Forecast, with a time: compare it with when you will be there']] },
        { text: 'Pine Hill after 4 PM: thunderstorms in the vicinity.', notes: [['vicinity', 'About 5 to 10 miles from the airport']] },
      ],
      alt: 'A practice weather briefing with four lines. Line 1: now at Lakeport, few clouds at 6,000 feet, visibility 10 miles, wind 180 at 7 knots. Line 2: Pine Hill at 3 PM, ceiling broken at 4,000 feet, visibility 7 miles, wind 210 at 12 knots gusting to 20. Line 3, highlighted: en route, isolated thunderstorms forecast after 4 PM, moving northeast. Line 4: Pine Hill after 4 PM, thunderstorms in the vicinity. Labels explain visibility, wind, ceiling, gusts, en route and in the vicinity.' },
    task: { type: 'zone', prompt: 'Tap the line that tells you about the weather between the two airports.', hint: 'Tap a line of the briefing above.',
      options: [{ why: 'That is the weather now at the departure airport.' }, { why: 'That is the destination’s forecast. Look for the line about the route itself.' }, { ok: true, why: 'Yes. “En route” is the weather along the way, and the time tells you whether it will be there when you are.' }, { why: 'That is about the area around the destination, not the route.' }] },
    remember: ['A ceiling is the lowest broken or overcast layer; few or scattered clouds below it do not count.', 'Wind is written direction then speed: “210 at 12” is from 210°, at 12 knots.', 'Read the time on every forecast line and compare it with when you will be there.'],
    source: link(pg(SRC.PHAK13, 4)), deeper: {
      paras: ['Pilots usually see these reports in a short code (METARs and TAFs). BKN040 means a broken layer at 4,000 feet, and 21012G20KT a wind from 210 degrees at 12 knots, gusting to 20 (PHAK pages 13-6 and 13-7).', 'A standard briefing gives the most complete picture before a flight (PHAK page 13-5). The PHAK calls an active band of thunderstorms a squall line (page 12-23).'],
      links: [link(SRC.PHAK12), { label: 'AIM 7-1-5, Preflight Briefings', url: SRC.AIM71[1] }], lesson: 'environment' },
  },
  {
    id: 'minimums', phase: 'preflight', minutes: 3, title: 'Personal minimums',
    where: 'The first card of the flight, “Maya’s minimums” tab: you compare each line of her briefing with her list.', uses: ['briefing'],
    intro: 'Personal minimums are limits a pilot writes down on the ground, usually with an instructor, so that the decision is already made when the weather is marginal and someone is waiting. They sit above the legal VFR weather minimums. A minimum can be a number, such as a ceiling or a crosswind, or a condition, such as landing before dark.',
    terms: ['minimums', 'vfrmin', 'crosswind'],
    visual: { type: 'compare', caption: 'A practice comparison for a different pilot and flight. Tap a line of the briefing; when one breaks a limit, both are highlighted.',
      left: { title: 'Jordan’s personal minimums', rows: [['Ceiling', 'at least 3,000 feet'], ['Visibility', 'at least 5 miles'], ['Crosswind', 'no more than 10 knots'], ['Daylight', 'land before sunset']] },
      right: { title: 'Briefing for Jordan’s afternoon flight', rows: [['Ceiling', 'broken at 4,500 feet', 0], ['Visibility', '8 miles', 1], ['Wind', 'straight across the runway at 14 knots', 2, true], ['Sunset', '5:12 PM; landing planned at 4:30 PM', 3]] },
      alt: 'Two lists side by side. Jordan’s personal minimums: ceiling at least 3,000 feet; visibility at least 5 miles; crosswind no more than 10 knots; land before sunset. The briefing for Jordan’s flight: ceiling broken at 4,500 feet; visibility 8 miles; wind straight across the runway at 14 knots; sunset 5:12 PM with landing planned at 4:30 PM.' },
    task: { type: 'zone', prompt: 'Tap the line of Jordan’s briefing that breaks one of Jordan’s minimums.', hint: 'Tap a line of the briefing in the picture.',
      options: [{ why: '4,500 feet is above Jordan’s 3,000-foot limit. Check each line against the matching minimum.' }, { why: '8 miles is more than Jordan needs.' }, { ok: true, why: 'Yes. Wind straight across the runway is all crosswind: 14 knots against a limit of 10. Both are highlighted.' }, { why: 'Landing at 4:30 is before the 5:12 sunset, so this condition is met.' }] },
    remember: ['Write personal minimums down before you need them.', 'Check every briefing line against every minimum, including the ones that are conditions, not numbers.', 'The Risk Management Handbook says not to adjust a minimum to complete a particular flight.'],
    source: { label: SRC.RMH[0] + ', Chapter 2, Personal Minimums, pages 2-1 to 2-5', url: SRC.RMH[1] }, deeper: {
      paras: ['The legal VFR weather minimums are in 14 CFR 91.155. They are a floor, not a target; personal minimums are set above them to leave a margin for your experience and the day.', 'The Risk Management Handbook allows a pilot to lower a minimum only on the ground, after training or experience has earned it, and never to complete a specific flight.'],
      links: [link(SRC.CFR155)], lesson: 'environment' },
  },
  {
    id: 'pressure', phase: 'preflight', minutes: 2, title: 'External pressure',
    where: 'The first card of the flight, “Message from Sam” tab, and the plan you choose after reading it. It comes back before the descent.', uses: ['briefing', 'arrival-check'],
    intro: 'External pressure is when someone’s expectations or a deadline influence your decision to fly. It rarely sounds like pressure: a cheerful text about arriving on time can do it. The PHAK calls managing external pressures the single most important key to risk management, because they can make a pilot overlook every other hazard.',
    terms: ['pressure', 'getthereitis'],
    visual: { type: 'message', caption: 'A practice message from a different passenger. Tap the words that are doing the pushing.', who: 'Alex', time: '7:48 AM',
      parts: [{ text: 'Good morning! ' }, { text: 'The sky looks great from here.', pick: 0 }, { text: ' ' }, { text: 'We really need to be there by noon, the ceremony starts right after.', pick: 1 }, { text: ' See you at the hangar!' }],
      alt: 'A phone screen with a text message from a passenger named Alex at 7:48 AM: “Good morning! The sky looks great from here. We really need to be there by noon, the ceremony starts right after. See you at the hangar!”' },
    task: { type: 'zone', prompt: 'Tap the words in Alex’s message that are putting pressure on the pilot’s decision.', hint: 'Tap a sentence in the message above.',
      options: [{ why: 'That is an opinion about the weather from someone who is not the pilot. Worth noticing, but it sets no deadline.' }, { ok: true, why: 'Yes. A deadline, with people waiting. It does not change the weather; it changes how hard it is to say no.' }] },
    remember: ['Listen for deadlines and for people waiting.', 'Take the pressure off before the flight: say it may be delayed, and agree on a backup such as driving.', 'Pressure makes every later “no” harder, so deal with it on the ground.'],
    source: link(pg(SRC.PHAK2, 9), 'pages 2-9 to 2-10'), deeper: {
      paras: ['The PHAK’s list of operational pitfalls names several that grow out of pressure: get-there-itis, peer pressure, scud running, and flying without adequate fuel reserves (Figure 2-15, page 2-22).', 'The Risk Management Handbook suggests asking people who are meeting a VFR flight to wait at home until you call, so no one is waiting at the airport (Chapter 5).'],
      links: [link(SRC.RMH)], lesson: 'pressure' },
  },
  {
    id: 'plans', phase: 'preflight', minutes: 3, title: 'A plan with a way out',
    where: 'The first card of the flight, when you choose Maya’s plan. The en-route card shows the plan you chose.', uses: ['briefing', 'storm-update'],
    intro: 'When the forecast is doubtful, a pilot has more choices than go or don’t go. A plan with a way out names an alternate airport, sets a decision point where you will check again, and tells the passengers before takeoff that you might land short. Delaying is a plan too. The rules expect this thinking: before a flight, the pilot must know the alternatives available if the flight cannot be completed as planned (14 CFR 91.103).',
    terms: ['alternate', 'decisionpoint', 'leveloff', 'landshort'],
    visual: { type: 'plans', caption: 'Three shapes a plan can take. In the guided flight, a delay keeps the airplane on the ground and opens the debrief; you can then fly the route anyway, for practice.',
      alt: 'Three small diagrams. Go as planned: one line from departure to destination. Go with a way out: the same line with a decision point marked at level-off and a branch to an alternate airport. Delay: the airplane on the ground beside a clock.' },
    task: { type: 'multi', prompt: 'Pick the three things a plan with a way out needs.', need: 3,
      options: [{ label: 'An alternate airport near the route', ok: true, why: 'Somewhere to go that is not the destination.' }, { label: 'A decision point chosen before takeoff', ok: true, why: 'A moment, set in advance, where you will check again.' }, { label: 'Passengers told they may land short', ok: true, why: 'It takes the pressure out of the change of plan before it happens.' }, { label: 'A plan to fly faster to beat the weather', why: 'Speed does not change the forecast; it only shortens the time to think.' }, { label: 'A promise to arrive on time', why: 'A promise is the external pressure the plan is meant to remove.' }, { label: 'A plan to fly lower if the clouds come down', why: 'Lower means fewer choices and less time, not a way out.' }] },
    remember: ['A way-out plan has an alternate, a decision point and passengers who know.', 'Decide where you will decide, before you need to.', 'Delaying keeps every option open.'],
    source: link(SRC.CFR103), deeper: {
      paras: ['The PHAK suggests decision points at preflight, before takeoff, about midway or hourly, before the descent, and before entering the traffic pattern, and a 5P check at each: Plan, Plane, Pilot, Passengers, Programming (page 2-13).'],
      links: [link(pg(SRC.PHAK2, 13), 'page 2-13'), { label: SRC.RMH[0] + ', Chapter 8, Aeronautical Decision-Making in Flight', url: SRC.RMH[1] }], lesson: 'reassess' },
  },
  {
    id: 'fuel', phase: 'preflight', minutes: 2, title: 'The fuel sample',
    where: 'Before you board: the walkaround asks you to sample the fuel, and a question follows about what you see in the cup.', uses: ['fuel-sample'],
    intro: 'Before every flight you drain a little fuel from each sump into a clear cup and look at it. The fuel should be blue 100LL, clean and clear. Water is heavier than fuel, so it sinks to the bottom, where it shows as clear beads or a clear layer. Dirt and rust settle there too.',
    terms: ['fuelsample', 'sump', 'avgas', 'water', 'contaminants'],
    visual: { type: 'fuel', caption: 'Left: the fuel drains under the left wing of the site’s Cessna 172S. Right: a practice sample, not the one you will see in the flight.',
      alt: 'Left, a photo of the site’s Cessna 172S with the fuel drains under the wing labeled. Right, a drawing of a clear sample cup: blue fuel, with three small clear beads resting on the bottom.' },
    task: { type: 'zone', prompt: 'Tap the part of the practice sample that is not fuel.', hint: 'Tap the cup above.',
      options: [{ why: 'The blue is the 100LL: the color you expect.' }, { ok: true, why: 'Yes. Clear beads resting on the bottom are water. It sank because it is heavier than the fuel.' }, { why: 'That is air above the sample.' }] },
    remember: ['100LL is dyed blue.', 'Water sinks: look at the bottom of the cup.', 'The PHAK: never take off until all water and contaminants have been removed.'],
    source: link(pg(SRC.AFH2, 7), 'pages 2-7 and 2-10'), deeper: {
      paras: ['Contaminants are heavier than aviation fuel, so they settle in the sump at the bottom of the fuel strainer, which should be drained before each flight (PHAK page 7-27).', 'Water in the fuel can flow into the engine and stop it, and in cold weather it can freeze and block the fuel lines (PHAK page 7-27).'],
      links: [link(SRC.PHAK7)] },
  },
  {
    id: 'passenger', phase: 'taxi', minutes: 2, title: 'A passenger who helps',
    where: 'On the ramp, at engine start, with Sam in the right seat: a question about keeping a chatty passenger from distracting you.', uses: ['passenger-brief'],
    intro: 'Passengers are one of the five Ps the PHAK asks pilots to check. The rules require you to show every passenger how the seat belt works and to tell them to wear it for taxi, takeoff and landing. Beyond that, what a passenger knows is up to you, and a passenger cannot know what you have not told them.',
    terms: ['paxbrief', 'rightseat', 'intercom', 'ramp', 'taxi', 'fivep'],
    visual: { type: 'workload', caption: 'How busy the pilot is through a short flight, based on the PHAK’s picture of task load (Figure 2-20). The busiest parts are near the ground.',
      phases: [['Engine start and taxi', 0.55], ['Takeoff and climb', 0.95], ['Cruise', 0.3], ['Descent', 0.55], ['Approach and landing', 1]],
      alt: 'A bar chart of pilot workload through a flight: engine start and taxi, medium; takeoff and climb, high; cruise, low; descent, medium; approach and landing, highest.' },
    task: { type: 'zone', prompt: 'Tap the part of the flight with the most room for conversation.', hint: 'Tap a bar above, or use these buttons.',
      options: [{ why: 'On the ground you are steering, reading signs and listening to the radio.' }, { why: 'This is one of the busiest parts of any flight.' }, { ok: true, why: 'Yes. In cruise the workload drops, and conversation fits best.' }, { why: 'Workload rises again as you plan the arrival.' }, { why: 'This is the busiest part of the flight.' }] },
    remember: ['A seat belt briefing for every passenger is required.', 'Workload is highest near the ground: taxi, takeoff, the approach and landing.', 'Passengers cannot know what you have not told them.'],
    source: link(SRC.CFR107), deeper: {
      paras: ['The PHAK describes a structured passenger briefing it calls the SAFETY briefing (page 2-25), and lists Passengers among the 5Ps (page 2-13).', 'Task load and pilot capability change through a flight; the PHAK shows the busiest periods at takeoff and at the approach and landing (Figure 2-20).'],
      links: [link(pg(SRC.PHAK2, 25), 'page 2-25')], lesson: 'ahead' },
  },
  {
    id: 'taxi', phase: 'taxi', minutes: 3, title: 'Taxi to the runway',
    where: 'While you taxi: the captions name the taxiways, the yellow line and the hold-short point, and the airplane stops at the hold-short line for Runway 27.', uses: ['hold-short'],
    intro: 'Airplanes move on the ground along taxiways, following a yellow center line. Before every runway there is a hold-short line: four yellow lines across the taxiway, two solid and two dashed, with a red sign naming the runway. You stop on the side with the solid lines. Runways are numbered by direction, so the strip you take off from is Runway 27 one way and Runway 9 the other.',
    terms: ['taxiway', 'centreline', 'holdline', 'redsign', 'runwaynumber', 'runup'],
    visual: { type: 'photo', src: 'img/study-taxi.jpg', caption: 'The view from our Cessna’s left seat, turning onto taxiway A2 at the home airport. Find the line where you must stop, then reveal the labels.', reveal: 'Reveal the labels',
      cues: [{ x: 0.48, y: 0.355, w: 0.47, h: 0.06, label: 'Hold-short line: stop on the solid side', side: 'b' }, { x: 0.668, y: 0.295, w: 0.04, h: 0.058, label: 'Yellow center line', side: 'l' }, { x: 0.76, y: 0.298, w: 0.23, h: 0.03, label: 'Runway 27-9 beyond the line', side: 'tr' }],
      alt: 'The view over the Cessna’s glareshield on a taxiway: a yellow center line leads to four yellow lines across the taxiway; beyond them is the runway. A yellow-on-black sign reading A2 stands on the right and a red sign on the left.' },
    task: { type: 'find', prompt: 'Tap the place where the airplane must stop before the runway.', target: 0,
      right: 'Yes. The four yellow lines: stop on the side with the solid lines until you are cleared onto the runway.', wrong: 'Not there. Look along the taxiway for yellow lines across it.' },
    remember: ['Taxiway lines are yellow; follow the center line.', 'At four yellow lines, stop on the solid side.', 'Runway numbers are directions: 27 points west, 9 points east.'],
    source: link(SRC.AIM23), deeper: {
      paras: ['A clearance must be obtained before crossing any runway at an airport with a tower (AIM 4-3-18).', 'The run-up is done near the takeoff end of the runway, with the airplane headed into the wind when possible (AFH page 2-21).'],
      links: [link(SRC.AIM43), link(pg(SRC.AFH2, 21), 'page 2-21')] },
  },
  {
    id: 'radio', phase: 'taxi', minutes: 3, title: 'Listening to the tower',
    where: 'At the hold-short line the tower calls you, and the question there is about what you heard. On the runway, the tower clears you for takeoff.', uses: ['hold-short'],
    intro: 'At an airport with a tower, a controller gives each airplane its instructions by radio, always starting with its call sign. You need a clearance to enter the runway. Pilots read back hold-short instructions, word for word. The trap is expectation bias: after waiting for a takeoff clearance, it is easy to hear one that was never given.',
    terms: ['tower', 'controller', 'callsign', 'clearance', 'holdshort', 'landingtraffic', 'readback', 'luaw', 'bias', 'impulsivity'],
    visual: { type: 'radio', caption: 'A practice exchange at a different airport. The pilot reads back the instruction, then waits.',
      calls: [['Tower', 'Cessna 678AB, hold short Runway 22, traffic on final.'], ['You', 'Hold short Runway 22, Cessna 678AB.'], ['Tower', 'Cessna 678AB, Runway 22, line up and wait.']],
      alt: 'Three radio calls. Tower: Cessna 678AB, hold short Runway 22, traffic on final. The pilot: Hold short Runway 22, Cessna 678AB. Tower: Cessna 678AB, Runway 22, line up and wait.',
      photo2: { src: 'img/study-hold.jpg', caption2: 'What “landing traffic” looks like from our Cessna at the hold-short line for Runway 27.', reveal: 'Reveal the traffic',
        cues: [{ x: 0.52, y: 0.37, w: 0.15, h: 0.10, label: 'Landing traffic on Runway 27', side: 't' }],
        alt: 'The view over the Cessna’s nose from the hold-short line: the runway crosses ahead, and another small airplane is rolling along it after landing.' } },
    task: { type: 'zone', prompt: 'In the tower’s last call, tap the words that tell you what you may do now.', hint: 'Tap part of the last call above.',
      options: [{ why: 'That is your call sign: it says the call is for you.' }, { why: 'That names the runway. The instruction comes after it.' }, { ok: true, why: 'Yes. Taxi onto the runway, line up and stop. It is not a takeoff clearance; that call will say “cleared for takeoff”.' }] },
    remember: ['Listen to the whole call, starting with your call sign.', 'Read back every hold-short instruction.', 'No “cleared for takeoff”, no takeoff.'],
    source: link(SRC.AIM43, '4-3-18'), deeper: {
      paras: ['An FAA human factors analyst suggests three defenses against expectation bias: active listening, especially with ATC; a backup plan in case the expected option goes away; and looking for evidence that you might be wrong. Saying “roger” does not prove you understood (FAA Safety Briefing, July/August 2020).', 'Impulsivity is one of the five hazardous attitudes in the PHAK. Its antidote is “Not so fast. Think first.” (page 2-5).'],
      links: [link(SRC.FSB), link(SRC.PCGL), link(pg(SRC.PHAK2, 5), 'page 2-5')], lesson: 'attitudes' },
  },
  {
    id: 'takeoff', phase: 'takeoff', minutes: 3, title: 'Takeoff and the first 300 feet',
    where: 'The takeoff captions, then a card at 300 feet above the runway, when the altimeter reads 1,100 feet.', uses: ['climb-300'],
    intro: 'At about 55 knots you rotate and climb away. The altimeter shows height above sea level, and the home airport sits 800 feet above sea level, so 1,100 on the altimeter is only 300 feet above the runway. A pilot who is ahead of the airplane has already thought about an engine failure here. Without power the airplane becomes a glider: the first job is to lower the nose to keep flying speed, because a wing that slows too much stalls. Every turn costs height, and a steep turn at low speed makes a stall more likely.',
    terms: ['rotate', 'altimeter', 'agl', 'ahead', 'attitude', 'stall', 'turnback', 'heading'],
    visual: { type: 'photo', src: 'img/study-climb.jpg', caption: 'The view from our Cessna, climbing through 300 feet after takeoff. Reveal what the picture shows.', alt2: 'altitude', reveal: 'Reveal the labels',
      cues: [{ x: 0.40, y: 0.41, w: 0.52, h: 0.05, label: 'The horizon sits low: nose up, in the climb attitude', side: 't' }, { x: 0.0, y: 0.45, w: 0.24, h: 0.13, label: 'Open fields: note them before you need them', side: 'b' }, { x: 0.384, y: 0.70, w: 0.056, h: 0.095, label: 'Airspeed', side: 'l' }, { x: 0.517, y: 0.70, w: 0.056, h: 0.095, label: 'Altimeter', side: 'r' }],
      alt: 'The view from the left seat while climbing: the nose is raised, so the horizon sits low in the windshield; open green fields lie to the left; the instrument panel shows the airspeed indicator and the altimeter.' },
    task: { type: 'pick', prompt: 'An airport is 600 feet above sea level. After takeoff, the altimeter reads 1,350 feet. How high above the runway are you?',
      options: [{ label: '600 feet', why: 'That is the airport’s own height above sea level.' }, { label: '750 feet', ok: true, why: 'Yes. 1,350 on the altimeter minus the airport’s 600 feet is 750 feet above the ground.' }, { label: '1,350 feet', why: 'That is your height above sea level, not above the runway.' }] },
    remember: ['The altimeter reads height above sea level; subtract the airport’s elevation.', 'If the engine stops low after takeoff, lower the nose first to keep flying speed.', 'Think about where you would land before you take off.'],
    source: link(pg(SRC.AFH18, 7)), deeper: {
      paras: ['The PHAK defines three altitudes: indicated (read from the altimeter), true (above sea level) and absolute (above the ground, AGL) (pages 8-6 and 8-7).', 'On the takeoff roll the pilot keeps the nose pointed down the runway, parallel to the center line, and at rotation speed raises the nose wheel slightly off the runway with back pressure (AFH pages 6-3 and 6-5).'],
      links: [link(SRC.PHAK8), link(SRC.AFH6)], lesson: 'ahead' },
  },
  {
    id: 'storms', phase: 'enroute', minutes: 3, title: 'Thunderstorms you can see',
    where: 'In cruise: the captions say the sky ahead is darkening, another pilot radios that he is going under, and the update card asks you to look through the windshield.', uses: ['storm-update', 'storm-late'],
    intro: 'Thunderstorms show themselves: towering clouds, a dark, flat base, gray curtains of rain below it, and lightning. Any thunderstorm can bring turbulence, hail, icing and lightning. The AIM says to avoid a severe thunderstorm by at least 20 miles, and never to fly under a thunderstorm, even if you can see through to the other side.',
    terms: ['tops', 'base', 'turbulence', 'severe'],
    visual: { type: 'photo', src: 'img/study-storm.jpg', caption: 'From our Cessna in cruise, a line of storms building in the distance. Find the part the AIM says never to fly under, then reveal the labels.', reveal: 'Reveal the labels',
      cues: [{ x: 0.38, y: 0.34, w: 0.15, h: 0.17, label: 'Towering tops', side: 't' }, { x: 0.344, y: 0.505, w: 0.52, h: 0.095, label: 'Dark base, rain beneath: never fly under it', side: 'b' }, { x: 0.635, y: 0.335, w: 0.095, h: 0.17, label: 'Another cell', side: 'tr' }],
      alt: 'The view from the left seat in level flight over farmland: in the distance, tall white storm clouds with dark, flat bases and gray streaks of rain falling beneath them.' },
    task: { type: 'find', prompt: 'Tap the part of the storm the AIM says never to fly under.', target: 1,
      right: 'Yes. The dark base and the rain beneath it. Turbulence and wind shear under a thunderstorm can be hazardous, even where you can see through.', wrong: 'Not there. Look at the bottom of the storm clouds.' },
    remember: ['Avoid a severe thunderstorm by at least 20 miles.', 'Never fly under a thunderstorm.', 'High tops and frequent lightning are signs of a severe storm.'],
    source: link(SRC.AIM71), deeper: {
      paras: ['The PHAK lists the hazards found in thunderstorms: turbulence in all of them, icing, hail that can damage an airplane in seconds, lightning, and visibility near zero inside the cloud (pages 12-23 to 12-25).', 'As a storm matures, the top of the cloud can spread into an anvil shape (page 12-23). The AIM warns against flying under the anvil too.'],
      links: [link(SRC.PHAK12)], lesson: 'environment' },
  },
  {
    id: 'reassess', phase: 'enroute', minutes: 3, title: 'Reassessing in flight',
    where: 'The en-route update: Flight Service reports the line ahead, you reopen your plan and the alternate, and decide. If you press on, a second decision comes later.', uses: ['storm-update', 'storm-late'],
    intro: 'A plan made on the ground is a starting point. In the air, new information arrives, and the question changes from “should I go?” to “what should I do now?” With weather ahead, two numbers matter: how far away it is, and how fast that distance is shrinking, its closing speed. The earlier you divert, the more options the turn keeps.',
    terms: ['closing', 'divert'],
    visual: { type: 'closing', caption: 'A practice situation, with different numbers from the flight. The dashed line marks 20 miles from the storm line; distances are drawn to scale.',
      alt: 'A diagram: an airplane flying at 105 knots toward a line of storms 30 miles ahead, which is moving toward the airplane at 15 knots. A dashed line marks 20 miles from the storm line. An alternate airport lies off to one side.' },
    task: { type: 'pick', prompt: 'A storm line is 30 miles ahead, moving toward you at 15 knots. You are flying toward it at 105 knots. About how long until it is 20 miles away?',
      options: [{ label: 'About 2 minutes', why: 'That would need a much faster closing speed. Add the two speeds first.' }, { label: 'About 5 minutes', ok: true, why: 'Yes. Closing speed is 105 + 15 = 120 knots, two miles a minute. Ten miles to go at two miles a minute is five minutes.' }, { label: 'About 15 minutes', why: 'That uses only the storm’s speed. You are moving toward it too.' }] },
    remember: ['Closing speed is your speed plus the weather’s speed toward you.', 'Work out when a limit will be reached, not just whether.', 'The earlier the turn, the more options it keeps.'],
    source: { label: SRC.RMH[0] + ', Chapter 8, Aeronautical Decision-Making in Flight', url: SRC.RMH[1] }, deeper: {
      paras: ['When comparing options in flight, the Risk Management Handbook ranks being on time, and inconveniencing passengers or the people waiting, below safety (page 8-2).'],
      links: [link(SRC.AIM71)], lesson: 'reassess' },
  },
  {
    id: 'newairport', phase: 'approach', minutes: 3, title: 'Landing somewhere you didn’t plan',
    where: 'Before the descent into an airport you did not plan to use, a card asks which three things are worth checking.', uses: ['arrival-check'],
    intro: 'Before the descent is one of the PHAK’s decision points, and a good moment for the 5P check. Before using any airport, the rules require you to know its runway lengths and your airplane’s landing distance (14 CFR 91.103). The wind tells you which runway to use: the one pointing most nearly into it. Then check the fuel against the reserve.',
    terms: ['landingdistance', 'favoured', 'pattern', 'reserve', 'vfr'],
    visual: { type: 'airport', caption: 'A practice airport, Pine Hill, with one runway and the wind arrow. Tap the runway end you would land on.',
      alt: 'A diagram of an airport with one runway running from southwest to northeast. Its southwest end is labeled Runway 4, its northeast end Runway 22. A wind arrow shows the wind from 210 degrees at 9 knots, blowing from the southwest.' },
    task: { type: 'zone', prompt: 'The wind at Pine Hill is 210 at 9 knots. Which runway do you land on?', hint: 'Tap a runway number in the diagram, or use these buttons.',
      options: [{ label: 'Runway 4', why: 'Runway 4 points toward 040: you would land with the wind behind you.' }, { label: 'Runway 22', ok: true, why: 'Yes. Runway 22 points toward 220, almost straight into a wind from 210.' }] },
    remember: ['Know the runway length and your landing distance before you use an airport.', 'Land on the runway that points most nearly into the wind.', 'Keep the reserve: 30 minutes by day under VFR, more if your own minimum says so.'],
    source: link(SRC.CFR103), deeper: {
      paras: ['14 CFR 91.151 requires enough fuel, by day under VFR, to fly to the first point of intended landing and then for at least 30 minutes at normal cruising speed.', 'The legs of the pattern are upwind, crosswind, downwind, base and final; unless an airport says otherwise, turns are to the left (AIM 4-3-2 and 4-3-3).'],
      links: [link(SRC.CFR151), link(SRC.AIM43)], lesson: 'tools' },
  },
  {
    id: 'final', phase: 'approach', minutes: 3, title: 'The picture on final',
    where: 'On final at Cedar Flats: the card asks you to look at the runway, then which illusion to expect.', uses: ['narrow-runway'],
    intro: 'Your eyes judge height partly from the runway’s shape. A runway that is wider or narrower than the one you usually use changes that picture, and the AIM lists runway width among the illusions that can lead to landing errors. A runway much wider than usual looks as if you are lower than you are, so a pilot may fly the approach too high. Lights beside the runway that show the glide path let you check your eyes.',
    terms: ['approach', 'final', 'flaps', 'illusion', 'glidepath'],
    visual: { type: 'photo', src: 'img/study-final.jpg', caption: 'Our Cessna on final at Cedar Flats, about a mile out (enlarged from the view out of the windshield). Reveal what the picture shows.', w: 1200, h: 711, reveal: 'Reveal the labels',
      cues: [{ x: 0.488, y: 0.305, w: 0.03, h: 0.11, label: 'Runway 9: long and thin, 60 feet wide', side: 'r' }, { x: 0.46, y: 0.352, w: 0.024, h: 0.03, label: 'Glide path lights', side: 'l' }],
      alt: 'The view over the nose on final approach: farmland, and in the distance a long, thin gray runway with buildings beside it.' },
    task: { type: 'pick', prompt: 'Tomorrow you land on a runway much wider than the one you trained on. On final, what may your eyes tell you?',
      options: [{ label: 'That you are lower than you are', ok: true, why: 'Yes. A wider runway fills more of the windshield, as if you were lower. The risk is flying the approach too high and landing long or hard.' }, { label: 'That you are higher than you are', why: 'That is the opposite case. Think about how much of the windshield a wide runway fills.' }, { label: 'Nothing different', why: 'Width is one of the cues your eyes use to judge height.' }] },
    remember: ['Runway width changes how high you seem to be.', 'Check your eyes against the glide path lights.', 'Fly the same speeds and descent on any runway.'],
    source: link(SRC.AIM81), deeper: {
      paras: ['Flaps produce more lift and more drag, which allows a steeper descent and a slower approach speed (AFH page 9-1).', 'On final the pilot aligns the airplane with the runway center line (AFH page 9-3).'],
      links: [link(SRC.AFH9)] },
  },
  {
    id: 'shortfinal', phase: 'landing', minutes: 3, title: 'Short final: stable, or go around',
    where: 'On short final at Cedar Flats, 200 feet up: the card describes the lights beside the runway and asks about go-arounds. Then the round out and touchdown.', uses: ['short-final'],
    intro: 'A stabilized approach is set up well before the runway: lined up, at the planned speed, descending steadily on the glide path. The AFH says to go around if the approach is not stabilized by 500 feet above the airport in good weather. A go-around is a normal maneuver: full power, climb away, and come around again. The lights beside the runway, the PAPI, show two white and two red when you are on the glide path.',
    terms: ['papi', 'stable', 'goaround', 'flare'],
    visual: { type: 'photo', src: 'img/study-short.jpg', caption: 'Short final at Cedar Flats from our Cessna (enlarged from the view out of the windshield). Reveal the lights that show the glide path.', w: 1200, h: 711, reveal: 'Reveal the lights',
      cues: [{ x: 0.445, y: 0.35, w: 0.026, h: 0.032, label: 'PAPI: two white, two red', side: 'l' }, { x: 0.473, y: 0.27, w: 0.057, h: 0.17, label: 'Runway 9 and its center line', side: 'r' }],
      alt: 'The view over the nose on short final: the runway ahead with its center line, and a row of lights on its left side, two white and two red.' },
    task: { type: 'papi', prompt: 'Tap the PAPI picture you would see on the glide path.',
      options: [{ lights: 'WWWW', why: 'Not this one. On the glide path the PAPI shows two white and two red. The AIM’s Figure 2-1-5 shows what the other pictures mean.' }, { lights: 'WWRR', ok: true, why: 'Yes. Two white and two red: on the glide path.' }, { lights: 'RRRR', why: 'Not this one. On the glide path the PAPI shows two white and two red. The AIM’s Figure 2-1-5 shows what the other pictures mean.' }] },
    remember: ['Stable by 500 feet above the airport, or go around.', 'A go-around is a normal maneuver, not a failure.', 'PAPI on the glide path: two white, two red.'],
    source: link(pg(SRC.AFH9, 6), 'pages 9-6 and 9-10'), deeper: {
      paras: ['The AFH’s stabilized approach criteria include an airspeed within 10 knots above or 5 knots below the target and a descent rate of 500 to 1,000 feet per minute. If the approach is not stabilized by 500 feet above the airport in good weather, it calls for a go-around (page 9-6).', 'The round out is a slow, smooth change from the approach attitude to the landing attitude (AFH page 9-8).'],
      links: [link(SRC.AIM21), link(SRC.PHAKG)] },
  },
];

export const cardById = (id) => CARDS.find((c) => c.id === id);
export const cardTitle = (id) => cardById(id)?.title || '';
