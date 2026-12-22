"""When a number is said, estimated from the text: used to hold a number back until the voice gets to it (wxn.py) and to
check that nothing shows too early (scanwxn.py)."""
import re
NUMWORD = dict(zip('1 2 3 4 5 6 7 8 9 10 0'.split(), 'one two three four five six seven eight nine ten zero'.split()))
CUE = re.compile(r'^@(?P<id>[\w-]+|end)(?P<end>\$)?(?:>(?P<pre>[^+]*?))?(?P<off>[+-]\d+(?:\.\d+)?)?$')
CPS = 14.0   # spoken characters a second (about 135-140 words a minute)


def said_only(t):
    """the line as the voice says it, and, for each {shown|said} pair, (start, end, shown) in that said text"""
    out, spans, i = '', [], 0
    for m in re.finditer(r'\{([^|{}]*)\|([^{}]*)\}', t):
        out += t[i:m.start()]; spans.append((len(out), len(out) + len(m[2]), m[1])); out += m[2]; i = m.end()
    return out + t[i:], spans


def spoken_at(line, d):
    txt, spans = said_only(line); q = r'(?<![\d.])' + re.escape(d) + r'(?!\d)'
    ends = [e for (b, e, shown) in spans if re.search(q, shown.replace(',', ''))] + [m.end() for m in re.finditer(q, txt.replace(',', ''))]
    if d in NUMWORD: ends += [m.end() for m in re.finditer(r'\b' + NUMWORD[d] + r'\b', txt, re.I)]
    return min(ends) if ends else None


def when(t, sh):
    """seconds from the shot's start, estimated from the text: lines start 0.8 s in, 0.45 s apart"""
    starts, at = {}, 0.8
    for L in sh['lines']: starts[L['id']] = at; at += len(said_only(L['text'])[0]) / CPS + 0.45
    if isinstance(t, (int, float)): return float(t)
    m = CUE.match(t) if isinstance(t, str) else None
    if not m: return None
    off = float(m['off'] or 0)
    if m['id'] == 'end': return at + off
    L = next(L for L in sh['lines'] if L['id'] == m['id'])
    if m['end']: return starts[L['id']] + len(said_only(L['text'])[0]) / CPS + off
    if m['pre']: return starts[L['id']] + len(said_only(m['pre'].strip())[0]) / CPS + off
    return starts[L['id']] + off


def said_time(sh, d):
    at = 0.8
    for L in sh['lines']:
        pos = spoken_at(L['text'], d)
        if pos is not None: return at + pos / CPS
        at += len(said_only(L['text'])[0]) / CPS + 0.45


def cue_at(sh, d, off=.04):
    """the cue for the moment the voice starts to say number d in this shot, or None"""
    for L in sh['lines']:
        t = L['text']; best = None
        for m in re.finditer(r'\{([^|{}]*)\|([^{}]*)\}', t):
            if re.search(r'(?<![\d.])' + re.escape(d) + r'(?!\d)', m[1].replace(',', '')): best = m.start(); break
        bare = re.sub(r'\{[^{}]*\}', lambda m: ' ' * len(m[0]), t)
        num = r'(?<![\d.,])' + ','.join([d[:-3], d[-3:]] if len(d) > 3 and d.isdigit() else [re.escape(d)]) + r'(?!\d)'
        for q in (num, r'\b' + NUMWORD[d] + r'\b' if d in NUMWORD else None):
            m = re.search(q, bare, re.I) if q else None
            if m and (best is None or m.start() < best): best = m.start()
        if best is not None:
            pre = t[:best].rstrip()
            return f"@{L['id']}>{pre}+{off}" if pre and '+' not in pre else None
    return None
