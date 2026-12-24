"""Writes the source lines of finished SCRIPT.md files again, after a source or a page number was corrected.
python3 recite.py 03-fit [04-minimums ...]   reads each video.json (cite keys) and ../refs.json; says which files changed"""
import glob, json, os, sys
V = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); REFS = json.load(open(os.path.join(V, 'refs.json'), encoding='utf-8'))
for f in sorted(p for a in sys.argv[1:] for p in glob.glob(os.path.join(V, a, 'v*', 'SCRIPT.md'))):
    cites = [L.get('cite', []) for s in json.load(open(os.path.join(os.path.dirname(f), 'video.json'), encoding='utf-8'))['shots'] for L in s.get('lines', [])]
    rows = open(f, encoding='utf-8').read().split('\n'); a = rows.index('## Narration'); b = rows.index('## Shot list'); n = -1; out = []
    for r in rows[a:b]:
        if r.startswith('- '): n += 1
        out.append(f"  _Source: {'; '.join(REFS[k] for k in cites[n])}_" if r.startswith('  _Source: ') else r)
    assert n + 1 == len(cites), f'{f}: {n + 1} lines, {len(cites)} in video.json'
    new = '\n'.join(rows[:a] + out + rows[b:])
    if new != '\n'.join(rows): open(f, 'w', encoding='utf-8').write(new); print('changed', os.path.relpath(f, V))
