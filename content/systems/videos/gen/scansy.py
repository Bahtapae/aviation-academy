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
for f in sorted(glob.glob('0*/v*/video.json')):
    j = json.load(open(f))
    for i, sh in enumerate(j['shots']):
        norm = ' '.join(spoken(l['text']) for l in sh['lines'])
        c = sh.get('cfg', {}) or {}
        strs = [('chip', ch[2]) for ch in c.get('chip', []) or []] + [('num', n[2]) for n in c.get('num', []) or []]
        for a in c.get('acts', []) or []:
            if a.get('label') and a['label'][1].get('text'): strs.append(('label', a['label'][1]['text']))
        if sh.get('demo') == 'board':
            for it in c.get('items', []):
                for k in ('h', 'b', 'num', 'title', 'sub'):
                    if isinstance(it.get(k), str): strs.append(('board.' + k, it[k]))
            for k in ('title', 'sub', 'h', 'kicker'):
                if isinstance(c.get(k), str): strs.append(('board.' + k, c[k]))
        for kind, s in strs:
            for d in re.findall(r'\d[\d,./]*', ACS.sub('', s)):
                dd = d.replace(',', '').rstrip('.')
                if not re.search(r'(?<![\d.])' + re.escape(dd) + r'(?![\d])', norm):
                    print(f"{j['id']} shot{i+1} {kind}: {s!r} -> '{d}' not said in this shot")
print('scan done')
