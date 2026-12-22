"""Section 5 (Weight, Balance and Performance) videos, module 3: the air, pressure altitude and density altitude (5 videos).
Writes content/performance/videos/03-air/v1..v5/video.json. Facts: PHAK FAA-H-8083-25C p. 11-1 to 11-5 and 11-16, ACS 6C
Task I.F. Numbers: Study's own conditions and tables (walkaround/src/wb/lessons.js air, takeoff; data.js)."""
import sys
from wb import *

F = '03-air'
VERIFY_THUMB = 'The 120 ft per °C check is a common rule of thumb, not from the PHAK. Study uses it only as a check on the chart.'
FIELD = {'elev': 5000, 'altim': 30.12, 'oat': 30}


# ---------------------------------------------------------------- v1 Why it matters
def v1():
    v = WBVideo(F + '/v1', 'wb-3-v1', 3, 1, 'Why it matters', 'Same runway, thinner air', music=2, poster=15.0, verify=[VERIFY_TAB])
    c = v.cue
    a1 = v.line('a1', 'This runway is 3,000 feet above sea level. On a cool morning, at 10 degrees Celsius, the handbook table says this airplane needs 2,080 feet to get off the ground and over the trees.', 'wb-tables', 'phak-11-21')
    a2 = v.line('a2', 'That afternoon, it is 35 degrees. Same runway, same airplane, same weight. Now it needs 2,513 feet. That is more than 400 feet longer.', 'wb-tables', 'phak-11-16')
    v.shot('TEACH', 'Morning and afternoon', '3D: the airplane at the start of a runway with trees at the far end; below, the two takeoffs drawn to scale, one after the other',
           'wbf', wb(scene={'load': L3['fixed'], 'world': True, 'place': ground(300), 'scale': 1, 'cam': above_card(300)}, trees={'x': -80, 'z': 0, 'n': 30, 'w': 150}, push=push(1, 1.05, 60, 30),
                     cards=[card('run', [60, 560, 1800], 0.3, fs=30, trees=True, treesAt=2700, P={'elev': 3000, 'altim': 29.92, 'oat': 10, 'kind': 'takeoff'},
                                 runs=[{'t': [c('a1', 'the handbook table', -0.6), c('a1', '2,080 feet', -1.2)], 'P': {'oat': 10}, 'faint': c('a2', 'That afternoon,', 0)}, {'t': [c('a2', 'Same runway,', -0.2), c('a2', '2,513 feet.', -1.2)], 'P': {'oat': 35}}],
                                 show=show((c('a1', '2,080 feet', -0.9), 'tot'), (c('a2', '2,513 feet.', -0.9), 'tot1')))],
                     words=[word([c('a1', 'On a cool', -0.1), c('a2', 'That afternoon,', -0.1)], 'Morning', xy=[300, 130], dx=0, dy=0, num='10 °C', nt=c('a1', 'at 10', -0.3), kind='big blue'),
                            word([c('a2', 'That afternoon,', 0), '@end'], 'Afternoon', xy=[320, 130], dx=0, dy=0, num='35 °C', nt=c('a2', '35 degrees.', -0.8), kind='big hot')]),
           [a1, a2], sfx=RAMP)

    b1 = v.line('b1', 'You cannot see the difference. The runway did not get shorter, and the airport did not get higher. The air got thinner. Warm air spreads out, so there is less of it for the airplane to work with.', 'phak-11-5', 'phak-11-4')
    v.shot('TEACH', 'Same box, less air', 'Two boxes of air particles: the cool one crowded, the hot one with fewer',
           'wbf', wb(**open_sky(), cards=[card('air', [300, 190, 1320], 0.2, fs=48, bw=620, bh=520, gap=60, boxes=[{'label': 'Cool morning', 'n': 64, 'hot': 0}, {'label': 'Hot afternoon', 'n': 42, 'hot': 1, 't': c('b1', 'The air got', -0.1)}])]),
           [b1])

    b2 = v.line('b2', 'Thin air costs you three times. The engine takes in less air, so it makes less power. The propeller makes less thrust. And the wings make less lift. All three happen at once.', 'phak-11-2')
    b3 = v.line('b3', 'You also use up more runway, because the airplane has to be moving faster before it can lift off, even though the airspeed indicator shows the same number.', 'phak-11-16')
    v.shot('TEACH', 'Less power, thrust and lift', '3D takeoff roll seen from ahead of the wing: the engine, the propeller and the wing are named as each loses performance',
           'wbf', wb(train=False, scene={'load': L3['fixed'], 'place': ground(420), 'fly': {'v': 14, 'acc': 1.3, 'rot': {'t': [c('b3', 'it can lift off,', -1.5), c('b3', 'it can lift off,', 0)], 'deg': 7}, 'lift': {'t': c('b3', 'it can lift off,', -0.4), 'rate': 0.9, 'pow': 1.4}}, 'prop': 2300, 'scale': 0.75, 'cam': cam((0, (-7.5, 1.9, 6.6), (-0.6, 1.2, -1.6), 44), ('@end', (-6.6, 1.5, 8.2), (-0.4, 1.3, -1.8), 44))},
                     words=[word([c('b2', 'The engine', -0.1), c('b3', 'You also', 0)], 'Engine: less power', {'st': -25, 'y': 1.25}, dx=-60, dy=-330, kind='hot'),
                            word([c('b2', 'The propeller', -0.1), c('b3', 'You also', 0)], 'Propeller: less thrust', {'st': -54, 'y': 1.33}, dx=330, dy=-260, kind='hot'),
                            word([c('b2', 'And the wings', -0.1), c('b3', 'You also', 0)], 'Wings: less lift', {'x': -2.8, 'st': 36, 'y': 2.12}, dx=-60, dy=-220, kind='hot')]),
           [b2, b3], sfx=[{'name': 'taxi', 'at': 0, 'gain_db': -19, 'duck_db': -6}])

    d1 = v.line('d1', 'A high airport does the same thing, because the air is thinner up there. Hot and high together can turn an easy takeoff into one that does not fit. That is why the FAA tells you to work out the distance every time, however long the runway is.', 'phak-11-4', 'phak-11-5', 'phak-11-16')
    e1 = v.line('e1', 'So the 172S takeoff table does not ask for the airport\'s elevation. It asks for the pressure altitude, and the temperature. In this module you will learn to find both, and to read how high the airplane feels.', 'phak-11-16', 'wb-tables')
    v.shot('TEACH', 'What the table asks for', '3D: the airplane parked with the ridge behind it; the two values the table wants are listed',
           'wbf', wb(scene=front34('fixed'), push=push(1, 1.05, 25, 55),
                     cards=[card('terms', [1000, 180, 820], c('d1', 'A high airport', -0.1), fs=44, solo=False, items=[item(c('d1', 'A high airport', 0.1), 'High airport: thinner air'), item(c('d1', 'Hot and high', -0.2), 'Hot and high: thinner still'), item(c('e1', 'It asks for the', -0.1), 'The table asks for', 'Pressure altitude and temperature'), item(c('e1', 'how high', -0.5), 'Density altitude', 'How high the airplane feels')])]),
           [d1, e1], sfx=RAMP)
    v.save()


