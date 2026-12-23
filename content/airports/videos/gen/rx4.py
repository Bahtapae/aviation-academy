"""Section 7 (Airports and Radio Communication) videos, part 4: who you talk to (5 videos). Writes 04-who/v1..v5/video.json.
Facts: AIM 4-1-1, 4-1-2, 4-1-3, 4-1-9, 4-1-11, 4-1-13, 4-2-3, 4-2-6, 4-2-14, 4-3-14, 7-1-2; the Pilot/Controller Glossary; Chart Users' Guide p. 15."""
import sys
from rx import *
F = '04-who'
YOU = at(*SPOT6, k=K)
DOWNW2 = cam((-560, -330, 190), (-254, -108, 78), 56)          # beside you in the air at Cedar Flats, the field below
NAME = lambda t, text, **kw: word(t, text, xy=[960, 130], kind='big', fs=60, **kw)


def v1():
    v = RX(F + '/v1', 4, 1, 'Key idea', 'Who is who, on one flight', music=0, poster=70, verify=['Many airports have no Approach of their own, and at a small towered airport one person may work Ground and Tower. The video shows the usual order.']); S, E = v.S, v.E
    a1 = v.n('a1', 'Now you know how to talk. But who is on the other end? Let us follow one flight, and meet them one by one.')
    v.sh('SCENE', 'One flight', 'A flight drawn from the side, from one airport to another, with a question mark over each part of it; the airplane starts to roll',
         flat('sky', marks=Trip.marks({}, fly=[(.1, 150), (S('a1', 'Let us', 1.2), 250), ('@end', 330)])), [a1], sfx=QUIET)
    b1 = v.n('b1', 'On the ground, you talk to Ground. That is a controller, up in the tower, who runs the taxiways. You do not taxi out there until Ground tells you how.', 'aim-4-3-14', 'aim-4-3-18')
    v.sh('TEACH', 'Ground: the taxiways', '3D: the controller\'s view from the tower over the ramp and the taxiway, with airplanes taxiing',
         scene(cam((-338, 452, 30), (-150, 330, 1), 52), {'you': at(*SPOT6, k=2.3), 'oth': go((0, (-120, 205, 0), 0), (16, (-120, 330, 0), 0), k=2.3), 'p2': at(-203, 255, 90, k=2.3)}, words=[NAME([S('b1', 'you talk to Ground', .4), '@end'], 'Ground: the taxiways', color='green')], marks=[mk('path', [S('b1', 'taxiways'), '@end'], path=[[-120, 90, 0], [-120, 640, 0]], straight=True, color='green', w=16, dur=1.2)]), [b1], sfx=TAXI)
    b2 = v.n('b2', 'At the runway, you change to Tower. Tower runs the runways, and the sky close around the airport. Every takeoff and every landing needs a yes from Tower.', 'aim-4-1-2', 'aim-4-3-2', 'cfr-91-129')
    v.sh('TEACH', 'Tower: the runways', '3D: behind an airplane that comes in to land, with runway 18 and the airport ahead of it',
         scene(cam((34, 2024, 76), (-14, 1700, 30), 56), {'p2': go((0, (0, 1972, 64), 180), (16, (0, 1930, 60), 180), k=1.7)}, words=[NAME([S('b2', 'you change to Tower', .5), '@end'], 'Tower: the runways', color='blue')]), [b2], sfx=CRUISE)
    c1 = v.n('c1', 'A few miles out, you may get Departure. And when you come back, the same people are called Approach. They sit in a dark room, with no windows. To them, you are a dot on a screen.', 'aim-4-2-6', 'aim-4-1-18')
    v.sh('TEACH', 'Departure and Approach: the sky around', '3D: your Cessna in the air; beside it the controller\'s screen, where it is a small moving dot with its name',
         scene(DOWNW, {'you': downwind(22)}, words=[word([S('c1', 'Departure'), S('c1', 'And when')], 'Departure: going out', xy=[1420, 900], kind='big', color='violet', fs=54), word([S('c1', 'Approach'), '@end'], 'Approach: coming in', xy=[1420, 900], kind='big', color='violet', fs=54)],
               cards=[card('scope', [1000, 70, 840], S('c1', 'A few'), w=840, h=740, tg=[{'id': 'you', 'tone': '#FFB48A', 'keys': [{'t': 0, 'x': .30, 'y': .74}, {'t': '@end', 'x': .46, 'y': .52}], 'tag': [{'t': S('c1', 'you are a dot'), 'l1': 'N172AV'}]}, {'id': 'a', 'keys': [{'t': 0, 'x': .78, 'y': .22}, {'t': '@end', 'x': .62, 'y': .34}]}, {'id': 'b', 'keys': [{'t': 0, 'x': .16, 'y': .30}, {'t': '@end', 'x': .30, 'y': .22}]}])]), [c1], sfx=CABIN)
    c2 = v.n('c2', 'And far from the big airports, there is Center. One Center looks after a huge piece of the country.', 'aim-4-1-1')
    c3 = v.n('c3', 'So one flight can sound like this. Ground. Tower. Departure. Center. Approach. Tower. And Ground again. Different people, one after another.', 'aim-4-2-6')
    v.sh('TEACH', 'The whole flight', 'The flight from the side again: each part gets its color and its name while the airplane flies through it',
         flat('sky', marks=Trip.marks({'ctr': S('c2', 'there is Center', .3), 'gnd': S('c3', 'Ground.'), 'twr': S('c3', 'Tower.'), 'dep': S('c3', 'Departure.'), 'app': S('c3', 'Approach.'), 'twr2': S('c3', 'Approach.', 1.1), 'gnd2': S('c3', 'And Ground')}, ask=False,
              fly=[(.1, 890), (S('c2', 'One Center'), 1000), (S('c3', None, -.5), 1040), (S('c3', None, -.4), 200), (S('c3', 'Ground.', .3), 330), (S('c3', 'Tower.', .3), 500), (S('c3', 'Departure.', .3), 700), (S('c3', 'Center.', .3), 960), (S('c3', 'Approach.', .3), 1210), (S('c3', 'Approach.', 1.3), 1430), (S('c3', 'And Ground', .3), 1650), ('@end', 1700)])), [c2, c3], sfx=CRUISE)
    d1 = v.n('d1', 'All of these are controllers. When they tell you to do something, you do it, or you tell them that you cannot.', 'cfr-91-123', 'aim-4-4-1')
    d2 = v.n('d2', 'Two more people can help you, but they do not direct you. Flight Service, for weather and flight plans. And UNICOM, often the front desk of a small airport.', 'aim-4-1-3', 'aim-4-1-9')
    v.sh('TEACH', 'Who directs you, and who only helps', '3D: your Cessna on the ramp with the tower behind it; a list: Ground, Tower, Approach and Center tell you what to do, Flight Service and UNICOM only help',
         scene(NEAR2, {'you': YOU}, cards=[words([850, 130, 990], [w(.3, 'Controllers', 'Ground, Tower, Approach, Center', 'ok', note='They tell you what to do'), w(S('d2', 'Flight Service'), 'Flight Service', 'Weather and flight plans', note='Helps you'), w(S('d2', 'And UNICOM'), 'UNICOM', 'A small airport\'s front desk', note='Helps you')], fs=44)]), [d1, d2], sfx=RAMPS)
    e1 = v.n('e1', 'Your turn. You are parked, and you want to taxi. Who do you call?', wait=2.6)
    e2 = v.n('e2', 'Ground. Now you are ten miles away, and you want to land here. Who do you call?', wait=2.6)
    e3 = v.n('e3', 'Tower. Next, a voice that never stops talking, and never listens.', 'aim-4-3-2')
    v.sh('LIST', 'Your turn', 'The flight from the side with question marks: first the airplane is parked, then it is on its way in; each answer appears after a pause',
         flat('warm', marks=[*Trip.marks({'gnd': S('e2'), 'twr2': S('e3')}, ask=False, fly=[(.1, 170), (S('e2', 'Now you'), 171), (S('e2', 'Now you', .9), 1230), ('@end', 1330)])],
              cards=[turn([560, 60, 800], E('e1', '$', .1), S('e2', None, -.1), text='Who do you call?'), turn([560, 60, 800], E('e2', '$', .1), S('e3', None, -.1), text='Who do you call?')]), [e1, e2, e3], sfx=[*QUIET, beep(E('e1', '$', .1)), beep(E('e2', '$', .1))])
    v.save()


