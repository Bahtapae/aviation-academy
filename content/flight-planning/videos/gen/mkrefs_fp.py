"""Adds the sources of the steps 3, 6, 9 and 10 to ../refs.json: a key that another section's videos already use is copied from there,
new ones are written here. Keys that exist stay as they are. python3 mkrefs_fp.py (after the scripts are written)"""
import glob, json, os
H = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(H, '../refs.json'); R = json.load(open(P)); C = os.path.join(H, '../../..')
AIM = 'Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 25, 2026), '; PHAK = "Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, "
NEW = {'aim-7-1-14': AIM + '7-1-14, Reporting of Cloud Heights (a ceiling is the lowest broken or overcast layer, or an obscuration)',
       'phak-16-28': PHAK + 'chapter 16, Navigation, p. 16-28 (each degree is 1 NM wide at a distance of 60 NM)',
       'akts-40': 'Airman Knowledge Testing Supplement, FAA-CT-8080-2H (2018), Figure 40, Airplane Takeoff Distance Graph', 'akts-37': 'Airman Knowledge Testing Supplement, FAA-CT-8080-2H (2018), Figure 37, Airplane Landing Distance Graph',
       'akts-8': 'Airman Knowledge Testing Supplement, FAA-CT-8080-2H (2018), Figure 8, Density Altitude Chart', 'akts-79': 'Airman Knowledge Testing Supplement, FAA-CT-8080-2H (2018), Figure 79, Chart Supplement page of Sioux Gateway (SUX)',
       'da-rule': 'A common rule of thumb: density altitude = pressure altitude + about 120 feet for each degree Celsius above standard (VERIFY: not FAA wording; within about 200 feet of FAA Figure 8 here)',
       'phak-11-new': PHAK + 'chapter 11, Aircraft Performance, Performance Charts: the data come from test flights in a new aircraft, with average piloting skills, p. 11-19',
       'xwind-phak': PHAK + 'chapter 11, Aircraft Performance, Crosswind and Headwind Component Chart: every aircraft is tested in a crosswind, p. 11-25',
       'aim-5-1-1': AIM + '5-1-1, Preflight Preparation (Flight Service briefings, the public NOTAM search website)',
       'aim-5-1-3': AIM + '5-1-3, Notice to Airmen (NOTAM) Service',
       'aim-9-1-4': AIM + '9-1-4, General Description of each Chart Series (Chart Supplement: every 56 days)',
       'cs-legend': 'Chart Supplement, legend: elevation, H = hard surface, length x width in feet, surface, lights, remarks, frequencies',
       'cs-tqe': 'Chart Supplement North Central, October 29 to December 24, 2026, Tekamah Muni (TQE)',
       'cs-lrj': 'Chart Supplement North Central, October 29 to December 24, 2026, Le Mars Muni (LRJ): Rgt tfc Rwy 18',
       'aim-app4': AIM + 'Appendix 4, FAA Form 7233-4, International Flight Plan'}
used = {c for f in glob.glob(os.path.join(H, '../*/v*/video.json')) for s in json.load(open(f))['shots'] for l in s['lines'] for c in l.get('cite', [])}
others = {}
for s in ('becoming', 'airports', 'airspace', 'navigation', 'judgment', 'performance', 'weather', 'systems', 'flight', 'basics'):
    f = os.path.join(C, s, 'videos/refs.json')
    if os.path.exists(f):
        for k, v in json.load(open(f)).items(): others.setdefault(k, v)
bad = []
for k in sorted(used - set(R)):
    v = NEW.get(k) or others.get(k)
    if v: R[k] = v
    else: bad.append(k)
json.dump(R, open(P, 'w'), indent=1, ensure_ascii=False); print(len(R), 'sources; unknown:', bad)
