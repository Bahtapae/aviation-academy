"""Section 1 (Becoming a private pilot) video helpers. The stage, the people and the Cessna are Section 10's (jd.py); new here are the
papers and the clocks that run on them (walkaround/src/plan/demo/bccards.js): paper(), months(), days(), tach(), logp(), bins().
Every paper is a sample with a made-up name. S('a1', 'words') is the moment the voice starts to say those words, E(...) the moment it has said them."""
import json, os, sys
HERE1 = os.path.dirname(os.path.abspath(__file__)); REPO1 = os.path.abspath(os.path.join(HERE1, '..', '..', '..', '..'))
sys.path.insert(0, os.path.join(REPO1, 'content/judgment/videos/gen'))
import jd as J10  # noqa: E402
from jd import *  # noqa: E402,F401,F403
from jd import JD, _V, card  # noqa: E402

BROOT = os.path.join(REPO1, 'content/becoming/videos'); BEND = 'Becoming a Private Pilot'
BVERIFY = ['The people, the airplane’s owner, the workshop, the dates and the amounts of money in these videos are made up for training. All papers are samples.',
           'Written from FAA and NTSB texts read in December 2026. Rules change: look up the current rule. A flight instructor should check these scripts.']
TRAINB = 'Training only. The papers are samples'


class BC(JD):
    def __init__(self, path, module, n, type, title, music=None, poster=None, verify=None):
        _V.__init__(self, os.path.join(BROOT, path), f'bc-{module}-v{n}', module, n, type, title, (module + n) % 5 if music is None else music, poster, BVERIFY + (verify or []))
        self.talks = {}
        self.V.update(endcard=BEND, enddemo='wend', course='becoming', hold=1.6, crf=29, music_db=-1)
        self.V['shotnote'] = ('The pictures are drawn frame by frame from the site\'s own 3D people, rooms and Cessna (no AI footage); the papers are our own samples. '
                              'The voices are computer voices (Kokoro).')
    def sh(self, kind, chapter, about, cfg, lines, **kw):
        if any(c['type'] in ('doc', 'logp', 'months', 'days', 'tach') for c in cfg.get('cards', [])) or cfg.get('flat'): cfg.setdefault('train', TRAINB if any(c['type'] in ('doc', 'logp') for c in cfg.get('cards', [])) else 'Training only. The examples are made up')
        return super().sh(kind, chapter, about, cfg, lines, **kw)


def paper(k, x, y, w, t=.05, **kw):
    """one paper. hi=[(from, to, part)] rings around parts; put=[(t, field, text)]; stamp=(t, text, ok[, {x, y}])"""
    if 'hi' in kw: kw['hi'] = [{'t': [h[0], h[1]], 'p': h[2]} for h in kw['hi']]
    if 'put' in kw: kw['put'] = [{'t': p[0], 'p': p[1], 'text': p[2], **(p[3] if len(p) > 3 else {})} for p in kw['put']]
    if 'stamp' in kw: s = kw['stamp']; kw['stamp'] = {'t': s[0], 'text': s[1], 'ok': s[2], **(s[3] if len(s) > 3 else {})}
    return card('doc', [x, y, w], t, k=k, **kw)
def months(box, rows, start, t0, run=None, end=None, te=None, t=.05, now=(), **kw):
    """start, end: (row, month 0..11). run: (from, to) the months fill up. now: [(from, to, (row, month))]"""
    return card('months', list(box), t, rows=rows, start=list(start), t0=t0, **({'run': list(run)} if run else {}), **({'end': list(end)} if end else {}), **({'te': te} if te is not None else {}), now=[{'t': [n[0], n[1]], 'at': list(n[2])} for n in now], **kw)
def days(box, n, win=None, marks=(), labels=(), t=.05, **kw):
    """win: [(t, day[, seconds])]: a window of 90 days that ends at that day. marks: [(day, t, 'land'|'night'[, text])]. labels: [(day, from, to, text)]"""
    return card('days', list(box), t, n=n, **({'win': {'len': kw.pop('len', 90), 'keys': [{'t': q[0], 'v': q[1], **({'d': q[2]} if len(q) > 2 else {})} for q in win]}} if win else {}), marks=[{'d': m[0], 't': m[1], 'k': m[2], **({'text': m[3]} if len(m) > 3 else {})} for m in marks], labels=[{'d': l[0], 't': [l[1], l[2]], 'text': l[3], **(l[4] if len(l) > 4 else {})} for l in labels], **kw)
def tach(box, *keys, bar=None, t=.05, **kw): return card('tach', list(box), t, keys=[{'t': q[0], 'v': q[1], **({'d': q[2]} if len(q) > 2 else {})} for q in keys], **({'bar': bar} if bar else {}), **kw)
def logpage(box, head, cols, rows, name=None, fs=44, t=.05, **kw):
    """rows: [(t, [cells][, {tone, hi: (a, b), tc: [t of each cell]}])]"""
    return card('logp', list(box), t, fs=fs, head=head, cols=cols, rows=[{'t': r[0], 'c': r[1], **(r[2] if len(r) > 2 else {})} for r in rows], **({'name': name} if name else {}), **kw)
def bins(box, boxes, items, fs=44, t=.05, **kw):
    """boxes: [(t, text, tone)]; items: [(t, text, t it flies, box)]"""
    return card('bins', list(box), t, w=box[2], fs=fs, bins=[{'t': b[0], 'text': b[1], 'tone': b[2]} for b in boxes], items=[{'t': i[0], 'text': i[1], **({'to': {'t': i[2], 'i': i[3]}} if len(i) > 2 else {})} for i in items], **kw)
DUO = cam((0, -5.0, 1.5), (0, 0, 1.15), 44)                   # two people side by side, the whole upper body
DESKC = cam((.2, -5.2, 1.55), (0, .4, 1.05), 46)
NHOME = {**HOME, 'lights': 1, 'town': 1}                        # the home runway with its lamps
SIDEL = {'follow': True, 'p': [-19, -5, 2.4], 't': [2, 3, 0], 'hfov': 46}   # beside the landing airplane
def landing(t0, t1, x=0, **kw):
    """the Cessna comes down, touches the runway at t1 and rolls"""
    return way((t0, x, -330 if t1 - t0 > 5 else -160, 15 + 3.1 * (t1 - t0) if t1 - t0 < 5 else 33, {'pitch': 1}), (t1 - 1.4, x, 215, 2.4, {'pitch': 3}), (t1, x, 268, .15, {'pitch': 4}), (t1 + 1.6, x, 330, 0, {'pitch': 0}), ('@end', x, 480, 0, {'pitch': 0}), **kw)
