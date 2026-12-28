"""Number checks for the Section 5 videos: a number may show on screen only once the voice says it (it may lead by up to
half a second, so the eye and the ear meet).
usage: python3 scanwb.py [id ...]       (scripts: words, big text, rulers, arms, cards and every worksheet, table,
                                         conditions, envelope and runway cell; values from cells.mjs)
       python3 scanwb.py --flat MP4...  (rendered files: stretches of 4 s or more with a nearly blank picture)
Times are estimated from the text (14 characters a second), so read each hit; do not treat this as pass/fail."""
import glob, json, math, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(os.path.join(HERE, '..'))
if '--flat' in sys.argv:
    import numpy as np
    for f in [a for a in sys.argv[1:] if a != '--flat']:
        w, h = 192, 108
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', f'fps=2,scale={w}:{h},format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
        fr = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(float)
        sd = [x.std() for x in fr]
        runs, st = [], None
        for i, s in enumerate(sd + [99]):
            if s < 9 and st is None: st = i
            if s >= 9 and st is not None:
                if i - st >= 8: runs.append((st / 2, i / 2, round(min(sd[st:i]), 1)))
                st = None
        print(f.split('/')[-1], 'flat:', runs if runs else 'none')
    sys.exit(0)


def said(t): return re.sub(r'\{([^|{}]*)\|([^{}]*)\}', r'\1 \2', t)


WORDS = {'one': '1', 'two': '2', 'three': '3', 'four': '4', 'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9', 'ten': '10'}


def spoken(t):
    # the words as said, plus each number word as its digit ("Mistake one" lets "Mistake 1" show)
    t = said(t).replace(',', '')
    return t + ' ' + ' '.join(WORDS[w] for w in re.findall(r'[a-z]+', t.lower()) if w in WORDS)


ACS = re.compile(r'PA\.[IVX]+\.[A-Z]\.[KRS]\d+[a-z]?|K\d+[a-z]?|R\d+|S\d+')
NUMWORD = {v: k for k, v in WORDS.items()}
CUE = re.compile(r'^@(?P<id>[\w-]+|end)(?P<end>\$)?(?:>(?P<pre>[^+]*?))?(?P<off>[+-]\d+(?:\.\d+)?)?$')
CPS = 14.0   # spoken characters a second (about 135-140 words a minute)


def said_only(t):
    """the line as the voice says it, and, for each {shown|said} pair, (start, end, shown) in that said text"""
    out, spans, i = '', [], 0
    for m in re.finditer(r'\{([^|{}]*)\|([^{}]*)\}', t):
        out += t[i:m.start()]; spans.append((len(out), len(out) + len(m[2]), m[1])); out += m[2]; i = m.end()
    return out + t[i:], spans


def spoken_at(line, d):
    """character position in the said line where number d has been said (the end of its first mention), or None"""
    txt, spans = said_only(line)
    ends = [e for (b, e, shown) in spans if re.search(r'(?<![\d.])' + re.escape(d) + r'(?![\d])', shown.replace(',', ''))]
    ends += [m.end() for m in re.finditer(r'(?<![\d.])' + re.escape(d) + r'(?![\d])', txt.replace(',', ' '))]
    if d in NUMWORD: ends += [m.end() for m in re.finditer(r'\b' + NUMWORD[d] + r'\b', txt, re.I)]
    return min(ends) if ends else None


def when(t, sh):
    """seconds from the shot's start, estimated from the text: lines start 0.8 s in, 0.45 s apart"""
    starts, at = {}, 0.8
    for L in sh['lines']:
        starts[L['id']] = at; at += len(said_only(L['text'])[0]) / CPS + 0.45
    if isinstance(t, (int, float)): return float(t)
    if not isinstance(t, str): return None
    m = CUE.match(t)
    if not m: return None
    off = float(m['off'] or 0)
    if m['id'] == 'end': return at + off
    L = next((L for L in sh['lines'] if L['id'] == m['id']), None)
    if L is None: return None
    if m['end']: return starts[L['id']] + len(said_only(L['text'])[0]) / CPS + off
    if m['pre']: return starts[L['id']] + len(said_only(m['pre'].strip())[0]) / CPS + off
    return starts[L['id']] + off


def said_time(sh, d):
    at = 0.8
    for L in sh['lines']:
        pos = spoken_at(L['text'], d)
        if pos is not None: return at + pos / CPS
        at += len(said_only(L['text'])[0]) / CPS + 0.45
    return None



def first(t): return t[0] if isinstance(t, list) else t


