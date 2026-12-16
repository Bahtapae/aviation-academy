"""Bring each Section 2 SCRIPT.md in line with its video.json and refs.json without re-rendering:
the shot-list note (V['shotnote']) and every narration line's sources. Only text outside the video changes."""
import json, os, re, sys
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..'))
B = os.path.join(REPO, 'content/basics/videos')
FP = os.path.join(REPO, 'content/flight-planning/videos')
refs = {}
for p in (FP + '/refs.json', B + '/refs.json'):
    if os.path.exists(p): refs.update(json.load(open(p)))
OLD = ("SCENE shots are 3D renders of the site's own Cessna model (models/c172s.glb) and the Section 3 airport, "
       "recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site's real "
       "components in demo mode with the practice scenario's data (planning/data/scenarios/practice-tqe-sux.json).")
for m in sorted(os.listdir(B)):
    for k in range(1, 6):
        d = os.path.join(B, m, f'v{k}'); sp = os.path.join(d, 'SCRIPT.md')
        if not os.path.exists(sp): continue
        V = json.load(open(os.path.join(d, 'video.json'))); s = open(sp, encoding='utf-8').read(); s0 = s
        if V.get('shotnote'): s = s.replace(OLD, V['shotnote'])
        lines = [L for sh in V['shots'] for L in sh.get('lines', [])]
        head, rest = s.split('## Narration\n', 1); nar, tail = rest.split('\n## Shot list', 1)
        head = head.split('## VERIFY\n', 1)[0]
        if V.get('verify'): head += '## VERIFY\n\n' + ''.join(f'- VERIFY: {x}\n' for x in V['verify']) + '\n'
        mp = os.path.join(d, 'meta.json')
        if os.path.exists(mp):
            M = json.load(open(mp, encoding='utf-8'))
            if M.get('verify', []) != V.get('verify', []):
                M['verify'] = V.get('verify', []); json.dump(M, open(mp, 'w', encoding='utf-8'), indent=1, ensure_ascii=False); print('meta ', m, k)
        bullets = re.split(r'\n(?=- )', nar)
        intro, items = bullets[0], bullets[1:]
        assert len(items) == len(lines), (sp, len(items), len(lines))
        out = []
        for it, L in zip(items, lines):
            first = it.split('  \n')[0].rstrip('\n'); trail = '\n' if it.endswith('\n') else ''
            c = '; '.join(refs[x] for x in L.get('cite', []))
            out.append(first + (f'  \n  _Source: {c}_' if c else '') + trail)
        s = head + '## Narration\n' + '\n'.join([intro] + out) + '\n## Shot list' + tail
        if s != s0: open(sp, 'w', encoding='utf-8').write(s); print('fixed', m, k)
        else: print('same ', m, k)
