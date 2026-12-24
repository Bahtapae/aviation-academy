"""Writes KEY-POINTS.md for each part of the Section 10 pilot judgment videos: python3 kp.py [01-start ...]. The words live here, so that
the seventeen pages keep one form; the list of videos comes from the video.json files. With --check DIR (a folder with the FAA texts as
.txt files), every phrase in "double quotes" is looked up in those texts, and a phrase that is not there is reported."""
import glob, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
HEAD = '''# Section 10 videos, part {n} key points: {title}

**Pending CFI review.** Checked against the FAA sources below on Dec 24, 2026: Pilot's Handbook of Aeronautical Knowledge
(PHAK, FAA-H-8083-25C), Risk Management Handbook (RMH, FAA-H-8083-2A){more}, and the Private Pilot ACS FAA-S-ACS-6C (Nov 2023),
the risk management part of every task and the human factors task (Area I, Task H).

{covers} The people, airports, weather reports and flights are made up (Section 10's own).

## Terms

| Term | Plain words first | FAA wording and source |
|---|---|---|
{terms}

## Must know

{must}

## Videos

| ID | Type | Title |
|---|---|---|
{videos}

Every picture is drawn frame by frame from Section 10's own 3D people, rooms and airports, Section 9's land and the site's Cessna
(walkaround/src/plan/demo/jdstage.js, jdfolk.js, jdthings.js, jdcards.js, nvworld.js), with no AI footage. The voices are computer
voices. A number appears on screen only as a voice says it, except in the "your turn" quizzes.
'''
P = {
 '01-start': dict(more=', 14 CFR 91.3 (eCFR)', covers='Where accidents really begin: with people, not with metal. Who decides in the airplane, what a hazard is, what a risk is, and how small things become a chain.', terms=[
   ('Aeronautical decision-making (ADM)', 'Good judgment, made into steps that you can learn', '"a systematic approach to the mental process used by pilots to consistently determine the best course of action in response to a given set of circumstances." PHAK 2-1'),
   ('Pilot in command (PIC)', 'The pilot who has the last word', '"directly responsible for, and is the final authority as to, the operation of that aircraft." 14 CFR 91.3(a)'),
   ('Hazard', 'Something real that can hurt you', '"A present condition, event, object, or circumstance that could lead to or contribute to an unplanned or undesired event, such as an accident." RMH, glossary'),
   ('Risk', 'How likely it hurts you, and how badly', 'RMH 3-1, PHAK 2-4'),
   ('Error chain', 'Small things, one after the other, until something happens', '"a series of events and the resultant decisions" PHAK 2-12')], must=[
   'About 80 percent of all aviation accidents have to do with human factors. PHAK 2-2.',
   'Judgment can be learned. PHAK 2-3.',
   'The same hazard is a different risk for a different pilot. PHAK 2-4.',
   'An accident is seldom one big mistake. Take one link out, and the chain is broken. PHAK 2-12.',
   'The easiest place to break it is before the flight. PHAK 2-13.']),
 '02-risk': dict(more='', covers='How to measure a risk with two questions and a table, three ways the table can fool you, four ways to make a risk smaller (TEAM), and the four boxes where risks are found (PAVE).', terms=[
   ('Likelihood', 'How likely: probable, occasional, remote, improbable', 'RMH 4-1'),
   ('Severity', 'How bad: catastrophic, critical, marginal, negligible', 'RMH 4-1'),
   ('Risk assessment matrix', 'The table where both meet: high (red), serious (yellow), medium (green), low (white)', 'RMH 4-2, PHAK 2-6'),
   ('Mitigate', 'Make a risk smaller', 'RMH 5-1'),
   ('TEAM', 'Transfer, Eliminate, Accept, Mitigate', 'PHAK 2-16'),
   ('PAVE', 'Pilot, Aircraft, enVironment, External pressures', 'PHAK 2-8, RMH 3-4')], must=[
   'High and serious mean no go, unless you make the risk smaller. RMH 4-2.',
   'Not sure between two words? Take the worse one. RMH 4-2.',
   'Do not bend the table because you want to go, and look again right before the flight. RMH 4-2.',
   'External pressure is the most important box, because it makes a pilot forget the others. PHAK 2-10.',
   'The marks for the examples are the ones of the FAA where it gives them (thunderstorm, short runway); the others are our own examples. Pending CFI review.']),
 '03-fit': dict(more=', Aeronautical Information Manual (AIM) 8-1, 14 CFR 61.53 and 91.17 (eCFR)', covers='The pilot is part of the airplane check: six questions with the word IMSAFE, medicine and alcohol, tiredness, stress and feelings, a cold, food, water and diving.', terms=[
   ('IMSAFE', 'Illness, Medication, Stress, Alcohol, Fatigue, Emotion', 'PHAK 2-8, RMH 3-5'),
   ('Aviation medical examiner (AME)', 'A doctor for pilots', 'PHAK 17-18'),
   ('Fatigue', 'Being tired; the pilot often does not notice it', '"it may not be apparent to a pilot until serious errors are made." AIM 8-1-1'),
   ('Ear block', 'With a cold, the air in the ear cannot get in or out', 'AIM 8-1-2, PHAK 17-6'),
   ('Bottle to throttle', 'The time between the last drink and the flight', '"an excellent rule is to allow at least 12 to 24 hours" AIM 8-1-1')], must=[
   'The law: 8 hours after any alcohol, less than 0.04 percent, and never under the influence. 14 CFR 91.17.',
   '"The safest rule is not to fly as a crewmember while taking any medication, unless approved to do so by the FAA." AIM 8-1-1.',
   'A new medicine: at least 48 hours after the first dose. A medicine with side effects: five times the time between two doses. PHAK 17-18.',
   'Only sleep helps against being tired. PHAK 17-12.',
   'With a cold, stay on the ground. AIM 8-1-2.',
   'After diving: 12 or 24 hours. AIM 8-1-2. The videos give the short form (at least 12, better 24); the exact rule depends on the dive and the altitude.']),
 '04-minimums': dict(more=', 14 CFR 61.57 and 91.155 (eCFR)', covers='Personal minimums: numbers that a pilot writes down at home, compares on the day of the flight, and never moves because of one flight.', terms=[
   ('Personal minimums', 'Your own limits, stricter than the law', '"personal minimums that are more restrictive than the regulatory requirements." RMH 2-1'),
   ('Current', 'The law is satisfied: 3 takeoffs and landings in 90 days with passengers', '14 CFR 61.57(a)'),
   ('Proficient', 'You can really do it well, today', 'RMH 3-5'),
   ('Safety margin', 'The space between your line and the line of the law', 'RMH 2-5')], must=[
   'Legal is not the same as safe for you. RMH 2-1.',
   'Your numbers come from what you really flew in the last 12 months. RMH 2-2.',
   'Tired or out of practice: 500 feet more ceiling. A strange airport: 500 feet more runway. Pressure: 5 knots less wind. RMH 2-5.',
   'Never change a number for one flight, change one number at a time, and talk to an instructor first. RMH 2-5.',
   'One number on the wrong side is enough. The numbers in the videos are examples (RMH 2-3, 2-4): make your own with an instructor.']),
 '05-airplane': dict(more=', the Airplane Flying Handbook (AFH, FAA-H-8083-3C) chapter 2, 14 CFR 91.7, 91.103, 91.205, 91.213, 91.405 and 39.7 (eCFR)', covers='The second letter of PAVE. May this airplane fly today: the papers, broken things, the fuel sample, the runway numbers, and the run-up.', terms=[
   ('Airworthy', 'The papers are right, and the metal is right', '"No person may operate a civil aircraft unless it is in an airworthy condition." 14 CFR 91.7(a)'),
   ('Who decides', 'The pilot, before every flight', '"responsible for determining whether that aircraft is in condition for safe flight." 14 CFR 91.7(b)'),
   ('Airworthiness directive (AD)', 'A letter from the FAA: repair this, or do not fly', '14 CFR 39.7'),
   ('Inoperative equipment', 'Broken, but perhaps allowed: four questions', '14 CFR 91.213(d); the list for day and night is in 91.205'),
   ('100LL', 'The blue fuel for this Cessna', '"100LL is dyed blue" AFH 2'),
   ('Takeoff and landing distance', 'How long is the runway, and how much do I need?', '"runway lengths at airports of intended use" 14 CFR 91.103(b)')], must=[
   'If something breaks in flight and the airplane is no longer airworthy, end the flight at a good place to land (91.7(b)).',
   'A broken thing: does the law want it for this flight, does the handbook’s equipment list want it, does an AD want it, and is it a danger today? If it may stay broken, it is switched off or taken out and marked inoperative (91.213(d)).',
   'Fuel sample: clear and light blue. Water is a clear bubble at the bottom. Drain until only blue fuel comes. No blue at all: do not start.',
   'Hot, high and heavy make the runway you need longer. The 20 percent extra in the video is the FAA’s example, not a law.',
   'A rough engine in the run-up: taxi back.']),
 '06-weather': dict(more=', AIM chapter 7 sections 1 (weather), 14 CFR 91.103 (eCFR)', covers='The third letter of PAVE, first half: the weather at three places and three times, five words of a briefing, storms in the forecast, the quiet traps, and one whole day to decide.', terms=[
   ('Weather to read before you go', 'Reports say what is now, forecasts say what will probably come', '"For a flight under IFR or a flight not in the vicinity of an airport, weather reports and forecasts" 14 CFR 91.103(a)'),
   ('Ceiling', 'The lowest layer that covers more than half of the sky', '"the lowest layer of clouds or obscuring phenomenon" AIM 7-1'),
   ('Convective SIGMET', 'The warning for strong thunderstorms', '"Any convective SIGMET implies severe or greater turbulence, severe icing, and low-level wind shear." AIM 7-1'),
   ('VFR flight not recommended', 'The specialist would not go. The decision stays with you', '"VFR Flight Not Recommended" AIM 7-1-5'),
   ('Vicinity (VC)', 'Not at the airport, but close: 5 to 10 miles', 'AIM 7-1')], must=[
   'Ask for the weather at the place and at the time when you will be there, for the start, the way and the landing.',
   'Few and scattered clouds are no ceiling. Broken and overcast are.',
   'Storms in the forecast: go long before them, or wait. A forecast can be early.',
   'Low clouds, ice and fog are quiet. When temperature and dew point come close together, fog may be near.',
   'Decide about the way home before the first flight.']),
 '07-pressure': dict(more='', covers='The last letter of PAVE: the pressure from outside. The traps with funny names, four ways to take the pressure off at home, a plan with a way out, and the sentence for the phone.', terms=[
   ('External pressures', 'Everything outside of the flight that pushes you to go', '"influences external to the flight that create a sense of pressure to complete a flight" PHAK 2-9'),
   ('Why it is the strongest', 'It switches off the other three letters', '"it is the one risk factor category that can cause a pilot to ignore all the other risk factors." PHAK 2-10'),
   ('Get-there-itis', 'You see only the destination', '"a fixation on the original goal or destination, combined with a disregard for any alternative course of action." PHAK 2-22'),
   ('Peer pressure', 'You do not want to be the only one who stays', '"an emotional response to peers, rather than evaluating a situation objectively." PHAK 2-22'),
   ('Scud running', 'Squeezing between low clouds and the ground', '"tries to maintain visual contact with the terrain at low altitudes while instrument conditions exist." PHAK 2-22')], must=[
   'The question that finds the pressure: if nobody was waiting, would I go?',
   'At home: promise no time, have another way to get there, pack a small bag, and tell the passengers that you may turn around.',
   'A plan needs doors: airports along the way, a point where you decide, and the ground.',
   'Have the sentence ready before the phone rings: please start without us.']),
 '08-attitudes': dict(more='', covers='The five hazardous attitudes and their antidotes, one after the other, and a game at the end.', terms=[
   ('Hazardous attitudes', 'Five ways to think that lead to bad decisions', '"anti-authority, impulsivity, invulnerability, macho, and resignation." PHAK 2-5'),
   ('Anti-authority', '“Don’t tell me!”', 'Antidote: "Follow the rules. They are usually right." PHAK 2-5'),
   ('Impulsivity', '“Do it quickly!”', 'Antidote: "Not so fast. Think first." PHAK 2-5'),
   ('Invulnerability', '“It won’t happen to me.”', 'Antidote: "It could happen to me." PHAK 2-5'),
   ('Macho', '“I can do it!”', 'Antidote: "Taking chances is foolish." PHAK 2-5'),
   ('Resignation', '“What’s the use?”', 'Antidote: "I’m not helpless. I can make a difference." PHAK 2-5')], must=[
   'Everybody has these thoughts. Three steps: notice it, name it, say the antidote.',
   'Good flights prove nothing: luck feels like skill.',
   'Learn all five names with their sentences. The knowledge test asks for them, and so does Study.']),
 '09-tools': dict(more='', covers='The tools for decisions: five decision points, the 5 Ps, the 3 Ps, DECIDE, and the help you have in the airplane and on the radio.', terms=[
   ('Decision points', 'Five planned stops where you ask again', '"the easiest point to cancel a flight due to bad weather is before the pilot and passengers walk out the door and load the aircraft." PHAK 2-13'),
   ('Acceptance mode', 'Tired at the end, you take everything as it comes', '"a transition from a decision-making mode to an acceptance mode" PHAK 2-14'),
   ('The 5 Ps', 'Plan, plane, pilot, passengers, programming', '"the 5 P check should be conducted hourly" on flights longer than 2 hours. PHAK 2-14'),
   ('The 3 Ps', 'Perceive, process, perform: see it, think, do it', 'PHAK 2-15'),
   ('DECIDE', 'Detect, estimate, choose, identify, do, evaluate', 'PHAK 2-18 to 2-19'),
   ('Resources', 'All the help that you have', '"effective use of all available resources" PHAK 2-2')], must=[
   'The first stop, at home, is the easiest. The last ones are the hardest.',
   'A better needle is not a repaired engine: land anyway.',
   'The loop never ends: after you do it, look again.',
   'Give your passenger a job, read the checklist out loud, and use the radio early.']),
 '10-body': dict(more=', AIM chapter 8 section 1, 14 CFR 91.211 (eCFR)', covers='What the body does up there: the ear that lies, too little oxygen, too much breathing, carbon monoxide, and how to look so that you really see.', terms=[
   ('The leans', 'After a slow bank that you did not feel, level feels crooked', '"the most common illusion" PHAK 17-7'),
   ('Graveyard spiral', 'You do not feel the turn, you pull, and it gets worse', 'PHAK 17-7'),
   ('Hypoxia', 'Too little oxygen, and you feel great', 'PHAK 17-3 and 17-4; numbers for the law: 14 CFR 91.211'),
   ('Hyperventilation', 'Too much breathing', '"the excessive rate and depth of respiration" PHAK 17-4'),
   ('Carbon monoxide (CO)', 'Exhaust gas that you cannot see or smell', 'It holds on to the blood "about 200 times more easily than oxygen" PHAK 17-12'),
   ('Collision course', 'It stays at one place in the window, and gets bigger', '"Any aircraft that appears to have no relative motion and stays in one scan quadrant is likely to be on a collision course." AIM 8-1-8')], must=[
   'In a cloud, believe the instruments and not your body. Without training, stay out of clouds.',
   'The FAA recommends oxygen above 10,000 feet by day and above 5,000 at night. The law: above 12,500 for more than 30 minutes, above 14,000 all the time, above 15,000 for everybody (91.211).',
   'Headache or sleepy with the heater on: heater off, fresh air on, land.',
   'Look in small steps of 10 degrees, at least 1 second each. Much more outside than inside.']),
 '11-workload': dict(more=', FAA “Fly the Aircraft First” (FAASTeam), AFH 2 and 18, 14 CFR 91.107 (eCFR)', covers='Fly first, what you tell your passenger, why you hear what you expect, how to do the work early, and three loud moments.', terms=[
   ('Aviate, navigate, communicate', 'Fly, then find the way, then talk', '"The top priority — always — is to aviate." FAA, Fly the Aircraft First'),
   ('SAFETY', 'What you tell your passenger before the flight', 'PHAK 2-25; the belt is 14 CFR 91.107(a)'),
   ('Sterile flight deck', 'No small talk when it is busy and low', '"one that is completely silent with no pilot communication with passengers or by passengers" PHAK 2-25'),
   ('Expectation bias', 'You hear what you expect to hear', '"It is a human tendency to follow the same procedure over and over." AFH 2'),
   ('Confirmation bias', 'You collect only what fits your plan', 'RMH 6-2'),
   ('Workload', 'What you have to do, against what you can do', 'PHAK 2-24')], must=[
   'A lamp, a door or a call never comes before flying the airplane.',
   'Write a clearance down, read it back, and compare it with the sign and the compass.',
   'Too much at once: stop, think, slow down, and then first things first.',
   'Do the work for the landing on the quiet part of the way.',
   'If the autopilot does something that you do not understand, switch it off and fly by hand.']),
 '12-storms': dict(more=', AIM 7-1 (thunderstorms, weather on a tablet)', covers='Thunderstorms that you can see, the rules around them, why the picture on a tablet is old, how to count the minutes, and clouds that come down.', terms=[
   ('What it looks like', 'The outside does not show the inside', '"There is no useful correlation between the external visual appearance of thunderstorms and the severity or amount of turbulence or hail within them." AIM 7-1'),
   ('Not under it', 'The wind falls down there', '"Don’t attempt to fly under a thunderstorm" AIM 7-1'),
   ('Not in front of it', 'The gust front runs ahead of the storm', '"Don’t land or takeoff in the face of an approaching thunderstorm." AIM 7-1'),
   ('Distance', 'At least 20 miles from a severe storm', 'AIM 7-1'),
   ('Weather on a tablet', 'An old photo, not a window', 'AIM 7-1; it can be 15 to 20 minutes older than the time beside it'),
   ('Closing speed', 'Your speed and the storm’s speed together', 'Arithmetic; the numbers in the video are made up')], must=[
   'Not through it, not under it, not under its hat, and not through a gap that is 20 to 30 miles wide or less.',
   'Lightning again and again, or a top at 35,000 feet or higher: stay away even further.',
   'Use the tablet for the big plan, your eyes and the radio for the last miles.',
   'Count how many minutes are left, not how many miles.',
   'Clouds come down: turn around while there is room.']),
 '13-fuel-divert': dict(more=', AFH 2 and 18, PHAK 16, AIM 4-1 and 6-2, 14 CFR 91.151 (eCFR)', covers='Fuel is time, the thieves that steal it, how to land somewhere else, what to do when you are not sure where you are, and three tanks to judge.', terms=[
   ('Fuel reserve', 'What must be left by law', '"During the day, to fly after that for at least 30 minutes" and "At night, to fly after that for at least 45 minutes." 14 CFR 91.151(a)'),
   ('Diversion', 'Landing at another airport than you planned', 'PHAK 16-34'),
   ('Lost', 'Not sure where you are: say it', 'PHAK 16-34'),
   ('121.5 and 7700', 'The emergency frequency and the emergency code', 'AIM 6-2 and 6-3')], must=[
   'Count fuel in hours. Look into the tanks yourself, do not trust only the needle.',
   'The law is the floor. Maya’s own number is 1 hour (made up, but the FAA says to make your own).',
   'To divert: turn first, about in the right direction, then work out the exact numbers.',
   'The nearest airport is best only if the weather, the runway and the wind fit.',
   'Climb if you can, look, use the GPS, and call.']),
 '14-landing': dict(more=', AFH 9, AIM 2-1-2, 4-3-6, 7-4 and 8-1-5', covers='A landing that is calm from far away, the go-around, why the eyes measure wrong, the wind on the last mile, and quick decisions.', terms=[
   ('Stabilized approach', 'The same angle, the middle, the right speed, small corrections', '"the pilot establishes and maintains a constant-angle glide path towards a predetermined point on the landing runway." AFH 9'),
   ('The 500 feet number', 'Not stable there on a clear day: go around', '"pilots go-around if unable to establish a stabilized approach by 500 ft above airport elevation in visual meteorological conditions (VMC)" AFH 9'),
   ('Below 300 feet', 'It falls apart: go around at once', '"an immediate go-around should be initiated if the approach becomes unstabilized below 300 ft AGL." AFH 9'),
   ('PAPI', 'Four lights: 2 white and 2 red is right', 'AIM 2-1-2'),
   ('Narrow runway illusion', 'It looks as if you are too high, so you come in too low', 'AIM 8-1-5')], must=[
   'Go around: power, then attitude, then the flaps step by step.',
   'Plan every approach as a go-around, and land only if everything fits.',
   'Gusts: add half of the jump to the speed.',
   'Stay above the path of a big airplane, and land behind the point where its wheels touched.',
   'You may always say: unable.']),
 '15-emergency': dict(more=', AFH 9 and 18, AIM chapter 6, 14 CFR 91.3 and 91.207 (eCFR)', covers='The first minute, an engine that stops low and high, smoke, a dead generator and an open door, and who finds you.', terms=[
   ('Mayday and pan-pan', 'In danger now, and urgent', '"The signal PAN-PAN should be used in the same manner for an urgency condition." AIM 6-3-1'),
   ('Emergency authority', 'You may break a flight rule as far as it is needed', '14 CFR 91.3(b)'),
   ('Straight ahead', 'The engine stops low: nose down, land ahead', '"Continuing straight ahead or making a slight turn" AFH 18'),
   ('Best glide', 'The speed at which it glides the farthest', 'AFH 18; the number is in the airplane’s handbook'),
   ('ELT', 'The box that calls for help after a hard hit', 'AIM 6-2-4, 14 CFR 91.207')], must=[
   'The order: fly, a place, the checklist, the radio.',
   'You are already in urgency when you are not sure about fuel, place or weather. Call early.',
   'Without an engine: speed first, then the field, then the reason, then the radio.',
   'Smoke or fire: the airplane does not matter, only the people in it.',
   'An open door: fly a normal pattern, and close it on the ground.',
   'A flight plan makes people look for you 30 minutes after your time.']),
 '16-night': dict(more=', AFH 11, AIM 8-1-6, 14 CFR 61.57, 91.151 and 91.209 (eCFR)', covers='Eyes in the dark, three tricks of the night, clouds that you cannot see, what the law wants, and one evening that gets later and later.', terms=[
   ('Dark adaptation', 'The night eyes wake up slowly', 'The night cells take approximately 30 minutes to adapt fully. PHAK 17-23'),
   ('Off-center viewing', 'Look a little beside a weak lamp', '"can help compensate for this night blind spot" PHAK 17-22'),
   ('Autokinesis', 'You stare at one lamp, and it begins to move', '"a stationary light may appear to" move. PHAK 17-8'),
   ('Black hole approach', 'Nothing between you and the runway, so you come in too low', '"a lower approach than is desired" PHAK 17-10'),
   ('Position lights', 'Red left, green right, white at the tail', '"A red light is positioned on the left wingtip, a green light on the right wingtip, and a white light on the tail." AFH 11'),
   ('Three landings', 'Before you take somebody with you at night', '14 CFR 61.57(b)')], must=[
   'Your eyes need about 30 minutes, and one second of bright light takes it away again.',
   'Lamps on the ground go out one after the other: a cloud is in front of you. Turn back.',
   'Lights that must be on: from sunset to sunrise. The three landings count from 1 hour after sunset to 1 hour before sunrise. (Night in the logbook is a third definition, 14 CFR 1.1, not in the videos.)',
   'Fuel for 45 minutes more, two flashlights, and a way along lamps and airports.',
   'At night, your own numbers are bigger than by day.']),
 '17-whole-flight': dict(more=', AFH 2, 9 and 18, AIM 2-1-2, 4-3-18 and 8-1-5', covers='Everything together in one flight: breakfast, the ramp, the sky that changes its mind, the other landing, and then the start of the guided flight. It is another flight than the guided one, so it gives no answers away.', terms=[
   ('PAVE', 'Pilot, aircraft, environment, external pressures', 'PHAK 2-8 to 2-10'),
   ('5 Ps and 3 Ps', 'The stops, and the minutes in between', 'PHAK 2-13 to 2-15'),
   ('Stabilized approach', 'Calm at 500 feet, or go around', 'AFH 9'),
   ('Review', 'Three small questions after the flight', 'PHAK 2-18')], must=[
   'Your own number, written at home, does not move in the air.',
   'Turn while it is an easy turn: fuel, daylight, sky and a runway are still there.',
   'A flight that lands somewhere else can be a very good flight.',
   'Next: Study with its 16 cards, and then the guided flight.']),
}