# the recordings: short sentences, one fact each
ATIS = [('t', 'One six five three Zulu.'), ('w', 'Wind one niner zero at eight.'), ('v', 'Visibility one zero.'), ('c', 'Few clouds at five thousand.'), ('d', 'Temperature one eight, dew point six.'), ('a', 'Altimeter three zero one two.'), ('r', 'Landing and departing runway one eight.'), ('i', 'Advise on initial contact you have information Kilo.')]


def v2():
    v = RX(F + '/v2', 4, 2, 'How it works', 'The recording: ATIS', music=1, poster=57, verify=['The recording is worded like the examples in AIM 4-1-13, a little shorter. A real one can also hold notices about closed taxiways, birds and more.']); S, E = v.S, v.E
    r0 = v.call('r0', 'atis', [('n', 'Aviationary Field, information Kilo.')], 'aim-4-1-13', at='twr')
    a1 = v.n('a1', 'Before you call anybody, listen to this. It is a recording. It gives the weather and the runway in use, over and over, all day. It is called ATIS.', 'aim-4-1-13')
    a2 = v.n('a2', 'You do not answer it. You just listen, as many times as you like.', 'aim-4-1-13')
    v.sh('SCENE', 'A voice that never stops', '3D: the control tower on a clear day, sending out rings: the recording',
         scene(cam((-300, 395, 14), (-352, 470, 23), 56), {}, words=[NAME([S('a1', 'ATIS'), S('a2')], 'ATIS'), NAME([S('a2'), '@end'], 'Listen only')]), [r0, a1, a2], sfx=QUIET)
    b1 = v.n('b1', 'Here is the whole thing. Look at what each part means.', gap=.4)
    r1 = v.call('r1', 'atis', ATIS, 'aim-4-1-13', strip=False, speed=.9)
    R = lambda k, up, b, s, note=None: w(S('r1', dict(ATIS)[k]), b, s, st=E('r1', up, -.35), **({'note': note, 'nt': E('r1', up, -.1)} if note else {}))
    v.sh('TEACH', 'Every part of it', 'As the recording is heard, a table fills in: time, wind, visibility, clouds, temperature and dew point, altimeter, runway',
         flat('sky', words=[intro(S('r1', None, -.2), 'What each part means')], cards=[words([110, 60, 1700], [R('t', 'One six five three Zulu.', 'Time', '1653 Zulu'), R('w', 'eight.', 'Wind', 'from 190 degrees, 8 knots'), R('v', 'one zero.', 'Visibility', '10 miles'), R('c', 'thousand.', 'Clouds', 'a few, 5,000 feet up'), R('d', 'six.', 'Temperature', '18, dew point 6'), R('a', 'one two.', 'Altimeter', '30.12'), R('r', 'runway one eight.', 'Runway', '18')], S('r1', None, -.2), fs=52)]), [b1, r1], sfx=QUIET)
    c1 = v.n('c1', 'You do not need to remember it all. Write down four things. The letter. The wind. The altimeter. And the runway.', 'aim-4-1-13')
    v.sh('TEACH', 'Write down four things', '3D: your Cessna on the ramp; a small note with four lines: letter, wind, altimeter, runway',
         scene(NEAR2, {'you': YOU}, cards=[card('sheet', [1060, 110, 780], S('c1', 'Write'), fs=66, title='Your note', rows=[{'s': 'Letter', 't': S('c1', 'The letter')}, {'s': 'Wind', 't': S('c1', 'The wind')}, {'s': 'Altimeter', 't': S('c1', 'The alt')}, {'s': 'Runway', 't': S('c1', 'And the')}])]), [c1], sfx=RAMPS)
    d1 = v.n('d1', 'Why a letter? This one is Kilo. When the weather or the runway changes, they make a new one, and it gets the next letter. Lima.', 'aim-4-1-13')
    d2 = v.n('d2', 'So on your first call, you say which one you have.', 'aim-4-1-13', 'aim-4-2-3', gap=.3)
    y1 = v.call('y1', 'you', [('x', 'Aviationary Ground, ' + ME + ', at the main ramp, ready to taxi,'), ('k', 'with information Kilo.')], 'aim-4-1-13', hl=['k:hl'])
    v.sh('TEACH', 'Which one do you have?', '3D: your Cessna on the ramp and two letters, K and then L; then your first call, with the words information Kilo lit',
         scene(NEAR2, {'you': YOU}, cards=[digits([960, 210, 880], [{'t': S('d1', 'This one'), 'items': [{'d': 'K', 'w': 'Kilo', 't': S('d1', 'Kilo')}]}, {'t': S('d1', 'Lima', -.15), 'items': [{'d': 'L', 'w': 'Lima', 't': S('d1', 'Lima')}]}], fs=170) | {'t': [S('d1', 'This one'), S('d2')]}]), [d1, d2, y1], sfx=RAMPS)
    e1 = v.n('e1', 'At a small airport, a machine often reads the weather. It is called AWOS, or ASOS. It has no letter. And it never tells you the runway. You choose that yourself, from the wind.', 'aim-4-3-27', 'ac-90-66c')
    r2 = v.call('r2', 'awos', [('x', 'Cedar Flats automated weather observation. Wind three two zero at eight.')], 'aim-4-3-27', at=[120, 140, 8])
    v.sh('TEACH', 'A machine: AWOS', '3D: the small airport Cedar Flats with its runway and its windsock; the machine reads out the wind',
         scene(cam((106, 121, 5.4), (121, 141, 7.4), 40), {}, ap='KXYW', wind=[320, 10], words=[NAME([S('e1', 'AWOS'), S('e1', 'It has')], 'AWOS or ASOS'), NAME([S('e1', 'It has'), S('e1', 'And it never')], 'No letter'), NAME([S('e1', 'And it never'), S('r2')], 'No runway: you choose')]), [e1, r2], sfx=[snd('wind', -22)])
    f1 = v.n('f1', 'Your turn. Get a pencil, and write down the four things.', gap=.7)
    r3 = v.call('r3', 'atis', [('n', 'Aviationary Field, information Lima.'), ('w', 'Wind two one zero at one two.'), ('v', 'Visibility one zero.'), ('a', 'Altimeter three zero zero niner.'), ('r', 'Landing and departing runway one eight.')], 'aim-4-1-13', strip=False, wait=2.5)
    f2 = v.n('f2', 'Lima. Two one zero at one two. Three zero zero niner. Runway one eight.')
    v.sh('LIST', 'Your turn: write it down', 'An empty note; a new recording is heard, there is time to write, and then the four answers appear',
         flat('warm', cards=[card('sheet', [180, 130, 800], .1, fs=88, title='Your note', rows=[{'s': 'L', 't': S('f2')}, {'s': '210 at 12', 't': S('f2', 'Two one')}, {'s': '30.09', 't': S('f2', 'Three zero')}, {'s': 'Runway 18', 't': S('f2', 'Runway')}]), turn([1080, 420, 760], E('r3', '$', .1), S('f2', None, -.1), text='Write it down')], words=[word([S('r3', None, -.5), E('r3')], 'Listen', xy=[1460, 500], kind='big', fs=84)]), [f1, r3, f2], sfx=[*QUIET, beep(E('r3', '$', .1))])
    v.save()


