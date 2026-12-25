"""The course compared with the FAA's Private Pilot Airplane test standards (FAA-S-ACS-6C, November 2023), element by element.

    python3 content/acs/build.py        writes docs/acs-coverage.md from elements.json and the judgements below

elements.json holds the FAA's own words (public domain) for every knowledge (K) and risk (R) element of a single-engine land airplane;
seaplane and multiengine tasks and the elements the FAA archived are left out. The skills (S) are flown with an instructor: a website
can only explain them. How an element was judged, on December 25, 2026: the spoken text of every video and the text of every lesson and
question was searched for it. TAUGHT = a video or a Study lesson explains it. PART = only a question or a sentence mentions it.
MISSING = nothing found. A person has not read it all again for this list, and a flight instructor has not checked it.
"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(os.path.join(HERE, 'elements.json')))
WHERE = {'I.A': '1', 'I.B': '1, 4, 10', 'I.C': '6, 11', 'I.D': '9, 11, 8', 'I.E': '8, 9', 'I.F': '5, 11', 'I.G': '2, 4', 'I.H': '10', 'II.A': '2, 10, 11', 'II.B': '10', 'II.C': '4, 10', 'II.D': '7',
         'II.F': '4, 10', 'III.A': '7, 1', 'III.B': '7', 'IV.A': '3, 5, 10', 'IV.B': '3, 5, 10', 'IV.C': '3, 5, 10', 'IV.D': '3, 5, 10', 'IV.E': '3, 5, 10', 'IV.F': '3, 5, 10', 'IV.M': '3, 5', 'IV.N': '3, 10', 'V.A': '3', 'V.B': '3',
         'VI.A': '9, 11', 'VI.B': '9', 'VI.C': '9, 10, 11', 'VI.D': '9', 'VII.A': '3', 'VII.B': '3', 'VII.C': '3', 'VII.D': '3, 5, 10', 'VIII.A': '4, 10', 'VIII.B': '4, 10', 'VIII.C': '4, 10', 'VIII.D': '4, 9', 'VIII.E': '10',
         'VIII.F': '7, 9', 'IX.A': '10', 'IX.B': '10', 'IX.C': '4, 7, 10', 'IX.D': '1, 10', 'XI.A': '10, 7', 'XII.A': '1, 2, 10'}
# (what is thin or absent; everything else was found in a video or a lesson)
PART = {'I.C.K2b': 'the ceiling and visibility chart: a few lines in Section 6', 'I.C.K3l': 'volcanic ash: only in Section 6 Study', 
        'II.A.R5': 'security: guests on the ramp, and locking the airplane', 'II.C.K2': 'external power: one line',
        'IV.B.K3': 'how to land in a crosswind: explained, not practiced', 'IV.D.K3': 'how to land in a crosswind: explained, not practiced', 'IV.F.K3': 'how to land in a crosswind: explained, not practiced', 'IV.N.K3': 'how to land in a crosswind: explained, not practiced',
        'IV.C.K3': 'soft field: only the idea', 'IV.E.K3': 'short field: only the numbers', 'V.A.K1': 'steep turns: the forces yes, how to fly one no', 'V.B.K1': 'a few lines in Section 3', 'V.B.K2': 'a few lines in Section 3', 'V.B.K3': 'a few lines in Section 3', 'V.B.K4': 'a few lines in Section 3',
        'VII.B.R5': 'accelerated and cross-control stalls: named, not shown', 'VII.C.K3': 'the power-on stall: Study only', 'VII.C.R1': 'the power-on stall: Study only', 'VII.C.R5': 'the elevator trim stall is not there',
        'VIII.A.K1d': 'the cross-check: a few lines', 'VIII.B.K1d': 'the cross-check: a few lines', 'VIII.C.K1d': 'the cross-check: a few lines', 'VIII.D.K1d': 'the cross-check: a few lines', 'VIII.E.K1': 'why it happens yes; no lesson', 'VIII.E.K3': 'what to do in cloud: a few questions',
        'VIII.F.K1': 'radio and navigation yes; not while flying on instruments', 'IX.A.R1': 'the emergency descent: the place to land yes; wind and distance little', 'IX.C.K2d': 'a dead screen: a few lines'}
MISSING = {'IV.C.K5': 'soft field: from the wheels to the wings',
           'IV.M.K1': 'the forward slip', 'IV.M.K3': 'the forward slip', 'IV.M.K4': 'the forward slip', 'IV.M.R7': 'the forward slip', 'IV.M.R8': 'the forward slip', 
           'IX.C.K2f': 'trim that does not work', 
           'VIII.E.K2': 'recovery from an unusual attitude', 'XII.A.R3': 'security rules of an airport: every airport has its own'}
for t in 'ABCD':
    for r, w in (('R5', 'staring at one instrument, forgetting one'), ('R7', 'flying by instruments only'), ('R8', 'trim, by instruments only')): MISSING[f'VIII.{t}.{r}'] = w
for c, t in D['elements']:
    k = c[3:]
    if k.startswith('VIII.E.R') and not any(w in t for w in ('Collision', 'Distractions')): MISSING.setdefault(k, 'recovery from an unusual attitude')
state = lambda k: 'MISSING' if k in MISSING else 'PART' if k in PART else 'TAUGHT'


def main():
    KR = [(c[3:], t) for c, t in D['elements'] if c.split('.')[3][0] in 'KR']; known = {k for k, _ in KR}
    bad = [k for k in (*PART, *MISSING) if k not in known]; assert not bad, ('not an element', bad)
    n = {s: sum(state(k) == s for k, _ in KR) for s in ('TAUGHT', 'PART', 'MISSING')}; tot = len(KR)
    out = ['# The course and the FAA\'s list for the private pilot', '', __doc__.split('\n\n', 2)[2].strip(), '',
           f'**{tot} knowledge and risk elements: {n["TAUGHT"]} taught ({n["TAUGHT"] * 100 // tot} %), {n["PART"]} only in part, {n["MISSING"]} missing.**', '', '| FAA task | Taught in section | Elements | Taught | In part | Missing |', '|---|---|---|---|---|---|']
    for task, title in D['tasks'].items():
        ks = [k for k, _ in KR if k.rsplit('.', 1)[0] == task]; c = [sum(state(k) == s for k in ks) for s in ('TAUGHT', 'PART', 'MISSING')]
        out.append(f'| {task} {title} | {WHERE[task]} | {len(ks)} | {c[0]} | {c[1] or ""} | {c[2] or ""} |')
    text = dict(KR)
    for head, M in (('Missing', MISSING), ('Only in part', PART)):
        out += ['', f'## {head}', '', '| Code | The FAA\'s words | What we have |' if M is PART else '| Code | The FAA\'s words | What it is |', '|---|---|---|'] + [f'| PA.{k} | {text[k]} | {M[k]} |' for k, _ in KR if k in M]
    open(os.path.join(HERE, '../../docs/acs-coverage.md'), 'w').write('\n'.join(out) + '\n'); print(tot, n)


if __name__ == '__main__': main()
