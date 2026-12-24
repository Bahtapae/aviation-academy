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
