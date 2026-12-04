// Original FAA-aligned practice questions, part C: the airplane and its limits, landing and go-around decisions,
// emergencies. Wording is ours. Each question cites the FAA material that supports its answer.

export default {
  ACFT: [
    {
      id: 'PJR-ACFT-01', obj: 'PA.I.B.R1', also: ['PA.I.B.K3a', 'PA.II.B.R2'], phase: 'preflight', env: 'clear',
      stem: 'On preflight you find the landing light doesn’t work. It’s a daytime VFR personal flight, and the airplane has no Minimum Equipment List. Under 14 CFR 91.213(d), what must be true before you fly?',
      ch: [
        ['Nothing; a landing light is never required.', 'It isn’t required for day VFR here, but 91.213 still says how the inoperative item must be handled.'],
        ['The light must not be required for this flight by the equipment list, 91.205 or an AD, and it must be removed or deactivated and placarded “Inoperative,” with a determination that it isn’t a hazard.', 'This is the 91.213(d) path for an airplane without an MEL.'],
        ['A mechanic must repair it before any flight.', 'Repair isn’t required if the 91.213(d) conditions are met.'],
      ], ans: 1,
      refs: [['CFR', '91.213(d)'], ['CFR', '91.205']],
    },
    {
      id: 'PJR-ACFT-02', obj: 'PA.II.B.R2', also: ['PA.I.G.R2', 'PA.I.G.R1'], phase: 'enroute', env: 'clear',
      stem: 'In day VFR cruise, the attitude indicator tumbles and shows a steep bank that doesn’t match the horizon. What is the best response?',
      ch: [
        ['Follow the indicator; instruments are more reliable than your eyes.', 'Not when the instrument has failed and the real horizon is in view.'],
        ['Declare an emergency and land immediately.', 'In clear daytime weather this failure is manageable; land when convenient.'],
        ['Ignore it or cover it, fly by the real horizon, and stay well clear of cloud and haze, where you would need it.', 'It isn’t required for day VFR (91.205(b)). The new risk is ending up somewhere you would need it.'],
      ], ans: 2,
      refs: [['CFR', '91.205(b)'], ['AFH', 18, 'System Malfunctions']],
    },
    {
      id: 'PJR-ACFT-03', obj: 'PA.I.B.K1c', also: ['PA.I.D.R2'], phase: 'preflight', env: 'clear',
      stem: 'Who is primarily responsible for keeping an aircraft airworthy, including compliance with Airworthiness Directives?',
      ch: [
        ['The owner or operator, though as pilot in command you still decide whether the airplane is in condition for safe flight.', '91.403(a) puts primary responsibility on the owner or operator; 91.7(b) gives the PIC the final check.'],
        ['The mechanic who last signed the logbook.', 'Mechanics are responsible for their own work, not for the airplane’s ongoing airworthiness.'],
        ['The FAA.', 'The FAA issues ADs; it doesn’t keep your airplane in compliance.'],
      ], ans: 0,
      refs: [['CFR', '91.403'], ['CFR', '91.7(b)']],
    },
    {
      id: 'PJR-ACFT-04', obj: 'PA.I.F.R3', also: ['PA.I.F.R1', 'PA.IV.B.R1'], phase: 'preflight', env: 'clear',
      stem: 'Your takeoff chart gives 1,650 feet to clear a 50-foot obstacle. The grass runway is 2,100 feet long, slightly uphill, and wet. What is the soundest approach?',
      ch: [
        ['Go; 450 feet of spare runway is plenty.', 'The chart assumes conditions you don’t have today; grass, slope and water all lengthen the run.'],
        ['Use a rolling takeoff at full power to shorten the run.', 'Technique doesn’t make up a deficit you haven’t measured.'],
        ['Add margin for the grass, the slope and the wet surface, pick an abort point before rolling, and don’t go if the corrected numbers don’t fit.', 'This is the ACS risk "differences between calculated performance and actual performance," handled before takeoff.'],
      ], ans: 2,
      refs: [['PHAK', 11], ['CFR', '91.103(b)']],
    },
    {
      id: 'PJR-ACFT-05', obj: 'PA.I.F.R3', also: ['PA.I.F.R2', 'PA.I.D.R3'], phase: 'preflight', env: 'clear',
      stem: 'The field elevation is 5,000 feet, the afternoon is hot, and the density altitude is near 8,500 feet. You have four people aboard and full fuel. What is the risk-aware plan?',
      ch: [
        ['Recompute performance, then leave early tomorrow when it’s cooler, and lighten the load if the numbers still don’t work.', 'Cooler air and less weight both shorten the takeoff and improve the climb.'],
        ['Depart now; the handbook numbers cover it.', 'Only if you have actually computed them for these conditions and they leave a margin.'],
        ['Depart now with the mixture full rich for maximum power.', 'At high density altitude a full-rich mixture reduces power; follow the handbook’s leaning procedure.'],
      ], ans: 0,
      refs: [['PHAK', 11]],
    },
    {
      id: 'PJR-ACFT-06', obj: 'PA.I.F.R2', also: ['PA.I.D.R2'], phase: 'preflight', env: 'clear',
      stem: 'With you, three adult passengers, bags and full fuel, your weight and balance comes out 60 pounds over the maximum takeoff weight. What should you do?',
      ch: [
        ['Go; 60 pounds is inside the margin built into the airplane.', 'The limit is the limit. 91.9 requires operating within it.'],
        ['Reduce weight until you are within limits, for example less fuel if your reserves still work, fewer bags, or one fewer passenger.', 'Then recheck the balance too, since moving weight changes the CG.'],
        ['Go, but use a longer runway.', 'Runway length doesn’t fix structural or climb limits.'],
      ], ans: 1,
      refs: [['CFR', '91.9(a)'], ['PHAK', 10]],
    },
    {
      id: 'PJR-ACFT-07', obj: 'PA.I.G.R2', also: ['PA.I.G.R1', 'PA.IX.C.R1'], phase: 'enroute', env: 'clear',
      stem: 'In cruise, the low-voltage light comes on and the ammeter shows a discharge. What is the best plan?',
      ch: [
        ['Ignore it; the battery will last the rest of the flight.', 'You don’t know how long the battery will last under the current load.'],
        ['Switch the master off and on repeatedly until it resets.', 'Cycling switches without the checklist can make things worse.'],
        ['Run the checklist. If the alternator can’t be restored, turn off non-essential equipment and land at the nearest suitable airport.', 'The AFH: shed non-essential loads immediately when the generating source fails.'],
      ], ans: 2,
      refs: [['AFH', 18, 'System Malfunctions']],
    },
    {
      id: 'PJR-ACFT-08', obj: 'PA.I.G.R1', also: ['PA.I.G.R2', 'PA.IX.C.R1'], phase: 'enroute', env: 'clear',
      stem: 'Oil pressure is dropping slowly and oil temperature is rising. What is the soundest response?',
      ch: [
        ['Treat it as a possible engine failure on the way: run the handbook checklist, head for the nearest suitable airport, and keep a landing site in mind.', 'The AFH says to follow the handbook for abnormal engine indications; these two together point to an oil problem.'],
        ['Continue; gauges often wobble.', 'Two gauges agreeing on a trend is not a wobble.'],
        ['Add power to raise the oil pressure.', 'More power means more heat and stress on an engine that may be losing oil.'],
      ], ans: 0,
      refs: [['AFH', 18, 'System Malfunctions']],
    },
    {
      id: 'PJR-ACFT-09', obj: 'PA.I.B.R1', also: ['PA.I.D.R2'], phase: 'preflight', env: 'clear',
      stem: 'Your first fuel sample has water in the bottom of the cup. What should you do?',
      ch: [
        ['Pour it back into the tank; a little water is normal.', 'That puts the water straight back where the engine can get it.'],
        ['Keep draining and sampling until there is no water, and don’t fly if water keeps appearing.', 'The PHAK: water in the sump means more is likely in the tanks. "Never take off until all water and contaminants have been removed."'],
        ['Take off; the engine will burn off small amounts of water.', 'Water can stop the engine or freeze in the fuel lines.'],
      ], ans: 1,
      refs: [['PHAK', 7]],
    },
  ],

  LAND: [
    {
      id: 'PJR-LAND-01', obj: 'PA.IV.N.R1', also: ['PA.IV.B.R3', 'PA.IX.B.K4'], phase: 'arrival', env: 'clear',
      stem: 'On short final at 300 feet, you are 15 knots fast and well above the glidepath. What should you do?',
      ch: [
        ['Go around now and set up a better approach.', 'The AFH says a go-around is typically warranted if the approach isn’t stabilized by 500 feet in good weather.'],
        ['Slip hard and force it onto the runway.', 'Forcing a fast, high approach is how runway overruns and hard landings happen.'],
        ['Hold it off and float until the speed bleeds away.', 'Floating uses up runway you may not have.'],
      ], ans: 0,
      refs: [['AFH', 9, 'Stabilized Approach Concept'], ['AFH', 9, 'Go-Arounds (Rejected Landings)']],
    },
    {
      id: 'PJR-LAND-02', obj: 'PA.IV.N.R2', also: ['PA.IV.N.R6'], phase: 'arrival', env: 'clear',
      stem: 'Your landing bounces hard, and the airplane is back in the air with the nose high and the speed falling. What does the AFH recommend for a severe bounce?',
      ch: [
        ['Push the nose down firmly to get back on the runway.', 'That can start a porpoise and land you on the nosewheel.'],
        ['Go around immediately.', 'The AFH: "When a bounce is severe, the safest procedure is to execute a go-around immediately."'],
        ['Pull back to cushion it and hold the attitude.', 'With the speed falling, pulling back invites a stall just above the runway.'],
      ], ans: 1,
      refs: [['AFH', 9, 'Bouncing During Touchdown']],
    },
    {
      id: 'PJR-LAND-03', obj: 'PA.IV.B.R1', also: ['PA.IV.B.R2'], phase: 'arrival', env: 'clear',
      stem: 'The wind is from 340° at 15 knots. You can land on Runway 36, which is 3,200 feet long, or Runway 27, which is 5,000 feet long. Your crosswind experience is limited. Which is the better choice?',
      ch: [
        ['Either one; wind direction matters less than length.', 'Wind direction decides how much crosswind you must handle.'],
        ['Runway 27, because longer is always safer.', 'Runway 27 is 70° off the wind, a crosswind of about 14 knots.'],
        ['Runway 36. It is only 20° off the wind, about 5 knots of crosswind, and 3,200 feet is plenty for a 172.', 'The ACS asks you to pick the runway by your own capability, the wind and the distance available.'],
      ], ans: 2,
      refs: [['AFH', 9, 'Crosswind Approach and Landing'], ['AFH', 9, 'Maximum Safe Crosswind Velocities']],
    },
    {
      id: 'PJR-LAND-04', obj: 'PA.IV.B.R2', also: ['PA.IV.B.R1'], phase: 'arrival', env: 'clear',
      stem: 'To save time, you’re tempted to land with a 10-knot tailwind. What is the main problem?',
      ch: [
        ['None, as long as your airspeed is normal.', 'Airspeed is normal, but the speed over the ground is not.'],
        ['Your groundspeed at touchdown is higher, so the landing roll is considerably longer and harder to control.', 'A tailwind adds directly to groundspeed, and the stopping distance grows with it.'],
        ['Only that it annoys other traffic.', 'It may, but the performance penalty is the safety issue.'],
      ], ans: 1,
      refs: [['PHAK', 11]],
    },
    {
      id: 'PJR-LAND-05', obj: 'PA.IV.B.R2', also: ['PA.III.B.R3'], phase: 'arrival', env: 'clear',
      stem: 'You’re cleared to land behind a much larger airplane landing on the same runway. How do you avoid its wake?',
      ch: [
        ['Fly below its path and land before its touchdown point.', 'Its vortices sink, so flying below its path puts you in them.'],
        ['Stay at or above its final approach path, note where it touched down, and land beyond that point.', 'This is the AIM’s procedure.'],
        ['Wake isn’t a concern once ATC has cleared you to land.', 'The AIM says accepting a landing behind traffic means you take on responsibility for wake avoidance.'],
      ], ans: 1,
      refs: [['AIM', '7-4-6'], ['AIM', '7-4-8']],
    },
    {
      id: 'PJR-LAND-06', obj: 'PA.IV.B.R1', also: ['PA.IV.B.R2', 'PA.I.C.R1b', 'PA.VI.C.R3'], phase: 'arrival', env: 'clear',
      stem: 'As you arrive, the airport reports wind 20 knots gusting to 32, about 40° off the runway. That’s beyond anything you’ve practiced. What is the best decision?',
      ch: [
        ['Add half the gust factor to your approach speed and land.', 'That is the AFH technique for gusty air, but technique doesn’t make up for conditions beyond your experience.'],
        ['Divert to an airport with a runway more into the wind, or hold off until the wind eases.', 'The AFH tells pilots to avoid wind conditions beyond the airplane’s capability, and your own limit may be lower than that.'],
        ['Land on a taxiway that points more into the wind.', 'Taxiways are not for landing.'],
      ], ans: 1,
      refs: [['AFH', 9, 'Turbulent Air Approach and Landing'], ['AFH', 9, 'Maximum Safe Crosswind Velocities'], ['RMH', 2]],
    },
    {
      id: 'PJR-LAND-07', obj: 'PA.IV.B.R3', also: ['PA.IV.B.R1'], phase: 'arrival', env: 'clear',
      stem: 'The tower offers you a land-and-hold-short clearance with 2,600 feet available. You’re a student pilot on a hot day and have never done LAHSO. What should you do?',
      ch: [
        ['Accept; the controller wouldn’t offer it if it weren’t safe.', 'The controller can’t know how well you can stop today. The decision is yours.'],
        ['Accept, and go around if it doesn’t work out.', 'Planning to rely on a go-around near a crossing runway adds risk you don’t need.'],
        ['Decline it. The AIM says student pilots or pilots not familiar with LAHSO should not participate.', 'Tell the tower early, ideally before the clearance is issued.'],
      ], ans: 2,
      refs: [['AIM', '4-3-11']],
    },
    {
      id: 'PJR-LAND-08', obj: 'PA.IV.N.R9', also: ['PA.IV.N.R5'], phase: 'arrival', env: 'clear',
      stem: 'You accepted a land-and-hold-short clearance. A gust makes you float, and you won’t stop before the hold-short point. What now?',
      ch: [
        ['Go around, keep clear of the crossing traffic, and tell the tower promptly.', 'The AIM says a LAHSO clearance doesn’t preclude a rejected landing; keep separation and tell ATC.'],
        ['Brake hard after touchdown and hope.', 'Hoping doesn’t keep you short of a crossing runway.'],
        ['Land long and roll through the intersection; you can explain afterward.', 'That risks a collision on the crossing runway.'],
      ], ans: 0,
      refs: [['AIM', '4-3-11']],
    },
    {
      id: 'PJR-LAND-09', obj: 'PA.IV.B.R3', also: ['PA.IV.N.R1'], phase: 'arrival', env: 'clear',
      stem: 'When is the best time to plan a go-around?',
      ch: [
        ['Only when something goes wrong on final.', 'By then you are deciding under the most pressure.'],
        ['Only at unfamiliar airports.', 'Familiar airports have bad approaches too.'],
        ['Before every approach, as part of the arrival briefing, with a point by which the approach must be stable.', 'The AFH includes briefings in its stabilized-approach criteria. A planned go-around is easier to fly.'],
      ], ans: 2,
      refs: [['AFH', 9, 'Stabilized Approach Concept']],
    },
    {
      id: 'PJR-LAND-10', obj: 'PA.IV.N.R8', also: ['PA.IV.N.R5', 'PA.IV.N.R1'], phase: 'arrival', env: 'clear',
      stem: 'On short final, you see a vehicle crossing the far end of the runway. The tower hasn’t said anything. What should you do?',
      ch: [
        ['Go around and tell the tower what you saw.', 'The AFH lists hazards on the runway as a reason to discontinue a landing.'],
        ['Land and stop short of the vehicle.', 'You can’t be sure where it will be when you get there.'],
        ['Continue, because the tower cleared you to land.', 'A landing clearance doesn’t guarantee a clear runway.'],
      ], ans: 0,
      refs: [['AFH', 9, 'Go-Arounds (Rejected Landings)']],
    },
    {
      id: 'PJR-LAND-11', obj: 'PA.IV.B.R2', also: ['PA.IV.B.R1', 'PA.I.F.R3'], phase: 'arrival', env: 'clear',
      stem: 'You’re landing on a wet grass runway. What should you expect compared with dry pavement?',
      ch: [
        ['A shorter landing roll, because the grass slows you down.', 'Wet grass makes braking weaker, not stronger.'],
        ['No difference, if you land at the normal speed.', 'The surface changes how well you can stop.'],
        ['A longer landing roll, because braking is less effective on wet grass.', 'Plan for more runway than the dry-pavement chart shows.'],
      ], ans: 2,
      refs: [['PHAK', 11]],
    },
    {
      id: 'PJR-LAND-12', obj: 'PA.IV.N.R6', also: ['PA.IX.B.R5', 'PA.IV.N.R1'], phase: 'arrival', env: 'clear',
      stem: 'You overshoot the turn from base to final. You’re tempted to tighten the turn with extra rudder to line up. What is the risk, and the better choice?',
      ch: [
        ['A cross-controlled stall or spin at low altitude. Go around instead of tightening the turn.', 'Low, slow, skidding turns are where stall-spin accidents happen. A go-around costs a few minutes.'],
        ['There is none; rudder is the right tool for tightening a turn.', 'Skidding with rudder near the ground is the setup for a spin.'],
        ['Steepen the bank past 45° to line up.', 'A steep bank raises the stall speed close to the ground.'],
      ], ans: 0,
      refs: [['ACS', 'PA.IV.N.R6'], ['AFH', 9, 'Go-Arounds (Rejected Landings)']],
    },
  ],

  EMER: [
    {
      id: 'PJR-EMER-01', obj: 'PA.III.A.R2', also: ['PA.VI.D.R4'], phase: 'general', env: 'clear',
      stem: 'When should you declare an emergency?',
      ch: [
        ['Only when the airplane is about to crash.', 'By then help can do little.'],
        ['As soon as you are in distress or doubtful about your safety. The AIM says not to hesitate.', 'Declaring early gets you priority and help while you still have options.'],
        ['Only after asking ATC whether it’s appropriate.', 'The decision is yours as pilot in command.'],
      ], ans: 1,
      refs: [['AIM', '6-1-2'], ['AIM', '6-1-1']],
    },
    {
      id: 'PJR-EMER-02', obj: 'PA.III.A.R2', also: ['PA.IX.B.K6'], phase: 'general', env: 'clear',
      stem: 'A pilot hesitates to declare an emergency because he’s worried about paperwork. What do the rules actually say?',
      ch: [
        ['A written report is required after every emergency.', 'Reports are required only if requested.'],
        ['Declaring automatically leads to a violation.', 'Declaring is a request for help, not an admission of a violation.'],
        ['If you deviate from a rule or are given priority, you may be asked to send a report afterward, but only if requested. That is no reason to delay.', '91.3(c) and 91.123(d) require a report only on request.'],
      ], ans: 2,
      refs: [['CFR', '91.3'], ['CFR', '91.123(d)']],
    },
    {
      id: 'PJR-EMER-03', obj: 'PA.IX.B.K1', also: ['PA.IX.B.K2a'], phase: 'enroute', env: 'clear',
      stem: 'The engine quits at 3,500 feet above the ground. What should you do first?',
      ch: [
        ['Establish the best glide speed and attitude.', 'Airspeed and distance come first; everything else follows from a stable glide.'],
        ['Try to restart the engine before anything else.', 'Restart attempts come after the glide is set up and a field is chosen.'],
        ['Call ATC to declare an emergency.', 'Worth doing, but after the airplane is flying properly.'],
      ], ans: 0,
      refs: [['AFH', 9, 'Emergency Approaches and Landings (Simulated)']],
    },
    {
      id: 'PJR-EMER-04', obj: 'PA.IX.B.K2c', also: ['PA.IX.B.R1'], phase: 'enroute', env: 'clear',
      stem: 'After an engine failure you can glide about 3.5 NM in still air. One good field is 3 NM upwind, into a strong headwind; another is 3 NM downwind. Which are you more likely to reach?',
      ch: [
        ['The upwind field, because landing into the wind is shorter.', 'The headwind shortens your glide over the ground, so you may not reach it.'],
        ['Both equally; wind doesn’t change glide distance.', 'It doesn’t change the glide through the air, but it changes distance over the ground.'],
        ['The downwind field, then maneuver to land into the wind there.', 'A tailwind stretches the glide over the ground; plan the final turn so you still land into the wind.'],
      ], ans: 2,
      refs: [['AFH', 9, 'Emergency Approaches and Landings (Simulated)'], ['GFH', 5]],
    },
    {
      id: 'PJR-EMER-05', obj: 'PA.IX.B.K2b', also: ['PA.IX.B.K2a'], phase: 'general', env: 'clear',
      stem: 'What is the difference between best glide speed and minimum sink speed?',
      ch: [
        ['They are the same speed.', 'Minimum sink is slower than best glide.'],
        ['Minimum sink covers the most distance; best glide keeps you aloft longest.', 'This has them the wrong way around.'],
        ['Best glide covers the most distance for the altitude lost; minimum sink keeps you in the air longest.', 'To reach a field, fly best glide. Minimum sink only buys time.'],
      ], ans: 2,
      refs: [['GFH', 5]],
    },
    {
      id: 'PJR-EMER-06', obj: 'PA.IX.B.R5', also: ['PA.IX.B.K1'], phase: 'departure', env: 'clear',
      stem: 'Your engine fails at 300 feet above the ground just after takeoff. What does the Airplane Flying Handbook generally recommend?',
      ch: [
        ['Turn back to the runway.', 'The AFH calls a low-altitude turn back unacceptable for students, low-time pilots and pilots who haven’t trained for it.'],
        ['Land more or less straight ahead, using only small turns to avoid obstacles.', 'Straight ahead or a slight turn is generally the lowest-risk option.'],
        ['Hold the climb attitude to gain height before deciding.', 'Without power, holding the climb attitude leads to a stall.'],
      ], ans: 1,
      refs: [['AFH', 18, 'Engine Failure After Takeoff (Single-Engine)']],
    },
    {
      id: 'PJR-EMER-07', obj: 'PA.IX.B.R2', also: ['PA.IX.B.R1'], phase: 'enroute', env: 'clear',
      stem: 'Gliding toward your chosen field, you see power lines across it. There is an obviously better field within reach. What does the AFH say?',
      ch: [
        ['Switch to the obviously better field, but generally don’t change your mind more than once.', 'The AFH: don’t hesitate to discard the original plan for one that is obviously better.'],
        ['Stick with your first choice; changing plans causes confusion.', 'The AFH says to switch when a field is obviously better.'],
        ['Keep looking for new fields all the way down.', 'Repeated changes waste altitude and attention.'],
      ], ans: 0,
      refs: [['AFH', 18, 'Terrain Selection'], ['AFH', 9, 'Emergency Approaches and Landings (Simulated)']],
    },
    {
      id: 'PJR-EMER-08', obj: 'PA.IX.C.R4', also: ['PA.IX.C.R1', 'PA.IX.C.R2'], phase: 'departure', env: 'clear',
      stem: 'Just after takeoff, the door pops open with a loud bang and rushing wind noise. What should you do first?',
      ch: [
        ['Reach across and try to close it right away.', 'Reaching across pulls your attention and hands off flying.'],
        ['Concentrate on flying the airplane, then come back and land to close it.', 'The AFH’s advice: "Concentrate on flying the airplane." An open door is rarely dangerous by itself.'],
        ['Slow down close to stall speed to cut the noise.', 'Slow flight right after takeoff, while startled, is the real danger.'],
      ], ans: 1,
      refs: [['AFH', 18, 'Door Opening In-Flight']],
    },
    {
      id: 'PJR-EMER-09', obj: 'PA.IX.C.R1', also: ['PA.I.G.R2', 'PA.IX.A.R1'], phase: 'enroute', env: 'clear',
      stem: 'You smell burning insulation and see wisps of smoke from behind the panel. What general approach does the AFH describe?',
      ch: [
        ['Open the windows and continue to your destination.', 'An electrical fire can grow quickly; continuing ignores it.'],
        ['Try to find the faulty circuit. If you can’t, turn off the battery master and alternator switches to remove the source, then land as soon as possible.', 'This follows the AFH; your airplane’s checklist gives the exact steps.'],
        ['Turn on all electrical equipment to find which one is smoking.', 'That feeds the fire.'],
      ], ans: 1,
      refs: [['AFH', 18, 'In-Flight Fire']],
    },
    {
      id: 'PJR-EMER-10', obj: 'PA.IX.A.R1', also: ['PA.IX.A.R2', 'PA.IX.A.R4'], phase: 'enroute', env: 'clear',
      stem: 'Smoke keeps filling the cabin after you’ve run the checklist. What does the AFH describe for this, and what is its goal?',
      ch: [
        ['A climb to clearer air above the smoke.', 'Climbing delays getting on the ground.'],
        ['Slow flight until the smoke clears.', 'Slow flight keeps you in the air longer with the smoke.'],
        ['An emergency descent: get down and land as soon and as rapidly as possible, watching terrain, obstacles, traffic and airspeed limits.', 'The AFH: "The objective is to descend the airplane as soon and as rapidly as possible."'],
      ], ans: 2,
      refs: [['AFH', 18, 'Emergency Descents']],
    },
    {
      id: 'PJR-EMER-11', obj: 'PA.IX.B.R1', also: ['PA.IX.B.R2'], phase: 'enroute', env: 'clear',
      stem: 'Forced to land off-airport, you could stretch the glide to reach a smooth field and “save the airplane,” or land slow and under control in a rougher field you can certainly reach. What does the AFH say?',
      ch: [
        ['Land under control where you can certainly reach. Sometimes a pilot should sacrifice the airplane so the occupants can walk away.', 'The AFH lists the desire to save the airplane as a psychological hazard.'],
        ['Saving the airplane comes first, since it’s valuable.', 'The AFH says the opposite.'],
        ['Choose whichever field looks nicest from above.', 'Reachability and control come before appearance.'],
      ], ans: 0,
      refs: [['AFH', 18, 'Psychological Hazards']],
    },
    {
      id: 'PJR-EMER-12', obj: 'PA.IX.C.R3', also: ['PA.IX.C.R2', 'PA.I.H.R3'], phase: 'enroute', env: 'clear',
      stem: 'While you reprogram the GPS, the nose drifts up and the airspeed decays toward the stall warning. What should you do?',
      ch: [
        ['Finish the GPS entry quickly, then fix the airspeed.', 'The airplane is closer to a problem than the GPS is.'],
        ['Pull back to hold altitude while you finish.', 'That slows you further toward a stall.'],
        ['Recover the airplane first: lower the nose and add power. Finish the GPS task once you’re stable.', 'This is an undesired aircraft state; recover before it becomes an upset.'],
      ], ans: 2,
      refs: [['RMH', 6], ['ACS', 'PA.IX.C.R3']],
    },
    {
      id: 'PJR-EMER-13', obj: 'PA.IX.B.K5', also: [], phase: 'arrival', env: 'clear',
      stem: 'After a firm landing, how can you check that you haven’t accidentally set off the ELT?',
      ch: [
        ['There’s no way to tell from the cockpit.', 'There is: the radio.'],
        ['Listen on 121.5 MHz before you shut the engine down.', 'The AIM recommends this check at the end of each flight.'],
        ['Wait for a call from Flight Service.', 'You may never get one, and searchers may already be responding.'],
      ], ans: 1,
      refs: [['AIM', '6-2-4']],
    },
    {
      id: 'PJR-EMER-14', obj: 'PA.IX.B.K6', also: ['PA.VI.D.K2', 'PA.VI.C.R5'], phase: 'enroute', env: 'clear',
      stem: 'You have an emergency and are talking to ATC. What can they typically help with?',
      ch: [
        ['Very little; ATC only separates IFR traffic.', 'ATC gives VFR aircraft in difficulty a great deal of help.'],
        ['Taking control of the airplane remotely.', 'No such service exists.'],
        ['Vectors to the nearest suitable airport, information such as weather and runways, and alerting rescue services.', 'The AIM describes radar help for VFR aircraft in difficulty and how to obtain emergency assistance.'],
      ], ans: 2,
      refs: [['AIM', '6-2-1'], ['AIM', '6-3-2']],
    },
    {
      id: 'PJR-EMER-15', obj: 'PA.IX.B.R6', also: ['PA.IX.B.R3', 'PA.III.A.R2'], phase: 'enroute', env: 'clear',
      stem: 'After an engine failure at 2,500 feet, you have set up the glide and picked a field. You’re tempted to spend the next minute on the radio. What is the right priority?',
      ch: [
        ['Fly the approach to your field first; make a brief mayday call and squawk 7700 only if time allows.', 'The AFH: positive control during the final part of the approach has priority over everything else.'],
        ['Talk to ATC first; the landing can wait.', 'The landing can’t wait; the ground is coming either way.'],
        ['Troubleshoot the engine for the whole descent.', 'Troubleshooting has its place, but not at the expense of the approach.'],
      ], ans: 0,
      refs: [['AFH', 18], ['AIM', '6-2-2']],
    },
    {
      id: 'PJR-EMER-16', obj: 'PA.I.H.R3', also: ['PA.I.H.K1d', 'PA.VI.D.R4'], phase: 'general', env: 'clear',
      stem: 'If you ever fly into cloud by accident and lose sight of the ground, what does the AFH say is the most important concern?',
      ch: [
        ['Make a steep turn back right away.', 'A steep turn with no outside reference is how disorientation begins.'],
        ['Keep the wings level by reference to the instruments, and make any turns gentle, no more than about 10° of bank.', 'The AFH: the most important concern, "in fact the only concern at this point—is to keep the wings level."'],
        ['Descend quickly to find the ground.', 'A fast descent in cloud risks hitting terrain and losing control.'],
      ], ans: 1,
      refs: [['AFH', 18, 'Inadvertent VFR Flight Into IMC']],
    },
    {
      id: 'PJR-EMER-17', obj: 'PA.IX.B.K5', also: ['PA.IX.D.R1'], phase: 'general', env: 'clear',
      stem: 'What does a properly registered 406 MHz ELT add after an accident?',
      ch: [
        ['Satellites can decode the owner’s information from it and pass it to the right rescue center.', 'The AIM describes this for registered 406 MHz ELTs; keep the registration current.'],
        ['It makes a flight plan unnecessary.', 'A flight plan still starts a search if you are overdue, even if the ELT fails.'],
        ['It works only if you activate it by hand.', 'ELTs are built to activate automatically on impact.'],
      ], ans: 0,
      refs: [['AIM', '6-2-4']],
    },
    {
      id: 'PJR-EMER-18', obj: 'PA.IX.D.R1', also: ['PA.IX.B.K5', 'PA.I.D.R3'], phase: 'preflight', env: 'clear',
      stem: 'You will cross a long stretch of uninhabited hills. Which preparation most improves your chances if you are forced down?',
      ch: [
        ['None; modern airplanes rarely have engine failures.', 'Rare is not never, and help is far away here.'],
        ['File a VFR flight plan and carry survival equipment suited to the terrain and climate, enough for 48 to 72 hours.', 'The AIM recommends both. With a VFR flight plan, a search starts if you have not closed it within 30 minutes of your estimated arrival; without one, nobody may know you are missing.'],
        ['Fly lower so you can be seen from the roads.', 'There are no roads, and lower means fewer landing options.'],
      ], ans: 1,
      refs: [['AIM', '6-2-6'], ['ACS', 'PA.IX.D.R1']],
    },
  ],
};