# ---------------------------------------------------------------- v2 Key terms
def v2():
    v = WBVideo(F + '/v2', 'wb-3-v2', 3, 2, 'Key terms', 'Pressure altitude and density altitude', music=3, poster=70.0)
    c = v.cue
    a1 = v.line('a1', 'Every performance number is compared with one thing: a standard day. So start there.', 'phak-11-2')
    b1 = v.line('b1', 'The standard atmosphere is an agreed, average day. At sea level it is 15 degrees Celsius, and the pressure is 29.92 inches of mercury.', 'phak-11-2')
    b2 = v.line('b2', 'As you climb, it gets about 2 degrees colder every 1,000 feet, and the pressure drops by about 1 inch. Real days are almost never exactly standard. That is why the numbers need correcting.', 'phak-11-2')
    v.shot('TEACH', 'The standard atmosphere', '3D in flight, climbing; the standard day is written out beside it: sea level, then the change per 1,000 feet',
           'wbf', wb(train=False, scene={'load': L3['trip'], 'place': {'x': 900, 'z': -500, 'h': 230, 'hdg': 1.2}, 'fly': {'v': 38, 'climb': 3}, 'prop': 2300, 'scale': 0.6, 'cam': cam((0, (7.8, 0.7, 0.4), (-0.6, 1.0, -5.0), 47), ('@end', (8.3, 0.9, -0.4), (-0.6, 1.0, -5.3), 46))},
                     cards=[card('terms', [1010, 90, 820], c('b1', 'The standard', -0.2), fs=36, items=[item(c('b1', 'The standard', -0.1), 'Standard atmosphere', 'An agreed, average day')]),
                            card('calc', [1010, 330, 820], c('b1', 'At sea level', -0.2), fs=52, title='Sea level', lines=[[[c('b1', '15 degrees', -0.7), '15 °C', 'res']], [[c('b1', '29.92 inches', -1.4), '29.92 inHg', 'res']]]),
                            card('calc', [1010, 712, 820], c('b2', 'As you climb,', -0.1), fs=52, title='Each 1,000 ft up'.replace('1,000 ft', 'thousand feet'), lines=[[[c('b2', '2 degrees', -0.6), '− 2 °C', 'hot']], [[c('b2', '1 inch.', -0.6), '− 1 inHg', 'hot']]])]),
           [a1, b1, b2], sfx=CRUISE)

    c1 = v.line('c1', 'The altimeter setting is today\'s pressure. You get it from the weather report, and you set it in the altimeter. Above 29.92, the pressure is higher than standard. Below it, the pressure is lower.', 'phak-11-3')
    c2 = v.line('c2', 'Pressure altitude is your height on the standard scale. Set 29.92 in the altimeter, and it reads the pressure altitude.', 'phak-11-3')
    d1 = v.line('d1', 'Density altitude is pressure altitude, corrected for temperature. It tells you how high the airplane feels. Wherever it is parked, it performs as if it were at that altitude. On a hot day, that can be thousands of feet higher.', 'phak-11-4')
    v.shot('TEACH', 'Two altitudes', 'A field on a hillside to scale: its elevation, then the pressure altitude, then the density altitude with a second airplane up there; the terms beside it',
           'wbf', wb(**open_sky(),
                     cards=[card('terms', [90, 170, 740], 0.3, fs=42, solo=True, items=[item(c('c1', 'The altimeter', -0.1), 'Altimeter setting', 'Today\'s pressure, from the weather report'), item(c('c2', 'Pressure altitude', -0.1), 'Pressure altitude', 'Your height on the standard scale. Set this in the altimeter and read it:', num='29.92', tn=c('c2', '29.92', -1.3)), item(c('d1', 'Density altitude', -0.1), 'Density altitude', 'Pressure altitude corrected for temperature: how high the airplane feels')]),
                            card('alt', [880, 110, 960], 0.3, fs=30, field=3200, max=9000, h=900, marks=[{'t': c('c1', 'The altimeter', 0), 'ft': 3200, 'name': 'Field elevation', 'dy': 40, 'tone': 'ink'}, {'t': c('c2', 'Pressure altitude', 0), 'ft': 3900, 'name': 'Pressure altitude', 'dy': -24, 'tone': 'blue'}, {'t': c('d1', 'how high the airplane', -0.4), 'ft': 6900, 'name': 'Density altitude', 'tone': 'hot', 'ghost': True}])]),
           [c1, c2, d1])

    d2 = v.line('d2', 'High density altitude means thin air, and less performance. Low density altitude means thick air, and more performance.', 'phak-11-4')
    v.shot('TEACH', 'High is bad', 'Two boxes of air particles: thin and thick',
           'wbf', wb(**open_sky(), cards=[card('air', [300, 190, 1320], 0.2, fs=48, bw=620, bh=520, gap=60, boxes=[{'label': 'High density altitude: less performance', 'n': 34, 'hot': 1}, {'label': 'Low density altitude: more performance', 'n': 70, 'hot': 0, 't': c('d2', 'Low density', -0.1)}])]),
           [d2])

    e1 = v.line('e1', 'Outside air temperature is the temperature the tables use, in degrees Celsius. And humidity is the water vapor in the air. It also makes the air thinner, but no chart includes it.', 'phak-11-5', 'phak-11-16')
    e2 = v.line('e2', 'Performance is what the airplane can do: how much runway it needs, how well it climbs, how far it goes. The handbook has a table for each.', 'phak-11-5', 'phak-11-1')
    v.shot('TEACH', 'Three more words', '3D beside the runway at takeoff: temperature, humidity and performance defined',
           'wbf', wb(train=False, scene={'load': L3['fixed'], 'place': ground(420), 'fly': {'v': 16, 'acc': 1.0, 'rot': {'t': [14, 16], 'deg': 7}, 'lift': {'t': 15.6, 'rate': 0.8, 'pow': 1.4}}, 'prop': 2300, 'scale': 0.6, 'cam': cam((0, (9.4, 2.2, 5.4), (-2.4, 1.2, 1.3), 44), ('@end', (10.2, 1.6, 3.6), (-2.4, 1.3, 0.9), 43))},
                     cards=[card('terms', [80, 90, 700], c('e1', 'Outside air', -0.1), fs=36, items=[item(c('e1', 'Outside air', 0), 'Outside air temperature (OAT)', 'What the tables use, in °C'), item(c('e1', 'And humidity', 0), 'Humidity', 'Water vapor: thinner air, not on any chart'), item(c('e2', 'Performance is', -0.1), 'Performance', 'What the airplane can do')])]),
           [e1, e2], sfx=[{'name': 'taxi', 'at': 0, 'gain_db': -20, 'duck_db': -6}])
    v.save()


