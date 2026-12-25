"""The course compared with the FAA's Private Pilot Airplane test standards (FAA-S-ACS-6C, November 2023), element by element.

    python3 content/acs/build.py        writes docs/acs-coverage.md from elements.json and the judgements below

elements.json holds the FAA's own words (public domain) for every knowledge (K) and risk (R) element of a single-engine land airplane;
seaplane and multiengine tasks and the elements the FAA archived are left out. The skills (S) are flown with an instructor: a website
can only explain them. How an element was judged, on December 25, 2026 (again after Section 12, Flying exercises): the spoken text of every video and the text of every lesson and
question was searched for it. TAUGHT = a video or a Study lesson explains it. PART = only a question or a sentence mentions it.
MISSING = nothing found. A person has not read it all again for this list, and a flight instructor has not checked it.
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(os.path.join(HERE, 'elements.json')))
WHERE = {'I.A': '1', 'I.B': '1, 4, 10', 'I.C': '6, 10, 11', 'I.D': '9, 11, 8', 'I.E': '8, 9', 'I.F': '5, 11', 'I.G': '2, 4', 'I.H': '10', 'II.A': '2, 10, 11', 'II.B': '10', 'II.C': '4, 10', 'II.D': '7',
         'II.F': '4, 10', 'III.A': '7, 1', 'III.B': '7', 'IV.A': '3, 5, 10', 'IV.B': '3, 5, 10, 12', 'IV.C': '3, 5, 12', 'IV.D': '3, 5, 10, 12', 'IV.E': '3, 5, 12', 'IV.F': '3, 5, 10, 12', 'IV.M': '12', 'IV.N': '3, 10, 12', 'V.A': '3, 12', 'V.B': '3, 12',
         'VI.A': '9, 11', 'VI.B': '9', 'VI.C': '9, 10, 11', 'VI.D': '9', 'VII.A': '3', 'VII.B': '3, 12', 'VII.C': '3, 12', 'VII.D': '3, 5, 10, 12', 'VIII.A': '4, 10, 12', 'VIII.B': '4, 10, 12', 'VIII.C': '4, 10, 12', 'VIII.D': '4, 9, 12', 'VIII.E': '10, 12',
         'VIII.F': '7, 9, 12', 'IX.A': '10', 'IX.B': '10', 'IX.C': '4, 7, 10', 'IX.D': '1, 10', 'XI.A': '10, 7', 'XII.A': '1, 2, 10'}
# (what is thin or absent; everything else was found in a video or a lesson)
PART = {'I.C.K2b': 'the surface chart yes; the CVA chart is not in the FAA\'s newest weather handbook (FAA-H-8083-28B), so Section 6 teaches the ceiling and visibility map of the GFA in its place'}
MISSING = {}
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


def rows():
    """[task, its title, the sections, [[code, the FAA's words, state, what is thin], ...]] for the instructor's page."""
    return [[task, title, WHERE[task], [[c[3:], t, state(c[3:]), PART.get(c[3:]) or MISSING.get(c[3:]) or ''] for c, t in D['elements'] if c[3:].rsplit('.', 1)[0] == task and c.split('.')[3][0] in 'KR']] for task, title in D['tasks'].items()]


if __name__ == '__main__': print(json.dumps(rows())) if '--json' in sys.argv else main()