CELLS = json.loads(subprocess.run(['node', os.path.join(HERE, 'cells.mjs')], capture_output=True, text=True, check=True).stdout)
only = [a for a in sys.argv[1:]]
# letters and digits that are names, not values said as numbers
SKIP = re.compile(r'172S|14 CFR 91\.\d+|Task I\.F|1,000 \(lb-in\)|÷ 1,000')
hits = 0
for f in sorted(glob.glob('0*/v*/video.json')):
    j = json.load(open(f))
    if only and j['id'] not in only: continue
    for i, sh in enumerate(j['shots']):
        c = sh.get('cfg', {}) or {}; strs = []
        def add(kind, s, t):
            if isinstance(s, str) and s: strs.append((kind, s, first(t)))
        for w in c.get('words', []): add('word', w['text'], w['t']); add('word.num', w.get('num'), w.get('nt', w['t']))
        for w in c.get('say', []): add('say', w['text'], w['t'])
        for m in (c.get('ruler') or {}).get('marks', []): add('mark', m['name'], m['t']); add('mark.num', m.get('num'), m.get('nt', m['t']))
        for m in c.get('arms', []): add('arm', m['text'], m['t']); add('arm.num', m.get('num'), m.get('nt', m['t']))
        for m in c.get('arrows', []): add('arrow', m.get('text'), m['t'])
        for it in c.get('items', []): add('board', it['head'], it['t']); add('board', it.get('body'), it['t']); add('board.num', it.get('num'), it.get('tn', it['t']))
        for k in ('title', 'kicker'): add('board.' + k, c.get(k), 0.0)
        for a, x in enumerate(c.get('cards', []) or []):
            ty = x.get('type'); add('card.title', x.get('title'), x['t'])
            if ty == 'calc':
                for l in x['lines']:
                    for p in l: add('calc', p[1], p[0])
            if ty in ('terms', 'checks'):
                for it in x['items']:
                    add(ty, it.get('head') or it.get('name'), it['t']); add(ty, it.get('body'), it['t']); add(ty + '.num', it.get('num'), it.get('tn', it['t'])); add(ty + '.val', it.get('val'), it.get('valt', it.get('vt', it['t'])))
            if ty == 'env':
                for p in x.get('pts', []):
                    add('env', p.get('name'), p['t'])
                    for n in p.get('nums', []): add('env.num', n['s'], n['t'])
            if ty == 'alt':
                for m in x['marks']: add('alt', m['name'], m['t']); add('alt.num', m.get('num'), m.get('nt', m['t']))
            if ty == 'paths':
                for n in [l['num'] for l in x['lines'] if l.get('num')] + [n for n in [x.get('along'), (x.get('ridge') or {}).get('num')] if n]: add('paths', n['s'], n['t'])
            if ty == 'fig':
                for q in x.get('show', []): add('fig', q['m'] if isinstance(q['m'], str) else ' '.join(q['m']), q['t'])
            if ty == 'lever':
                for q in x['loads']: add('lever', str(q['lb']), q.get('wt', q['t'])); add('lever', str(abs(q['arm'])), q.get('at', q['t']))
            if ty == 'air':
                for b in x['boxes']: add('air', b.get('label'), b.get('t', 0.0))
            if ty == 'slips':
                for it in x['items']: add('slips', it['name'], it['t']); add('slips.fix', it['fix'], it['ft'])
            if ty == 'rose':
                for r in x.get('arc') or []: add('rose', r.get('text'), r.get('nt', r['t']))
                for r in [x['line']] if isinstance(x.get('line'), dict) else x.get('line') or []: add('rose', r.get('text'), r.get('nt', r.get('t')))
            if ty == 'xw':
                for w in x.get('ways') or []:
                    r = math.radians(w['ang']); val = {'nDown': w.get('tDown') or str(round(w['kt'] * math.sin(r) + 1e-6)), 'nLeft': w.get('tLeft') or str(round(w['kt'] * math.cos(r) + 1e-6)), 'nArc': w.get('tArc') or f"{w['kt']} kt"}
                    for k, q in val.items():
                        if w.get(k) is not None: add('xw.' + k, q, w[k])
        for q in CELLS.get(j['id'], []):
            if q['shot'] == i + 1: add(q['card'] + ' ' + q['k'], q['text'], q['t'])
        for kind, s, t in strs:
            for d in re.findall(r'\d[\d,./]*', SKIP.sub('', s)):
                dd = d.replace(',', '').rstrip('.')
                st = said_time(sh, dd)
                if st is None and re.fullmatch(r'\d+\.0', dd): st = said_time(sh, dd[:-2])
                if st is None and re.fullmatch(r'\d+', dd): st = said_time(sh, dd + '.0')
                if st is None:
                    print(f"{j['id']} shot{i+1} {kind}: {s!r} -> '{d}' not said in this shot"); hits += 1; continue
                show = when(t, sh)
                if show is not None and show < st - 0.5 and kind not in ():
                    lead = st - show
                    if lead > 1.6 + 0.09 * len(dd): print(f"{j['id']} shot{i+1} {kind}: {s!r} -> '{d}' shows ~{lead:.1f} s before it has been said in full"); hits += 1
print('scan done,', hits, 'to read')