# ---------------------------------------------------------------- v3 How it works
def v3():
    v = WBVideo(F + '/v3', 'wb-3-v3', 3, 3, 'How it works', 'What thins the air, and how to measure it', music=0, poster=36.0)
    c = v.cue
    a1 = v.line('a1', 'Take one box of air. Three things can leave less air inside it.', 'phak-11-4')
    a2 = v.line('a2', 'One: lower pressure. With less pressure on it, the air spreads out. That happens when you go up, and also when the weather brings low pressure.', 'phak-11-4', 'phak-11-5')
    a3 = v.line('a3', 'Two: heat. Warm air expands, so on a hot afternoon the same box holds less.', 'phak-11-5')
    a4 = v.line('a4', 'Three: moisture. Water vapor is lighter than air, so humid air is less dense than dry air. And warm air can hold more water, so hot and humid is the worst mix.', 'phak-11-5')
    v.shot('TEACH', 'Three ways to thin the air', 'One box of air particles: they thin out for lower pressure, then heat, then moisture',
           'wbf', wb(**open_sky(), cards=[
               card('air', [110, 170, 800], 0.2, fs=44, bw=800, bh=640, boxes=[{'label': '', 'n': 80, 'hot': 0, 'to': [{'t': [c('a2', 'the air spreads out.', -0.6), c('a2', 'the air spreads out.', 1.2)], 'n': 56, 'hot': 0}, {'t': [c('a3', 'Two: heat.', 0.1), c('a3', '$', 0.6)], 'n': 40, 'hot': 1}, {'t': [c('a4', 'Water vapor', -0.1), c('a4', '$', 0)], 'n': 34, 'hot': 1}]}]),
               card('terms', [1010, 210, 800], c('a2', 'One: lower', -0.2), fs=48, items=[item(c('a2', 'One: lower', -0.1), 'Lower pressure', 'Higher up, or low-pressure weather'), item(c('a3', 'Two: heat.', -0.1), 'Heat', 'Warm air expands'), item(c('a4', 'Three: moisture.', -0.1), 'Moisture', 'Water vapor is lighter than air')])]),
           [a1, a2, a3, a4])

    b1 = v.line('b1', 'You measure it in two steps. Step one is pressure altitude. Take 29.92, subtract today\'s altimeter setting, and multiply by 1,000. Then add the field elevation. It works because 1 inch of pressure is worth about 1,000 feet.', 'phak-11-3', 'phak-11-2')
    b2 = v.line('b2', 'If today\'s pressure is low, the pressure altitude is higher than the field. If it is high, the pressure altitude is lower.', 'phak-11-3')
    v.shot('TEACH', 'Step one: pressure', 'The field to scale: the pressure altitude line moves above it, then below it; the rule is written out',
           'wbf', wb(**open_sky(), cards=[
               card('calc', [80, 150, 800], c('b1', 'Step one', -0.1), fs=46, title='Pressure altitude', lines=[[[c('b1', 'Take 29.92,', -0.9), '(29.92', 'hot'], [c('b1', "subtract today's", -0.2), '− setting)', 'hot']], [[c('b1', 'and multiply', -0.2), '× 1,000', 'hot']], [[c('b1', 'Then add', -0.1), '+ field elevation', 'hot']]]),
               card('checks', [80, 600, 800], c('b2', "If today's", -0.2), fs=40, items=[{'t': c('b2', "If today's", -0.1), 'name': 'Low pressure: higher than the field', 'vt': c('b2', 'higher than', -0.2), 'ok': True}, {'t': c('b2', 'If it is high,', -0.1), 'name': 'High pressure: lower than the field', 'vt': c('b2', 'is lower.', -0.3), 'ok': True}]),
               card('alt', [940, 110, 900], 0.3, fs=30, field=4000, max=9000, h=900, marks=[{'t': 0.4, 'ft': 4000, 'name': 'Field elevation', 'dy': 46, 'tone': 'ink'}, {'t': c('b1', 'Then add', 0), 'ft': 4000, 'name': 'Pressure altitude', 'dy': -40, 'tone': 'blue', 'to': [{'t': [c('b2', 'the pressure altitude', -0.2), c('b2', 'the pressure altitude', 1.0)], 'ft': 5000}, {'t': [c('b2', 'If it is high,', 0), c('b2', 'is lower.', 0)], 'ft': 3000, 'dy': 34}]}])]),
           [b1, b2])

    c1 = v.line('c1', 'Step two is temperature. First find the standard temperature at that altitude: 15 degrees, minus 2 for every 1,000 feet. If today is warmer than that, the density altitude is higher than the pressure altitude. If it is colder, it is lower.', 'phak-11-2', 'phak-11-4')
    c2 = v.line('c2', 'The density altitude chart does the work. Start at today\'s temperature, go up to the line for your pressure altitude, then go straight across and read it. Take your time. A small error at the start can be a large one at the end.', 'phak-11-20', 'phak-11-4', 'phak-11-19')
    v.shot('TEACH', 'Step two: temperature', 'Study\'s density altitude chart: up from the temperature to the pressure altitude line, then across',
           'wbf', wb(**open_sky(), cards=[
               card('fig', [900, 90, 940], 0.3, fs=30, states=[{'t': -1, 'name': 'da', 'args': {}}, {'t': c('c2', 'go up to', -0.1), 'name': 'da', 'args': {'trace': {'pa': 4800, 'oat': 30}, 'hideRead': True}}, {'t': c('c2', 'then go straight', -0.1), 'name': 'da', 'args': {'trace': {'pa': 4800, 'oat': 30}}}], show=[]),
               card('calc', [80, 150, 760], c('c1', 'First find', -0.2), fs=46, title='Standard temperature', lines=[[[c('c1', '15 degrees,', -0.8), '15 °C', 'hot']], [[c('c1', 'minus 2', -0.3), '− 2 °C', 'hot'], [c('c1', 'every 1,000', -0.2), 'each 1,000 ft', 'mut']]]),
               card('terms', [80, 520, 760], c('c1', 'If today is', -0.2), fs=40, solo=True, items=[item(c('c1', 'If today is', -0.1), 'Warmer than standard', 'Density altitude is higher than pressure altitude'), item(c('c2', "Start at today's", -0.1), 'Reading the chart', 'Up from the temperature, to your pressure altitude line, then across')])]),
           [c1, c2])

    d1 = v.line('d1', 'And humidity? There is no rule or chart for it. On a humid day, expect a little less than the numbers say, and leave yourself room.', 'phak-11-5')
    v.shot('SCENE', 'Humidity', '3D: the airplane climbing away from the runway',
           'wbf', wb(train=False, scene={'load': L3['fixed'], 'world': True, 'place': {'x': 150, 'z': 0, 'h': 14, 'hdg': 3.14159}, 'fly': {'v': 34, 'climb': 2.4}, 'att': [{'t': 0, 'pitch': 6}, {'t': '@end', 'pitch': 7}], 'prop': 2300, 'scale': 0.75, 'cam': cam((0, (20, 3, 34), 'plane', 30), ('@end', (-60, 3.5, 40), 'plane', 14))},
                     say=[{'t': [c('d1', 'expect a little', -0.2), '@end'], 'text': 'Humid? Leave extra room.', 'box': [90, 84], 'fs': 92}]),
           [d1], sfx=CRUISE)
    v.save()


