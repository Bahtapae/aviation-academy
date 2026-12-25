"""Adds the sources of parts 12 to 14 (paint, signs, lights) to ../refs.json. The other keys there stay as they are."""
import json, os
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../refs.json'); R = json.load(open(P)); AIM = 'Aeronautical Information Manual (FAA, faa.gov online edition, read Dec 25, 2026), '
for k, v in {'2-1-2': 'Visual Glideslope Indicators (VASI, PAPI)', '2-1-3': 'Runway End Identifier Lights (REIL)', '2-1-4': 'Runway Edge Light Systems', '2-1-5': 'In-runway Lighting (runway centerline lights)', '2-1-6': 'Runway Status Light (RWSL) System',
             '2-1-7': 'Control of Lighting Systems', '2-1-9': 'Airport/Heliport Beacons', '2-1-10': 'Taxiway Lights (edge, centerline, runway guard lights, stop bar lights)', '2-3-1': 'Airport Marking Aids and Signs, General', '2-3-2': 'Airport Pavement Markings (white and yellow)',
             '2-3-4': 'Taxiway Markings', '2-3-6': 'Other Markings (nonmovement area boundary, closed runways and taxiways)', '2-3-7': 'Airport Signs (six types)', '2-3-10': 'Direction Signs', '2-3-11': 'Destination Signs', '2-3-12': 'Information Signs', '2-3-13': 'Runway Distance Remaining Signs'}.items():
    R.setdefault('aim-' + k, AIM + k + ', ' + v)
R.setdefault('cfr-91-129e', '14 CFR 91.129(e)(3) (eCFR, read Dec 25, 2026), Operations in Class D airspace: stay at or above the glide path of a visual approach slope indicator until a lower altitude is necessary for a safe landing')
R.setdefault('acs-takeoff', 'Private Pilot Airplane ACS, FAA-S-ACS-6C (Nov 2023), PA.IV.A.S3: verify the assigned or correct runway')
R.setdefault('phak-14', "Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C, chapter 14, Airport Operations (markings, signs, lighting)")
json.dump(R, open(P, 'w'), indent=1, ensure_ascii=False); print(len(R), 'sources')