BLUE = lambda x=620, y=300, s=1.25: chart_ap(x, y, 'AVIATIONARY', 'KXYZ', ['CT - 118.3 * (C)', 'ATIS 125.65'], s=s)
MAG = lambda x=620, y=300, s=1.25: chart_ap(x, y, 'CEDAR FLATS', 'KXYW', ['122.8 (C)', 'AWOS 119.025'], tower=False, s=s, rwy=((150, 1.0),))
MESA = lambda: chart_ap(620, 300, 'RED MESA', 'KXYV', ['123.0 (C)', 'AWOS 118.375'], tower=False, s=1.25, rwy=((120, 1.0),))
LIT = lambda x, y, w_, h=88: f'<rect x="{x}" y="{y}" width="{w_}" height="{h}" rx="16" fill="#FFD36B"/>'
page = lambda rows, t, **kw: card('sheet', [110, 90, 1000], t, fs=58, title='Aviationary Field', rows=rows, **kw)


def v3():
    v = RX(F + '/v3', 4, 3, 'Watch it done', 'Where do the numbers come from?', music=2, poster=62, verify=['The Chart Supplement page and the chart labels are simplified. Real ones hold much more.', 'Aviationary Field\'s tower is open from 6 AM to 10 PM local time (fictional).']); S, E = v.S, v.E
    a1 = v.n('a1', 'Everyone on the radio has a number. But nobody will read you the list while you fly. So find the numbers on the ground, before the flight.', 'acs-iii-a')
    v.sh('SCENE', 'Everyone has a number', '3D: the airport from above with the tower, the taxiway and the runway, each with an empty number box: three dots',
         scene(cam((-330, -60, 210), (-120, 620, 0), 56), {'you': at(*SPOT6, k=3)}, words=[word([S('a1', 'Everyone'), '@end'], 'Weather: ?', [-352, 470, 40], dy=-70, kind='big'), word([S('a1', 'Everyone', .5), '@end'], 'Ground: ?', [-120, 560, 0], dy=-110, kind='big', color='green'), word([S('a1', 'Everyone', 1), '@end'], 'Tower: ?', [0, 900, 0], dy=-110, dx=130, kind='big', color='blue')]), [a1], sfx=QUIET)
    b1 = v.n('b1', 'The best place is the Chart Supplement. It is a free book from the FAA, online, and almost every airport is in it. Look for the word communications.', 'acs-iii-a', 'aim-4-1-9')
    b2 = v.n('b2', 'There they are. ATIS, one two five point six five. Ground, one two one point seven. Tower, one one eight point three.', 'acs-iii-a')
    v.sh('TEACH', 'The Chart Supplement', 'A page of a book about Aviationary Field: the word communications is lit, then the three frequencies appear one by one',
         flat('sky', cards=[page([{'s': [{'k': 'com', 's': 'COMMUNICATIONS'}], 't': S('b1', 'almost every')}, {'s': 'ATIS  125.65', 't': E('b2', 'six five.', -.3), 'cls': 'm'}, {'s': 'GND  121.7', 't': E('b2', 'seven.', -.3), 'cls': 'm'}, {'s': 'TOWER  118.3', 't': E('b2', 'three.', -.3), 'cls': 'm'}], S('b1', 'Chart Supplement'), hi=[{'t': [S('b1', 'Look for'), '@end'], 'k': 'com'}])],
              words=[intro(S('b1', 'Chart Supplement', -.1), 'Where are the frequencies?'), word([S('b1', 'Chart Supplement'), '@end'], 'Chart Supplement', xy=[1500, 330], kind='big', fs=58), word([S('b1', 'free book'), '@end'], 'Free, on faa.gov', xy=[1500, 470], kind='big', fs=50)]), [b1, b2], sfx=QUIET)
    c1 = v.n('c1', 'Your chart has them too, right beside the airport. C T means control tower. And look at the color. Blue: this airport has a tower.', 'cug-15')
    v.sh('TEACH', 'On the chart: blue', 'A piece of a chart: Aviationary Field printed in blue, with CT and the tower\'s frequency; the letters CT are lit',
         flat('sky', marks=[html([.05, '@end'], paper()), html([.05, '@end'], BLUE()), html([S('c1', 'C T'), S('c1', 'And look')], LIT(360, 527, 110) + BLUE())], words=[word([S('c1', 'control tower'), '@end'], 'CT = control tower', xy=[1530, 380], kind='big', fs=54), word([S('c1', 'Blue'), '@end'], 'Blue = has a tower', xy=[1530, 530], kind='big', fs=54, color='blue')]), [c1], sfx=QUIET)
    c2 = v.n('c2', 'This one is magenta: no tower. So look for the C in a circle. The number beside it is the CTAF, the one channel that all the pilots here share. One two two point eight.', 'cug-15', 'aim-4-1-9')
    v.sh('TEACH', 'On the chart: magenta', 'The same piece of chart with Cedar Flats, printed in magenta, no tower; the C in a circle and its frequency are lit',
         flat('sky', marks=[html([.05, '@end'], paper()), html([.05, '@end'], MAG()), html([S('c2', 'look for the C'), '@end'], LIT(660, 527, 90) + MAG()), html([S('c2', 'The number'), '@end'], LIT(468, 527, 290) + MAG())], words=[word([S('c2', 'no tower'), '@end'], 'Magenta = no tower', xy=[1530, 380], kind='big', fs=54), word([S('c2', 'CTAF'), '@end'], 'Circled C = CTAF', xy=[1530, 530], kind='big', fs=54)]), [c2], sfx=QUIET)
    d1 = v.n('d1', 'One more thing. See the little star? It means that this tower is not open all the time. Ours closes at ten at night. Then there is no Tower and no Ground, and the same number becomes the CTAF.', 'cug-15', 'ac-90-66c')
    v.sh('TEACH', 'The star: not always open', '3D: the airport at dusk with its lights on; the chart label with its star; then the words tower closed: talk on the CTAF',
         scene(cam((-255, 330, 9), (-308, 492, 19), 58), {}, tod='dusk', lights=1, marks=[html([S('d1', 'See the'), S('d1', 'Ours closes')], '<rect x="860" y="330" width="960" height="250" rx="20" fill="#EEF3DF" stroke="#fff" stroke-width="10"/>'), html([S('d1', 'See the'), S('d1', 'Ours closes')], '<text x="1000" y="480" style="font:750 76px &quot;IBM Plex Mono&quot;;fill:#1F6FB5">CT - 118.3</text><text x="1580" y="512" text-anchor="middle" style="font:850 110px Archivo;fill:#1F6FB5">*</text>'), mk('ring', [S('d1', 'the little star'), S('d1', 'Ours closes')], p={'xy': [1580, 462]}, r=62)],
               words=[word([S('d1', 'Ours closes'), S('d1', 'Then there')], 'Closes at 10 PM', xy=[1340, 400], kind='big', fs=60), word([S('d1', 'no Tower'), '@end'], 'Tower closed', xy=[1340, 340], kind='big', fs=60), word([S('d1', 'the same number'), '@end'], 'Now it is the CTAF', xy=[1340, 480], kind='big hot', fs=60)]), [d1], sfx=QUIET)
    e1 = v.n('e1', 'Now write them down in the order you will use them. The weather. Ground. Tower. And then, for the airport where you are going: its weather, and its CTAF.', 'acs-iii-a')
    v.sh('TEACH', 'In the order you use them', '3D: your Cessna on the ramp; a note with five lines in order: weather, Ground, Tower, then the other airport\'s weather and CTAF',
         scene(NEAR2, {'you': YOU}, cards=[card('sheet', [1000, 90, 840], S('e1', 'Now write'), fs=60, title='My frequencies', rows=[{'s': '1  Weather', 't': S('e1', 'The weather')}, {'s': '2  Ground', 't': S('e1', 'Ground')}, {'s': '3  Tower', 't': S('e1', 'Tower')}, {'s': '4  Weather there', 't': S('e1', 'its weather')}, {'s': '5  CTAF there', 't': S('e1', 'and its CTAF')}])]), [e1], sfx=RAMPS)
    f1 = v.n('f1', 'Your turn. Here is an airport you have never seen. Does it have a tower? And which number do you talk on?', wait=5.0)
    f2 = v.n('f2', 'It is magenta, so there is no tower. You talk on one two three point zero.', 'cug-15')
    v.sh('LIST', 'Your turn', 'A piece of chart with an unknown airport printed in magenta; after a pause the answer: no tower, and the frequency beside the circled C',
         flat('warm', marks=[html([.05, '@end'], paper()), html([.05, '@end'], MESA()), html([S('f2', 'You talk'), '@end'], LIT(468, 527, 290) + MESA())],
              words=[word([S('f2', 'It is'), '@end'], 'No tower', xy=[1530, 380], kind='big', fs=60), word([E('f2', '$', -.8), '@end'], '123.0', xy=[1530, 530], kind='big hot', fs=72)], cards=[turn([1210, 420, 640], E('f1', '$', .1), S('f2', None, -.1), text='Tower? Number?')]), [f1, f2], sfx=[*QUIET, beep(E('f1', '$', .1))])
    v.save()