# ---------------------------------------------------------------- v4 Watch it done
def v4():
    v = WBVideo(F + '/v4', 'wb-3-v4', 3, 4, 'Watch it done', 'A hot afternoon at 5,000 feet', music=1, poster=80.0, verify=[VERIFY_THUMB])
    c = v.cue
    a1 = v.line('a1', 'It is a summer afternoon. The field elevation is 5,000 feet. The altimeter setting is 30.12, and it is 30 degrees Celsius. How high does this airplane feel?', 'phak-11-4')
    v.shot('TEACH', 'Today', '3D: the airplane on the ramp beside Study\'s conditions card, filled in as each value is read',
           'wbf', wb(scene=front34('fixed'), push=push(1, 1.05, 25, 55),
                     cards=[card('cond', [980, 200, 860], 0.3, fs=44, P={**FIELD, 'kind': 'takeoff'}, load='fixed', items=['elev', 'altim', 'oat', 'pa', 'isa', 'da'], show=show((c('a1', '5,000 feet.', -1.1), 'elev'), (c('a1', '30.12,', -1.3), 'altim'), (c('a1', '30 degrees', -0.6), 'oat')))]),
           [a1], sfx=RAMP)

    b1 = v.line('b1', 'First, pressure altitude. 29.92 minus 30.12 is minus 0.20. Times 1,000, that is minus 200 feet. So 5,000 minus 200 is 4,800 feet.', 'phak-11-3')
    b2 = v.line('b2', 'Does that make sense? The setting is above 29.92, so the pressure is high, and the pressure altitude is a little lower than the field. Yes.', 'phak-11-3')
    c1 = v.line('c1', 'Next, the standard temperature up here. 15, minus 2 times 4.8, is 5.4 degrees. It is 30 today. That is 24.6 degrees warmer than standard.', 'phak-11-2')
    v.shot('TEACH', 'Pressure, then temperature', 'The arithmetic written out line by line beside the field drawn to scale',
           'wbf', wb(**open_sky(), cards=[
               card('calc', [80, 110, 880], 0.3, fs=50, title='Pressure altitude', lines=[
                   [[c('b1', '29.92', -1.1), '29.92'], [c('b1', 'minus 30.12', -0.9), '− 30.12'], [c('b1', 'minus 0.20.', -1.1), '='], [c('b1', 'minus 0.20.', -1.0), '−0.20', 'hot']], [[c('b1', 'Times 1,000,', -0.6), '× 1,000'], [c('b1', 'minus 200 feet.', -0.9), '='], [c('b1', 'minus 200 feet.', -0.8), '−200 ft', 'hot']],
                   [[c('b1', 'So 5,000', -0.5), '5,000'], [c('b1', 'minus 200 is', -0.7), '− 200'], [c('b1', '4,800 feet.', -1.2), '='], [c('b1', '4,800 feet.', -1.1), '4,800 ft', 'res']]]),
               card('calc', [80, 590, 880], c('c1', 'Next, the standard', -0.1), fs=50, title='Temperature', lines=[
                   [[c('c1', '15,', -0.5), '15'], [c('c1', 'minus 2 times', -0.7), '− 2 ×'], [c('c1', '4.8,', -0.7), '4.8'], [c('c1', '5.4 degrees.', -1.2), '='], [c('c1', '5.4 degrees.', -1.1), '5.4 °C', 'hot']], [[c('c1', 'It is 30', -0.4), '30 − 5.4 ='], [c('c1', '24.6 degrees', -1.1), '24.6 °C warm', 'res']]]),
               card('alt', [1010, 110, 830], 0.3, fs=30, field=5000, max=9000, h=960, marks=[{'t': 0.4, 'ft': 5000, 'name': 'Field elevation', 'num': '5,000 ft', 'nt': c('b1', 'So 5,000', -0.5), 'dy': -70, 'tone': 'ink'}, {'t': c('b1', 'So 5,000', 0), 'ft': 5000, 'name': 'Pressure altitude', 'num': '4,800 ft', 'nt': c('b1', '4,800 feet.', -1.1), 'dy': 60, 'tone': 'blue', 'to': [{'t': [c('b1', 'minus 200 is', -0.3), c('b1', '4,800 feet.', 0)], 'ft': 4800}]}])]),
           [b1, b2, c1])

    d1 = v.line('d1', 'Now the chart. Start at 30 degrees. Go up to 4,800 feet. Go across. The density altitude is about 7,560 feet. The airplane is parked at 5,000 feet, and it will perform as if it were up there.', 'phak-11-20', 'phak-11-4')
    d2 = v.line('d2', 'Here is a quick check. Add 120 feet for each degree above standard. That gives about 7,750. It is close, so the chart was read correctly.')
    v.shot('TEACH', 'The chart', 'Study\'s density altitude chart traced, and the second airplane rising to the density altitude',
           'wbf', wb(**open_sky(), cards=[
               card('fig', [70, 90, 960], 0.3, fs=30, states=[{'t': -1, 'name': 'da', 'args': {}}, {'t': c('d1', 'Go up to', -0.1), 'name': 'da', 'args': {'trace': {'pa': 4800, 'oat': 30}, 'hideRead': True}}, {'t': c('d1', 'Go across.', -0.1), 'name': 'da', 'args': {'trace': {'pa': 4800, 'oat': 30}}}], show=[{'t': c('d1', '30 degrees.', -0.6), 'm': '30', 'exact': True}]),
               card('alt', [1090, 90, 760], 0.3, fs=30, field=5000, max=9000, h=900, marks=[{'t': 0.4, 'ft': 4800, 'name': 'Pressure altitude', 'num': '4,800 ft', 'nt': c('d1', '4,800 feet.', -1.1), 'dy': 60, 'tone': 'blue'}, {'t': c('d1', 'The density altitude', -0.1), 'ft': 5000, 'name': 'Density altitude', 'num': 'about 7,560 ft', 'nt': c('d1', '7,560 feet.', -1.5), 'tone': 'hot', 'ghost': True, 'to': [{'t': [c('d1', 'The density altitude', 0), c('d1', '7,560 feet.', -0.6)], 'ft': 7560}]}]),
               card('calc', [1090, 850, 760], c('d2', 'Add 120', -0.6), fs=40, lines=[[[c('d2', 'Add 120', -0.5), '+120 ft per °C:'], [c('d2', '7,750.', -1.3), 'about 7,750', 'ok']]])]),
           [d1, d2])

    e1 = v.line('e1', 'One more, faster. The field is at 6,200 feet, and the setting is 29.72. That is 0.20 below standard, so add 200 feet. The pressure altitude is 6,400 feet.', 'phak-11-3')
    v.shot('TEACH', 'One more', '3D: a different field; Study\'s conditions card and the answer',
           'wbf', wb(scene=front34('s2'), push=push(1, 1.05, 25, 55),
                     cards=[card('cond', [980, 220, 860], 0.3, fs=48, P={'elev': 6200, 'altim': 29.72, 'oat': 20, 'kind': 'takeoff'}, load='s2', items=['elev', 'altim', 'pa'], show=show((c('e1', '6,200 feet,', -1.2), 'elev'), (c('e1', '29.72.', -1.3), 'altim'), (c('e1', '6,400 feet.', -1.2), 'pa'))),
                            card('calc', [980, 726, 860], c('e1', 'That is 0.20', -0.3), fs=50, lines=[[[c('e1', 'That is 0.20', -0.1), '0.20 low:'], [c('e1', 'so add 200', -0.3), '+200 ft', 'hot']]])]),
           [e1], sfx=RAMP)
    v.save()