def write(f):
    d = P[f]; n = int(f[:2]); vids = [json.load(open(f'{ROOT}/{f}/v{k}/video.json')) for k in range(1, 6)]
    t = TITLES[f]
    s = HEAD.format(n=n, title=t, more=d['more'], covers=d['covers'], terms='\n'.join(f'| {a} | {b} | {c} |' for a, b, c in d['terms']),
                    must='\n'.join('- ' + m for m in d['must']), videos='\n'.join(f"| {v['id']} | {v['type']} | {v['title']} |" for v in vids))
    open(f'{ROOT}/{f}/KEY-POINTS.md', 'w').write(s); return s


def titles():
    src = open(f'{ROOT}/index.py').read(); out = {}
    for f in P:
        m = re.search(r"['\"]%s['\"].*?['\"]([^'\"]{6,})['\"]" % re.escape(f), src, re.S); out[f] = m[1] if m else f
    return out


if __name__ == '__main__':
    a = sys.argv[1:]; TITLES = titles(); src = ''
    if '--check' in a:
        i = a.index('--check'); flat = lambda t: re.sub(r'[\s\u00ad]+', ' ', t.replace('’', "'").replace('“', '"').replace('”', '"').replace('—', '-').replace('–', '-')).lower().replace('- ', '').replace('-', ''); src = ' '.join(flat(open(q, errors='ignore').read()) for q in glob.glob(a[i + 1] + '/*.txt')); a = a[:i] + a[i + 2:]
    for f in (a or P):
        s = write(f); bad = []
        if src:
            for q in re.findall(r'"([^"]{12,})"', s.split('## Videos')[0]):
                if flat(q).rstrip('. ') not in src: bad.append(q)
        print(f, 'written', f'{len(bad)} quotes not found: {bad}' if bad else '')
