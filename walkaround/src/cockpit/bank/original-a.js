// Original FAA-aligned practice questions, part A: personal minimums, hazardous attitudes, external pressure,
// fitness and impairment. Wording is ours. Each question cites the FAA material that supports its answer.
// Format: ch = [[choice, why], …] in display order; ans = index of the best answer.

export default {
  MIN: [
    {
      id: 'PJR-MIN-01', obj: 'PA.I.C.R1b', also: ['PA.I.D.R1'], phase: 'general', env: 'clear',
      stem: 'What is a personal weather minimum?',
      ch: [
        ['The VFR visibility and cloud-clearance values in 14 CFR 91.155.', 'Those are the legal floor for every pilot. Personal minimums sit above them and fit your own experience.'],
        ['A limit you set for yourself in advance, usually above the legal minimum, based on your experience and recent flying.', 'This is what the Risk Management Handbook means: your own numbers, chosen on the ground before any pressure to fly.'],
        ['A limit your instructor sets that no longer applies once you hold a certificate.', 'Solo limits are a starting point, but personal minimums stay with you and change only when you deliberately revise them.'],
      ], ans: 1,
      refs: [['RMH', 2], ['CFR', '91.155']],
    },
    {
      id: 'PJR-MIN-02', obj: 'PA.I.C.R1b', also: ['PA.I.D.R4'], phase: 'preflight', env: 'clear',
      stem: 'Your personal minimum ceiling is 3,000 feet. On Saturday morning, with friends already waiting at the airport, the ceiling is 2,600 feet and forecast to lift by noon. What fits the Risk Management Handbook’s advice?',
      ch: [
        ['Lower your minimum to 2,500 feet just for today, since the forecast is improving.', 'The handbook says the time to consider adjustments "is not while under pressure to fly."'],
        ['Take off and turn back if it gets any worse.', 'That uses a turn-back plan to excuse starting below your own limit.'],
        ['Wait until the ceiling meets your minimum. If you think the minimum is too strict, review it later on the ground, ideally with an instructor.', 'You keep the standard you set calmly, and you change it only away from the pressure of the day.'],
      ], ans: 2,
      refs: [['RMH', 2]],
    },
    {
      id: 'PJR-MIN-03', obj: 'PA.I.C.R1b', also: ['PA.I.D.R1', 'PA.I.H.K1h'], phase: 'preflight', env: 'clear',
      stem: 'You slept badly, and today’s destination is an airport you have never visited. The weather is above your usual minimums, but only just. What does the personal-minimums method suggest?',
      ch: [
        ['Raise your minimums for today, which here means waiting or changing the plan.', 'The handbook’s step "Adjust for specific conditions" adds margin when you are not at your best or the flight is less familiar.'],
        ['Fly as planned; your minimums already include a margin.', 'Your baseline minimums assume a normal day. Fatigue and an unfamiliar airport both use up margin.'],
        ['Lower your minimums a little; a new airport keeps you alert.', 'Unfamiliar places add workload; they never justify less margin.'],
      ], ans: 0,
      refs: [['RMH', 2]],
    },
    {
      id: 'PJR-MIN-04', obj: 'PA.I.A.R1', also: ['PA.IV.B.R1', 'PA.IV.B.R2'], phase: 'preflight', env: 'clear',
      stem: 'You made three landings last month, so you are current to carry passengers. You haven’t landed in a crosswind stronger than 5 knots in over a year. Today’s crosswind is 14 knots. What is the soundest plan?',
      ch: [
        ['Go; being current means you are proficient.', 'Currency is a legal recency rule. It says nothing about whether you can handle today’s wind.'],
        ['Take your passengers and plan a faster approach to handle the wind.', 'Changing technique for the first time with passengers aboard stacks a new risk on an old gap.'],
        ['Fly with an instructor first, or wait for lighter wind, before taking passengers.', 'This closes the gap between being current and being proficient before anyone else depends on it.'],
      ], ans: 2,
      refs: [['CFR', '61.57(a)'], ['RMH', 2]],
    },
    {
      id: 'PJR-MIN-05', obj: 'PA.I.A.R1', also: ['PA.I.A.K1'], phase: 'preflight', env: 'clear',
      stem: 'You haven’t flown for five months. Your flight review is still valid. Tomorrow you want to fly your sister to lunch at an airport 60 NM away. What is the best plan?',
      ch: [
        ['Go; a valid flight review covers you.', 'A flight review is not enough. To carry a passenger you also need three takeoffs and landings in the last 90 days (61.57(a)).'],
        ['Fly with an instructor or practice solo first, including the skills this trip needs, and take her once you feel sharp again.', 'This makes you legal and proficient: navigation, radios and emergencies fade after months away, not just landings.'],
        ['Do three takeoffs and landings in the morning, then go.', 'This makes you legal, but five months away erodes more than landings.'],
      ], ans: 1,
      refs: [['CFR', '61.57(a)'], ['CFR', '61.56'], ['RMH', 2]],
    },
    {
      id: 'PJR-MIN-06', obj: 'PA.I.A.R2', also: ['PA.I.G.R3'], phase: 'preflight', env: 'clear',
      stem: 'You have only flown 172s with round-dial instruments. The club offers you a 172 with a glass cockpit for a cross-country tomorrow. What should you do?',
      ch: [
        ['Take it; the screens show the same information as the dials.', 'The layout, the modes and the failure behavior are all different. The PHAK warns that risk grows when pilots believe the equipment makes up for missing skill.'],
        ['Take it, and learn the screens in cruise when the workload is low.', 'Learning the equipment in flight pulls your eyes and attention inside the airplane.'],
        ['Get a checkout on that panel and fly it locally before using it on a cross-country.', 'This is the ACS risk of an unfamiliar flight display, handled on the ground and close to home.'],
      ], ans: 2,
      refs: [['PHAK', 2, 'Automation'], ['RMH', 7]],
    },
    {
      id: 'PJR-MIN-07', obj: 'PA.I.C.R1b', also: ['PA.I.H.K4'], phase: 'general', env: 'clear',
      stem: 'Why write your personal minimums down before you need them?',
      ch: [
        ['Because the FAA requires a written copy on board.', 'No regulation requires it. It is a decision tool, not a document.'],
        ['So the go/no-go decision is made against a fixed standard instead of being renegotiated under pressure on the day.', 'The handbook’s last step is "Stick to the plan." Writing it down makes that easier.'],
        ['So you can show passengers why a flight was canceled.', 'That can help, but it is not the point.'],
      ], ans: 1,
      refs: [['RMH', 2]],
    },
    {
      id: 'PJR-MIN-08', obj: 'PA.I.C.R1b', also: ['PA.VI.C.R3', 'PA.I.C.R1a'], phase: 'enroute', env: 'clear',
      stem: 'En route, the ceiling ahead has dropped below your personal minimum but is still above the legal VFR minimum. What should your minimum mean now?',
      ch: [
        ['It is your signal to act now: turn back or divert while you still have room.', 'A minimum is only useful if it triggers the decision before the margin is gone.'],
        ['Nothing, until the weather drops below the legal minimum.', 'By then the margin your minimum was protecting is already used up.'],
        ['It means you should descend so you stay well below the clouds.', 'Descending under lowering clouds is "scud running," one of the PHAK’s operational pitfalls.'],
      ], ans: 0,
      refs: [['RMH', 2], ['PHAK', 2]],
    },
    {
      id: 'PJR-MIN-09', obj: 'PA.I.F.R2', also: ['PA.IV.B.R1'], phase: 'preflight', env: 'clear',
      stem: 'The Cessna’s handbook lists a maximum demonstrated crosswind velocity of 15 knots. What does that number tell you?',
      ch: [
        ['The strongest crosswind in which a landing is legal.', 'No regulation sets a crosswind limit for your flight. The number comes from testing the airplane.'],
        ['A crosswind below which a landing is always safe.', 'Gusts, runway condition and your own skill all matter. A smaller crosswind can still be beyond you today.'],
        ['The crosswind in which the airplane was shown in certification testing to be controllable without exceptional skill. Your own limit may be lower.', 'The AFH tells pilots to know each airplane’s crosswind capability and to avoid winds beyond it; your personal limit comes from your experience.'],
      ], ans: 2,
      refs: [['AFH', 9, 'Maximum Safe Crosswind Velocities']],
    },
  ],

  ATT: [
    {
      id: 'PJR-ATT-01', obj: 'PA.I.H.R2', also: ['PA.I.C.K1'], phase: 'preflight', env: 'clear',
      stem: 'Your flight school requires a weather briefing before every cross-country. You skip it, thinking, “Those rules are for students. Nobody needs to tell me what to do.” Which hazardous attitude is this?',
      ch: [
        ['Macho', 'Macho is about proving yourself by taking chances.'],
        ['Anti-authority', '"Don’t tell me." Its antidote: "Follow the rules. They are usually right."'],
        ['Impulsivity', 'Impulsivity is acting fast without thinking, not resenting rules.'],
      ], ans: 1,
      refs: [['PHAK', 2, 'Hazardous Attitudes and Antidotes']],
    },
    {
      id: 'PJR-ATT-02', obj: 'PA.I.H.R2', also: ['PA.III.A.R1'], phase: 'preflight', env: 'clear',
      stem: 'The tower clears you for takeoff while you are halfway through the before-takeoff checklist. You feel a strong urge to just go. Which antidote fits that urge?',
      ch: [
        ['“Taking chances is foolish.”', 'That is the antidote to macho.'],
        ['“It could happen to me.”', 'That is the antidote to invulnerability.'],
        ['“Not so fast. Think first.”', 'The urge to act right now is impulsivity. You can finish the checklist, or tell the tower you need a moment.'],
      ], ans: 2,
      refs: [['PHAK', 2, 'Hazardous Attitudes and Antidotes']],
    },
    {
      id: 'PJR-ATT-03', obj: 'PA.I.H.R2', also: ['PA.VI.C.R3'], phase: 'enroute', env: 'clear',
      stem: 'Ten miles from home the visibility drops in haze. You think, “Whatever I do now won’t change much, so I’ll just keep going.” Which antidote should you say to yourself?',
      ch: [
        ['“I’m not helpless. I can make a difference.”', 'This answers resignation ("What’s the use?"). You still have choices: turn, climb, divert or ask for help.'],
        ['“Follow the rules. They are usually right.”', 'That is the antidote to anti-authority.'],
        ['“Not so fast. Think first.”', 'That is the antidote to impulsivity.'],
      ], ans: 0,
      refs: [['PHAK', 2, 'Hazardous Attitudes and Antidotes']],
    },
    {
      id: 'PJR-ATT-04', obj: 'PA.I.H.R2', also: ['PA.IV.B.R1'], phase: 'arrival', env: 'clear',
      stem: 'A friend on the ramp bets you can’t land and stop before the first taxiway. You think, “Watch this.” Which attitude is it, and what is its antidote?',
      ch: [
        ['Invulnerability; “It could happen to me.”', 'Invulnerability is believing accidents happen to others.'],
        ['Macho; “Taking chances is foolish.”', 'Taking a risk to impress someone is the macho attitude.'],
        ['Anti-authority; “Follow the rules. They are usually right.”', 'No rule is being resented here.'],
      ], ans: 1,
      refs: [['PHAK', 2, 'Hazardous Attitudes and Antidotes']],
    },
    {
      id: 'PJR-ATT-05', obj: 'PA.I.H.R2', also: [], phase: 'general', env: 'clear',
      stem: 'Reading an NTSB report about a pilot who flew into cloud, you think, “That pilot must have been careless. That won’t happen to me.” Which hazardous attitude is this?',
      ch: [
        ['Resignation', 'Resignation is feeling you can’t make a difference.'],
        ['Macho', 'Macho is taking chances to prove yourself.'],
        ['Invulnerability', '"It won’t happen to me." Its antidote is "It could happen to me."'],
      ], ans: 2,
      refs: [['PHAK', 2, 'Hazardous Attitudes and Antidotes']],
    },
    {
      id: 'PJR-ATT-06', obj: 'PA.I.H.R2', also: ['PA.I.H.K4'], phase: 'enroute', env: 'clear',
      stem: 'In flight, you catch yourself thinking a hazardous thought. What does the PHAK say to do?',
      ch: [
        ['Push the thought away and keep flying the plan.', 'Ignoring it lets the attitude keep shaping your decisions.'],
        ['Label the thought as hazardous, then say its antidote to yourself.', 'Naming the thought and answering it with the antidote is the PHAK’s method; memorizing the antidotes makes it automatic.'],
        ['Ask your passengers whether they agree with your thinking.', 'Passengers can help, but they don’t replace recognizing and correcting your own thinking.'],
      ], ans: 1,
      refs: [['PHAK', 2, 'Hazardous Attitudes and Antidotes']],
    },
    {
      id: 'PJR-ATT-07', obj: 'PA.I.H.R2', also: ['PA.I.D.R4'], phase: 'preflight', env: 'clear',
      stem: 'Your passengers want to leave an hour earlier than planned, before you’ve finished planning. You don’t like it, but you think, “They’ve made up their minds, so what’s the use?” and agree. What is going on?',
      ch: [
        ['Resignation. The PHAK notes these pilots may go along with unreasonable requests just to be a “nice guy.”', 'Recognize it, then say "I’m not helpless. I can make a difference" and finish your planning.'],
        ['Impulsivity, because you are rushing.', 'Rushing is the result here; the thought driving it is "what’s the use."'],
        ['Nothing hazardous; keeping passengers happy is part of being pilot in command.', 'Being pilot in command means you set the departure time when safety needs it.'],
      ], ans: 0,
      refs: [['PHAK', 2, 'Hazardous Attitudes and Antidotes']],
    },
    {
      id: 'PJR-ATT-08', obj: 'PA.I.H.R2', also: ['PA.IX.C.R4', 'PA.IX.C.R1'], phase: 'enroute', env: 'clear',
      stem: 'The engine starts running rough in cruise. Without pausing, you begin changing the mixture, the fuel selector and the magnetos all at once. What is the main problem?',
      ch: [
        ['Macho: you are trying to prove you can fix it.', 'The issue is how you are acting, not a wish to impress.'],
        ['There is none; speed matters most in an emergency.', 'Speed without a sequence can turn a rough engine into a dead one, and changing three things at once hides which one helped.'],
        ['Impulsivity: you are acting before identifying the problem. Fly the airplane, then work the checklist one step at a time.', 'Keep control first, then work the checklist in order.'],
      ], ans: 2,
      refs: [['PHAK', 2, 'Hazardous Attitudes and Antidotes'], ['AFH', 18, 'Psychological Hazards']],
    },
    {
      id: 'PJR-ATT-09', obj: 'PA.I.H.R2', also: ['PA.I.C.R2b'], phase: 'preflight', env: 'clear',
      stem: 'The briefer tells you “VFR flight not recommended” for your route. You think, “Briefers always say that to cover themselves.” Which is the honest assessment?',
      ch: [
        ['The phrase legally prohibits the flight, so you can’t go.', 'The AIM calls it "advisory in nature." It doesn’t prohibit the flight.'],
        ['The phrase only applies to IFR pilots, so you can ignore it.', 'It is specifically for VFR flight.'],
        ['The decision is yours, but brushing the warning off without looking at the weather yourself is the anti-authority attitude.', 'Look at why the briefer said it and compare that with your minimums before you decide.'],
      ], ans: 2,
      refs: [['AIM', '7-1-5'], ['PHAK', 2, 'Hazardous Attitudes and Antidotes']],
    },
  ],

  PRS: [
    {
      id: 'PJR-PRS-01', obj: 'PA.I.D.R4', also: ['PA.I.H.K4'], phase: 'general', env: 'clear',
      stem: 'In the PAVE checklist, which of these is an External pressure?',
      ch: [
        ['A gusty 15-knot crosswind at the destination', 'That is part of the enVironment.'],
        ['A promise to have the rental back by 5 p.m. for the next renter', 'Deadlines and promises push you to go or continue. That is the E in PAVE.'],
        ['An inoperative landing light', 'That belongs under Aircraft.'],
      ], ans: 1,
      refs: [['RMH', 3], ['PHAK', 2]],
    },
    {
      id: 'PJR-PRS-02', obj: 'PA.I.D.R4', also: [], phase: 'preflight', env: 'clear',
      stem: 'You’ve agreed to fly two friends to a wedding on Saturday afternoon. What best reduces external pressure before the day?',
      ch: [
        ['Promise them you’ll get them there, so they don’t worry.', 'A promise turns their schedule into your pressure.'],
        ['Plan to leave at the last possible moment so the forecast is as fresh as possible.', 'Leaving no slack makes any delay feel like a reason to push on.'],
        ['Tell them now that the flight may be delayed or canceled for weather, and agree on a backup, such as driving or leaving a day early.', 'The Risk Management Handbook’s fix for external pressure is a ready alternative, set up before the day.'],
      ], ans: 2,
      refs: [['RMH', 5]],
    },
    {
      id: 'PJR-PRS-03', obj: 'PA.I.D.R4', also: ['PA.VI.C.R3', 'PA.I.C.R1a'], phase: 'enroute', env: 'clear',
      stem: 'Flying home on Sunday evening, you must be at work on Monday morning. The weather ahead is worse than forecast and getting lower. What is the best decision?',
      ch: [
        ['Land at a nearby airport and finish the trip tomorrow, even if it means calling work.', 'The handbook warns that pilots under external pressure "sometimes fail to consider" the other hazards. Landing removes the pressure.'],
        ['Press on; you can always turn back if it gets bad.', 'Turning back gets harder the further you go into worsening weather.'],
        ['Fly lower to stay under the clouds and keep moving.', 'This is scud running, a classic pitfall.'],
      ], ans: 0,
      refs: [['RMH', 3], ['PHAK', 2]],
    },
    {
      id: 'PJR-PRS-04', obj: 'PA.I.D.R4', also: ['PA.I.A.K1'], phase: 'preflight', env: 'clear',
      stem: 'A friend offers to pay the whole rental cost if you fly her to a business meeting. You hold a private pilot certificate. What is true?',
      ch: [
        ['You can accept as long as you make no profit.', 'The rule is about shares of the cost, not about profit.'],
        ['You can accept if you don’t log the flight.', 'Logging has nothing to do with it.'],
        ['You may not pay less than your pro rata share of the operating expenses, so she can’t pay it all. The deal would also add pressure to go.', '14 CFR 61.113(c) limits the shared costs to fuel, oil, airport expenses and rental fees, and requires the pilot to pay at least a pro rata share.'],
      ], ans: 2,
      refs: [['CFR', '61.113(c)']],
    },
    {
      id: 'PJR-PRS-05', obj: 'PA.I.D.R4', also: [], phase: 'preflight', env: 'clear',
      stem: 'Your manager asks you to fly to a client meeting in the club’s 172. The forecast for the return is marginal. Which approach handles the business pressure best?',
      ch: [
        ['Make the same go/no-go check you would for a personal flight, and agree on a backup, such as driving or joining by video, if the weather says no.', 'The handbook treats business flights as needing the same discipline, plus an agreed way out.'],
        ['Agree to fly, since turning down your manager could hurt your career.', 'That lets the pressure make the decision.'],
        ['Fly out, and decide about the return when you’re ready to leave.', 'You will decide the return with a meeting just ended and people waiting, the worst time to decide.'],
      ], ans: 0,
      refs: [['RMH', 5]],
    },
    {
      id: 'PJR-PRS-06', obj: 'PA.I.D.R4', also: ['PA.VI.C.R3', 'PA.I.C.R1a'], phase: 'enroute', env: 'clear',
      stem: 'You’ve flown two hours of a two-and-a-half-hour trip. The destination now reports thunderstorms moving in at about your arrival time. You think, “I’ve come this far.” What should you do?',
      ch: [
        ['Continue; two hours of flying shouldn’t go to waste.', 'The time already spent doesn’t change the risk ahead.'],
        ['Divert now to an airport clear of the storms, and continue once they have passed.', 'This is the "get-there-itis" trap; the AIM says not to land in the face of an approaching thunderstorm.'],
        ['Speed up and try to land before the storms arrive.', 'Racing a storm to the runway puts you in the gust front and wind shear that arrive ahead of it.'],
      ], ans: 1,
      refs: [['AIM', '7-1-27'], ['PHAK', 2]],
    },
    {
      id: 'PJR-PRS-07', obj: 'PA.I.D.R4', also: ['PA.I.B.R1', 'PA.I.G.R1'], phase: 'preflight', env: 'clear',
      stem: 'On the run-up, the right magneto drop is larger than the handbook allows. The line person says, “They all do that. You’ll be fine.” Your passengers are waiting. What now?',
      ch: [
        ['Go; with two magnetos the engine will still run on one.', 'You would be taking off with a known fault and no backup ignition.'],
        ['Taxi back and have it checked; the handbook limit decides, not the reassurance.', 'The pilot in command decides whether the airplane is in condition for safe flight (91.7(b)).'],
        ['Take off and see whether it smooths out in the climb.', 'Testing a fault in the climb leaves no room if it gets worse.'],
      ], ans: 1,
      refs: [['CFR', '91.7(b)'], ['RMH', 3]],
    },
  ],

  FIT: [
    {
      id: 'PJR-FIT-01', obj: 'PA.I.H.R1', also: ['PA.I.D.R1', 'PA.I.H.K4'], phase: 'preflight', env: 'clear',
      stem: 'The AIM’s personal checklist, often remembered as IMSAFE, has you check six things about yourself before flying. Which list is it?',
      ch: [
        ['Instruments, Mixture, Switches, Altimeter, Fuel, Engine', 'Those are airplane items, not pilot items.'],
        ['Illness, Maintenance, Sleep, Altitude, Fuel, Equipment', 'This mixes pilot and airplane items.'],
        ['Illness, Medication, Stress, Alcohol, Fatigue, Emotion', 'This is the AIM’s list.'],
      ], ans: 2,
      refs: [['AIM', '8-1-1'], ['PHAK', 2]],
    },
    {
      id: 'PJR-FIT-02', obj: 'PA.I.H.K2', also: ['PA.I.H.K3'], phase: 'preflight', env: 'clear',
      stem: 'You had three beers at a party that ended at 10 p.m. You plan to depart at 7 a.m. What is the best way to think about it?',
      ch: [
        ['Nine hours is more than eight, so you’re fine.', 'Eight hours is only one of the rule’s tests, and only the legal floor.'],
        ['Eight hours is only the legal floor. The AIM recommends 12 to 24 hours, and you may not fly under the influence or at 0.04 or above.', '91.17 sets the law; the AIM explains why to allow much more time.'],
        ['Coffee and a big breakfast will clear it, so eat first.', 'Neither speeds up how your body clears alcohol.'],
      ], ans: 1,
      refs: [['CFR', '91.17(a)'], ['AIM', '8-1-1']],
    },
    {
      id: 'PJR-FIT-03', obj: 'PA.I.H.K3', also: ['PA.I.H.R1'], phase: 'preflight', env: 'clear',
      stem: 'You stopped drinking 14 hours ago but woke up with a headache and feel sluggish. What does the AIM say about hangovers?',
      ch: [
        ['A pilot can still be significantly impaired by a hangover for many hours, even after the alcohol is gone.', 'If you feel the hangover, you are not fit to fly.'],
        ['A hangover is uncomfortable but doesn’t affect flying.', 'The AIM says the opposite.'],
        ['After 12 hours any remaining effect is too small to matter.', 'No fixed number of hours guarantees you are fit.'],
      ], ans: 0,
      refs: [['AIM', '8-1-1']],
    },
    {
      id: 'PJR-FIT-04', obj: 'PA.I.H.K3', also: ['PA.I.H.K2'], phase: 'preflight', env: 'clear',
      stem: 'At breakfast you took an over-the-counter allergy pill labeled “may cause drowsiness.” You feel fine, and your flight is in an hour. What should you do?',
      ch: [
        ['Fly; you feel fine and it isn’t a prescription drug.', 'Over-the-counter drugs can degrade performance as much as prescribed ones.'],
        ['Fly, but drink extra coffee to counter the drowsiness.', 'Masking one drug with another doesn’t restore your judgment.'],
        ['Don’t fly while it can still affect you. The AIM’s safest rule is not to fly while taking any medication unless the FAA has approved it; an aviation medical examiner can tell you.', '91.17(a) also bars flying on any drug that affects your faculties contrary to safety.'],
      ], ans: 2,
      refs: [['AIM', '8-1-1'], ['CFR', '91.17(a)']],
    },
    {
      id: 'PJR-FIT-05', obj: 'PA.I.H.K1c', also: ['PA.I.H.R1'], phase: 'preflight', env: 'clear',
      stem: 'You have a head cold and blocked sinuses but feel well enough to fly. What is the specific risk?',
      ch: [
        ['None, as long as you stay below 10,000 feet.', 'Pressure changes on any descent can cause a block.'],
        ['You may not be able to equalize the pressure in your ears and sinuses, which can cause severe pain or injury on the way down.', 'The PHAK says sinus block "can be avoided by not flying with an upper respiratory infection."'],
        ['The cold may make you hyperventilate at altitude.', 'Hyperventilation comes from breathing too fast, often from anxiety.'],
      ], ans: 1,
      refs: [['PHAK', 17, 'Middle Ear and Sinus Problems'], ['AIM', '8-1-2']],
    },
    {
      id: 'PJR-FIT-06', obj: 'PA.I.H.K1h', also: ['PA.I.D.R1', 'PA.I.H.R1'], phase: 'preflight', env: 'clear',
      stem: 'You’ve just finished a 12-hour night shift and planned a local flight at 9 a.m. You feel wired, not tired. What is the right call?',
      ch: [
        ['Don’t fly; fatigue impairs judgment, and you may not notice it in yourself.', 'The AIM calls fatigue "one of the most treacherous hazards to flight safety."'],
        ['Go; feeling alert means you are rested enough.', 'Feeling wired after a night shift is not the same as being rested.'],
        ['Go, but keep it short and stay in the pattern.', 'The pattern is the busiest part of any flight.'],
      ], ans: 0,
      refs: [['AIM', '8-1-1'], ['PHAK', 17, 'Fatigue']],
    },
    {
      id: 'PJR-FIT-07', obj: 'PA.I.H.K1g', also: ['PA.I.H.R1'], phase: 'preflight', env: 'clear',
      stem: 'Work has been overwhelming all week, you’re sleeping badly, and your mind keeps drifting to deadlines. You’re scheduled to fly on Saturday. What does the AIM suggest?',
      ch: [
        ['Fly; flying is a good way to relieve stress.', 'Stress can impair you "in very subtle ways," so you may not see it.'],
        ['Fly, but only with an instructor watching.', 'An instructor helps, but the AIM’s advice is about your own fitness.'],
        ['Consider delaying until the difficulties are resolved, because everyday stress can impair performance in subtle ways.', 'The AIM recommends exactly this when difficulties are unusually heavy.'],
      ], ans: 2,
      refs: [['AIM', '8-1-1'], ['PHAK', 17, 'Stress']],
    },
    {
      id: 'PJR-FIT-08', obj: 'PA.I.H.R1', also: ['PA.I.H.K1g', 'PA.I.D.R4'], phase: 'preflight', env: 'clear',
      stem: 'You’ve just learned that a family member has died. You want to fly yourself 200 NM to be with family tonight. What is the safest choice?',
      ch: [
        ['Get there another way. The AIM names the death of a family member as an event that can make a pilot unable to fly safely.', 'Grief and urgency together are exactly the emotion the AIM warns about.'],
        ['Fly; it’s the fastest way to get there.', 'Urgency is an external pressure on top of the emotional one.'],
        ['Fly, but only in daylight.', 'Daylight doesn’t remove the emotional impairment.'],
      ], ans: 0,
      refs: [['AIM', '8-1-1']],
    },
    {
      id: 'PJR-FIT-09', obj: 'PA.I.H.K1a', also: ['PA.XI.A.R3'], phase: 'enroute', env: 'clear',
      stem: 'On a night cross-country at 9,500 feet, the panel lights look dimmer than usual and you see fewer distant lights. What might be happening?',
      ch: [
        ['Nothing; hypoxia only matters above 12,500 feet.', '12,500 feet is where the oxygen rule starts, not where hypoxia starts.'],
        ['Mild hypoxia can dull night vision well below the altitudes where oxygen is required; the AIM encourages oxygen above 5,000 feet at night.', 'Night vision is among the first things to suffer.'],
        ['Your eyes are fully dark-adapted, so fewer lights is normal.', 'Dark adaptation helps you see more, not less.'],
      ], ans: 1,
      refs: [['AIM', '8-1-2']],
    },
    {
      id: 'PJR-FIT-10', obj: 'PA.I.H.K1a', also: ['PA.I.D.R1'], phase: 'preflight', env: 'clear',
      stem: 'To clear terrain, you plan to cruise at 13,500 feet MSL for 45 minutes. What does 14 CFR 91.211 require?',
      ch: [
        ['Nothing below 14,000 feet.', 'The rule starts above 12,500 feet.'],
        ['Every occupant must be provided oxygen for the whole time.', 'That applies above 15,000 feet.'],
        ['The required flight crew must use supplemental oxygen for the part of the flight at that altitude beyond 30 minutes.', 'Between 12,500 and 14,000 feet the crew needs oxygen after 30 minutes.'],
      ], ans: 2,
      refs: [['CFR', '91.211(a)'], ['AIM', '8-1-2']],
    },
    {
      id: 'PJR-FIT-11', obj: 'PA.I.H.K1b', also: ['PA.II.B.R3'], phase: 'enroute', env: 'clear',
      stem: 'At 3,000 feet in bumpy air, with the cabin heat off, a nervous passenger says her fingers tingle and she feels lightheaded. What is the likely cause, and the fix?',
      ch: [
        ['Hyperventilation from anxiety. Help her slow her breathing, for example by talking with her.', 'Talking aloud or slowing the breathing rate lets carbon dioxide recover (AIM 8-1-3).'],
        ['Hypoxia. Climb higher to smoother air.', 'At 3,000 feet hypoxia is very unlikely, and climbing would not help.'],
        ['Carbon monoxide. Land immediately.', 'With the heater off and anxiety obvious, hyperventilation fits far better.'],
      ], ans: 0,
      refs: [['AIM', '8-1-3']],
    },
    {
      id: 'PJR-FIT-12', obj: 'PA.I.H.K1d', also: ['PA.I.H.R3', 'PA.I.C.R1a'], phase: 'enroute', env: 'clear',
      stem: 'Over featureless terrain in thick haze at dusk, you feel level, but the attitude indicator shows a 20° bank and the heading is slowly changing. What should you do?',
      ch: [
        ['Trust your senses; the attitude indicator may have failed.', 'The heading change confirms the instrument. Your inner ear is the unreliable one.'],
        ['Trust the instruments, level the wings by the attitude indicator, and head for better visibility.', 'The PHAK’s advice: "Trust the instruments and disregard your sensory perceptions."'],
        ['Close your eyes for a moment to reset your sense of balance.', 'That removes the only reliable reference you have.'],
      ], ans: 1,
      refs: [['PHAK', 17, 'Coping with Spatial Disorientation'], ['AFH', 18, 'Inadvertent VFR Flight Into IMC']],
    },
    {
      id: 'PJR-FIT-13', obj: 'PA.I.H.K1f', also: ['PA.I.G.R1'], phase: 'enroute', env: 'clear',
      stem: 'In winter cruise with the cabin heat on, you notice a headache and feel drowsy. What does the AIM say to do?',
      ch: [
        ['Turn the heat up; you are getting cold.', 'More heat could mean more carbon monoxide.'],
        ['Descend to a lower altitude; it is probably mild hypoxia.', 'The heater is the clue. Descending won’t stop carbon monoxide entering the cabin.'],
        ['Suspect carbon monoxide: shut off the heater, open the fresh-air vents, and land when you can.', 'The AIM says to shut off the heater and open the vents immediately.'],
      ], ans: 2,
      refs: [['AIM', '8-1-4'], ['PHAK', 7]],
    },
    {
      id: 'PJR-FIT-14', obj: 'PA.I.H.K1i', also: ['PA.I.D.R1'], phase: 'preflight', env: 'clear',
      stem: 'On a hot summer day you plan a three-hour cross-country and have had only coffee since morning. What is the risk, and the fix?',
      ch: [
        ['Dehydration, which brings fatigue, headache and dizziness. Drink water before the flight and carry some with you.', 'The PHAK notes thirst arrives late, so drink before you feel it.'],
        ['None, as long as you aren’t thirsty yet.', 'By the time you are thirsty, the effects have begun.'],
        ['Only low blood sugar; a candy bar will fix it.', 'Food matters too, but the larger risk on a hot day is fluid loss.'],
      ], ans: 0,
      refs: [['PHAK', 17, 'Dehydration and Heatstroke']],
    },
    {
      id: 'PJR-FIT-15', obj: 'PA.I.H.K1l', also: ['PA.I.H.R1'], phase: 'preflight', env: 'clear',
      stem: 'This morning you made a recreational dive that needed no decompression stops. You want to fly home this afternoon at 6,500 feet. What does the AIM recommend?',
      ch: [
        ['Wait at least 4 hours after the dive.', 'Too short. Nitrogen can still form bubbles as the cabin pressure drops.'],
        ['No wait is needed below 8,000 feet.', 'The wait applies to flights up to 8,000 feet too.'],
        ['Wait at least 12 hours after the dive before flying.', 'For dives without decompression stops and flights up to 8,000 feet, the AIM says at least 12 hours.'],
      ], ans: 2,
      refs: [['AIM', '8-1-2']],
    },
    {
      id: 'PJR-FIT-16', obj: 'PA.I.H.K1e', also: ['PA.II.B.R3'], phase: 'enroute', env: 'clear',
      stem: 'Your passenger is starting to feel airsick in light turbulence. What helps most?',
      ch: [
        ['Have them look down at a phone to take their mind off it.', 'Looking down at a screen usually makes motion sickness worse.'],
        ['Open the fresh-air vents, have them look at the horizon outside, and avoid unnecessary head movement.', 'This is the PHAK’s advice for motion sickness.'],
        ['Climb steeply to get above the bumps as fast as possible.', 'Abrupt maneuvering adds to the problem.'],
      ], ans: 1,
      refs: [['PHAK', 17, 'Motion Sickness']],
    },
    {
      id: 'PJR-FIT-17', obj: 'PA.IX.D.R1', also: ['PA.I.H.K1j'], phase: 'preflight', env: 'clear',
      stem: 'A winter cross-country takes you over forested hills far from roads. The cabin heater works well. How should you dress and pack?',
      ch: [
        ['Light clothes; the cabin will be warm.', 'If you are forced down, the cabin will not stay warm.'],
        ['For the outside conditions, with water, warm clothing and shelter for 48 to 72 hours, in case you must wait for rescue.', 'The ACS names survival gear for 48 to 72 hours. Hypothermia is the threat after a forced landing in winter.'],
        ['For the cabin, with a light jacket in the back seat.', 'A light jacket won’t protect you through a night outside.'],
      ], ans: 1,
      refs: [['ACS', 'PA.IX.D.R1'], ['ACS', 'PA.I.H.K1j']],
    },
    {
      id: 'PJR-FIT-18', obj: 'PA.I.H.K1k', also: ['PA.IV.B.R1'], phase: 'arrival', env: 'clear',
      stem: 'You usually land on a 150-foot-wide runway. Today’s runway is only 60 feet wide. Which illusion should you expect?',
      ch: [
        ['You will feel lower than you are, so you may fly too high an approach.', 'That is the illusion of a wider-than-usual runway.'],
        ['You will feel higher than you are, so you may fly a lower approach than you should.', 'The AIM describes this illusion for narrower runways. Use glidepath lights where available.'],
        ['There is no illusion; width doesn’t change your picture of the approach.', 'Width is one of the cues your eye uses to judge height.'],
      ], ans: 1,
      refs: [['AIM', '8-1-5']],
    },
    {
      id: 'PJR-FIT-19', obj: 'PA.I.H.K2', also: ['PA.I.H.K3'], phase: 'preflight', env: 'clear',
      stem: 'Your doctor prescribed a medication that can cause drowsiness. You feel fine. What does 14 CFR 91.17 say?',
      ch: [
        ['You may not act as a crewmember while using any drug that affects your faculties in any way contrary to safety.', 'A prescription doesn’t change that. Ask an aviation medical examiner.'],
        ['Prescribed drugs are allowed because a doctor approved them.', 'A doctor approving a drug for you is not approval to fly on it.'],
        ['Only illegal drugs are restricted.', 'The rule covers "any drug" with those effects.'],
      ], ans: 0,
      refs: [['CFR', '91.17(a)'], ['AIM', '8-1-1']],
    },
    {
      id: 'PJR-FIT-20', obj: 'PA.I.H.K2', also: ['PA.II.B.K1'], phase: 'preflight', env: 'clear',
      stem: 'A passenger arrives at the airport clearly drunk and insists he is fine. What do the rules say?',
      ch: [
        ['You may carry him if he stays buckled in.', 'Buckling up doesn’t change the rule.'],
        ['You may carry him only if another pilot is aboard.', 'There is no such exception.'],
        ['Except in an emergency, you may not allow a person who appears intoxicated to be carried.', '91.17(b) puts this on the pilot.'],
      ], ans: 2,
      refs: [['CFR', '91.17(b)']],
    },
    {
      id: 'PJR-FIT-21', obj: 'PA.I.A.K3', also: ['PA.I.H.R1'], phase: 'preflight', env: 'clear',
      stem: 'Your medical certificate is valid for another year, but last week a doctor diagnosed a condition that affects your vision. What applies?',
      ch: [
        ['You may not act as pilot in command while you know, or have reason to know, of a condition that would make you unable to meet the medical requirements.', 'This is 61.53. A valid certificate doesn’t override what you know.'],
        ['Keep flying until the certificate expires.', 'The certificate’s date doesn’t matter once you know of a disqualifying condition.'],
        ['You may fly only with another pilot aboard.', 'There is no such exception.'],
      ], ans: 0,
      refs: [['CFR', '61.53']],
    },
  ],
};
