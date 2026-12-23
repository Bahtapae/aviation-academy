"""Writes KEY-POINTS.md for each part of the Section 8 airspace videos: python3 kp.py [01-start ...]. The words live here, so
that the eleven pages keep one form; the list of videos comes from the video.json files."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
HEAD = '''# Section 8 videos, part {n} key points: {title}

**Pending CFI review.** Checked against the FAA sources below on Dec 23, 2026: Aeronautical Information Manual (AIM, faa.gov
online edition){more}, and the Private Pilot ACS FAA-S-ACS-6C (Nov 2023), Area I, Task E, National Airspace System.

{covers} The region, its airports, frequencies, floors, ceilings and hours are fictional (Section 8's own chart).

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

Every picture is drawn frame by frame from Section 8's own 3D region and chart, Section 6's clouds and the site's Cessna
(walkaround/src/plan/demo/asworld.js, ascards.js, wxf.js), with no AI footage. Heights are stretched 8 times and airplanes are
drawn larger, or neither could be seen. The voices are computer voices. A number appears on screen only as a voice says it,
except in the "your turn" quizzes.
'''
P = {}
P['01-start'] = dict(title='Start here: rooms you cannot see', more=', 14 CFR parts 71 and 91', covers='For someone who has never heard of airspace: why the sky has parts with rules, how high is measured, the six classes in one picture, controlled or not, VFR or IFR, and five questions for every line.', terms=[
    ('Airspace', 'A part of the sky with a floor, a ceiling and its own rules', '"There are two categories of airspace or airspace areas: Regulatory ... and Nonregulatory". AIM 3-1-1'),
    ('MSL', 'Height above the sea: what the altimeter shows', 'Mean sea level. PHAK ch. 8'),
    ('AGL', 'Height above the ground right under you', 'Above ground level. PHAK ch. 8'),
    ('Controlled airspace', 'Classes A, B, C, D and E: controllers give their service here', 'Airspace "within which air traffic control service is provided to IFR flights and to VFR flights in accordance with the airspace classification." AIM 3-2-1'),
    ('Uncontrolled airspace', 'Class G', '"that portion of airspace that has not been designated as Class A, Class B, Class C, Class D, or Class E airspace." AIM 3-3-1'),
    ('VFR, IFR', 'You look outside; or you fly by instruments with a controller', 'Visual and instrument flight rules. AIM 3-2-1')], must=[
    'Most floors and ceilings are given in feet above sea level (MSL). A few floors of Class E are given above the ground (AGL). AIM 3-2-5, 3-2-6.',
    'Controlled does not mean that somebody steers you, and it does not always mean that you must talk. In Class E, a VFR pilot has no entry requirement. AIM 3-2-6.',
    'It is the pilot\'s job to meet the clearance or radio requirement BEFORE entering B, C or D. AIM 3-2-1.',
    'At every line ask: which airspace, talk or permission, equipment, weather, anything special today.',
    'Not sure? Stay outside and ask. AIM 3-1-1, 14 CFR 91.3.'])
P['02-g-and-e'] = dict(title='Class G and Class E', more=', 14 CFR 71.71, 91.126, 91.127 and 91.155, and the Aeronautical Chart Users\' Guide', covers='The two kinds of airspace a small airplane uses most: G from the ground up, E above it, where E begins (1,200, 700 or 0 feet), and how the chart shows each.', terms=[
    ('Class G', 'The thin layer on the ground, uncontrolled', 'AIM 3-3-1'),
    ('Class E', 'All the controlled air that is not A, B, C or D', '"controlled airspace that is designated to serve a variety of terminal or en route purposes". AIM 3-2-6'),
    ('700 ft Class E', 'E comes down lower around an airport with instrument approaches', 'Magenta shaded line (vignette) on the chart. AIM 3-2-6, Chart Users\' Guide'),
    ('Class E surface area', 'E all the way down to the ground at an airport without an open tower', '"Surface area designated for an airport where a control tower is not in operation." Dashed magenta line. AIM 3-2-6')], must=[
    'Class E has no entry requirement for a VFR pilot: "Arrival or Through Flight Entry Requirements. No specific requirements." AIM 3-2-6.',
    'In most places E begins 1,200 feet above the ground; inside the magenta shading, 700 feet. AIM 3-2-6.',
    'The magenta shading never means "talk first". It only tells where E begins.',
    'No tower does not mean no rules: say where you are on the common frequency, and turn left in the pattern unless the airport says right. AIM 4-1-9, 14 CFR 91.126, 91.127.',
    'E ends where A begins: 18,000 feet MSL (not included). AIM 3-2-6.'])
P['03-class-d'] = dict(title='Class D: the airport with a tower', more=', 14 CFR 91.129, and the Chart Supplement', covers='The can around an airport with a tower: how big it is, what you must do before the line, "stand by", how to leave, and what happens when the tower closes.', terms=[
    ('Class D', 'The airspace around an airport with an open tower', '"Generally, Class D airspace extends upward from the surface to 2,500 feet above the airport elevation (charted in MSL) surrounding those airports that have an operational control tower." AIM 3-2-5'),
    ('Two-way radio communication', 'You called, and they answered with your call sign', '"Two-way radio communication must be established with the ATC facility providing ATC services prior to entry". AIM 3-2-5'),
    ('Part-time tower', 'A tower that closes at night', '"Part-time Class D effective times are published in the Chart Supplement." AIM 3-2-5')], must=[
    'Talk before the line. Your call sign plus "standby" counts: you may enter. "Aircraft calling, stand by" does not count. AIM 3-2-5.',
    'If the controller tells you to stay outside, you stay outside. AIM 3-2-5.',
    'Needed: a two-way radio. No special pilot certificate, and by the Class D rule itself no transponder. AIM 3-2-5.',
    'A number in a dashed box is the ceiling in hundreds of feet MSL. With a minus in front: up to, but not including. Chart Users\' Guide.',
    'When the tower is closed the airspace becomes Class E or G: the Chart Supplement says which. AIM 3-2-5.',
    'Within 4 miles and at or below 2,500 feet above the ground: at most 200 knots. 14 CFR 91.117.'])
P['04-class-c'] = dict(title='Class C: two layers', more=', 14 CFR 91.130, 91.215 and 91.225', covers='A busier airport with a core and a shelf: talk to Approach first, transponder and ADS-B Out, what the controllers do for you, and flying under the shelf.', terms=[
    ('Class C', 'Two layers around a busy airport with radar', '"a 5 NM radius core surface area that extends from the surface up to 4,000 feet above the airport elevation, and a 10 NM radius shelf area that extends no lower than 1,200 feet up to 4,000 feet above the airport elevation." AIM 3-2-4'),
    ('Shelf', 'A layer that does not touch the ground: you can fly under it', 'AIM 3-2-4'),
    ('Approach', 'The controllers you call before Class C', '"Two‐way radio communication must be established with the ATC facility providing ATC services prior to entry". AIM 3-2-4')], must=[
    'You do not hear "cleared" for Class C. Your call sign is what opens the door. AIM 3-2-4.',
    '"(aircraft callsign) standby" means that you may enter; an answer without your call sign means that you may not. AIM 3-2-4.',
    'Needed: a two-way radio, a transponder with altitude, and ADS-B Out. The last two are needed above Class C as well, up to 10,000 feet. AIM 3-2-4, 14 CFR 91.215, 91.225.',
    'Controllers keep VFR airplanes apart from IFR airplanes, not from every other VFR airplane. Keep looking. AIM 3-2-4.',
    'Leaving counts too: at the main airport you talk to the tower; from a small airport inside, you call Approach as soon as you can. 14 CFR 91.130.'])
P['05-class-b'] = dict(title='Class B: the busiest airports', more=', 14 CFR 61.95, 91.131, 91.215 and 91.225', covers='The upside-down cake: why it is shaped like that, the clearance you must hear, what a student needs, the 30-mile veil, and going around, over or under.', terms=[
    ('Class B', 'Layers around the busiest airports, to 10,000 feet', '"some Class B airspace areas resemble upside‐down wedding cakes". AIM 3-2-3'),
    ('Clearance', 'A clear yes from the controller', '"Regardless of weather conditions, an ATC clearance is required prior to operating within Class B airspace." AIM 3-2-3'),
    ('Mode C veil', 'A 30-mile circle where the airplane must show its height', '"The airspace within 30 nautical miles of an airport listed in Appendix D ... from the surface upward to 10,000 feet MSL." AIM 3-2-3')], must=[
    'Your call sign is not enough in Class B. You must hear that you are cleared into it. AIM 3-2-3, 14 CFR 91.131.',
    'Not cleared, or not sure? Stay outside, and ask. AIM 3-2-3.',
    'A student alone needs training and an endorsement for that very Class B area (90 days), and some airports do not allow it at all. 14 CFR 61.95, 91.131.',
    'In the veil, transponder with altitude and ADS-B Out, also below and outside Class B. AIM 3-2-3.',
    'Under a shelf you are not in Class B: no clearance, but at most 200 knots. 14 CFR 91.117.'])
P['06-class-a'] = dict(title='Class A, equipment and speed', more=', 14 CFR 71.33, 91.117, 91.121, 91.135, 91.215 and 91.225', covers='The top floor, where a transponder and ADS-B Out are needed, the speed limits, which rules win when two airspaces overlap, and all six classes side by side.', terms=[
    ('Class A', 'From 18,000 feet up: instruments only', '"from 18,000 feet MSL up to and including FL 600". "Unless otherwise authorized, all persons must operate their aircraft under IFR." AIM 3-2-2'),
    ('Flight level', 'Height with everybody\'s altimeter on 29.92', '14 CFR 91.121'),
    ('Transponder, ADS-B Out', 'The airplane says "see me"', '14 CFR 91.215, 91.225')], must=[
    'No VFR in Class A. AIM 3-2-2, 14 CFR 91.135.',
    'Transponder with altitude and ADS-B Out: in A, B and C, above B and C up to 10,000 feet, in the veil, and at or above 10,000 feet MSL except within 2,500 feet of the ground. 14 CFR 91.215, 91.225.',
    'If you have them, they stay on in controlled airspace, and ADS-B Out always. 14 CFR 91.215, 91.225.',
    'Speed: below 10,000 feet 250 knots; near a C or D airport (4 miles, 2,500 feet) 200; under a Class B shelf 200. 14 CFR 91.117.',
    '"When overlapping airspace designations apply to the same airspace, the operating rules associated with the more restrictive airspace designation apply." AIM 3-1-3.'])
P['07-chart'] = dict(title='Reading airspace on the chart', more=', and the Aeronautical Chart Users\' Guide', covers='Blue or magenta, solid or dashed, the numbers for floor and ceiling, three steps to name any spot, special areas and airport words.', terms=[
    ('Solid blue, solid magenta', 'Class B, Class C', 'Aeronautical Chart Users\' Guide, VFR charts, airspace information'),
    ('Dashed blue, dashed magenta', 'Class D, Class E down to the ground', 'Chart Users\' Guide'),
    ('100 over 30', 'Ceiling 10,000 feet, floor 3,000 feet MSL', 'Hundreds of feet MSL. Chart Users\' Guide'),
    ('SFC', 'Surface: from the ground', 'Chart Users\' Guide'),
    ('CT, ATIS, C in a circle', 'Tower frequency, recorded information, common frequency', 'Chart Users\' Guide')], must=[
    'A line shows WHERE. Only the numbers show HOW HIGH. Read both.',
    'Three steps: which lines go around the spot, which numbers belong to them, is my height in between.',
    'A blue airport has a tower, a magenta airport has none. It says nothing about the airspace color. Chart Users\' Guide.',
    'The hatched edge marks special areas: P, R and W are blue; MOA and alert areas are magenta. Chart Users\' Guide.',
    'The altitude, hours and frequency of special areas are in the table at the edge of the chart. AIM 3-4-1, 3-4-9.'])
P['08-weather'] = dict(title='How far from clouds', more=', 14 CFR 61.89 and 91.155', covers='Why the weather has rules, the main rule, the two exceptions (B and G), above 10,000 feet, and choosing the right rule.', terms=[
    ('Visibility', 'How far you can see, in statute miles', '14 CFR 91.155(a)'),
    ('Clear of clouds', 'Next to a cloud is allowed, in it is not', '14 CFR 91.155(a), Class B and low Class G by day')], must=[
    'C, D, and E below 10,000 feet: 3 miles; 500 feet below, 1,000 above, 2,000 to the side. 14 CFR 91.155(a).',
    'B: 3 miles and clear of clouds. 14 CFR 91.155(a).',
    'G, up to 1,200 feet above the ground: by day 1 mile and clear of clouds. Higher, by day: 1 mile and 500, 1,000, 2,000. At night: 3 miles and 500, 1,000, 2,000. 14 CFR 91.155(a).',
    'E at or above 10,000 feet, and G at or above 10,000 when more than 1,200 above the ground: 5 miles; 1,000 below, 1,000 above, 1 mile to the side. 14 CFR 91.155(a).',
    'Exactly on the line between two classes, the airspace below counts. 14 CFR 91.155(e).',
    'A student alone: at least 3 miles by day, 5 at night, and always in sight of the ground. 14 CFR 61.89(a)(6), (7).'])
P['09-airport-weather'] = dict(title='Weather at airports', more=', 14 CFR 61.89, 91.155 and 91.157, and FAA Order JO 7110.65', covers='The second weather rule, for the airport itself: 1,000 and 3; what a ceiling is; special VFR, who asks and what it needs; and three weather reports read for one question: may I take off?', terms=[
    ('Ceiling', 'The lowest layer that covers more than half of the sky: broken or overcast', 'Pilot/Controller Glossary; Aviation Weather Handbook 24.4.3.9'),
    ('Surface area', 'Controlled airspace that touches the ground around an airport', '14 CFR 91.155(c), AIM 3-2-6'),
    ('Special VFR', 'An exception that you ask for', '"Special VFR operations may only be conducted— (1) With an ATC clearance; (2) Clear of clouds". 14 CFR 91.157(b)')], must=[
    'In a surface area: no VFR beneath a ceiling lower than 1,000 feet; and to take off, land or enter the pattern, 3 miles of ground visibility (flight visibility if none is reported). 14 CFR 91.155(c), (d).',
    'Special VFR: a clearance, 1 mile, clear of clouds, below 10,000 feet, and by day unless the pilot and the airplane are ready for IFR. 14 CFR 91.157.',
    'The pilot asks. Ask the tower; with no tower, the nearest tower, Flight Service or the center. AIM 4-4-6.',
    'Some very busy airports never give it to airplanes. The chart says so. AIM 4-4-6.',
    'It ends at the edge of the surface area. AIM 4-4-6.',
    'Clouds in a report are counted from the ground; the altimeter counts from the sea. Aviation Weather Handbook 24.4.3.9.',
    'Legal is not the same as safe, and a student alone needs 3 miles by day anyway. 14 CFR 61.89(a)(6).'])

if __name__ == '__main__':
    for m in sys.argv[1:] or P:
        d = os.path.join(ROOT, m); q = P[m]; vids = [json.load(open(os.path.join(d, f'v{k}', 'video.json'))) for k in range(1, 6)]
        t = HEAD.format(n=int(m[:2]), title=q['title'], more=q['more'], covers=q['covers'], terms='\n'.join(f'| {a} | {b} | {c} |' for a, b, c in q['terms']), must='\n'.join('- ' + x for x in q['must']), videos='\n'.join(f"| {v['id']} | {v['type']} | {v['title']} |" for v in vids))
        open(os.path.join(d, 'KEY-POINTS.md'), 'w').write(t); print('wrote', m)