# ---------------------------------------------------------------- v5 Mistakes and recap
def v5():
    v = WBVideo(F + '/v5', 'wb-3-v5', 3, 5, 'Mistakes and recap', 'Five ways to get the air wrong', music=2, poster=8.0, verify=[VERIFY_TAB])
    c = v.cue
    b1 = v.line('b1', 'Mistake one: getting the direction backwards. High pressure, lower pressure altitude. Low pressure, higher pressure altitude. If the setting is 30.42, the pressure altitude is 500 feet below the field, not 500 feet above it.', 'phak-11-3')
    v.shot('TEACH', 'Backwards', 'The field to scale: high pressure moves the pressure altitude line below it, low pressure above it',
           'wbf', wb(**open_sky(), cards=[
               card('calc', [80, 640, 800], c('b1', '30.42,', -1.3), fs=52, title='Example', lines=[[[c('b1', '30.42,', -1.2), '30.42 inHg:'], [c('b1', '500 feet below', -0.6), '500 ft below', 'res']]]),
               card('checks', [80, 200, 800], 0.3, fs=48, items=[{'t': c('b1', 'High pressure,', -0.1), 'name': 'High pressure', 'body': 'Pressure altitude is lower', 'vt': c('b1', 'lower pressure altitude.', -0.1), 'ok': True}, {'t': c('b1', 'Low pressure,', -0.1), 'name': 'Low pressure', 'body': 'Pressure altitude is higher', 'vt': c('b1', 'higher pressure altitude.', -0.1), 'ok': True}]),
               card('alt', [940, 100, 900], 0.3, fs=30, field=4000, max=9000, h=900, marks=[{'t': 0.4, 'ft': 4000, 'name': 'Field elevation', 'dy': 6, 'tone': 'ink'}, {'t': c('b1', 'High pressure,', 0), 'ft': 4000, 'name': 'High pressure', 'dy': 40, 'tone': 'blue', 'to': [{'t': [c('b1', 'High pressure,', 0.2), c('b1', 'lower pressure altitude.', 0.4)], 'ft': 2700}]}, {'t': c('b1', 'Low pressure,', 0), 'ft': 4000, 'name': 'Low pressure', 'dy': -20, 'tone': 'hot', 'to': [{'t': [c('b1', 'Low pressure,', 0.2), c('b1', 'higher pressure altitude.', 0.4)], 'ft': 5300}]}])]),
           [b1])
    b2 = v.line('b2', 'Mistake two: taking the density altitude to the 172S table. Its columns are already temperatures. If you start with density altitude, you count the heat twice. Use pressure altitude, and temperature.', 'wb-tables', 'phak-11-16', 'phak-11-1')
    b3 = v.line('b3', 'Mistake three: using the field elevation. It leaves out today\'s pressure. On a low-pressure day, the airplane is higher than the airport sign says, as far as the table is concerned.', 'phak-11-16')
    v.shot('TEACH', 'The wrong altitude', 'Study\'s 172S takeoff table: its row and column headings light up; the wrong and right ways to enter it are marked',
           'wbf', wb(scene=below_card('fixed'), push=push(1, 1.04, 25, 70), cards=[
               card('table', [70, 90, 960], 0.3, fs=27, tab='to2550', cols=[1, 2, 3, 4], rows=[2, 3, 4, 5, 6], show=[], hi=[{'t': [c('b2', 'Its columns', -0.1), c('b2', 'If you start', 0)], 'k': ['t1', 't2', 't3', 't4']}, {'t': [c('b2', 'Use pressure', -0.1), '@end'], 'k': ['p2', 'p3', 'p4', 'p5', 'p6', 't1', 't2', 't3', 't4']}]),
               card('checks', [1090, 150, 750], c('b2', 'taking the density', -0.3), fs=42, items=[{'t': c('b2', 'taking the density', -0.2), 'name': 'Density altitude', 'body': 'Counts the heat twice', 'vt': c('b2', 'you count', -0.1), 'ok': False}, {'t': c('b2', 'Use pressure', -0.1), 'name': 'Pressure altitude and temperature', 'vt': c('b2', 'and temperature.', -0.1), 'ok': True}, {'t': c('b3', 'using the field', -0.1), 'name': 'Field elevation', 'body': 'Leaves out today\'s pressure', 'vt': c('b3', 'It leaves', -0.1), 'ok': False}])]),
           [b2, b3])
    b4 = v.line('b4', 'Mistake four: comparing today with 15 degrees at every field. 15 is standard only at sea level. At 5,000 feet, standard is about 5 degrees. So up there, a mild 15-degree day is already 10 degrees warmer than standard.', 'phak-11-2')
    b5 = v.line('b5', 'Mistake five: forgetting the humidity. Moist air is lighter than dry air. The chart does not show it, so on a hot, humid day, expect less and leave extra room.', 'phak-11-5')
    v.shot('TEACH', 'Standard, and humid', '3D: the airplane climbing out slowly; the last two mistakes listed',
           'wbf', wb(train=False, scene={'load': L3['fixed'], 'place': {'x': 1300, 'z': 0, 'h': 60, 'hdg': 3.14159}, 'fly': {'v': 38, 'climb': 2.4}, 'att': [{'t': 0, 'pitch': 6}, {'t': '@end', 'pitch': 7}], 'prop': 2300, 'scale': 0.6, 'cam': cam((0, (9.4, 2.4, 5.4), (-2.4, 1.0, 1.3), 44), ('@end', (10.2, 1.8, 3.6), (-2.4, 1.0, 0.9), 43))},
                     cards=[card('terms', [80, 90, 780], 0.3, fs=38, items=[item(c('b4', 'comparing today', -0.2), 'Standard changes with altitude', 'At sea level, then higher up:', num='15 °C, then about 5 °C', tn=c('b4', 'about 5', -0.3)), item(c('b5', 'forgetting', -0.2), 'Humid air is thinner too', 'Not on the chart: leave room')])]),
           [b4, b5], sfx=CRUISE)
    c1 = v.line('c1', 'So: correct the elevation for pressure, and you have pressure altitude. Correct that for temperature, and you have density altitude, how high the airplane feels. Then take pressure altitude and temperature to the table.', 'phak-11-3', 'phak-11-4', 'phak-11-16')
    c2 = v.line('c2', 'Now open Study, at Pressure and density altitude. You will work the hot afternoon, then a field of your own. When you can do that without help, the takeoff tables will make sense.', 'acs-if')
    v.shot('TEACH', 'Recap', 'Board: the module in three steps, then on to Study',
           'wboard', board('How high does it feel?', [
               item(c('c1', 'correct the elevation', -0.2), 'Elevation + pressure', 'Gives pressure altitude'), item(c('c1', 'Correct that', -0.2), '+ temperature', 'Gives density altitude: how high it feels'), item(c('c1', 'Then take', -0.2), 'Into the table', 'Pressure altitude and temperature'), item(c('c2', 'Now open Study,', -0.2), 'Next: Study', 'Skill: Pressure and density altitude', big='▶')], cols=2, flat='sec'),
           [c1, c2])
    v.save()


if __name__ == '__main__':
    for n in (sys.argv[1:] or ['1', '2', '3', '4', '5']): globals()['v' + n]()
