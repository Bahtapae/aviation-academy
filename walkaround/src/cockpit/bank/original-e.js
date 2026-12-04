// Original FAA-aligned practice questions, part E: added in the December 2026 audit to close coverage gaps
// (assessing risk, changing personal minimums, fatigue and stress, task saturation, situational awareness,
// when each decision tool helps, automation, and ways to reduce a risk). Wording is ours. Every answer was checked
// against the cited page of the FAA source on December 4, 2026. Refs: [document, chapter, section or null, page].
export default {
  TOOL: [
    {
      id: 'PJR-TOOL-16', obj: 'PA.I.H.K4', also: ['PA.I.D.R3'], phase: 'preflight', env: 'clear',
      stem: 'You rate one hazard on tomorrow’s flight as likely to happen “occasionally” and “critical” in severity. On the Risk Management Handbook’s matrix that is a serious risk. What does the handbook say that means?',
      ch: [
        ['Go as planned. Only a risk rated “high” stops a flight.', 'The handbook treats high and serious the same way: both mean no-go as things stand.'],
        ['Treat it as a no-go unless you can first reduce the risk to medium or low.', 'High or serious means do not go until the risk has been brought down, for example by changing the time, the route or the load.'],
        ['Balance it against the low risks on the flight and go if the average is medium.', 'Risks do not average out. One serious risk is enough to need action.'],
      ], ans: 1,
      refs: [['RMH', 4, null, '4-1 to 4-2']],
    },
    {
      id: 'PJR-TOOL-17', obj: 'PA.I.H.K4', phase: 'general', env: 'clear',
      stem: 'Filling in a risk matrix, you can’t decide whether a hazard is “remote” or “occasional.” What does the Risk Management Handbook advise?',
      ch: [
        ['Use the more conservative rating.', 'When unsure, the handbook says to pick the more conservative value, which here is “occasional.”'],
        ['Use the lower rating, so the flight isn’t canceled for nothing.', 'That builds your hope into the assessment. The matrix is there to resist it.'],
        ['Leave that hazard out until you know more.', 'A hazard you leave out is a hazard you have accepted without looking at it.'],
      ], ans: 0,
      refs: [['RMH', 4, null, '4-2']],
    },
    {
      id: 'PJR-TOOL-18', obj: 'PA.I.H.K4', phase: 'general', env: 'clear',
      stem: 'The 5P check (Plan, Plane, Pilot, Passengers, Programming) is meant to be repeated. At which points of a VFR flight does the PHAK place it?',
      ch: [
        ['Once, during preflight planning.', 'Preflight is only the first of the decision points.'],
        ['Only when something has gone wrong.', 'The point of scheduled checks is to notice a change before it becomes a problem.'],
        ['Preflight, before takeoff, hourly or at the midpoint, before descent, and just before entering the traffic pattern.', 'These are the PHAK’s decision points. Each is a moment when you still have good options.'],
      ], ans: 2,
      refs: [['PHAK', 2, null, '2-13']],
    },
    {
      id: 'PJR-TOOL-19', obj: 'PA.I.H.K4', also: ['PA.IX.C.R1'], phase: 'enroute', env: 'clear',
      stem: 'In cruise you notice the oil temperature slowly rising. Nothing else is wrong yet. Which tool is built for working through a change like this, one step at a time?',
      ch: [
        ['IMSAFE', 'IMSAFE checks the pilot’s own fitness, mostly before the flight.'],
        ['DECIDE: detect the change, estimate the need to react, choose an outcome, identify actions, do them, evaluate the result.', 'DECIDE starts when you detect that something has changed and ends by checking whether your action worked.'],
        ['PAVE', 'PAVE sorts hazards into four groups when you plan. It doesn’t walk you through a response.'],
      ], ans: 1,
      refs: [['PHAK', 2, null, '2-18']],
    },
    {
      id: 'PJR-TOOL-20', obj: 'PA.I.D.R3', also: ['PA.I.C.R1a'], phase: 'preflight', env: 'clear',
      stem: 'The forecast puts a band of low ceilings across the middle of your route this afternoon. Which list matches the Risk Management Handbook’s ways to reduce a risk from the environment?',
      ch: [
        ['Go around the hazard, go above or below it, change the departure time or date, or cancel.', 'These are the handbook’s four options. Going over or under only counts if it is safe and legal for you and the airplane.'],
        ['Fly faster, fly lower, or ask ATC to approve the route.', 'None of these removes the low ceilings, and ATC does not approve VFR weather decisions.'],
        ['Accept it; weather can’t be mitigated, only endured.', 'You can’t change the weather, but you can change where and when you meet it.'],
      ], ans: 0,
      refs: [['RMH', 5, null, '5-2']],
    },
    {
      id: 'PJR-TOOL-21', obj: 'PA.I.D.R3', also: ['PA.I.C.R1a', 'PA.I.D.R6'], phase: 'preflight', env: 'clear',
      stem: 'For a flight that leaves the vicinity of the airport, 14 CFR 91.103 lists what the pilot in command must become familiar with. Besides weather reports and forecasts and fuel requirements, which item is on that list?',
      ch: [
        ['The names of the controllers on duty.', 'Nothing in 91.103 asks for that.'],
        ['Alternatives available if the planned flight cannot be completed.', 'The regulation names alternatives, along with any known traffic delays. Having a plan B is a legal requirement, not only good practice.'],
        ['Every instrument approach at the destination.', 'That is not required for a VFR flight.'],
      ], ans: 1,
      refs: [['CFR', '91.103(a)']],
    },
  ],
  MIN: [
    {
      id: 'PJR-MIN-10', obj: 'PA.I.C.R1b', phase: 'general', env: 'clear',
      stem: 'After a year of steady flying you think your personal minimums could be relaxed a little. How does the Risk Management Handbook say to do it?',
      ch: [
        ['On the morning of a trip, when you can see how close the weather is to your numbers.', 'That is changing a minimum to complete a specific flight, which the handbook says not to do.'],
        ['On the ground with time to think, one item at a time, and with training or an instructor’s advice before a big change.', 'The handbook says to adjust when you are not under pressure to fly, to change one variable at a time, and to seek training first for a significant change.'],
        ['Lower all of them together after any flight that went well.', 'One good flight is thin evidence, and changing everything at once hides which change mattered.'],
      ], ans: 1,
      refs: [['RMH', 2, null, '2-5']],
    },
    {
      id: 'PJR-MIN-11', obj: 'PA.I.C.R1b', also: ['PA.I.H.R1'], phase: 'preflight', env: 'clear',
      stem: 'Your written minimums are a 3,000-foot ceiling and 5 miles visibility. Today you are short on sleep. Using the Risk Management Handbook’s sample adjustment for a pilot who is not at their best, what are today’s minimums?',
      ch: [
        ['Ceiling 2,500 feet and visibility 4½ miles.', 'That moves the wrong way. A tired pilot needs more margin, not less.'],
        ['The same: 3,000 feet and 5 miles.', 'Minimums are written for you on a normal day. Fatigue is one of the reasons the handbook gives for raising them.'],
        ['At least 3,500 feet and 5½ miles.', 'The handbook’s sample adjustment adds at least 500 feet to the ceiling and at least half a mile to the visibility.'],
      ], ans: 2,
      refs: [['RMH', 2, null, '2-5']],
    },
  ],
  PRS: [
    {
      id: 'PJR-PRS-08', obj: 'PA.I.D.R4', phase: 'preflight', env: 'clear',
      stem: 'Friends plan to meet your VFR flight at the destination airport. Which arrangement does the Risk Management Handbook suggest to keep that from pushing your decisions?',
      ch: [
        ['They wait at the airport from your planned arrival time.', 'People standing at the fence are exactly the pressure you are trying to remove.'],
        ['They wait at home, and you let them know once you have landed.', 'The handbook suggests that those meeting a VFR flight wait at home and are notified after arrival, so nobody is waiting on your timing.'],
        ['You promise an arrival time and text them if you are running late.', 'A promised time is a deadline, and a deadline is an external pressure.'],
      ], ans: 1,
      refs: [['RMH', 5, null, '5-2']],
    },
    {
      id: 'PJR-PRS-09', obj: 'PA.I.D.R4', also: ['PA.I.C.R1a'], phase: 'general', env: 'clear',
      stem: 'The PHAK lists “scud running” among the operational pitfalls that catch pilots who are set on getting somewhere. What is it?',
      ch: [
        ['Flying low under lowering cloud to keep the ground in sight, pushing your own limits and the airplane’s.', 'The PHAK describes it as trying to keep visual contact with the terrain while trying to avoid hitting it.'],
        ['Flying a fast approach to beat a rain shower to the runway.', 'That is pressing, but it is not what the term means.'],
        ['Climbing through a hole in the clouds to fly on top.', 'That is a different trap, with its own risk of getting stuck above the clouds.'],
      ], ans: 0,
      refs: [['PHAK', 2, null, '2-22']],
    },
  ],
  FIT: [
    {
      id: 'PJR-FIT-22', obj: 'PA.I.H.K1h', also: ['PA.I.H.R1'], phase: 'general', env: 'clear',
      stem: 'After three weeks of short nights you sleep in once and feel better. What does the AIM say about chronic fatigue?',
      ch: [
        ['One long sleep clears it.', 'That works for acute fatigue, the ordinary tiredness after a long day.'],
        ['It builds up when there is not enough recovery between bouts of ordinary tiredness, and it takes a prolonged rest to recover.', 'This is the AIM’s distinction: acute fatigue is cured by rest and sleep; chronic fatigue needs a long period of rest.'],
        ['It only affects pilots who fly for a living.', 'Work, family and travel can cause it in anyone.'],
      ], ans: 1,
      refs: [['AIM', '8-1-1']],
    },
    {
      id: 'PJR-FIT-23', obj: 'PA.I.H.K1l', phase: 'preflight', env: 'clear',
      stem: 'Yesterday’s scuba dive needed decompression stops on the way up. You plan to fly home at 5,500 feet. How long does the AIM recommend waiting after that dive?',
      ch: [
        ['At least 12 hours.', 'Twelve hours is for dives with no decompression stops, for flights up to 8,000 feet.'],
        ['At least 24 hours.', 'After a dive that needed decompression stops, the AIM recommends at least 24 hours before flying, even below 8,000 feet. The same 24 hours applies to any dive if you will fly above 8,000 feet.'],
        ['No wait is needed below 8,000 feet.', 'The waiting times apply below 8,000 feet too.'],
      ], ans: 1,
      refs: [['AIM', '8-1-2']],
    },
    {
      id: 'PJR-FIT-24', obj: 'PA.I.H.K1g', also: ['PA.I.H.R3'], phase: 'general', env: 'clear',
      stem: 'A late start, a radio that needed resetting, and an impatient passenger: three small problems before you have even taxied. What does the PHAK say about stress like this?',
      ch: [
        ['Each one wears off before the next arrives, so they don’t add up.', 'The PHAK says the effects of stress are cumulative.'],
        ['More stress always sharpens performance.', 'A little does. Past a peak, performance falls off quickly.'],
        ['It adds up, and once it passes what you can cope with, performance drops fast. Slow down and take one thing at a time.', 'Stress is cumulative, and performance falls rapidly once it exceeds your ability to cope.'],
      ], ans: 2,
      refs: [['PHAK', 2, null, '2-21']],
    },
  ],
  WORK: [
    {
      id: 'PJR-WORK-15', obj: 'PA.I.H.R3', phase: 'arrival', env: 'clear',
      stem: 'Joining a busy traffic pattern, you have a radio call to make, a checklist half done, traffic you haven’t found, and a GPS alert sounding. You are doing more and achieving less. What does the PHAK say to do when the work exceeds what you can handle?',
      ch: [
        ['Work faster until you catch up.', 'Working harder is the first reaction to overload, and it is when errors multiply.'],
        ['Stop, think, slow down, and prioritize.', 'This is the PHAK’s wording. Flying the airplane and finding the traffic come first; the GPS alert can wait.'],
        ['Silence the GPS alert first, since it is the most annoying.', 'The loudest task is rarely the most important one.'],
      ], ans: 1,
      refs: [['PHAK', 2, null, '2-24']],
    },
    {
      id: 'PJR-WORK-16', obj: 'PA.II.B.R3', also: ['PA.I.H.R3'], phase: 'departure', env: 'clear',
      stem: 'The PHAK suggests briefing passengers on a “sterile flight deck,” with no conversation that isn’t needed for the flight. For which part of a departure?',
      ch: [
        ['From the time of departure until the first intermediate altitude.', 'That is the busy stretch the PHAK names. A briefing before engine start means you won’t have to ask for quiet in the middle of it.'],
        ['Only while the engine is being started.', 'Engine start is not the high-workload part.'],
        ['For the whole flight, from chocks to chocks.', 'Cruise is the time for conversation, and for catching up on tasks.'],
      ], ans: 0,
      refs: [['PHAK', 2, null, '2-25']],
    },
    {
      id: 'PJR-WORK-17', obj: 'PA.I.H.R3', also: ['PA.I.H.K4'], phase: 'general', env: 'clear',
      stem: 'What does the PHAK mean by situational awareness?',
      ch: [
        ['Knowing your GPS position at all times.', 'Position is one piece. You can know exactly where you are and still miss the weather, the fuel or the traffic.'],
        ['Keeping your eyes outside the cockpit.', 'Looking outside matters, but awareness also covers the airplane, yourself and the plan.'],
        ['An accurate perception and understanding of everything that affects the safety of the flight: the pilot, the airplane, the environment and the kind of flight it is.', 'The PHAK defines it as accurate perception and understanding of all the factors and conditions within the fundamental risk elements, before, during and after the flight.'],
      ], ans: 2,
      refs: [['PHAK', 2, 'Situational Awareness', '2-23']],
    },
  ],
  AUTO: [
    {
      id: 'PJR-AUTO-08', obj: 'PA.I.G.R3', phase: 'enroute', env: 'clear',
      stem: 'With the autopilot following the GPS, the airplane begins a turn you did not expect. What does the Risk Management Handbook identify as one of the most common errors at a moment like this?',
      ch: [
        ['Failing to drop to a lower level of automation. Take the simplest mode you understand, or hand-fly, and sort out the programming afterward.', 'The handbook says to move to a lower level when the automation does not do what you expect, and that failing to do so is among the most common errors.'],
        ['Turning the autopilot off too early.', 'Taking control when you don’t understand what it is doing is the right move, not an error.'],
        ['Looking outside instead of at the screen.', 'Looking outside is part of flying the airplane first.'],
      ], ans: 0,
      refs: [['RMH', 7, null, '7-2']],
    },
  ],
};
