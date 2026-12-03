// Original FAA-aligned practice questions, part B: weather decisions (including the storm scenarios), fuel and
// diversions, workload and bias, automation and avionics. Wording is ours.
// env 'storm' is used ONLY when the question puts the student in flight with a thunderstorm in view and the decision
// is about that storm. A storm that is only mentioned (a forecast, a report, a fact to know) stays 'clear'.
// Questions that share a `scenario` are shown back to back, in order, and always share the same weather.

const SAMPLE = 'Sample report written for this question. Not a real observation.';

export default {
  WX: [
    {
      id: 'PJR-WX-01', obj: 'PA.I.C.R1b', also: ['PA.I.C.R2b'], phase: 'preflight', env: 'clear',
      figure: { title: 'Destination METAR', lines: ['METAR KXYZ 021753Z 22012G22KT 5SM -RA BR BKN025 OVC040 08/06 A2992'], note: SAMPLE },
      stem: 'Your personal minimums for this trip are a 3,000-foot ceiling, 5 miles visibility, and gusts of no more than 15 knots. Using the report shown, which statement is true?',
      ch: [
        ['It meets your minimums: visibility is 5 miles and the overcast is at 4,000 feet.', 'The ceiling is the lowest broken or overcast layer, which here is the broken layer at 2,500 feet.'],
        ['It is below your minimums only because of the light rain.', 'Light rain isn’t one of your limits; the ceiling and the gusts are.'],
        ['It is below your minimums on the ceiling (broken at 2,500 feet) and on the gusts (22 knots).', 'BKN025 is the ceiling, and G22KT means gusts to 22 knots. Two of your limits are broken.'],
      ], ans: 2,
      refs: [['AIM', '7-1-28'], ['PHAK', 12, 'Ceiling'], ['RMH', 2]],
    },
    {
      id: 'PJR-WX-02', obj: 'PA.I.C.R2b', also: ['PA.I.C.R1a', 'PA.I.C.K3h'], phase: 'preflight', env: 'clear',
      figure: { title: 'Destination TAF', lines: ['TAF KXYZ 021730Z 0218/0318 20010KT P6SM SCT050', '  FM022100 22015G25KT 5SM -SHRA BKN035', '  TEMPO 0222/0302 2SM TSRA BKN015CB', '  FM030400 30008KT P6SM SKC'], note: 'Sample forecast written for this question. Not a real forecast.' },
      stem: 'You plan to arrive at about 2330Z on the 2nd. What does this forecast tell you?',
      ch: [
        ['Thunderstorms with 2 miles visibility and a 1,500-foot ceiling are expected at times during your arrival window. Arrive after that window, or choose another destination.', 'TEMPO 0222/0302 covers 2200Z to 0200Z, and 2330Z falls inside it. The AIM says not to land in the face of an approaching thunderstorm.'],
        ['TEMPO conditions are brief and unlikely, so they can be ignored.', 'TEMPO means the conditions are expected to come and go during that period, which is exactly when you plan to land.'],
        ['The thunderstorms aren’t forecast until after 0400Z.', 'From 0400Z the forecast is for clearing (FM030400). The storms are in the TEMPO group before that.'],
      ], ans: 0,
      refs: [['AIM', '7-1-28'], ['AIM', '7-1-27']],
    },
    {
      id: 'PJR-WX-03', obj: 'PA.I.C.R1c', also: ['PA.I.C.R2b', 'PA.I.C.K3h'], phase: 'preflight', env: 'clear',
      stem: 'A convective SIGMET covers part of your planned route. Besides the storms themselves, what does the AIM say any convective SIGMET implies?',
      ch: [
        ['Moderate turbulence and light icing only.', 'It implies severe conditions, not moderate.'],
        ['Severe or greater turbulence, severe icing, and low-level wind shear.', 'These are implied by every convective SIGMET, whether or not they are spelled out.'],
        ['Only that thunderstorms are possible somewhere in the region.', 'A convective SIGMET is issued for significant convection, and it carries the implied hazards above.'],
      ], ans: 1,
      refs: [['AIM', '7-1-6']],
    },
    {
      id: 'PJR-WX-04', obj: 'PA.I.C.R1c', also: ['PA.I.C.K3i', 'PA.I.D.R3'], phase: 'preflight', env: 'clear',
      stem: 'Your 172 is not approved for flight in icing. The forecast shows the freezing level at 3,000 feet, a cloud layer from 2,500 to 6,000 feet, and an AIRMET Zulu along the route. You plan to fly VFR at 1,500 feet beneath the layer. What is the main concern?',
      ch: [
        ['Fly at 3,500 feet instead, so you are above the freezing level.', 'At 3,500 feet you would be inside the cloud layer, which is where the ice is.'],
        ['There is none; VFR flight stays out of cloud, so icing can’t affect you.', 'Staying out of cloud is the plan; the concern is what happens if the plan stops working.'],
        ['Your only way out of lowering weather would be up into an icing layer, so a lower ceiling or rain would leave you trapped. Postpone or find a route with better options.', 'AIRMET Zulu means moderate icing; the PHAK says to expect icing whenever the temperature is near 0 °C in visible moisture.'],
      ], ans: 2,
      refs: [['AIM', '7-1-6'], ['PHAK', 12]],
    },
    {
      id: 'PJR-WX-05', obj: 'PA.I.C.R1a', also: ['PA.VI.C.R3', 'PA.I.H.K1d'], phase: 'enroute', env: 'clear',
      stem: 'Cruising VFR, you see the clouds ahead lowering, light rain starting, and the terrain rising. Behind you the weather is still good. What is the best action?',
      ch: [
        ['Descend to stay below the clouds and continue.', 'Lower clouds over rising terrain squeeze you toward the ground. This is scud running.'],
        ['Turn back toward the better weather now, while you still have room to turn in clear air.', 'Turning back early is the PHAK’s answer to "continuing VFR into instrument conditions."'],
        ['Climb through a gap and continue on top.', 'You may not find a way back down through the clouds at the other end.'],
      ], ans: 1,
      refs: [['PHAK', 2], ['AFH', 18, 'Inadvertent VFR Flight Into IMC']],
    },
    {
      id: 'PJR-WX-06', obj: 'PA.I.C.R2c', also: ['PA.I.C.R1c'], phase: 'enroute', env: 'clear',
      stem: 'You run into moderate turbulence that wasn’t forecast. What should you do with that information?',
      ch: [
        ['Nothing; turbulence reports are for airline pilots.', 'Every pilot’s reports fill gaps between weather stations.'],
        ['Wait until after landing and tell other pilots at the airport.', 'By then the information is too late for anyone already flying.'],
        ['Report it as a PIREP to the ground facility you are talking to, such as ATC or Flight Service.', 'The AIM asks for PIREPs, good weather as well as bad.'],
      ], ans: 2,
      refs: [['AIM', '7-1-18'], ['AIM', '7-1-5']],
    },
    {
      id: 'PJR-WX-07', obj: 'PA.I.C.K3h', also: [], phase: 'general', env: 'clear',
      stem: 'Which three conditions does the PHAK say a thunderstorm needs in order to form?',
      ch: [
        ['Sufficient water vapor, an unstable lapse rate, and an initial lifting action', 'All three are needed. Remove one and the storm can’t build.'],
        ['High pressure, cold temperatures, and calm wind', 'These describe stable, settled weather.'],
        ['A temperature inversion, haze, and light wind', 'An inversion is stable air, which suppresses storms.'],
      ], ans: 0,
      refs: [['PHAK', 12, 'Thunderstorms']],
    },
    {
      id: 'PJR-WX-08', obj: 'PA.I.C.K3h', also: ['PA.III.B.R3'], phase: 'general', env: 'clear',
      stem: 'According to the AIM, where is a microburst most dangerous to an airplane like yours?',
      ch: [
        ['At cruise altitude, where the downdrafts are strongest.', 'Microbursts are most dangerous near the ground, where there is no room to recover.'],
        ['Within about 1,000 feet of the ground, especially on approach, landing and takeoff.', 'The AIM says microburst wind shear can be a severe hazard within 1,000 feet of the ground.'],
        ['Only directly beneath the anvil.', 'Microbursts can come from heavy rain or even harmless-looking virga.'],
      ], ans: 1,
      refs: [['AIM', '7-1-24']],
    },
    {
      id: 'PJR-WX-09', obj: 'PA.I.C.R1c', also: ['PA.I.C.K3h', 'PA.I.D.R3'], phase: 'preflight', env: 'clear',
      stem: 'A line of thunderstorms is moving east at 25 knots toward your airport. You plan to depart westbound in an hour. What is the soundest plan?',
      ch: [
        ['Depart now and look for a gap in the line.', 'Gaps close, and the AIM says not to fly under or between storms you can’t see into.'],
        ['Depart now and climb over the line.', 'Storm tops are far above what a 172 can reach.'],
        ['Wait on the ground until the line has passed your airport and your route, then go.', 'The AIM says not to take off in the face of an approaching thunderstorm. Behind the line, conditions usually improve.'],
      ], ans: 2,
      refs: [['AIM', '7-1-27']],
    },
    {
      id: 'PJR-WX-10', obj: 'PA.I.C.R2c', also: ['PA.I.C.R2a'], phase: 'enroute', env: 'clear',
      stem: 'En route, you want an update on the weather ahead. Which is a good resource?',
      ch: [
        ['Flight Service by radio, or the FIS-B weather on your display, for the latest reports and PIREPs.', 'Both are inflight weather resources; the AIM encourages a running exchange with Flight Service.'],
        ['None; wait until you land.', 'Waiting leaves you deciding on old information.'],
        ['Only the tower at your destination.', 'Many sources are available en route, not just the destination tower.'],
      ], ans: 0,
      refs: [['AIM', '7-1-5'], ['AIM', '7-1-9']],
    },

    {
      id: 'PJR-WX-20', obj: 'PA.I.C.K3i', also: ['PA.I.C.R2b', 'PA.I.C.R1c'], phase: 'preflight', env: 'clear',
      stem: 'Which AIRMET tells you about moderate icing and gives freezing-level heights?',
      ch: [
        ['AIRMET Sierra', 'Sierra covers IFR conditions and mountain obscuration.'],
        ['AIRMET Tango', 'Tango covers turbulence and strong surface winds.'],
        ['AIRMET Zulu', 'The AIM: "AIRMET Zulu describes moderate icing and provides freezing level heights."'],
      ], ans: 2,
      refs: [['AIM', '7-1-6']],
    },

    // ---- Scenario CELL: a storm building ahead on the route (storm view) ----
    {
      id: 'PJR-WX-11', obj: 'PA.I.C.R1c', also: ['PA.I.C.K3h', 'PA.VI.C.R3'], phase: 'enroute', env: 'storm', scenario: 'CELL',
      envWhy: 'You are in cruise and the storm is ahead of you; the question is how to avoid it.',
      stem: 'Forty minutes into a cross-country, a towering storm cloud sits ahead on your course, about 20 NM away. Its flat top is spreading toward you. What is your plan?',
      ch: [
        ['Hold your course and pass under the edge of the anvil, staying 5 miles from the rain.', 'The AIM says never fly under the anvil; hail can fall from it far from the rain.'],
        ['Climb above the anvil.', 'Storm tops are far above what a 172 can reach, and the climb would put you in cloud.'],
        ['Turn now to stay at least 20 NM from the storm, away from the side where the anvil is spreading.', 'The AIM’s 20-mile rule is for storms identified as severe. Without radar you can’t tell, so treat any mature storm that way.'],
      ], ans: 2,
      refs: [['AIM', '7-1-27']],
    },
    {
      id: 'PJR-WX-12', obj: 'PA.I.C.R2a', also: ['PA.I.D.R7', 'PA.I.C.R2c'], phase: 'enroute', env: 'storm', scenario: 'CELL',
      envWhy: 'Same scenario: the storm is still ahead.',
      stem: 'Your tablet’s ADS-B weather shows a gap between two red cells along your course. The image is marked as 3 minutes old. How should you use it?',
      ch: [
        ['Use it only to plan a wide route around the whole area. The weather can be 15 to 20 minutes older than the time shown.', 'The PHAK gives that delay; the AIM says these products are for strategic planning, not tactical avoidance.'],
        ['Fly through the gap; 3 minutes is recent enough.', 'The "age" shown is not the age of the weather, and gaps can close in minutes.'],
        ['Ignore it; datalink weather isn’t allowed for VFR pilots.', 'It is allowed and useful, within its limits.'],
      ], ans: 0,
      refs: [['PHAK', 13], ['AIM', '7-1-9']],
    },
    {
      id: 'PJR-WX-13', obj: 'PA.I.D.R5', also: ['PA.VI.C.R5', 'PA.I.C.R2c'], phase: 'enroute', env: 'storm', scenario: 'CELL',
      envWhy: 'Same scenario: you ask for help around the storm ahead.',
      stem: 'You call ATC for help getting around the storm. What can you reasonably expect?',
      ch: [
        ['ATC will vector you safely through the cells.', 'ATC radar cannot detect turbulence, and the controller cannot guarantee a safe path.'],
        ['Workload permitting, ATC can describe the precipitation it sees and suggest headings, but its picture can be several minutes old. You stay responsible for avoiding the storm.', 'The AIM notes the controller’s weather display can be up to 6 minutes old and that ATC radar cannot detect turbulence.'],
        ['ATC can’t help VFR pilots with weather.', 'Help is available to VFR pilots; it has limits.'],
      ], ans: 1,
      refs: [['AIM', '7-1-12'], ['AIM', '4-1-18']],
    },
    {
      id: 'PJR-WX-14', obj: 'PA.I.D.R6', also: ['PA.VI.C.R3', 'PA.VI.C.K1'], phase: 'enroute', env: 'storm', scenario: 'CELL',
      envWhy: 'Same scenario: the fuel check is for the detour around the storm ahead.',
      stem: 'The detour around the storm adds about 30 NM. You had planned to land with 45 minutes of fuel. You cruise at about 110 knots. What should you do?',
      ch: [
        ['Continue; 45 minutes was plenty of margin.', 'The detour uses a large part of it, more if there is a headwind.'],
        ['Fly faster to make up the time.', 'More power burns more fuel per mile.'],
        ['Recalculate now. The detour costs at least 16 minutes, which leaves less than 30 minutes at arrival, so plan a fuel stop.', '30 NM at 110 knots is about 16 minutes. Day VFR planning needs 30 minutes at arrival (91.151); you’d be below that.'],
      ], ans: 2,
      refs: [['CFR', '91.151(a)'], ['PHAK', 2]],
    },

    // ---- Scenario DEST: a storm moving over the destination (storm view) ----
    {
      id: 'PJR-WX-15', obj: 'PA.I.C.R1a', also: ['PA.IV.B.R2', 'PA.VI.C.R3'], phase: 'arrival', env: 'storm', scenario: 'DEST',
      envWhy: 'You are approaching the destination with the storm in front of you.',
      stem: 'Fifteen miles from your destination, you can see a thunderstorm moving toward the airport. The airport’s weather now reports gusts to 30 knots and a wind shift. What should you do?',
      ch: [
        ['Stay well clear: divert, or hold in clear air until it has passed.', 'The gust front ahead of a storm brings sudden wind changes and turbulence low down.'],
        ['Hurry and land before the storm arrives.', 'The AIM says not to land in the face of an approaching thunderstorm.'],
        ['Fly a faster approach to handle the gusts and land now.', 'Extra speed doesn’t protect you from a sudden wind shift or a microburst.'],
      ], ans: 0,
      refs: [['AIM', '7-1-27'], ['AIM', '7-1-24']],
    },
    {
      id: 'PJR-WX-16', obj: 'PA.VI.C.R4', also: ['PA.VI.C.K1', 'PA.I.D.R6'], phase: 'arrival', env: 'storm', scenario: 'DEST',
      envWhy: 'Same scenario: choosing where to go instead of the storm-covered destination.',
      figure: { title: 'Your options', lines: ['Alder Field: 12 NM behind you, in clear air. 3,500-ft paved runway, fuel available.', 'Birch County: 18 NM north, under the storm’s anvil. 5,000-ft runway.', 'Hold 25 NM east of the destination until the storm passes, about 60 minutes.', 'Fuel on board: 1 hour 40 minutes.'], note: 'Places invented for this question.' },
      stem: 'You decide not to land at your destination yet. Which option is best?',
      ch: [
        ['Birch County, for the longer runway.', 'Its runway is under the anvil, where hail can fall.'],
        ['Hold until the storm passes.', 'An hour of holding plus the flight back would leave under 30 minutes at landing, and only if the storm moves as you hope.'],
        ['Alder Field: land in clear air and wait the storm out on the ground.', 'Closest, clear, with fuel. You can continue when the storm has gone.'],
      ], ans: 2,
      refs: [['AIM', '7-1-27'], ['CFR', '91.151(a)']],
    },
    {
      id: 'PJR-WX-17', obj: 'PA.I.C.K3h', also: ['PA.III.B.R3', 'PA.IV.B.R2'], phase: 'arrival', env: 'storm', scenario: 'DEST',
      envWhy: 'Same scenario: reading what you see under the storm.',
      stem: 'As you turn away, you see a heavy rain shaft under the storm near the airport, with a ring of blowing dust spreading out at its base. What does that suggest?',
      ch: [
        ['Only rain; dust is normal near airports.', 'Dust spreading outward under a storm is a warning sign, not background.'],
        ['Virga that evaporates before reaching the ground, so it is harmless.', 'The AIM says microbursts can hide even in harmless-looking virga.'],
        ['A microburst: a strong downdraft spreading out at the surface, with wind shear most dangerous within about 1,000 feet of the ground.', 'The AIM says a ring of blowing dust may be the only visual clue of a microburst.'],
      ], ans: 2,
      refs: [['AIM', '7-1-24']],
    },

    // ---- Scenario LINE: a line of storms across the route (storm view) ----
    {
      id: 'PJR-WX-18', obj: 'PA.I.C.R1c', also: ['PA.VI.C.R3', 'PA.I.D.R4'], phase: 'enroute', env: 'storm', scenario: 'LINE',
      envWhy: 'You are in flight, facing storms across your route.',
      stem: 'A line of storms stretches across your route. Under the cloud base you can see daylight on the other side. Another pilot on the frequency says, “I’m going under. It’s just rain.” What should you do?',
      ch: [
        ['Follow him under; you can see the other side.', 'The AIM says not to fly under a thunderstorm even if you can see through to the other side.'],
        ['Turn away, and land or wait in clear air until the line passes.', 'Storm lines usually pass within hours. Waiting costs time, not safety.'],
        ['Go under, but stay at least 1,000 feet above the ground.', 'Height doesn’t protect you from the downdrafts, hail and wind shear under a storm.'],
      ], ans: 1,
      refs: [['AIM', '7-1-27']],
    },
    {
      id: 'PJR-WX-19', obj: 'PA.I.C.R1c', also: ['PA.I.H.R4', 'PA.II.B.R3'], phase: 'enroute', env: 'storm', scenario: 'LINE',
      envWhy: 'Same scenario: judging the storm ahead by how it looks.',
      stem: 'Your passenger points at the storm ahead and says it looks thin and harmless. What does the AIM say about judging a storm by how it looks?',
      ch: [
        ['If there is no lightning, there is no turbulence.', 'Severe turbulence can be present without visible lightning.'],
        ['Light-colored storms are usually safe to fly near.', 'Color tells you little about what is inside.'],
        ['Don’t trust its appearance as a reliable sign of the turbulence inside.', 'This is a direct "Don’t" in the AIM’s thunderstorm list.'],
      ], ans: 2,
      refs: [['AIM', '7-1-27']],
    },
  ],

  FUEL: [
    {
      id: 'PJR-FUEL-01', obj: 'PA.I.D.R6', also: [], phase: 'preflight', env: 'clear',
      stem: 'For a daytime VFR flight, how much fuel does 14 CFR 91.151 require you to plan to have when you reach your first intended landing point?',
      ch: [
        ['Enough for 20 more minutes at normal cruise', 'Twenty minutes is not the rule.'],
        ['Enough for 30 more minutes at normal cruise', 'This is the daytime VFR reserve.'],
        ['Enough for 45 more minutes at normal cruise', 'Forty-five minutes is the night VFR reserve.'],
      ], ans: 1,
      refs: [['CFR', '91.151(a)']],
    },
    {
      id: 'PJR-FUEL-02', obj: 'PA.I.D.R6', also: ['PA.I.D.R1'], phase: 'preflight', env: 'clear',
      stem: 'Your plan leaves exactly the 30-minute legal reserve at your destination. What is the soundest view?',
      ch: [
        ['Plan a larger personal reserve or a fuel stop. The legal reserve is a floor, and "operating without adequate fuel reserves" is one of the PHAK’s pitfalls.', 'Winds, detours and holding eat into a reserve; a bigger one leaves room for them.'],
        ['It’s legal, so it’s fine.', 'Legal is the minimum. It leaves no room for a stronger wind or a detour.'],
        ['Lean the mixture hard to stretch the fuel.', 'Proper leaning is good practice, but it isn’t a plan for a thin margin.'],
      ], ans: 0,
      refs: [['CFR', '91.151(a)'], ['PHAK', 2]],
    },
    {
      id: 'PJR-FUEL-03', obj: 'PA.I.D.R6', also: ['PA.VI.C.R3', 'PA.VI.D.R3'], phase: 'enroute', env: 'clear',
      stem: 'You planned a groundspeed of 105 knots. Your checkpoint times show you are actually making 82 knots. At this rate you would reach the destination with about 20 minutes of fuel. What now?',
      ch: [
        ['Continue; the wind usually eases later in the day.', 'Hoping the wind changes is not a fuel plan.'],
        ['Continue, and decide when you’re closer.', 'Closer means fewer choices and less fuel.'],
        ['Land for fuel at an airport along the route.', 'Your checkpoint times showed the problem early. Act on it while you have options.'],
      ], ans: 2,
      refs: [['CFR', '91.151(a)'], ['PHAK', 16]],
    },
    {
      id: 'PJR-FUEL-04', obj: 'PA.I.G.R1', also: ['PA.I.D.R6'], phase: 'enroute', env: 'clear',
      stem: 'Two hours into the flight, your fuel gauges read about three-quarters, but your planned burn says you should have about half. Which should you trust?',
      ch: [
        ['The gauges, because they measure the actual fuel.', 'Light-airplane gauges are only required to be accurate when they read empty.'],
        ['Your planned burn and the fuel you saw in the tanks before departure.', 'The PHAK says certification requires the gauges to be accurate only at empty. Trust what you measured and timed, and land to check if in doubt.'],
        ['The average of the two.', 'Averaging a known-good number with an unreliable one only hides the problem.'],
      ], ans: 1,
      refs: [['PHAK', 7]],
    },
    {
      id: 'PJR-FUEL-05', obj: 'PA.VI.C.R4', also: ['PA.VI.C.K1', 'PA.VI.C.K2'], phase: 'enroute', env: 'clear',
      figure: { title: 'Airports nearby', lines: ['Cedar Hill: 9 NM ahead. 2,000-ft turf runway, trees at both ends, no fuel.', 'Lake County: 14 NM left of course. 4,500-ft paved runway, fuel, clear weather.', 'Home: 55 NM behind you.'], note: 'Places invented for this question.' },
      stem: 'Your passenger becomes unwell and you decide to land soon. Which airport fits best?',
      ch: [
        ['Cedar Hill, because it is closest.', 'A short turf strip with trees adds risk to an unplanned landing when you’re already distracted.'],
        ['Lake County: close, long, paved, with services.', 'It balances distance with a runway that leaves margin, and help on the ground.'],
        ['Home, because you know it.', 'Fifty-five miles is too long when someone is unwell.'],
      ], ans: 1,
      refs: [['PHAK', 16], ['AIM', '6-1-2']],
    },
    {
      id: 'PJR-FUEL-06', obj: 'PA.VI.C.R3', also: ['PA.I.C.R1a'], phase: 'general', env: 'clear',
      stem: 'When is the right time to divert?',
      ch: [
        ['When ATC tells you to.', 'Diverting is your decision as pilot in command.'],
        ['When the destination weather drops below the legal minimum.', 'By then the margin is gone and your options are fewer.'],
        ['As soon as continuing would eat into your safety margin, before the margin is gone.', 'Early diversions are calm; late ones are rushed.'],
      ], ans: 2,
      refs: [['RMH', 2], ['AIM', '6-1-1']],
    },
    {
      id: 'PJR-FUEL-07', obj: 'PA.VI.C.R5', also: ['PA.VI.C.R2', 'PA.I.H.R3'], phase: 'enroute', env: 'clear',
      stem: 'You decide to divert in an area you don’t know well. What keeps the workload manageable?',
      ch: [
        ['Hold your heading until you’ve worked out a complete new plan on paper.', 'Flying away from the new airport while you plan wastes time and fuel.'],
        ['Turn toward the new airport first, then use the GPS nearest-airport page or ask ATC to help with the details.', 'Fly first, then plan. The PHAK calls ATC and Flight Service "the best external resources during flight."'],
        ['Put the GPS away and work everything out by hand to stay sharp.', 'This is the moment to use every resource you have.'],
      ], ans: 1,
      refs: [['PHAK', 2, 'Use of Resources']],
    },
    {
      id: 'PJR-FUEL-08', obj: 'PA.VI.C.K2', also: ['PA.I.D.R5', 'PA.III.A.R1'], phase: 'enroute', env: 'clear',
      stem: 'While receiving VFR radar service, ATC assigns a heading that would take you into a cloud ahead. What should you do?',
      ch: [
        ['Tell ATC you are unable because of the cloud, and ask for another heading.', 'Staying clear of cloud is your responsibility under 91.155; ATC can’t see the clouds you see.'],
        ['Follow the heading; ATC is responsible for keeping you clear of clouds.', 'ATC services don’t relieve you of VFR weather minimums.'],
        ['Turn off your transponder so ATC stops vectoring you.', 'That removes you from their picture without solving anything.'],
      ], ans: 0,
      refs: [['CFR', '91.155'], ['CFR', '91.123'], ['AIM', '6-1-1']],
    },
    {
      id: 'PJR-FUEL-09', obj: 'PA.VI.D.R4', also: ['PA.VI.D.K2', 'PA.III.A.R2'], phase: 'enroute', env: 'clear',
      stem: 'You are no longer sure of your position, but you have plenty of fuel and good weather. What does the AIM say about your situation?',
      ch: [
        ['It isn’t an emergency until fuel gets low.', 'Waiting until fuel is low removes the easy options.'],
        ['You are in at least an urgency condition the moment you become doubtful about your position, so ask for help early.', 'This is AIM 6-1-2, almost word for word.'],
        ['Asking ATC for help invites enforcement, so keep it to yourself.', 'The AIM’s message is the opposite: request assistance immediately.'],
      ], ans: 1,
      refs: [['AIM', '6-1-2']],
    },
    {
      id: 'PJR-FUEL-10', obj: 'PA.VI.D.R3', also: ['PA.VI.D.K1'], phase: 'enroute', env: 'clear',
      stem: 'Why write down the time as you pass each checkpoint?',
      ch: [
        ['Because a regulation requires it on every flight.', 'No regulation requires it. It is good practice.'],
        ['Only to fill in the logbook afterward.', 'Its real value is in flight.'],
        ['So you can work out your groundspeed and, if you become unsure of your position, estimate where you are from your last known point and the time since.', 'This is why the ACS lists "Recording times over waypoints" as a risk to manage.'],
      ], ans: 2,
      refs: [['ACS', 'PA.VI.D.R3'], ['PHAK', 16]],
    },
    {
      id: 'PJR-FUEL-11', obj: 'PA.VI.D.R4', also: ['PA.VI.D.K2', 'PA.IX.B.K6', 'PA.III.A.R2'], phase: 'enroute', env: 'clear',
      stem: 'You’re unsure of your position, the sun is setting, and your fuel is down to about an hour. You haven’t contacted anyone. What now?',
      ch: [
        ['Keep searching for a landmark you recognize before calling anyone.', 'Every minute of searching spends daylight and fuel.'],
        ['Land in the first field you see.', 'With an hour of fuel and help a radio call away, an off-airport landing is premature.'],
        ['Climb if the weather allows, call ATC or Flight Service, say you’re unsure of your position, and follow their help. Declare an emergency if things keep getting worse.', 'The AIM describes radar help for VFR aircraft in difficulty. Climbing improves radio range and radar coverage.'],
      ], ans: 2,
      refs: [['AIM', '6-1-2'], ['AIM', '6-2-1'], ['AIM', '6-3-2']],
    },
    {
      id: 'PJR-FUEL-12', obj: 'PA.I.D.R6', also: ['PA.I.B.R1'], phase: 'preflight', env: 'clear',
      stem: 'Before a flight, what is the most reliable way to know how much fuel is on board?',
      ch: [
        ['Read the fuel gauges with the master switch on.', 'Gauges are only required to be accurate at empty.'],
        ['Ask the previous renter how much they used.', 'Secondhand numbers are no substitute for checking.'],
        ['Look in each tank, or dip it, and compare with the gauges and your records.', 'The PHAK says to always check the fuel level in each tank visually during the preflight.'],
      ], ans: 2,
      refs: [['PHAK', 7]],
    },
  ],

  WORK: [
    {
      id: 'PJR-WORK-01', obj: 'PA.I.H.R3', also: ['PA.III.A.R1', 'PA.VI.C.R1'], phase: 'enroute', env: 'clear',
      stem: 'ATC calls you with a frequency change just as you start a turn to avoid another airplane. What comes first?',
      ch: [
        ['Answering ATC promptly so they aren’t kept waiting.', 'A short delay in answering is fine; the controller would rather you avoid the traffic.'],
        ['Flying the airplane and keeping the traffic in sight; answer when you can.', 'Task prioritization: control and collision avoidance before communication.'],
        ['Writing the frequency down before anything else.', 'Writing pulls your eyes inside at the worst moment.'],
      ], ans: 1,
      refs: [['ACS', 'PA.I.H.R3'], ['RMH', 8]],
    },
    {
      id: 'PJR-WORK-02', obj: 'PA.II.B.R3', also: ['PA.II.B.K1', 'PA.I.H.K4'], phase: 'preflight', env: 'clear',
      stem: 'Your passenger is chatty. What is the best way to keep it from distracting you at busy moments?',
      ch: [
        ['Brief them before the flight on when you need quiet, such as taxi, takeoff, landing, and whenever you ask.', 'Passengers are part of the PHAK’s 5 P check; a clear briefing makes them a help.'],
        ['Say nothing and hope they notice when you’re busy.', 'They can’t know what you haven’t told them.'],
        ['Switch off their intercom for the whole flight.', 'That also stops them telling you about traffic or a problem.'],
      ], ans: 0,
      refs: [['PHAK', 2], ['CFR', '91.107(a)']],
    },
    {
      id: 'PJR-WORK-03', obj: 'PA.I.H.R4', also: ['PA.III.A.R1'], phase: 'preflight', env: 'clear',
      stem: 'Holding short and expecting a takeoff clearance, you hear, “Cessna 12345, hold short Runway 27, landing traffic.” You start to roll. What went wrong, and what prevents it?',
      ch: [
        ['Nothing; the controller should have said it twice.', 'The instruction was clear. The error was in hearing it.'],
        ['Impulsivity only; count to five before moving.', 'Pausing helps, but the root cause is hearing what you expected.'],
        ['Expectation bias: you heard what you expected. Listen to the whole call and read back hold-short instructions.', 'The AIM says pilots should always read back instructions to hold short of a runway.'],
      ], ans: 2,
      refs: [['AIM', '4-3-18'], ['ACS', 'PA.I.H.R4']],
    },
    {
      id: 'PJR-WORK-04', obj: 'PA.I.H.R4', also: ['PA.VI.D.K1', 'PA.VI.D.R2'], phase: 'enroute', env: 'clear',
      stem: 'You’re sure the town below is your next checkpoint, though the highway seems to run the wrong way. You decide the chart must be out of date. What is happening?',
      ch: [
        ['Nothing; charts often show roads wrongly.', 'Major highways are among the most reliable features on a chart.'],
        ['Confirmation bias: you are explaining away the evidence that doesn’t fit. Stop and work out your position again.', 'When something doesn’t match, assume you are the one who is off until proven otherwise.'],
        ['Spatial disorientation.', 'That is a false sense of your attitude, not a navigation error.'],
      ], ans: 1,
      refs: [['ACS', 'PA.I.H.R4'], ['PHAK', 2, 'Situational Awareness']],
    },
    {
      id: 'PJR-WORK-05', obj: 'PA.I.H.R3', also: ['PA.III.B.R2'], phase: 'arrival', env: 'clear',
      stem: 'Five miles from a busy towered airport, you haven’t listened to the ATIS, planned the pattern entry, or set up the radios. What does that tell you?',
      ch: [
        ['You are getting behind the airplane. Slow down, or circle clear of the airspace, and catch up before you go in.', '"Getting behind the aircraft" is a PHAK pitfall. Buy time before the busiest part of the flight.'],
        ['Nothing; you can do it all on the downwind leg.', 'The downwind leg is already busy enough.'],
        ['Call the tower now and ask them to tell you everything.', 'The tower expects you to have the ATIS before calling.'],
      ], ans: 0,
      refs: [['PHAK', 2]],
    },
    {
      id: 'PJR-WORK-06', obj: 'PA.III.B.R1', also: ['PA.III.B.R2'], phase: 'arrival', env: 'clear',
      stem: 'In the traffic pattern at an airport without a tower, you’re about to turn base. Your high wing blocks your view of the final approach path. What is the safest habit?',
      ch: [
        ['Turn anyway; anyone on final will see you.', 'The other pilot may have the same blind spot.'],
        ['Before turning, check the final approach path carefully and announce your position.', 'Look where your blind spot is, then use the radio as a second layer. The AIM covers traffic advisory practice at airports without a tower.'],
        ['Turn base early so you’re ahead of anyone on a long final.', 'Cutting in front of traffic on a long final creates the conflict.'],
      ], ans: 1,
      refs: [['AIM', '4-1-9'], ['AIM', '8-1-8']],
    },
    {
      id: 'PJR-WORK-07', obj: 'PA.III.B.R1', also: ['PA.VI.D.R1', 'PA.VI.C.R1'], phase: 'enroute', env: 'clear',
      stem: 'You spot another airplane that stays in the same place on your windshield but slowly grows larger. What does it mean?',
      ch: [
        ['It is flying parallel to you and is no threat.', 'A parallel airplane wouldn’t grow larger.'],
        ['It is climbing away from you.', 'Climbing away would make it shrink and move.'],
        ['It is likely on a collision course. Act to avoid it.', 'The AIM: an aircraft with no relative motion that stays in one place is likely on a collision course.'],
      ], ans: 2,
      refs: [['AIM', '8-1-8']],
    },
    {
      id: 'PJR-WORK-08', obj: 'PA.I.H.R1', also: ['PA.III.B.R1', 'PA.VI.C.R1'], phase: 'enroute', env: 'clear',
      stem: 'Cruising in haze with nothing to focus on, you realize you’d struggle to spot traffic. What is the cause, and the fix?',
      ch: [
        ['Empty-field myopia: your eyes relax to a short focus. Focus on something distant now and then, such as the horizon or a far landmark, as you scan.', 'The AIM says this usually happens above clouds or in haze.'],
        ['Hypoxia; descend.', 'At normal cruise altitudes the cause is focus, not oxygen.'],
        ['Night blindness; turn up the panel lights.', 'It is daytime, and brighter panel lights would make outside scanning harder.'],
      ], ans: 0,
      refs: [['AIM', '8-1-6'], ['PHAK', 17, 'Empty-Field Myopia']],
    },
    {
      id: 'PJR-WORK-09', obj: 'PA.III.A.R4', also: ['PA.III.A.R1'], phase: 'general', env: 'clear',
      stem: 'Why does the ACS list non-standard phraseology as a risk?',
      ch: [
        ['Because it is illegal and carries a fine.', 'It isn’t a violation in itself. The concern is safety.'],
        ['Because words the other person doesn’t expect can be misheard or misunderstood, especially on a busy frequency or a weak signal.', 'The AIM calls good phraseology a safety matter and points pilots to the Pilot/Controller Glossary.'],
        ['Because controllers ignore calls that don’t use standard words.', 'They don’t ignore them, but they may misunderstand them.'],
      ], ans: 1,
      refs: [['AIM', '4-2-1']],
    },
    {
      id: 'PJR-WORK-10', obj: 'PA.III.A.R1', also: ['PA.VI.C.K2'], phase: 'enroute', env: 'clear',
      stem: 'ATC gives you an instruction you didn’t fully understand. What should you do?',
      ch: [
        ['Ask ATC to clarify before you act on it.', '91.123 requires you to ask if you are uncertain of a clearance, and the AIM says to clarify anything you don’t understand.'],
        ['Do what you think they meant; asking again clutters the frequency.', 'A wrong guess costs more than a short question.'],
        ['Ignore it until they call you again.', 'Silence leaves ATC thinking you are complying.'],
      ], ans: 0,
      refs: [['CFR', '91.123(a)'], ['AIM', '4-3-18']],
    },
    {
      id: 'PJR-WORK-11', obj: 'PA.VI.C.R2', also: ['PA.I.H.R3', 'PA.II.B.R1'], phase: 'enroute', env: 'clear',
      stem: 'During a diversion, you spend a minute looking down at your tablet for a frequency. When you look up, you’ve drifted 300 feet and 20° off heading. What is the lesson?',
      ch: [
        ['Engage full automation for every task, however small.', 'Automation helps, but setting it up is head-down work too.'],
        ['Fly by the tablet only; it is more accurate than looking outside.', 'The tablet is what pulled your attention away.'],
        ['Keep head-down tasks short and look up between steps, or ask a passenger to read the frequency for you.', 'The PHAK calls the person in the right seat "one of the most underutilized resources."'],
      ], ans: 2,
      refs: [['PHAK', 2, 'Use of Resources']],
    },
    {
      id: 'PJR-WORK-12', obj: 'PA.III.B.R2', also: ['PA.IV.N.R7', 'PA.IX.C.R2', 'PA.IV.N.R1'], phase: 'arrival', env: 'clear',
      stem: 'On base, the flaps don’t extend when you move the switch. You find yourself staring at the flap indicator. What should you do first?',
      ch: [
        ['Fly the airplane: go around or extend the pattern, then work the problem with the checklist.', 'Fixation on one fault is how control slips. Buy time and space first.'],
        ['Keep troubleshooting until the flaps work.', 'Meanwhile the airplane is flying itself toward the ground.'],
        ['Land anyway at your normal flaps-down approach speed.', 'A no-flap landing needs its own speed and more runway. Plan it deliberately, not on the spot.'],
      ], ans: 0,
      refs: [['AFH', 18, 'Flight Control Malfunction/Failure'], ['AFH', 9, 'Go-Arounds (Rejected Landings)']],
    },
    {
      id: 'PJR-WORK-13', obj: 'PA.III.A.R1', also: ['PA.III.A.R4'], phase: 'enroute', env: 'clear',
      stem: 'You want to call ATC on a busy frequency. What should you do before pressing the button?',
      ch: [
        ['Transmit right away; ATC will sort out any overlap.', 'Two transmissions at once block each other, and neither gets through.'],
        ['Listen first, so you don’t talk over someone else, and know what you are going to say.', 'The AIM says to listen before transmitting; keying over another transmission is futile and forces repeats.'],
        ['Transmit twice to make sure you’re heard.', 'Repeating clutters the frequency further.'],
      ], ans: 1,
      refs: [['AIM', '4-2-2']],
    },
    {
      id: 'PJR-WORK-14', obj: 'PA.III.A.R4', also: ['PA.III.A.R1', 'PA.III.A.R2'], phase: 'enroute', env: 'clear',
      stem: 'Your situation is unusual and the standard phrases don’t quite describe it. What does the AIM say?',
      ch: [
        ['Use whatever words are necessary to get your message across; being understood comes first.', 'The AIM says concise phraseology "may not always be adequate," while jargon and chatter have no place.'],
        ['Use only Pilot/Controller Glossary phrases, even if the meaning is incomplete.', 'The AIM puts understanding ahead of brevity.'],
        ['Stay silent until the situation fits a standard phrase.', 'Silence leaves ATC unable to help.'],
      ], ans: 0,
      refs: [['AIM', '4-2-1']],
    },
  ],

  AUTO: [
    {
      id: 'PJR-AUTO-01', obj: 'PA.I.G.R3', also: ['PA.II.B.R1'], phase: 'enroute', env: 'clear',
      stem: 'You switch the autopilot from heading mode to tracking the GPS course. What should you do right after pressing the button?',
      ch: [
        ['Nothing; the autopilot will warn you if something is wrong.', 'Many mode errors give no warning at all.'],
        ['Look at the chart; the autopilot has it.', 'Looking away now is how a mode error goes unnoticed.'],
        ['Check the mode display to confirm it actually changed, and watch the airplane turn toward the course.', 'The PHAK: "Always doublecheck the system." Failure to verify is a Risk Management Handbook automation trap.'],
      ], ans: 2,
      refs: [['PHAK', 2, 'Managing Aircraft Automation'], ['RMH', 7]],
    },
    {
      id: 'PJR-AUTO-02', obj: 'PA.I.G.R3', also: ['PA.II.B.R1', 'PA.I.H.R3'], phase: 'enroute', env: 'clear',
      stem: 'On a long leg with the autopilot on, you realize you haven’t checked the engine gauges or your position in 20 minutes. What has happened?',
      ch: [
        ['Nothing wrong; that’s what the autopilot is for.', 'The autopilot flies; it doesn’t monitor the engine or the route.'],
        ['Automation complacency. Resume a regular scan of the airplane, the route and the sky.', 'The PHAK: "Humans are characteristically poor monitors of automated systems."'],
        ['Only fatigue; open a vent.', 'Fresh air may help, but the root problem is having stopped monitoring.'],
      ], ans: 1,
      refs: [['PHAK', 2, 'Automation']],
    },
    {
      id: 'PJR-AUTO-03', obj: 'PA.I.G.R3', also: ['PA.VI.C.R5', 'PA.III.A.R1'], phase: 'enroute', env: 'clear',
      stem: 'ATC gives you a quick turn to a new heading for traffic while the autopilot is following a GPS flight plan. What is the best response?',
      ch: [
        ['Use the simplest mode that does the job, such as heading mode or hand-flying, rather than reprogramming the flight plan head-down.', 'The PHAK: "No one level of automation is appropriate for all flight situations."'],
        ['Reprogram the GPS flight plan with a new waypoint before turning.', 'Too slow and too head-down for a traffic turn.'],
        ['Ask ATC to wait while you set up the autopilot.', 'A traffic call can’t wait.'],
      ], ans: 0,
      refs: [['PHAK', 2, 'Managing Aircraft Automation']],
    },
    {
      id: 'PJR-AUTO-04', obj: 'PA.I.C.R2a', also: ['PA.I.D.R7'], phase: 'general', env: 'clear',
      stem: 'Your cockpit display shows radar weather marked as 4 minutes old. What does the PHAK say about how old the weather may really be?',
      ch: [
        ['Exactly 4 minutes; the time stamp is precise.', 'The time stamp marks when the picture was assembled, not when the weather was observed.'],
        ['It is real time once you are within 20 miles.', 'Datalink weather is never real time.'],
        ['The actual weather can be 15 to 20 minutes older than the age shown, so use it for the big picture, not to pick a path between cells.', 'The PHAK says to assume datalink weather is always at least 7 to 8 minutes older than its time stamp.'],
      ], ans: 2,
      refs: [['PHAK', 13], ['AIM', '7-1-9']],
    },
    {
      id: 'PJR-AUTO-05', obj: 'PA.I.D.R7', also: ['PA.I.G.R2', 'PA.VI.D.K1'], phase: 'enroute', env: 'clear',
      stem: 'On a hot day your tablet overheats and shuts down halfway through a cross-country. You were using it to navigate. What would have made this a non-event?',
      ch: [
        ['Nothing; tablets are reliable enough to depend on alone.', 'Heat, batteries and software all fail.'],
        ['A backup, such as a second device or a paper chart, and keeping track of your position yourself as you fly.', 'With a backup and a known position, losing the tablet costs you little.'],
        ['Turning the screen brightness up.', 'More brightness makes more heat.'],
      ], ans: 1,
      refs: [['ACS', 'PA.I.D.R7'], ['RMH', 7]],
    },
    {
      id: 'PJR-AUTO-06', obj: 'PA.I.D.R7', also: ['PA.III.B.R1', 'PA.VI.C.R1'], phase: 'enroute', env: 'clear',
      stem: 'Your tablet’s ADS-B traffic display shows no aircraft nearby. What can you conclude?',
      ch: [
        ['Only that no aircraft the system can see are nearby. Aircraft without transponders aren’t shown, so keep looking outside.', 'The AIM: TIS-B is for situational awareness only and doesn’t replace see and avoid.'],
        ['There is no traffic, so you can relax your scan.', 'The display can’t show everything.'],
        ['ATC has cleared the airspace around you.', 'The display has nothing to do with ATC clearances.'],
      ], ans: 0,
      refs: [['AIM', '4-5-8']],
    },
    {
      id: 'PJR-AUTO-07', obj: 'PA.I.G.R2', also: ['PA.I.G.R1', 'PA.VI.D.K1'], phase: 'enroute', env: 'clear',
      stem: 'In cruise, the GPS shows a message that it has lost its position. You had been following the magenta line without keeping track on your chart. What is the best response?',
      ch: [
        ['Keep flying the last heading and wait for the GPS to come back.', 'Waiting lets your uncertainty grow.'],
        ['Use your chart and the ground to work out where you are, and ask ATC for help if you need it.', 'Pilotage and dead reckoning are the backup, and ATC is a resource.'],
        ['Restart the GPS over and over until it works.', 'Heads-down fiddling while unsure of your position compounds the risk.'],
      ], ans: 1,
      refs: [['RMH', 7], ['PHAK', 2, 'Automation']],
    },
  ],
};
