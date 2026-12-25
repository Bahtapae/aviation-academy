"""Writes KEY-POINTS.md for parts of the course videos, from the scripts themselves: every sentence with a source, and that source.

    python3 content/key-points.py becoming/videos/05-repairs flight-planning/videos/03-weather ...

The reviewing flight instructor reads one page per part instead of the scripts. Used for the videos of December 25, 2026 and later;
the earlier parts have their own kp.py. The sources come from the section's refs.json ("scenario" is our own made-up flight).
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SAY = lambda t: re.sub(r'\{([^|{}]*)\|[^{}]*\}', r'\1', t)
SECTION = {'becoming': 'Section 1', 'airports': 'Section 7', 'airspace': 'Section 8', 'flight-planning': 'Section 11', 'maneuvers': 'Section 12'}


def write(rel):
    d = os.path.join(HERE, rel); sec = rel.split('/')[0]; refs = json.load(open(os.path.join(HERE, sec, 'videos', 'refs.json')))
    vids = [json.load(open(os.path.join(d, v, 'video.json'))) for v in sorted(os.listdir(d)) if os.path.exists(os.path.join(d, v, 'video.json'))]
    out = [f'# {SECTION[sec]} videos, part {os.path.basename(rel)}: what they teach, and from which source', '',
           'Written from the scripts by content/key-points.py. **Pending CFI review.** Each source was opened and read on December 25, 2026. '
           'People, airplanes, airports and papers in the stories are made up.', '']
    used, missing = {}, set()
    for V in vids:
        out += [f'## {V["n"]}. {V["title"]}', '', '| What the voice says | Sources |', '|---|---|']
        for s in V['shots']:
            for L in s.get('lines', []):
                c = [x for x in L.get('cite', [])]
                for x in c:
                    if x in refs: used[x] = refs[x]
                    else: missing.add(x)
                if c: out.append(f'| {SAY(L["text"]).replace("|", "/")} | {", ".join(c)} |')
        if V.get('verify'): out += ['', 'To verify: ' + ' '.join(V['verify'])]
        out.append('')
    out += ['## Sources', ''] + [f'- **{k}**: {used[k]}' for k in sorted(used)] + ['']
    assert not missing, (rel, 'no source for', missing)
    open(os.path.join(d, 'KEY-POINTS.md'), 'w').write('\n'.join(out)); print(rel, len(vids), 'videos,', len(used), 'sources')


if __name__ == '__main__':
    for r in sys.argv[1:]: write(r.strip('/'))