def v4():
    v = RX(F + '/v4', 4, 4, 'Watch it done', 'Changing to someone else', music=3, poster=40.0, verify=['Going back to the last frequency when nobody answers is common practice; AIM 4-2-3 says to check your radios and try again.']); S, E = v.S, v.E
    g1 = v.call('g1', 'gnd', [('n', ME + ','), ('w', 'contact Tower, one one eight point three.')], 'pcg', 'aim-4-3-14', hl=['w:hl'])
    a1 = v.n('a1', 'You will hear this on every flight. It means: you are finished with me. Go and talk to someone else.', 'pcg')
    v.sh('SCENE', 'Contact Tower', '3D: your Cessna waits near the runway; Ground tells you to contact Tower', scene(cam((-152, 1462, 8), (-60, 1530, 1.5), 62), {'you': at(-120, 1497, 0, k=1.3)}), [g1, a1], sfx=TAXI)
    b1 = v.n('b1', 'Four steps. One: say the number back. Do not just disappear, or they will wonder if you heard it.', 'aim-4-2-3', gap=.3)
    y1 = v.call('y1', 'you', [('x', 'One one eight point three, ' + ME + '.')], 'aim-4-2-3', strip=False)
    b2 = v.n('b2', 'Two: swap the number on your radio.', 'aim-4-2-3')
    b3 = v.n('b3', 'Three: listen first. Somebody may be talking.', 'aim-4-2-2')
    b4 = v.n('b4', 'Four: call.', 'aim-4-2-3', gap=.3)
    y2 = v.call('y2', 'you', [('x', 'Aviationary Tower, ' + ME + ', holding short of runway one eight, ready for takeoff.')], 'aim-4-2-3', strip=False)
    v.sh('TEACH', 'Four steps', 'The drawn radio: Ground is active and Tower waits in standby; the numbers swap at step two; the four steps are named one by one',
         flat('sky', cards=[com([110, 80, 1700], radios=1, audio=False, st={'com1': {'act': '121.70', 'sby': ''}}, keys=[{'t': E('y1', 'three,'), 'set': {'com1': {'sby': '118.30'}}, 'press': 'tune1'}, {'t': S('b2', 'swap'), 'flip': 1}], hot=[{'t': [S('b2', 'swap', -.3), S('b3')], 'k': 'flip1'}])],
              words=[word([S('b1', 'say the'), S('b2')], '1  Say it back', xy=[960, 620], kind='big', fs=64), word([S('b2'), S('b3')], '2  Swap', xy=[960, 620], kind='big', fs=64), word([S('b3'), S('b4')], '3  Listen', xy=[960, 620], kind='big', fs=64), word([S('b4'), '@end'], '4  Call', xy=[960, 620], kind='big', fs=64)], strips=True), [b1, y1, b2, b3, b4, y2], sfx=CABIN, talk={'y1': {'strip': True}, 'y2': {'strip': True}})
    c1 = v.n('c1', 'Now one word changes everything. Listen.', gap=.3)
    g2 = v.call('g2', 'gnd', [('n', ME + ','), ('m', 'monitor'), ('w', 'Tower, one one eight point three.')], 'pcg', 'aim-4-3-14', hl=['m:hl'])
    c2 = v.n('c2', 'Contact means: go there and talk. Monitor means: go there and only listen. Do not call. They know about you, and they will call you.', 'pcg', 'aim-4-3-14')
    v.sh('TEACH', 'Contact or monitor', '3D: your Cessna near the runway; the word monitor lights up in the call; then two rows: contact means go and talk, monitor means go and listen',
         scene(cam((-152, 1462, 8), (-60, 1530, 1.5), 62), {'you': at(-120, 1497, 0, k=1.3)}, cards=[words([900, 90, 950], [w(S('c2'), 'Contact', 'Go there and talk.', 'ok', st=S('c2', 'go there')), w(S('c2', 'Monitor'), 'Monitor', 'Go there and only listen.', st=S('c2', 'only listen', -.4), note='They will call you.', nt=S('c2', 'they will call'))], S('c2', None, -.2), fs=54)]), [c1, g2, c2], sfx=TAXI)
    d1 = v.n('d1', 'After landing, you may hear a short version.', 'aim-4-3-14', gap=.3)
    t1 = v.call('t1', 'twr', [('n', ME + ','), ('w', 'contact Ground, point seven.')], 'aim-4-3-14', hl=['w:hl'])
    d2 = v.n('d2', 'Point seven? Ground is almost always one two one point something. So they say only the end. One two one point seven.', 'aim-4-3-14')
    v.sh('TEACH', 'Point seven', '3D: your Cessna has turned off the runway; Tower says point seven; the full number 121.7 is put together',
         scene(cam((-86, 603, 9), (-52, 641, 1.5), 60), {'you': go((0, (-54, 640), 270), (16, (-60, 640), 270), k=1.4)}, cards=[digits([700, 60, 1100], [{'t': S('d2'), 'items': digits_of(v, 'd2', '121.7', ['One', 'two', 'one', 'point', 'seven.'])}], fs=104)]), [d1, t1, d2], sfx=TAXI)
    e1 = v.n('e1', 'What if nobody answers on the new number? Check it. Check the volume. Call once more. Still nothing? Go back to the last one, and say so.', 'aim-4-2-3')
    v.sh('TEACH', 'Nobody answers?', '3D: your Cessna in the air; a short list: check the number, check the volume, call again, go back',
         scene(DOWNW, {'you': downwind(18)}, cards=[terms([1010, 150, 830], t=S('e1', 'Check it', -.2), fs=56, items=[term(S('e1', 'Check it'), 'Right number?'), term(S('e1', 'Check the'), 'Volume up?'), term(S('e1', 'Call once'), 'Call once more'), term(S('e1', 'Go back'), 'Go back, and say so')])]), [e1], sfx=CABIN)
    f1 = v.n('f1', 'Your turn. What do you do now?', gap=.3)
    g3 = v.call('g3', 'gnd', [('x', ME + ', monitor Tower, one one eight point three.')], 'pcg', wait=4.0)
    f2 = v.n('f2', 'Say it back. Swap. And then stay quiet, and listen. Tower will call you.', 'pcg')
    v.sh('LIST', 'Your turn', '3D: the airplane near the runway; the call with the word monitor; after a pause the three steps of the answer',
         scene(cam((-152, 1462, 8), (-60, 1530, 1.5), 62), {'you': at(-120, 1497, 0, k=1.3)}, cards=[turn([1040, 330, 780], E('g3', '$', .1), S('f2', None, -.1), text='What do you do?'), terms([1010, 150, 830], t=S('f2', None, -.1), fs=60, items=[term(S('f2'), 'Say it back'), term(S('f2', 'Swap'), 'Swap'), term(S('f2', 'And then'), 'Stay quiet, listen')])], strips=True), [f1, g3, f2], sfx=[*TAXI, beep(E('g3', '$', .1))])
    v.save()


