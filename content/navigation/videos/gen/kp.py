"""Writes KEY-POINTS.md for each part of the Section 9 navigation videos: python3 kp.py [01-start ...]. The words live here, so that
the fifteen pages keep one form; the list of videos comes from the video.json files. With --check DIR (a folder with the FAA texts as
.txt files), every phrase in "double quotes" is looked up in those texts, and a phrase that is not there is reported."""
import glob, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
HEAD = '''# Section 9 videos, part {n} key points: {title}

**Pending CFI review.** Checked against the FAA sources below on Dec 23 and 24, 2026: Pilot's Handbook of Aeronautical Knowledge
(PHAK, FAA-H-8083-25C){more}, and the Private Pilot ACS FAA-S-ACS-6C (Nov 2023), Area VI, Navigation.

{covers} The region, its airports, towns, frequencies, VOR and chart are fictional (Section 9's own).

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

Every picture is drawn frame by frame from Section 9's own 3D land, chart and instruments and the site's Cessna
(walkaround/src/plan/demo/nvworld.js, nvcards.js, ascards.js), with no AI footage. Heights are stretched 2 times, and landmarks and
some airplanes are drawn larger than life. The voices are computer voices. A number appears on screen only as a voice says it,
except in the "your turn" quizzes.
'''
P = {
 '01-start': dict(more='', covers='For someone who has never planned a flight: the three questions of navigation, pilotage and dead reckoning, directions from 001 to 360, nautical miles and knots, the chart as a picture of the ground, and the five steps of a flight plan.', terms=[
   ('Navigation', 'Knowing where you are, which way to go, and how long it takes', '"Air navigation is the process of piloting an aircraft from one geographic position to another while monitoring one\'s position as the flight progresses." PHAK 16-1'),
   ('Pilotage', 'You look outside and compare with the chart', '"navigating by reference to visible landmarks". PHAK 16-1'),
   ('Dead reckoning', 'You work it out: direction, speed and time', '"navigation solely by means of computations based on time, airspeed, distance, and direction." PHAK 16-13'),
   ('Heading', 'Where the nose points', '"The direction in which the aircraft is pointing as it flies is called heading." PHAK 16-9'),
   ('Nautical mile, knot', 'The pilot\'s mile; one nautical mile in one hour is one knot', 'PHAK 16-10, 16-12')], must=[
   'Directions are counted clockwise from north and said with three digits, one after the other. AIM 4-2-10.',
   'The way back is 180 degrees away: the reciprocal. PHAK 16-5.',
   'Distances for flying are in nautical miles, wind and speed in knots, visibility in statute miles. AIM 7-1-15.',
   'Pilots use pilotage and dead reckoning together. PHAK 16-12, 16-13.',
   'Fly with a current chart: a new one comes out every 56 days. Chart Users\' Guide p. 43.']),
 '02-chart': dict(more=', Aeronautical Chart Users\' Guide (July 9, 2026)', covers='How a flat sheet of paper shows a real landscape: scale, latitude and longitude, mountains, the big blue number, towers.', terms=[
   ('Scale', 'How much smaller the chart is: 500,000 times', '"scale of 1:500,000 (1 inch = 6.86 nautical miles (NM) or approximately 8 statute miles (SM))". PHAK 16-2'),
   ('Latitude, parallels', 'How far north or south; lines that run left and right', '"Circles parallel to the equator (lines running east and west) are parallels of latitude." PHAK 16-3'),
   ('Longitude, meridians', 'How far east or west; lines that run up and down', '"Meridians of longitude are drawn from the North Pole to the South Pole and are at right angles to the Equator." PHAK 16-3'),
   ('Contour line', 'Everywhere on this line, the ground is equally high', '"Contour lines join points of equal elevation." Chart Users\' Guide p. 10'),
   ('Maximum elevation figure (MEF)', 'The big blue number: nothing in this box should be higher', '"represents the highest elevation within a quadrant, including terrain and other vertical obstacles (towers, trees, etc.)". Chart Users\' Guide p. 12')], must=[
   'Lines close together mean steep, lines far apart mean gentle. Chart Users\' Guide p. 10.',
   'The MEF is not a height to fly. Fly clearly higher. Chart Users\' Guide p. 12, AIM 7-6-7.',
   'A tower has two numbers: the top above the sea, and in brackets the height above the ground. Chart Users\' Guide p. 11.',
   'Towers are held by long wires that you cannot see: stay 2,000 feet away. AIM 7-6-4. "Never approach an area of antennas less than 500 feet above the tallest one." PHAK 16-12.',
   'The pass sign shows where the pass is. It does not recommend the way. Chart Users\' Guide p. 13.']),
 '03-symbols': dict(more=', Aeronautical Chart Users\' Guide (July 9, 2026)', covers='The signs a student meets on every flight: towns, roads, water, landmarks, airports and their three lines of text, the date of the chart, and how to choose checkpoints and match the chart to the window.', terms=[
   ('Yellow area', 'A town with its real shape', '"Yellow tinted areas indicate populated places." Chart Users\' Guide p. 35'),
   ('Blue or magenta airport', 'With, or without, a control tower', '"Airports with Control Towers (CT) and their related data are shown in blue. All other airports and their related data are shown in magenta." Chart Users\' Guide p. 15'),
   ('Checkpoint', 'A place you picked before the flight, to know where you are', '"The checkpoints selected should be prominent features common to the area of the flight." PHAK 16-12'),
   ('Chart Supplement', 'The book with every airport and all its details', 'AIM 9-1-4'),
   ('Legend', 'The list of all signs on the chart', 'Chart Users\' Guide p. 9')], must=[
   'Filled circle: hard runways up to 8,069 feet. Only the outline of the runways: longer. Empty circle: no hard runway. Ticks: fuel. Star: a light at night. Chart Users\' Guide pp. 14, 15.',
   'The last line: elevation, lights, longest runway in hundreds of feet, UNICOM. Chart Users\' Guide p. 15.',
   'A good checkpoint is easy to see, and something beside it proves that it is the right one. "Never place complete reliance on any single checkpoint." PHAK 16-12.',
   'First the chart, then the window; hold the chart with the course pointing up.',
   'If you miss a checkpoint, hold your heading and look for the next one. PHAK 16-12.']),
 '04-plotter': dict(more='', covers='From two airports to two numbers: draw the course line, measure its direction with the plotter at a meridian near the middle, measure its length, and the four mistakes that beginners make.', terms=[
   ('Course line', 'The straight line from the middle of one airport to the middle of the other', 'PHAK 16-5, 16-18'),
   ('True course', 'The direction of that line, counted from true north', '"The course measured on the chart is known as the true course (TC)." PHAK 16-5'),
   ('Plotter', 'A ruler and a half circle in one tool', '"Another aid in flight planning is a plotter, which is a protractor and ruler." PHAK 16-12'),
   ('Reciprocal', 'The opposite direction: the way back', 'PHAK 16-5')], must=[
   'Guess first, then measure. The plotter always shows two numbers, one for each direction.',
   '"Because meridians converge toward the poles, course measurement should be taken at a meridian near the midpoint of the course". PHAK 16-5.',
   'The hole goes where the line crosses the meridian; the edge goes on the line.',
   'Read the word on the edge before the number: nautical miles, not statute miles. PHAK 16-12.',
   'The practice trip, Aviationary to Cedar Flats: true course 276 degrees, 27.1 nautical miles.']),
 '05-wind': dict(more=', Aeronautical Information Manual (faa.gov online edition)', covers='Why an airplane does not go where its nose points, the difference between course, heading and track, the wind triangle, and which north a wind comes from.', terms=[
   ('Track', 'The line you really fly over the ground', '"Its actual path over the ground, which is a combination of the motion of the aircraft and the motion of the air, is called track." PHAK 16-9'),
   ('Drift angle', 'How far the wind pulls the track away from the nose', '"The angle between the heading and the track is called drift angle." PHAK 16-9'),
   ('Wind correction angle', 'How far you turn the nose into the wind', 'PHAK 16-9, 16-16'),
   ('Wind triangle', 'Three arrows: airplane, wind, and what comes out', '"The wind triangle is a graphic explanation of the effect of wind upon flight." PHAK 16-13'),
   ('Groundspeed', 'Your speed over the ground', 'PHAK 16-9, 16-13')], must=[
   'The wind has the name of the direction it comes FROM.',
   'Turn the nose into the wind: wind from the right, nose to the right. PHAK 16-9.',
   'Written winds aloft are from true north. Wind on the ATIS, the automated voice broadcasts and from the tower is magnetic. AIM 7-1-5, 7-1-10, 4-3-6.',
   'In the wind triangle, use true with true: the chart course with the forecast wind.',
   'The practice trip: true course 276, wind from 320 at 30, 114 knots through the air: 11 degrees to the right, true heading 287, groundspeed 90.']),
'06-compass': dict(more='', covers='Why the chart and the compass use two different norths, how variation and deviation are added or taken away, what the compass card is for, and when the compass shows a wrong number.', terms=[
   ('Variation', 'The angle between true north and magnetic north', '"the difference between true and magnetic directions is called variation" PHAK 8-23'),
   ('Isogonic line', 'A dashed magenta line; the variation is the same everywhere on it', '"broken magenta lines called isogonic lines that connect points of equal magnetic variation" PHAK 16-8'),
   ('Agonic line', 'The line where the variation is zero', 'PHAK 16-8'),
   ('Deviation', 'The error that your own airplane makes', '"the compass needle is frequently deflected from its normal reading. This deflection is called deviation." PHAK 16-8'),
   ('Heading indicator', 'The calm instrument you mostly look at; it cannot find north by itself', 'PHAK 8-22'),
   ('Turning errors', 'On a turn to the north, stop early; to the south, stop late', '"stop the turn 15 degrees plus half of the latitude" PHAK 8-23 and after'),
   ('ANDS', 'Accelerate north, decelerate south (on east or west headings)', 'PHAK 8, Acceleration Error')], must=[
   'East is least, west is best: take east variation away, add west variation. PHAK 16-8.',
   'Always the same order: true course, wind, true heading, variation, magnetic heading, deviation, compass heading.',
   'The deviation is different for each airplane and each heading. PHAK 16-8.',
   'Read the compass only in straight and level flight at a steady speed.',
   'The practice trip: 276, wind +11 = 287, variation +10 = 297, card +2 = 299 on the compass.',
   'The handbook explains the turning error with a lead of the compass card, because the float swings along with the turn. The videos say what the pilot sees: turning to north the number comes too late, turning to south too soon.']),
'07-time-fuel': dict(more=', 14 CFR 91.103 and 91.151 (eCFR)', covers='Groundspeed, time and fuel by hand: the four speeds, distance over speed, hours into minutes, the fuel for the trip and the reserve the law asks for.', terms=[
   ('Indicated airspeed', 'What the needle shows', 'PHAK 8-8'),
   ('Calibrated airspeed', 'The needle, with its small errors taken away', 'PHAK 8-9'),
   ('True airspeed', 'How fast you really move through the air', 'PHAK 8-9'),
   ('Groundspeed', 'How fast you move over the ground', '"the actual speed of the airplane over the ground" PHAK 8-9'),
   ('Fuel reserve', 'Fuel you must still have when you arrive', '14 CFR 91.151: 30 minutes by day, 45 minutes at night')], must=[
   'Time = distance divided by groundspeed: "divide the distance (D) by the GS" PHAK 16-10.',
   'Times 60 makes minutes: 0.3 hours is 18 minutes, not 30.',
   'Only the groundspeed counts for the time and for the fuel.',
   'The 2 percent for every 1,000 feet is a rule for the head; the flight computer is more exact. PHAK 8-9.',
   'Fuel numbers (1.3 gallons to start and taxi, 1.8 in the climb, 8.9 an hour) are the course\'s sample airplane. In a real airplane, take them from its own handbook. VERIFY against the airplane\'s POH.']),
'08-e6b': dict(more=', Aeronautical Information Manual (faa.gov online edition)', covers='The mechanical flight computer: how the wheel multiplies, time, fuel, miles and true airspeed on the front, and the wind triangle on the back.', terms=[
   ('E6B', 'The round flight computer, one side numbers, one side wind', '"most pilots use a mechanical flight computer called an E6B" PHAK 16-12'),
   ('Rate arrow', 'The black triangle at 60, because an hour has 60 minutes', 'PHAK 16-10, 16-12'),
   ('Wind dot', 'One dot for the wind, above the center', 'PHAK 16-13, 16-16')], must=[
   'Outside: miles and gallons. Inside: minutes.',
   'The wheel does not know where the point goes: always make a guess first.',
   'Wind side: wind direction at the top, dot above the center; then the course at the top; then push the grid until the dot lies on the true airspeed; read.',
   'True with true: true course with the forecast wind, never with the magnetic wind from a tower. AIM 7-1-5, 4-3-6.',
   'An electronic flight computer is also fine. PHAK 16-12.',
   'The way the hands move on the wheel is the standard use of the instrument; the handbook names the E6B but does not print these steps. Pending CFI review.']),
'09-before': dict(more=', Aeronautical Information Manual (faa.gov online edition), 14 CFR 91.103, 91.119, 91.151 and 91.159 (eCFR), Chart Users\' Guide', covers='What happens on the ground: weather, NOTAMs, the airport, a cruising altitude that fits the rules and the mountains, the navigation log, the flight plan and a plan B.', terms=[
   ('NOTAM', 'A short message about what is different today', 'AIM 5-1-3'),
   ('VFR cruising altitude', 'Magnetic course 000 to 179: odd thousands plus 500. 180 to 359: even thousands plus 500', '14 CFR 91.159, more than 3,000 feet above the ground'),
   ('Navigation log', 'One sheet with every checkpoint, heading, mile, minute and gallon', 'PHAK 16-21'),
   ('Flight plan', 'A message that tells Flight Service where you go', '"Filing a flight plan is not required by regulations; however, it is a good operating practice" PHAK 16-21')], must=[
   'Before the flight, the pilot in command must know everything important about it. 14 CFR 91.103.',
   'The rule for the altitude looks at the magnetic course, not at the heading. 14 CFR 91.159.',
   'The altitude must also clear the highest ground with room to spare, and must be worth the climb.',
   'Close the flight plan yourself. If it is not closed, the search begins half an hour after the planned arrival. AIM 5-1-14.',
   'Choose the second airport on the ground, not in the air.']),
'10-fly': dict(more=', Pilot/Controller Glossary, 14 CFR 91.151 (eCFR)', covers='The leg in the air: heading, checkpoint, clock, compare and correct, what the clock says about the wind, and how to get back to the line.', terms=[
   ('Pilotage', 'You compare the land with the chart', '"Pilotage is navigation by reference to landmarks or checkpoints." PHAK 16-12'),
   ('Dead reckoning', 'You work out your place from time, speed, distance and direction', '"Dead reckoning is navigation solely by means of computations based on time, airspeed, distance, and direction." PHAK 16-13'),
   ('Abeam', 'Exactly beside you', 'Pilot/Controller Glossary'),
   ('ETA', 'Estimated time of arrival', 'Pilot/Controller Glossary'),
   ('Bracket', 'A long thing beside your line that works like a fence', '"select features that make useful boundaries or brackets on each side of the course" PHAK 16-12')], must=[
   'Write the takeoff time down. Without it, the clock cannot help you.',
   'If a checkpoint does not come, hold the heading and wait for the next one.',
   '1 in 60: miles beside the line, times 60, divided by the miles flown, gives the degrees.',
   'Double the degrees to come back to the line, then take one half away to stay on it.',
   'In the practical test: checkpoints within 3 nautical miles and within 5 minutes of the plan. ACS Area VI, Task A.',
   'The heading indicator drifts: set it to the compass about every 15 minutes. PHAK 8-22.']),
'11-where': dict(more='', covers='Practice: finding your place on the chart from what you see out of the window, with four steps and five windows.', terms=[
   ('Line', 'A road, a river or a railroad: half an answer', 'PHAK 16-12'),
   ('Point', 'Two lines that cross, or something that exists only once: the whole answer', 'PHAK 16-12')], must=[
   'Four steps: the last sure place, the time since then, from big to small, three things must fit.',
   '"Never place complete reliance on any single" thing on the ground: PHAK 16-12.',
   'Look for the thing that does not fit. Two times maybe means no.',
   'In haze: big checkpoints, close together and close to the line, and turn around while you still know the way back.',
   'The four steps and the five windows are this course\'s own practice, built on PHAK 16-12 and 16-13. Pending CFI review.']),
'12-vor': dict(more=', Aeronautical Information Manual (faa.gov online edition), Instrument Flying Handbook ch. 9, Chart Users\' Guide', covers='What a VOR is, the four parts of the instrument, how to be sure that it is the right station, and how to read on which line you are.', terms=[
   ('VOR', 'A radio station that sends lines out in every direction', '"it can be visualized as being similar to the spokes from the hub of a wheel" PHAK 16-22'),
   ('Radial', 'One line, from the station outward, with a magnetic number', '"a radial is defined as a line of magnetic bearing extending outward from the VOR station" PHAK 16-22'),
   ('OBS', 'The knob that asks for a line', '"an omnibearing selector (OBS) sometimes referred to as the course selector" PHAK 16-22'),
   ('Needle', 'Shows where the line is: left, right or on it', 'PHAK 16-22 to 16-24'),
   ('TO/FROM', 'Says where the number at the top takes you', '"If the flag displays a "TO," the course shown on the course selector must be flown to the station" PHAK 16-24')], must=[
   'Tune, listen, look. "The only positive method of identifying a VOR is by its Morse Code identification or by the recorded automatic voice identification" AIM 1-1-3.',
   'No tones, or T-E-S-T: somebody may be working on it. Do not use it. AIM 1-1-3.',
   'VOR signals "are subject to line-of-sight restrictions" PHAK 16-22.',
   'FROM tells you where you are. TO tells you where to fly.',
   'Each step on the dial is about 2 degrees; at the edge you are 12 degrees or more off. PHAK 16-26, Instrument Flying Handbook ch. 9.',
   'The needle does not know where your nose points.']),
'13-vor-fly': dict(more='', covers='Flying with a VOR: to the station, away from it, in the wind, onto another line, over the station, and the trap where the needle says the opposite.', terms=[
   ('Tracking', 'Staying on the line, with the wind', 'PHAK 16-25'),
   ('Reverse sensing', 'Number and heading are opposite, so the needle points the wrong way', 'PHAK 16-26'),
   ('Intercept', 'Flying to another line at an angle', 'PHAK 16-27'),
   ('Station passage', 'TO becomes FROM', 'PHAK 16-25')], must=[
   'To the station: flag TO. Away from it: flag FROM. The number at the top is about the same as your heading. PHAK 16-26.',
   'Turn to the needle, 20 degrees; when it is back in the middle, turn back only half. PHAK 16-25.',
   'To get onto another line: more degrees than you are off, but never more than 90. PHAK 16-27.',
   'Over the station, hold the heading; do not follow the nervous needle. Straight on, "the course selector should not be changed" PHAK 16-25.',
   'The practice line: radial 287 from Aviationary to Cedar Flats, heading 297 in the forecast wind.']),
'14-gps-radar': dict(more=', Aeronautical Information Manual (faa.gov online edition)', covers='GPS: what it is, its words, why the straight line is not always a good one, how it can fail, and how a controller with radar can help.', terms=[
   ('GPS', 'Satellites that tell you your place', 'PHAK 16-32, AIM 1-1-17'),
   ('RAIM', 'The box checks itself and warns you', '"receiver autonomous integrity monitoring (RAIM) to determine if a satellite is providing corrupted information" PHAK 16-32'),
   ('Database', 'The map inside the box; it gets old', '"Extensive navigation databases are common features in aircraft GPS receivers." PHAK 16-32'),
   ('TRK, DTK, GS, DIS, ETE', 'Where you move, where you want to go, groundspeed, distance left, time left', 'Usual names on GPS screens; the names differ from box to box'),
   ('Flight following', 'A controller watches your flight and tells you about traffic', 'AIM 4-1-15')], must=[
   '"Many VFR GPS receivers and all hand-held units are not equipped with RAIM alerting capability." PHAK 16-32.',
   'First the chart, then the box: ground, airspace and places to land along the line.',
   'Never only one: eyes and chart, clock and compass, VOR and GPS are a team.',
   'If the box and the land do not fit, believe your eyes first.',
   'Flight following is extra help when the controller has time. You still look outside, and you still stay out of clouds. AIM 4-1-15.']),
'15-divert-lost': dict(more=', Aeronautical Information Manual (faa.gov online edition), 14 CFR 91.137 (eCFR)', covers='When the plan does not work: changing it early, turning first and calculating later, what to do when you are lost, one last practice, and everything once more.', terms=[
   ('Diversion', 'You fly to another airport than planned', '"in an emergency, divert promptly toward your alternate destination" PHAK 16-34'),
   ('TFR', 'A flight ban for a time, for example over a fire', '14 CFR 91.137'),
   ('Rule of thumb', 'A quick way that is good enough', '"take advantage of all possible shortcuts and rule-of-thumb computations" PHAK 16-34'),
   ('121.5 and 7700', 'The emergency frequency and the emergency code', 'AIM 6-3-1, 6-2-2')], must=[
   'Decide early, while you still have fuel, daylight and clear air.',
   'Turn first, then calculate. Begin at a place that nobody can miss, and write down the time. PHAK 16-34.',
   'Lost: hold the heading, use the clock, climb, use everything you have, and ask. "If confused, hold the heading." PHAK 16-12.',
   '"If a town or city cannot be seen, the first thing to do is climb" PHAK 16-34.',
   'Asking for help early is what the FAA wants. AIM 6-3-1.',
   'The FAA lists these steps in its own order; the videos put them into the order that a beginner can remember. Pending CFI review.']),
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
