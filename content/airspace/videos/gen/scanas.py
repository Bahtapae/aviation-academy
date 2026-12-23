"""Number check for the Section 8 airspace videos: a number may show on screen only once a voice says it (up to about a second
early is fine, so that eye and ear meet). usage: python3 scanas.py CFGS.json VIDEO.json
CFGS.json comes from make.py --plan --cfgs (every cue already turned into seconds). Numbers are said as words here ("one one
eight point three"), so each number on screen is turned into words and looked up in what the shot says. Read each hit: the
quizzes, signs and parts painted on the airport are meant to show without a voice."""
import json, re, sys
D = 'zero one two three four five six seven eight niner'.split()
W = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split()
TEXT = ('text', 'name', 'body', 'head', 'num', 'title', 'sub', 'kicker', 's', 'html', 'a', 'b')


def ways(n):
    """the ways a number is said: one digit after the other, as an ordinary number, thousands and hundreds"""
    out = [' point '.join(' '.join(D[int(c)] for c in p) for p in n.replace(',', '').split('.'))]
    q = n.replace(',', '')
    if q.isdigit():
        k = int(q)
        if k <= 20: out.append(W[k])
        if k == 45: out.append('forty-five')
        if k >= 1000 and k % 100 == 0: out.append((W[k // 1000] + ' thousand' + (f' {W[k % 1000 // 100]} hundred' if k % 1000 else '')) if k // 1000 < 20 else '~')
        if k % 100 == 0 and 100 <= k < 1000: out.append(W[k // 100] + ' hundred')
        if k < 10: out.append(D[k])
    if q.endswith('0') and '.' in q: out.append(ways(q[:-1])[0])
    return out + [w.replace('niner', 'nine') for w in out if 'niner' in w]


def said(t): return re.sub(r'\{([^|{}]*)\|([^{}]*)\}', r'\2', t).lower().replace(',', '').replace('...', ' ')


def walk(x, t, out, path=''):
    if isinstance(x, list):
        for v in x: walk(v, t, out, path)
    elif isinstance(x, dict):
        s = x.get('t', x.get('at', t)); s = s[0] if isinstance(s, list) and s else s
        s = s if isinstance(s, (int, float)) else t
        for k, v in x.items():
            if k in ('talk', 'planes', 'cam', 'cams', 'zones', 'env', 'keys', 'com1', 'com2'): continue
            if k in TEXT and isinstance(v, str):
                u = x.get({'body': 'vt'}.get(k, ''), s); out.append((path + '.' + k, re.sub(r'<style.*?</style>|<[^>]*>', ' ', v, flags=re.S), u if isinstance(u, (int, float)) else s))
            elif isinstance(v, (list, dict)): walk(v, s, out, path + '.' + k)


cfgs, J = json.load(open(sys.argv[1])), json.load(open(sys.argv[2])); hits = 0
for c in cfgs:
    sh = J['shots'][c['n'] - 1]; txt = {L['id']: said(L['text']) for L in sh['lines']}; out = []; walk(c['cfg'], 0.0, out)
    for path, s, t in out:
        for n in re.findall(r'\d[\d,]*(?:\.\d+)?', s):
            n = n.rstrip(','); best = None
            for i, a, b in c['lines']:
                for w in ways(n):
                    m = re.search(r'(?<![\w-])' + re.escape(w) + r'(?![\w-])', txt[i])
                    if m: at = a + (b - a) * m.start() / max(1, len(txt[i])); best = at if best is None else min(best, at)
            if best is None: print(f"  shot {c['n']} {path}: {s.strip()[:60]!r} at {t:.1f}: '{n}' is not said here"); hits += 1
            elif best - t > 1.3: print(f"  shot {c['n']} {path}: {s.strip()[:60]!r}: '{n}' shows {best - t:.1f} s early"); hits += 1
print(J['id'], hits, 'to read')