def v5():
    v = RX(F + '/v5', 4, 5, 'Mistakes to avoid', 'They help, but they do not direct', music=4, poster=69, verify=['Flight Service on 122.2: AIM 4-2-14 says most stations have it; local frequencies are printed on the chart.', 'The UNICOM answer is an example. Many small airports have nobody at the desk.']); S, E = v.S, v.E
    a1 = v.n('a1', 'Two friendly voices are not air traffic control. If you mix them up, you could think that you have permission when you do not.', 'aim-4-1-9')
    v.sh('SCENE', 'Not control', '3D: the small airport Cedar Flats with its ramp and building; the names Flight Service and UNICOM appear',
         scene(CEDARR, {'you': at(-122, -60, 60, k=2.2)}, ap='KXYW', words=[word([.4, '@end'], 'Flight Service', xy=[700, 140], kind='big', fs=60), word([1.0, '@end'], 'UNICOM', xy=[1250, 140], kind='big', fs=60)]), [a1], sfx=RAMPS)
    b1 = v.n('b1', 'First, Flight Service. They help every pilot in the country. Before a flight, by phone or online, they give you the weather, and they take your flight plan.', 'aim-4-1-3', 'aim-7-1-2')
    b2 = v.n('b2', 'In the air, you call them on the radio. And their radio name is: Radio. For example, New York Radio. One two two point two works for most of them.', 'aim-4-2-3', 'aim-4-2-6', 'aim-4-2-14')
    b3 = v.n('b3', 'They can also help you when you are lost.', 'aim-4-1-3')
    v.sh('TEACH', 'Flight Service', '3D: your Cessna in the air over farmland; a list of what Flight Service does, then its name on the radio and its frequency',
         scene(PROFILE, {'you': hover(b=34)}, cards=[words([880, 70, 970], [w(S('b1', 'First'), 'Before', 'Weather and flight plans', st=S('b1', 'they give'), note='Phone or 1800wxbrief.com', nt=S('b1', 'by phone')), w(S('b2'), 'In the air', 'New York Radio', st=S('b2', 'New York'), note='122.2 works for most', nt=E('b2', 'point two', -.4)), w(S('b3'), 'Lost?', 'They help you find your way', st=S('b3', 'help'))], fs=48)]), [b1, b2, b3], sfx=CABIN)
    c1 = v.n('c1', 'Now UNICOM. At a small airport, that is often the person at the front desk. You can ask about the wind and the runway.', 'aim-4-1-9', gap=.3)
    y1 = v.call('y1', 'you', [('a', 'Cedar Flats UNICOM, ' + ME + ', one zero miles north, landing Cedar Flats,'), ('r', 'request wind and runway information,'), ('b', 'Cedar Flats.')], 'aim-4-1-9', hl=['r:hl'])
    u1 = v.call('u1', 'uni', [('x', ME + ', Cedar Flats UNICOM. Wind three two zero at eight.'), ('r', 'Runway three three is in use.')], 'aim-4-1-9', hl=['r:hb'])
    v.sh('TEACH', 'UNICOM', '3D: your Cessna in the air; Cedar Flats is small and far ahead, with a ring around it; you ask UNICOM for the wind and the runway, and a friendly voice answers',
         scene(cam((650, 4255, 494), (594, 3257, 363), 50), {'you': go((0, (664, 4202, 481), 188), (32, (661.3, 4187, 481), 188), k=1.6)}, ap='KXYW', wind=[320, 8], marks=[mk('ring', [S('c1', 'small airport'), '@end'], p={'xy': [1135, 512]}, r=250, ry=62)], words=[word([S('c1', 'small airport'), '@end'], 'Cedar Flats', xy=[1135, 402], kind='big', fs=46)]), [c1, y1, u1]   # ten miles north: the airport small and far ahead
        , sfx=CRUISE)
    d1 = v.n('d1', 'Was that a clearance to land? No. It was only information. Nobody here can clear you to land. You look outside, you listen to the other pilots, and you decide.', 'aim-4-1-9', 'ac-90-66c')
    v.sh('TEACH', 'Information, not permission', '3D: Cedar Flats from the air; a red cross: not a clearance; a green check: information',
         scene(DOWNW2, {'you': go((0, (-505, -262, 166), 40), (18, (-499, -256, 166), 40), k=1.7)}, ap='KXYW', cards=[checks([1010, 170, 830], [ck(S('d1', 'No.'), 'Permission to land', ok=False), ck(S('d1', 'It was only'), 'Only information'), ck(S('d1', 'You look'), 'You look, and you decide')], S('d1', 'No.', -.3), fs=54)]), [d1], sfx=CRUISE)
    e1 = v.n('e1', 'Big airports have a UNICOM too. There, it is good for fuel, parking, or a ride. For the runway, ask Tower.', 'aim-4-1-11')
    v.sh('TEACH', 'UNICOM at a big airport', '3D: your Cessna at the fuel island of Aviationary Field', scene(cam((-120, 505, 9), (-182, 556, 4), 56), {'you': at(-166, 536, 120, k=1.75)}, words=[word([S('e1', 'fuel'), '@end'], 'Fuel, parking, a ride', xy=[1370, 170], kind='big', fs=56), word([S('e1', 'For the'), '@end'], 'Runway: ask Tower', xy=[1370, 310], kind='big', fs=56, color='blue')]), [e1], sfx=RAMPS)
    f1 = v.n('f1', 'Your turn. Who can clear you to land? Ground? Flight Service? UNICOM? Or Tower?', wait=3.2)
    f2 = v.n('f2', 'Only Tower. Ground has the taxiways, and the other two only help. Next: you call Ground, and you start to move.', 'aim-4-3-2', 'aim-4-3-14')
    v.sh('LIST', 'Your turn', 'Four names; after a pause only Tower gets a check mark',
         flat('warm', words=[intro(S('f1', 'Ground?', -.35), 'Who can clear you to land?')], cards=[checks([300, 90, 1320], [{'t': S('f1', 'Ground?'), 'name': 'Ground', 'ok': False, 'vt': S('f2', 'Ground has')}, {'t': S('f1', 'Flight'), 'name': 'Flight Service', 'ok': False, 'vt': S('f2', 'and the other')}, {'t': S('f1', 'UNICOM'), 'name': 'UNICOM', 'ok': False, 'vt': S('f2', 'and the other', .3)}, {'t': S('f1', 'Or Tower'), 'name': 'Tower', 'ok': True, 'vt': S('f2')}], S('f1', 'Ground?', -.3), fs=72), turn([580, 850, 760], E('f1', '$', .1), S('f2', None, -.1), text='Who can?')]), [f1, f2], sfx=[*QUIET, beep(E('f1', '$', .1))])
    v.save()


if __name__ == '__main__':
    for f in (sys.argv[1:] or ['v1', 'v2', 'v3', 'v4', 'v5']): globals()[f]()
