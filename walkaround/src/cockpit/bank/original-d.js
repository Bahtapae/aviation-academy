// Original FAA-aligned practice questions, part D: decision tools and resources, risks that build on each other,
// night flying. Wording is ours. Each question cites the FAA material that supports its answer.

export default {
  TOOL: [
    {
      id: 'PJR-TOOL-01', obj: 'PA.I.H.K4', also: ['PA.I.D.R1', 'PA.I.D.R2', 'PA.I.D.R3', 'PA.I.D.R4'], phase: 'general', env: 'clear',
      stem: 'What do the letters of the PAVE checklist stand for?',
      ch: [
        ['Pilot, Aircraft, enVironment, External pressures', 'The four groups of hazards to check before every flight.'],
        ['Plan, Altitude, Visibility, Equipment', 'Not the PAVE groups.'],
        ['Preflight, Airspace, Velocity, Emergency', 'Not the PAVE groups.'],
      ], ans: 0,
      refs: [['PHAK', 2], ['RMH', 1]],
    },
    {
      id: 'PJR-TOOL-02', obj: 'PA.I.H.K4', also: [], phase: 'general', env: 'clear',
      stem: 'In the DECIDE model, which step comes right after Detect?',
      ch: [
        ['Do the necessary actions', 'Acting comes later, after you have chosen and identified a solution.'],
        ['Estimate the need to react to the change', 'Detect, Estimate, Choose, Identify, Do, Evaluate.'],
        ['Evaluate the effect of the action', 'Evaluating is the last step.'],
      ], ans: 1,
      refs: [['PHAK', 2]],
    },
    {
      id: 'PJR-TOOL-03', obj: 'PA.I.H.K4', also: ['PA.I.H.R3'], phase: 'enroute', env: 'clear',
      stem: 'How is the 3P model (Perceive, Process, Perform) meant to be used?',
      ch: [
        ['Once, during preflight planning.', 'Hazards keep changing in flight, so one pass isn’t enough.'],
        ['Only after something has gone wrong.', 'It is for spotting hazards before they become problems.'],
        ['As a continuous cycle throughout the flight.', 'The PHAK describes it as a continuous loop.'],
      ], ans: 2,
      refs: [['PHAK', 2]],
    },
    {
      id: 'PJR-TOOL-04', obj: 'PA.I.H.K4', also: ['PA.II.B.R3'], phase: 'general', env: 'clear',
      stem: 'Which five items make up the PHAK’s 5 P check?',
      ch: [
        ['Preflight, Power, Pitch, Pattern, Parking', 'Not the 5 Ps.'],
        ['Plan, Plane, Pilot, Passengers, Programming', 'This is the PHAK’s list, reviewed at key points in the flight.'],
        ['Pilot, Passengers, Payload, Performance, Paperwork', 'Close, but not the PHAK’s list.'],
      ], ans: 1,
      refs: [['PHAK', 2]],
    },
    {
      id: 'PJR-TOOL-05', obj: 'PA.I.H.K4', also: [], phase: 'general', env: 'clear',
      stem: 'How does the PHAK distinguish a hazard from risk?',
      ch: [
        ['A hazard is a condition, event or circumstance you encounter; risk is your assessment of the hazards you face.', 'You identify hazards, then assess the risk they create.'],
        ['They mean the same thing.', 'The PHAK separates them on purpose.'],
        ['A hazard is anything mechanical; risk is anything to do with weather.', 'Both terms apply to every category.'],
      ], ans: 0,
      refs: [['PHAK', 2, 'Hazard and Risk']],
    },
    {
      id: 'PJR-TOOL-06', obj: 'PA.I.H.K4', also: ['PA.I.D.R3'], phase: 'preflight', env: 'clear',
      stem: 'On a risk assessment matrix, which two things are combined to rate a risk?',
      ch: [
        ['Cost and time', 'Not what the matrix measures.'],
        ['Altitude and airspeed', 'Not what the matrix measures.'],
        ['Likelihood and severity', 'How likely it is, and how bad it would be.'],
      ], ans: 2,
      refs: [['RMH', 4]],
    },
    {
      id: 'PJR-TOOL-07', obj: 'PA.I.H.K4', also: ['PA.I.D.R1', 'PA.I.D.R4'], phase: 'preflight', env: 'clear',
      stem: 'What is a flight risk assessment tool (FRAT) for?',
      ch: [
        ['Calculating takeoff distance.', 'That is what performance charts are for.'],
        ['Adding up the risk factors for a flight before departure, so a high total prompts you to reduce the risk or not go.', 'The Risk Management Handbook describes numerical and narrative FRATs.'],
        ['Logging flight time for currency.', 'That is what the logbook is for.'],
      ], ans: 1,
      refs: [['RMH', 3]],
    },
    {
      id: 'PJR-TOOL-08', obj: 'PA.I.D.R3', also: ['PA.I.H.K4', 'PA.XI.A.R5'], phase: 'preflight', env: 'clear',
      stem: 'Your FRAT score is high because the flight would end after dark at an airport you’ve never seen. Which change reduces the risk most directly?',
      ch: [
        ['Depart earlier so you arrive in daylight.', 'This removes two hazards together: night and an unfamiliar airport after dark.'],
        ['Fly faster.', 'That saves little time and doesn’t change the arrival conditions.'],
        ['Bring an extra passenger for company.', 'Company doesn’t reduce these hazards.'],
      ], ans: 0,
      refs: [['RMH', 5]],
    },
    {
      id: 'PJR-TOOL-09', obj: 'PA.I.H.K4', also: ['PA.IX.B.K1'], phase: 'enroute', env: 'clear',
      stem: 'A sudden emergency gives you only seconds to act. What kind of decision-making are you relying on then?',
      ch: [
        ['Analytical: carefully comparing every option.', 'There isn’t time; that is for planning and slower problems.'],
        ['Naturalistic, or automatic, decision-making that draws on training and experience. That is why emergencies are practiced until the response is automatic.', 'The Risk Management Handbook covers both kinds and when each fits.'],
        ['None; luck decides.', 'Training decides.'],
      ], ans: 1,
      refs: [['RMH', 8]],
    },
    {
      id: 'PJR-TOOL-10', obj: 'PA.I.D.R5', also: ['PA.III.B.R1', 'PA.VI.C.R1'], phase: 'enroute', env: 'clear',
      stem: 'You’re receiving VFR flight following. What is true about the traffic information you get?',
      ch: [
        ['ATC will point out every airplane near you.', 'Not every aircraft shows on radar, and traffic calls depend on workload.'],
        ['It means you can stop scanning outside.', 'The AIM says the service doesn’t relieve you of the duty to see and avoid.'],
        ['It is given workload permitting, and it doesn’t relieve you of the duty to see and avoid.', 'This is a limitation of ATC services the ACS asks you to know.'],
      ], ans: 2,
      refs: [['AIM', '4-1-15'], ['AIM', '4-1-18']],
    },
    {
      id: 'PJR-TOOL-11', obj: 'PA.VI.C.R5', also: ['PA.I.H.K4', 'PA.I.C.R2c'], phase: 'enroute', env: 'clear',
      stem: 'Which does the PHAK call the best external resources during flight?',
      ch: [
        ['ATC and Flight Service specialists', 'The PHAK says so directly.'],
        ['Other pilots on the frequency', 'Helpful sometimes, but not who the PHAK names.'],
        ['Your passengers', 'The PHAK says passengers are underused, but it names ATC and Flight Service as the best external resources.'],
      ], ans: 0,
      refs: [['PHAK', 2, 'Use of Resources']],
    },
    {
      id: 'PJR-TOOL-12', obj: 'PA.I.H.K4', also: ['PA.II.B.R3'], phase: 'enroute', env: 'clear',
      stem: 'Your passenger, who isn’t a pilot, asks whether they can help. What is a good use of them?',
      ch: [
        ['Let them fly the landing.', 'Not a safe use of an untrained helper.'],
        ['Nothing; non-pilots can’t help.', 'The PHAK says the person in the right seat is often underused.'],
        ['Have them look for traffic, read out a checklist item, or hold the chart.', 'Simple, clear jobs reduce your workload.'],
      ], ans: 2,
      refs: [['PHAK', 2, 'Use of Resources']],
    },
    {
      id: 'PJR-TOOL-13', obj: 'PA.I.D.R3', also: ['PA.I.H.K4'], phase: 'preflight', env: 'clear',
      stem: 'Which of these belongs under the V in PAVE (enVironment)?',
      ch: [
        ['How well you slept last night', 'That belongs under Pilot.'],
        ['Terrain, airspace, airports and weather along the route', 'The ACS lists weather, airports, airspace, terrain and obstacles as environment.'],
        ['A friend waiting at the destination', 'That is an External pressure.'],
      ], ans: 1,
      refs: [['RMH', 3], ['ACS', 'PA.I.D.R3']],
    },
    {
      id: 'PJR-TOOL-14', obj: 'PA.I.D.R2', also: ['PA.I.H.K4', 'PA.I.F.R3'], phase: 'preflight', env: 'clear',
      stem: 'Which question belongs under the A in PAVE (Aircraft)?',
      ch: [
        ['Is this airplane equipped and able to perform this flight, including fuel range and performance at today’s density altitude?', 'Equipment, fuel and performance are the aircraft hazards.'],
        ['Am I current and rested?', 'That is the Pilot.'],
        ['Will my boss be upset if I’m late?', 'That is an External pressure.'],
      ], ans: 0,
      refs: [['RMH', 3]],
    },
    {
      id: 'PJR-TOOL-15', obj: 'PA.I.H.K4', also: ['PA.IX.C.R3'], phase: 'general', env: 'clear',
      stem: 'In threat and error management, what is a threat?',
      ch: [
        ['A mistake the pilot makes.', 'That is an error.'],
        ['An event or condition outside your control, such as weather or traffic, that adds risk and has to be managed.', 'Threats come at you; errors come from you; both can lead to an undesired aircraft state.'],
        ['Any warning light.', 'A warning light can show a threat, but it isn’t the definition.'],
      ], ans: 1,
      refs: [['RMH', 6]],
    },
  ],

  CHAIN: [
    {
      id: 'PJR-CHAIN-01', obj: 'PA.I.H.K4', also: ['PA.I.D.R1', 'PA.I.D.R2', 'PA.I.D.R3', 'PA.I.D.R4'], phase: 'general', env: 'clear',
      stem: 'Why does the Risk Management Handbook stress combinations of hazards?',
      ch: [
        ['Because several hazards that each seem manageable can add up to a risk that isn’t.', 'The handbook’s "Hazard Combinations" section is about exactly this.'],
        ['Because accidents only ever have a single cause.', 'Most accidents have several contributing causes.'],
        ['Because combined hazards cancel each other out.', 'They compound; they don’t cancel.'],
      ], ans: 0,
      refs: [['RMH', 3]],
    },

    // ---- Scenario SUNDAY: the trip home ----
    {
      id: 'PJR-CHAIN-02', obj: 'PA.I.D.R4', also: ['PA.I.D.R1', 'PA.I.D.R3', 'PA.I.H.K1h'], phase: 'preflight', env: 'clear', scenario: 'SUNDAY',
      stem: 'It’s Sunday afternoon at a vacation airport. You checked out of the hotel late and you’re tired. Home is 2.5 hours away with a fuel stop, the forecast at home calls for ceilings near your minimums by early evening, and you must be at work on Monday. How would you describe the risk?',
      ch: [
        ['Low: each item is manageable on its own.', 'Judging each item separately is the trap.'],
        ['Moderate, and only the weather matters.', 'The weather is one link; tiredness and the deadline make it worse.'],
        ['High: tiredness, marginal weather, a fuel stop, a deadline and the coming evening are stacking up, and each makes the others worse.', 'Fatigue makes weather decisions worse; the deadline pushes against stopping.'],
      ], ans: 2,
      refs: [['RMH', 3], ['RMH', 4]],
    },
    {
      id: 'PJR-CHAIN-03', obj: 'PA.I.D.R4', also: ['PA.I.H.K4'], phase: 'preflight', env: 'clear', scenario: 'SUNDAY',
      stem: 'Same trip. Which plan best breaks the chain?',
      ch: [
        ['Stay another night and leave early on Monday after telling work you may be late, or travel home another way.', 'It removes the fatigue, the evening and the deadline at once. The Risk Management Handbook’s cure for external pressure is a planned alternative.'],
        ['Leave now and fly faster.', 'Speed doesn’t change any link in the chain.'],
        ['Skip the fuel stop to save time.', 'That adds a fuel risk to the chain.'],
      ], ans: 0,
      refs: [['RMH', 5]],
    },
    {
      id: 'PJR-CHAIN-04', obj: 'PA.VI.C.R3', also: ['PA.I.C.R1a', 'PA.I.D.R4'], phase: 'enroute', env: 'clear', scenario: 'SUNDAY',
      stem: 'Same trip, but you left anyway. An hour in, the clouds are lower than forecast and the sun is setting. What now?',
      ch: [
        ['Keep going; you’re halfway there.', 'Being halfway doesn’t make the second half any safer.'],
        ['Descend to stay below the clouds.', 'That is scud running, with darkness coming.'],
        ['Land at the nearest suitable airport and spend the night.', 'Breaking the chain late is still breaking it.'],
      ], ans: 2,
      refs: [['PHAK', 2], ['RMH', 3]],
    },

    // ---- Scenario BEACH: the summer trip to a short strip ----
    {
      id: 'PJR-CHAIN-05', obj: 'PA.I.F.R3', also: ['PA.I.F.R2', 'PA.I.D.R4', 'PA.IV.B.R1'], phase: 'preflight', env: 'clear', scenario: 'BEACH',
      stem: 'You plan a summer trip to a short beach strip: 2,400 feet, sand at both ends, and a sea breeze. You’ll carry three friends, a cooler and full fuel. The afternoon temperature will be 33 °C. Which hazards are stacking?',
      ch: [
        ['Only the short runway.', 'The runway is one item; heat and weight shrink your margin on it.'],
        ['Weight near maximum, high density altitude from the heat, a short runway, and passengers looking forward to the trip.', 'Each one shortens your margin, and the passengers make turning back harder.'],
        ['None, as long as the airplane is under maximum weight.', 'Being under maximum weight doesn’t guarantee the takeoff fits the runway.'],
      ], ans: 1,
      refs: [['PHAK', 11], ['RMH', 3]],
    },
    {
      id: 'PJR-CHAIN-06', obj: 'PA.IV.B.R1', also: ['PA.IV.B.R2', 'PA.I.D.R4'], phase: 'arrival', env: 'clear', scenario: 'BEACH',
      stem: 'You arrive at the beach strip. The wind is gusting across the runway beyond what you’ve practiced, and your friends are excited. What now?',
      ch: [
        ['Divert to the larger airport inland, and your friends take a taxi to the beach.', 'Inconvenient, but nobody gets hurt.'],
        ['Try one approach; if it looks bad, try once more.', 'Repeated tries at a limit you’ve already exceeded raise the risk with each pass.'],
        ['Land anyway; they’ll be disappointed otherwise.', 'Disappointment is the external pressure talking.'],
      ], ans: 0,
      refs: [['AFH', 9, 'Maximum Safe Crosswind Velocities'], ['RMH', 3]],
    },
    {
      id: 'PJR-CHAIN-07', obj: 'PA.I.C.R1a', also: ['PA.XI.A.R6', 'PA.I.D.R3'], phase: 'preflight', env: 'clear', scenario: 'BEACH',
      stem: 'Late afternoon at the beach strip, the temperature and dewpoint are 2 °C apart and a fog bank is visible offshore. What is the soundest choice?',
      ch: [
        ['Wait until evening, when it cools down.', 'Cooling brings the temperature closer to the dewpoint and makes fog more likely.'],
        ['Leave soon, while it’s still clear, or stay overnight if the fog arrives first.', 'The PHAK says a small temperature-dewpoint spread makes fog and low clouds highly likely.'],
        ['Take off and climb above the fog to fly home.', 'You may not find a way back down at the other end.'],
      ], ans: 1,
      refs: [['PHAK', 12, 'Fog']],
    },

    // ---- Scenario NEW: three new things at once ----
    {
      id: 'PJR-CHAIN-08', obj: 'PA.I.A.R2', also: ['PA.XI.A.R5', 'PA.I.D.R3'], phase: 'preflight', env: 'clear',
      stem: 'You would be flying a glass-cockpit airplane you haven’t flown before, at night, into an airport you’ve never seen. Each one is within your rules on its own. What is the best approach?',
      ch: [
        ['Go; each item on its own is legal.', 'Legal one at a time isn’t the same as safe all at once.'],
        ['Go, but carry an extra tablet.', 'A tablet doesn’t reduce any of the three unknowns.'],
        ['Remove at least one unknown, for example by flying the airplane locally in daylight first, or by arriving before dark.', 'Taking away one unknown leaves you more attention for the rest.'],
      ], ans: 2,
      refs: [['RMH', 3], ['RMH', 5]],
    },
    {
      id: 'PJR-CHAIN-09', obj: 'PA.I.H.K4', also: ['PA.I.D.R4'], phase: 'general', env: 'clear',
      stem: 'When is a chain of risks easiest to break?',
      ch: [
        ['Only at the last link, when the danger is obvious.', 'By then you have the fewest options and the least time.'],
        ['It can’t be broken once it has started.', 'Any link can be broken; earlier is easier.'],
        ['Early, often on the ground before departure, when you have the most options.', 'Canceling or changing the plan on the ground costs least.'],
      ], ans: 2,
      refs: [['RMH', 3], ['RMH', 5]],
    },
  ],

  NIGHT: [
    {
      id: 'PJR-NIGHT-01', obj: 'PA.XI.A.R5', also: ['PA.I.A.K1'], phase: 'preflight', env: 'clear',
      stem: 'Your last night landings were four months ago. You want to take a friend on a night flight. What does 14 CFR 61.57(b) require first?',
      ch: [
        ['Three takeoffs and three landings to a full stop, between 1 hour after sunset and 1 hour before sunrise, within the preceding 90 days.', 'You can fly them solo to become current again.'],
        ['Any three landings within 90 days, day or night.', 'Daytime landings don’t count for night passenger currency.'],
        ['One night landing within the last 30 days.', 'That is not the rule.'],
      ], ans: 0,
      refs: [['CFR', '61.57(b)']],
    },
    {
      id: 'PJR-NIGHT-02', obj: 'PA.XI.A.R5', also: ['PA.I.A.R1', 'PA.I.D.R3'], phase: 'preflight', env: 'clear',
      stem: 'You are night current, but your three night landings were all in the home pattern. Now you plan a night cross-country over dark, unpopulated terrain. What is the best preparation?',
      ch: [
        ['None; being current covers it.', 'Currency is pattern work at your home field; this flight asks much more.'],
        ['Fly lower so you can see the ground better.', 'Flying low at night over dark terrain risks flying into it.'],
        ['Fly a night cross-country with an instructor first, or plan a route over lit areas and near airports.', 'This is the ACS risk "night currency versus proficiency."'],
      ], ans: 2,
      refs: [['CFR', '61.57(b)'], ['AFH', 11]],
    },
    {
      id: 'PJR-NIGHT-03', obj: 'PA.XI.A.R3', also: ['PA.I.H.K1k'], phase: 'preflight', env: 'clear',
      stem: 'How long do your eyes take to adapt fully to darkness, and what protects that adaptation?',
      ch: [
        ['About 5 minutes, and bright lights don’t matter.', 'Far too short, and bright light undoes the adaptation.'],
        ['About 2 hours; sunglasses at night help.', 'Too long, and sunglasses at night make seeing harder.'],
        ['About 30 minutes. Avoid bright lights before and during the flight, and keep the cockpit lighting dim.', 'The PHAK says the rods take about 30 minutes to adapt fully.'],
      ], ans: 2,
      refs: [['PHAK', 17, 'Night Vision']],
    },
    {
      id: 'PJR-NIGHT-04', obj: 'PA.XI.A.R3', also: ['PA.XI.A.R1'], phase: 'general', env: 'clear',
      stem: 'At night, how should you look at a dim object such as a distant airplane’s lights?',
      ch: [
        ['Look directly at it and hold your gaze.', 'At night the center of your vision is a blind spot.'],
        ['Look slightly to one side of it, and shift a little every few seconds.', 'The PHAK advises looking about 10° off the object, for no more than 2 to 3 seconds at each position.'],
        ['Close one eye to sharpen your focus.', 'That narrows your vision without helping.'],
      ], ans: 1,
      refs: [['PHAK', 17, 'Night Vision']],
    },
    {
      id: 'PJR-NIGHT-05', obj: 'PA.XI.A.R3', also: ['PA.I.H.K1k', 'PA.IV.B.R1'], phase: 'arrival', env: 'clear',
      stem: 'On a night approach over dark water to a lit runway with no lights around it, which illusion should you expect?',
      ch: [
        ['Feeling higher than you are, which leads you to fly a lower approach than you should.', 'The PHAK and AIM describe this for featureless terrain such as dark water.'],
        ['Feeling lower than you are, which leads to a high approach.', 'This is the opposite of the featureless-terrain illusion.'],
        ['None; runway lights remove all illusions.', 'They help, but they don’t show your height over the dark ground short of the runway.'],
      ], ans: 0,
      refs: [['PHAK', 17, 'Optical Illusions'], ['AIM', '8-1-5']],
    },
    {
      id: 'PJR-NIGHT-06', obj: 'PA.XI.A.R6', also: ['PA.I.C.R1a', 'PA.I.D.R6'], phase: 'preflight', env: 'clear',
      stem: 'In the early evening, your destination reports clear skies, calm wind, a temperature of 12 °C and a dewpoint of 10 °C. You will arrive two hours after sunset. What is the concern?',
      ch: [
        ['As the air cools after sunset, the temperature can reach the dewpoint and fog can form, so plan an alternate and extra fuel.', 'A 2-degree spread and calm wind are a classic setup for fog after dark.'],
        ['There is none; the sky is clear.', 'Clear skies at dusk let the ground cool fast, which is what forms fog.'],
        ['Thunderstorms, because of the high dewpoint.', 'Nothing here suggests the instability storms need.'],
      ], ans: 0,
      refs: [['PHAK', 12, 'Fog']],
    },
    {
      id: 'PJR-NIGHT-07', obj: 'PA.XI.A.R6', also: ['PA.I.C.R1c'], phase: 'general', env: 'clear',
      stem: 'Why is weather harder to manage on a VFR flight at night?',
      ch: [
        ['Weather is always better at night.', 'It isn’t, and fog often forms after dark.'],
        ['ATC stops giving weather information at night.', 'Weather information is available at night.'],
        ['Clouds and lowering visibility are hard to see, so you can fly into cloud before you notice it.', 'At night the first sign of a cloud may be the ground lights disappearing.'],
      ], ans: 2,
      refs: [['AFH', 11], ['PHAK', 12, 'Fog']],
    },
    {
      id: 'PJR-NIGHT-08', obj: 'PA.XI.A.R7', also: ['PA.II.B.R2', 'PA.I.B.K3a'], phase: 'preflight', env: 'clear',
      stem: 'On preflight for a night flight, one position light is out. What applies?',
      ch: [
        ['You may fly; the other lights are enough.', 'Position lights are required from sunset to sunrise.'],
        ['You may not fly at night until it is fixed; position lights are required from sunset to sunrise.', '91.205(c) lists position lights as required night equipment, and 91.209(a) requires them to be lit.'],
        ['You may fly if you keep the strobes on.', 'Strobes don’t replace position lights.'],
      ], ans: 1,
      refs: [['CFR', '91.205(c)'], ['CFR', '91.209(a)']],
    },
    {
      id: 'PJR-NIGHT-09', obj: 'PA.XI.A.R7', also: ['PA.XI.A.R2'], phase: 'preflight', env: 'clear',
      stem: 'Which preparation matters most in case the panel lights fail at night?',
      ch: [
        ['A pair of sunglasses', 'No use at night.'],
        ['An extra headset', 'It doesn’t help you see.'],
        ['A flashlight within reach, with spare batteries', 'With it you can still read the instruments and the chart.'],
      ], ans: 2,
      refs: [['AFH', 11]],
    },
    {
      id: 'PJR-NIGHT-10', obj: 'PA.I.D.R6', also: ['PA.XI.A.R6'], phase: 'preflight', env: 'clear',
      stem: 'Planning a VFR flight that will end after dark, you work out that you would reach the destination with 40 minutes of fuel. Is that enough?',
      ch: [
        ['Yes; 40 minutes is more than the 30-minute reserve.', 'Thirty minutes is the daytime reserve. This flight ends at night.'],
        ['No. At night 91.151 requires planning to arrive with enough fuel for 45 minutes at normal cruise, so plan a fuel stop or carry more fuel.', 'Diverting at night is harder, so the rule asks for more.'],
        ['Yes, as long as the destination weather is good.', 'The rule doesn’t depend on the destination weather.'],
      ], ans: 1,
      refs: [['CFR', '91.151(a)']],
    },
    {
      id: 'PJR-NIGHT-11', obj: 'PA.XI.A.R2', also: ['PA.I.H.R3'], phase: 'preflight', env: 'clear',
      stem: 'Before a night flight, why organize the cockpit so everything has its place?',
      ch: [
        ['It only matters for appearance.', 'In the dark it is a safety issue.'],
        ['So you can find the chart, the flashlight and the checklist by feel, without long looks down in a dark cockpit.', 'Fumbling in the dark is a distraction just when your attention is needed outside.'],
        ['Because night regulations require it.', 'No regulation requires it.'],
      ], ans: 1,
      refs: [['AFH', 11]],
    },
    {
      id: 'PJR-NIGHT-12', obj: 'PA.XI.A.R4', also: ['PA.III.A.R1'], phase: 'arrival', env: 'clear',
      stem: 'Taxiing at night at an unfamiliar airport, you’re not sure whether the lights ahead mark a taxiway or a runway. What should you do?',
      ch: [
        ['Keep going slowly and hope for a sign.', 'Continuing while unsure is how runway incursions happen.'],
        ['Stop, check the airport diagram, and ask ground control or the tower for help if you need it.', 'The AIM says to get clarification of any instruction you don’t understand.'],
        ['Speed up to clear the area quickly.', 'Speed reduces your time to see and stop.'],
      ], ans: 1,
      refs: [['AIM', '4-3-18']],
    },
  ],
};
