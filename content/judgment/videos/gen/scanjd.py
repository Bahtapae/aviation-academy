"""Number check for the Section 10 judgment videos: a number may show on screen only once a voice says it (up to about a second
early is fine, so that eye and ear meet). usage: python3 scanjd.py CFGS.json VIDEO.json
CFGS.json comes from make.py --plan --cfgs (every cue already turned into seconds). Numbers are said as words here ("one one
eight point three"), so each number on screen is turned into words and looked up in what the shot says. Read each hit: the
quizzes, signs and parts painted on the airport are meant to show without a voice."""
import json, re, sys
D = 'zero one two three four five six seven eight niner'.split()
W = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split()
TEXT = ('text', 'mine', 'today', 'v', 'q', 'name', 'body', 'head', 'num', 'title', 'sub', 'kicker', 's', 'html', 'a', 'b')


TENS = ' ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ')


def word(k):
    """a whole number as it is said: 5,280 = five thousand two hundred eighty"""
    if k <= 20: return W[k]
    if k < 100: return TENS[k // 10] + (f'-{W[k % 10]}' if k % 10 else '')
    if k < 1000: return W[k // 100] + ' hundred' + (f' {word(k % 100)}' if k % 100 else '')
    if k < 10 ** 6: return word(k // 1000) + ' thousand' + (f' {word(k % 1000)}' if k % 1000 else '')
    return str(k)


def ways(n):
    """the ways a number is said: one digit after the other, as an ordinary number, with a decimal point, as a clock time"""
    q = n.replace(',', ''); out = [' point '.join(' '.join(D[int(c)] for c in p) for p in q.split('.'))]
    if q.isdigit():
        out.append(word(int(q))); out.append(q)
        if len(q) == 4: out += [f'{word(int(q[:2]))} {word(int(q[2:]))}', f'{word(int(q[:2]))} hundred' if q[2:] == '00' else '~']
        if len(q) == 4 and q[2] == '0': out.append(f'{word(int(q[:2]))} oh {word(int(q[3]))}')
    elif '.' in q: p, d = q.split('.'); out.append(f"{word(int(p or 0))} point {' '.join(D[int(c)] for c in d)}"); out.append(f"point {' '.join(D[int(c)] for c in d)}")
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
            if k in ('talk', 'planes', 'cam', 'cams', 'folk', 'things', 'plane', 'ground', 'skyc', 'wx', 'room', 'zones', 'env', 'keys', 'com1', 'com2'): continue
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
