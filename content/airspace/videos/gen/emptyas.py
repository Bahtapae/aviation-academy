"""Finds moments with nothing to look at on the drawn (flat) shots: usage python3 emptyas.py CFGS.json ... (from make.py --plan --cfgs).
Prints every stretch longer than 1.2 s in which no word, picture, card line or call is on screen yet."""
import json, sys


def leaves(c):
    """(from, to) of everything that can be seen"""
    end = c['duration']; iv = lambda t: (t, end) if isinstance(t, (int, float)) else (t[0], t[1] if len(t) > 1 else end)
    for k in ('words', 'marks'):
        for x in c.get(k, []):
            if 't' in x: yield iv(x['t'])
    for t in c.get('talk', []): yield (t['t0'], end)
    for x in c.get('cards', []):
        if x['type'] == 'chat': continue
        kids = [y for k in ('items', 'rows', 'tok', 'parts') for y in x.get(k, []) if isinstance(y, dict) and 't' in y]
        if kids:
            for y in kids: yield iv(y['t'])
        elif 't' in x: yield iv(x['t'])
        else: yield (0, end)


for f in sys.argv[1:]:
    for c in json.load(open(f)):
        if 'flat' not in c['cfg']: continue
        at, gaps = 0.0, []
        for a, b in sorted(leaves(c['cfg'])):
            if a - at > 1.2: gaps.append((round(at, 1), round(a, 1)))
            at = max(at, b)
        if c['len'] - at > 1.2: gaps.append((round(at, 1), round(c['len'], 1)))
        if gaps: print(f.split('/')[-1], 'shot', c['n'], gaps)
