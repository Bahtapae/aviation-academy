"""Number checks for the Section 4 videos: a number may show on screen only once the voice has said it.
usage: python3 scansy.py              (scripts: chips, number windows, labels, boards)
       python3 scansy.py --flat MP4...  (rendered files: stretches of 4 s or more with a nearly blank picture)
Labels holding a digit are hidden by the recording mode unless a num window lets them in, so a label hit means the
label will be blank: fix the window or the text. Known false hits: cue strings on boards ('@b6>{100|...}-0.3') and ACS
codes (PA.I.G.K1b). Read each hit; do not treat this as pass/fail."""
import glob, json, os, re, subprocess, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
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


for f in sorted(glob.glob('0*/v*/video.json')):
    j = json.load(open(f))
    for i, sh in enumerate(j['shots']):
        c = sh.get('cfg', {}) or {}
        strs = [('chip', ch[2], ch[0]) for ch in c.get('chip', []) or []] + [('num', n[2], n[0]) for n in c.get('num', []) or []]
        for a in c.get('acts', []) or []:
            if a.get('label') and a['label'][1].get('text'): strs.append(('label', a['label'][1]['text'], a.get('t')))
            if isinstance(a.get('pip'), dict) and a['pip'].get('label'): strs.append(('pip', a['pip']['label'], a.get('t')))
        if sh.get('demo') == 'board':
            for it in c.get('items', []):
                for k in ('head', 'body', 'h', 'b', 'title', 'sub'):
                    if isinstance(it.get(k), str): strs.append(('board.' + k, it[k], it.get('t')))
                if isinstance(it.get('num'), str): strs.append(('board.num', it['num'], it.get('tn', it.get('t'))))
            for k in ('title', 'sub', 'h', 'kicker'):
                if isinstance(c.get(k), str): strs.append(('board.' + k, c[k], 0.0))
        for kind, s, t in strs:
            for d in re.findall(r'\d[\d,./]*', ACS.sub('', s)):
                dd = d.replace(',', '').rstrip('.')
                st = said_time(sh, dd)
                if st is None:
                    print(f"{j['id']} shot{i+1} {kind}: {s!r} -> '{d}' not said in this shot"); continue
                show = when(t, sh)
                if show is not None and show < st - 0.5:
                    print(f"{j['id']} shot{i+1} {kind}: {s!r} -> '{d}' shows at ~{show:.1f} s, said at ~{st:.1f} s")
print('scan done')
