"""Builds one module video from its video.json: narration, timing, shots, music, mix, the MP4, captions, transcript,
poster, the player's meta.json and the script file (SCRIPT.md).

    python3 make.py <video folder> [--plan] [--jobs 3] [--crf 27]
      --plan   narrate and lay out only: print the timing (no recording), to fit a script to 1:55-2:05
      --stills "2:0,4.5;5:1"   also save stills of shot 2 at 0 s and 4.5 s and shot 5 at 1 s (PNG, in the build folder)

video.json:
  {"id": "fp-07-v1", "module": 7, "n": 1, "type": "Why it matters", "title": "...", "music": 0,
   "verify": ["..."], "poster": 12.5,
   "shots": [{"kind": "SCENE"|"TEACH", "about": "what the shot shows", "chapter": "The problem",
              "demo": "plane3d"|"tour"|"board"|..., "cfg": {...},
              "pre": 0.8, "post": 0.6, "min": 5,
              "lines": [{"id": "a1", "text": "...", "cite": ["91.3"], "gap": 0.5}],
              "sfx": [{"name": "wind"|"cruise"|"cabin"|"taxi"|"engine"|"click"|"buzz"|"rewind", "at": "@a1", "gain_db": -16, "duck_db": -4}]}]}
Times in cfg and sfx can be cues, written in the script's own words, so a number shows when the voice says it:
  "@a1" the start of line a1 (seconds into the shot), "@a1$" its end, "@a1>The datum is" the moment the voice has
  said "The datum is", "@end" the shot's end; each can take "+0.4" or "-0.2".
Cite keys come from ../refs.json. Intermediate files (voice, shots, mix) go to $FP_BUILD (default ~/vid/build).
"""
import argparse, concurrent.futures as cf, glob, hashlib, json, os, re, subprocess, sys, shutil, urllib.request
import numpy as np, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__)); VID = os.path.dirname(HERE); REPO = os.path.abspath(os.path.join(VID, '..', '..', '..'))
sys.path.insert(0, HERE)
import narrate, sfxlib, bed, cuetimes  # noqa: E402

XF = 0.5; END = 2.25; FPS = 30
TARGET = (116.5, 123.5)   # inside 1:55-2:05 with room for rounding
BUILD = os.environ.get('FP_BUILD', os.path.expanduser('~/vid/build'))
BASE = os.environ.get('FP_BASE', 'http://127.0.0.1:8765/')
CHROME = os.environ.get('CHROME', '/opt/pw-browsers/chromium')
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
CUE = re.compile(r'^@(?P<id>[\w-]+|end)(?P<end>\$)?(?:>(?P<pre>[^+]*?))?(?P<off>[+-]\d+(?:\.\d+)?)?$')
H = lambda *a: hashlib.sha1(json.dumps(a, sort_keys=True).encode()).hexdigest()[:16]

# ------------------------------------------------------------------ voice (cached by the spoken text)
_kokoro = _timed = None
EARLY = 0.2   # a cue is this much before its word: what it brings needs a moment to appear
def voice(text, marks, cache, name='af_heart', speed=0.8, radio=None):
    """One line. name and speed: another speaker than the narrator; radio: 'atc', 'air', 'me' or 'rec', heard over the radio
    (sfxlib.radio), with its loudness twenty times a second ('env') for the picture"""
    terms = json.load(open(os.path.join(VID, 'pronounce.json'), encoding='utf-8'))['terms']
    say = narrate.spoken(text, terms); key = H(say, sorted(marks), name, speed, *([radio, sfxlib.RADIO] if radio else []))
    wav, meta = os.path.join(cache, key + '.wav'), os.path.join(cache, key + '.json')
    if os.path.exists(meta) and os.path.exists(wav): return wav, json.load(open(meta))
    def create(t):
        global _kokoro, _timed
        if _kokoro is None:
            from kokoro_onnx import Kokoro
            m = os.environ.get('KOKORO_DIR', os.path.join(HERE, 'models'))
            _kokoro = Kokoro(os.path.join(m, 'kokoro-v1.0.onnx'), os.path.join(m, 'voices-v1.0.bin'))
            if os.path.exists(cuetimes.path()): _timed = cuetimes.Timed(_kokoro)
        if _timed: _timed.made = []
        a, sr = _kokoro.create(t, voice=name, speed=speed, lang='en-us'); return narrate.trim(a, sr), sr
    # the line itself and each cue's words are kept apart, so moving one cue does not voice the whole line again
    one = os.path.join(cache, 'l-' + H(say, name, speed) + '.wav')
    ends = None   # when each sound of the line ends, asked from the model right after it was voiced
    if not os.path.exists(one):
        a, sr = create(say); sf.write(one, a, sr, subtype='FLOAT'); ends = _timed and _timed.ends(say, a, sr)
    a, sr = sf.read(one); lead = 0
    if radio: a, lead, env = sfxlib.radio(a, sr, radio); sf.write(wav, a, sr, subtype='FLOAT')
    else: shutil.copyfile(one, wav)
    rec = {'caption': narrate.shown(text), 'spoken': say, 'sec': round(len(a) / sr, 3), 'marks': {}, **({'env': env, 'lead': lead} if radio else {})}
    for pre in marks:
        t = narrate.spoken(pre, terms); at = _timed.at(ends, t) if ends else None
        if at is not None: rec['marks'][pre] = round(max(0, at - EARLY) + lead, 3); continue
        f = os.path.join(cache, 'c-' + H(t, name, speed) + '.json')
        if not os.path.exists(f): b, _ = create(t); json.dump(round(len(b) / sr - 0.04, 3), open(f, 'w'))
        rec['marks'][pre] = round(json.load(open(f)) + lead, 3)
    json.dump(rec, open(meta, 'w')); return wav, rec

# ------------------------------------------------------------------ cues
def cues_in(x, out):
    if isinstance(x, str) and x.startswith('@env:'): return
    if isinstance(x, str) and x.startswith('@'):
        m = CUE.match(x)
        if not m: raise SystemExit('bad cue ' + x)
        if m['pre']: out.setdefault(m['id'], set()).add(m['pre'].strip())
    elif isinstance(x, dict): [cues_in(v, out) for v in x.values()]
    elif isinstance(x, list): [cues_in(v, out) for v in x]

def resolve(x, sh, lines):
    if isinstance(x, str) and x.startswith('@env:'): return lines[x[5:]]['env']   # a radio line's loudness, for the moving bars
    if isinstance(x, str) and x.startswith('@'):
        m = CUE.match(x); off = float(m['off'] or 0)
        if m['id'] == 'end': return round(sh['len'] + off, 3)
        if m['id'] not in [l['id'] for l in sh.get('lines', [])]:   # a line's times count from its own shot's start
            raise SystemExit(f'cue {x}: line {m["id"]} is not spoken in this shot')
        L = lines[m['id']]
        if m['end']: return round(L['start'] + L['sec'] + off, 3)
        if m['pre']:
            p = m['pre'].strip()
            if not narrate.shown(L['text']).startswith(narrate.shown(p)) and not L['text'].startswith(p):
                raise SystemExit(f'cue {x}: "{p}" does not start line {m["id"]}')
            return round(L['start'] + L['marks'][p] + off, 3)
        return round(L['start'] + off, 3)
    if isinstance(x, dict): return {k: resolve(v, sh, lines) for k, v in x.items()}
    if isinstance(x, list): return [resolve(v, sh, lines) for v in x]
    return x

# ------------------------------------------------------------------ layout: shot lengths and line times
def layout(V, lines, k=1.0):
    t0, out = 0.0, []
    for i, s in enumerate(V['shots']):
        pre = s.get('pre', 0.8) * k; t = pre
        for j, L in enumerate(s.get('lines', [])):
            L['start'] = round(t, 3); t += L['sec']
            if j < len(s['lines']) - 1: t += L.get('gap', 0.45) * k
            t += L.get('wait', 0)   # time to answer out loud: never stretched or squeezed
        t += s.get('post', 0.6) * k
        ln = round(max(t, s.get('min', 0)), 3); s['len'] = ln; s['at'] = round(t0, 3)
        for L in s.get('lines', []): L['abs'] = round(t0 + L['start'], 3)
        t0 += ln - XF
    total = round(t0 + END, 3)
    return total

HOLD = 1.1   # seconds a shot's last item or step stays up before the cut (the 0.5 s dissolve is centred on the cut)

def last_event(raw, cfg):
    """When the last board item, label or tour step of a shot has finished (typing, slides, moves included);
    steps timed from the shot's end (@end) are left out, so a shot never grows to chase them"""
    ends = []
    for key in ('items', 'keys', 'labels'):
        for r, c in zip(raw.get(key, []) if isinstance(raw, dict) else [], cfg.get(key, []) if isinstance(cfg, dict) else []):
            if not isinstance(c, dict) or not isinstance(c.get('t'), (int, float)): continue
            if isinstance(r.get('t'), str) and r['t'].startswith('@end'): continue
            d = max([c.get('move', 0) or 0] + [max(a.get('typing', 0) or 0, a.get('dur', 0) or 0) for a in c.get('do', []) if isinstance(a, dict)])
            ends.append(c['t'] + d)
    ends += [t - CARD_EASE for t in card_times(raw, cfg)]
    return max(ends) if ends else None

CARD_EASE = 0.7   # a number that lights up on a Section 5 card needs less time on screen than a new board item
def card_times(raw, cfg):
    """Start times of everything that appears on Section 5's cards (they have a "type") and labels ("words"); others: none"""
    out = []
    def walk(r, c):
        if isinstance(r, dict) and isinstance(c, dict):
            for k in ('t', 'vt', 'valt', 'nt'):
                a, b = r.get(k), c.get(k)
                if isinstance(a, list) and a and isinstance(b, list): a, b = a[0], b[0]
                if isinstance(b, (int, float)) and not (isinstance(a, str) and a.startswith('@end')): out.append(b)
            for k in r:
                if isinstance(r[k], (dict, list)) and k in c: walk(r[k], c[k])
        elif isinstance(r, list) and isinstance(c, list):
            if len(r) > 1 and isinstance(r[1], str) and isinstance(c[0], (int, float)) and not str(r[0]).startswith('@end'): out.append(c[0])
            for a, b in zip(r, c): walk(a, b)
    if isinstance(raw, dict) and any(isinstance(x, dict) and x.get('type') for x in raw.get('cards', []) or []):
        for k in ('cards', 'words'): walk(raw.get(k, []), cfg.get(k, []))
    return out

def fit(V, lines):
    # stretch or shrink the pauses (before, between and after the lines) so the video lands inside 1:55-2:05
    lo, hi, best = 0.45, 1.9, None
    tot = layout(V, lines, 1.0)
    if TARGET[0] <= tot <= TARGET[1]: return tot, 1.0
    for _ in range(40):
        k = (lo + hi) / 2; tot = layout(V, lines, k); best = (tot, k)
        if tot < 120: lo = k
        else: hi = k
        if abs(tot - 120) < 0.15: break
    return best

# ------------------------------------------------------------------ shots
def record(job):
    demo, cfg, out, jpeg = job
    if os.path.exists(out): return out, 'cached'
    # ADOPT=1: a shot already recorded with exactly the same settings is used again, although the demo's code has changed since
    if os.environ.get('ADOPT'):
        want = json.dumps(cfg)
        for f in sorted(glob.glob(os.path.join(os.path.dirname(out), os.path.basename(out)[:4] + '*.mp4.cfg.json'))):
            if os.path.exists(f[:-9]) and open(f).read() == want: shutil.copy2(f[:-9], out); shutil.copy2(f, out + '.cfg.json'); return out, 'adopted'
    tmpcfg = out + '.cfg.json'; json.dump(cfg, open(tmpcfg, 'w'))
    env = dict(os.environ, CHROME=CHROME)
    r = subprocess.run(['node', os.path.join(HERE, 'record-demo.cjs'), demo, out + '.tmp.mp4', '--cfg', tmpcfg, '--base', BASE] + (['--jpeg'] if jpeg else []),
                       capture_output=True, text=True, env=env)
    if r.returncode: raise SystemExit(f'recording {demo} failed: {r.stderr[-2000:]}')
    info = json.loads(r.stdout.strip().splitlines()[-1])
    if info['errors']: raise SystemExit(f'recording {demo}: page errors {info["errors"]}')
    os.replace(out + '.tmp.mp4', out); return out, 'recorded'

SRC = os.path.join(REPO, 'walkaround', 'src', 'plan', 'demo')
DEMO_SRC = {'plane3d': ['plane3d.js', 's3d.js', 'anim.js', '../../wb/scene.js', '../../plane2.js'], 'tour': ['tour.js', 'anim.js'], 'board': ['board.js', 'anim.js'],
            'seesaw': ['seesaw.js', 'anim.js'], 'endcard': ['endcard.js'], 'cg-tail': ['cg.js', '../wbviz.js'],
            'envelope': ['envelope.js', 'anim.js', '../wbviz.js', '../calc.js'],
            # Section 3's own page, recorded as built (aero/?rec=1): the built file holds all of its code
            'aero': ['../../../../aero/index.html'],
            # Section 6's own page, the same way (weather/?rec=1)
            'wx': ['../../../../weather/index.html'],
            # Section 4's own page (systems/?rec=1)
            'sys': ['../../../../systems/index.html'],
            # Section 5's shots in the site's clear-day look: their styles live in wbf.css.js, not in the demo page
            'wbf': ['wbf.js', 'wbcards.js', 'faacards.js', '../../wb/faacharts.js', 'wbf.css.js', 'plane3d.js', 's3d.js', 'anim.js', '../../wb/scene.js', '../../wb/data.js', '../../wb/lessons.js', '../../wb/charts.js', '../../plane2.js', '../../aero/world.js'],
            'wboard': ['wbf.js', 'wbf.css.js', 'anim.js'], 'wend': ['wbf.js', 'wbf.css.js'],
            # Section 6's shots, second version: land, clouds (content/weather/videos/art), airplane, report cards
            'wxf': ['wxf.js', 'wxland.js', 'wx2d.js', 'wxcards.js', 'wxf.css.js', 'wbcards.js', 'wbf.css.js', 'anim.js', '../../plane2.js', '../../home/stage.js'],
            # Section 7's radio shots: its own airports, tower and Cessnas, the radio, the frequencies, who is talking
            'rxf': ['rxf.js', 'rxworld.js', 'rxcards.js', 'rxart.js', 'rxf.css.js', 'rxenv.js', 'wxcards.js', 'wxf.css.js', 'wbcards.js', 'wbf.css.js', 'anim.js', '../../ap/scene.js', '../../ap/land.js', '../../ap/diagram.js', '../../ap/airports.json', '../../plane2.js', '../../home/stage.js',
                    # Section 9's land, instruments and chart card
                    'nvworld.js', 'nvcards.js', 'ascards.js']}
def demo_build_hash(demo=None):
    # a shot is recorded again only when its own demo's code, the demo page's styles or its settings change
    files = ([] if demo in ('aero', 'wx', 'sys', 'wbf', 'wboard', 'wend', 'wxf', 'rxf') else [os.path.join(REPO, 'walkaround', 'plan-demo.html')]) + [os.path.join(SRC, f) for f in DEMO_SRC.get(demo, [])]
    art = os.path.join(REPO, 'content', 'weather', 'videos', 'art')
    if demo == 'wxf': files += sorted(os.path.join(d, f) for d, _, fs in os.walk(art) for f in fs)   # its pictures of clouds, ridge and map
    return hashlib.sha1(b''.join(open(f, 'rb').read() for f in files)).hexdigest()[:10]

# ------------------------------------------------------------------ captions
def vtt_time(t): h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60; return f'{h:02d}:{m:02d}:{s:06.3f}'

def chunks(text, maxc=84):
    # split a line into caption cues of up to two lines (about 42 characters each), at sentence or clause breaks first
    words = text.split(); out, cur = [], []
    for w in words:
        if cur and len(' '.join(cur + [w])) > maxc: out.append(cur); cur = []
        cur.append(w)
        if len(' '.join(cur)) > maxc * 0.55 and re.search(r'[.;:?!,]$', w): out.append(cur); cur = []
    if cur: out.append(cur)
    # don't leave a tiny last cue
    if len(out) > 1 and len(' '.join(out[-1])) < 18 and len(' '.join(out[-2] + out[-1])) <= maxc + 10: last = out.pop(); out[-1] += last
    return [' '.join(c) for c in out]

def wrap2(s, w=42):
    if len(s) <= w: return s
    best = min((abs(len(s[:i]) - len(s[i + 1:])), i) for i, ch in enumerate(s) if ch == ' ')[1]
    return s[:best] + '\n' + s[best + 1:]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('dir'); ap.add_argument('--plan', action='store_true')
    ap.add_argument('--jobs', type=int, default=3); ap.add_argument("--crf", type=int, default=None); ap.add_argument('--stills'); ap.add_argument('--cfgs')  # --crf default: video.json "crf", else 27
    A = ap.parse_args(); D = os.path.abspath(A.dir)
    V = json.load(open(os.path.join(D, 'video.json'), encoding='utf-8'))
    refs = json.load(open(os.path.join(VID, 'refs.json'), encoding='utf-8'))
    # another course section's videos (content/<section>/videos/<module>/vN) keep their own sources beside them
    own = os.path.join(os.path.dirname(os.path.dirname(D)), 'refs.json')
    if os.path.abspath(own) != os.path.join(VID, 'refs.json') and os.path.exists(own): refs.update(json.load(open(own, encoding='utf-8')))
    B = os.path.join(BUILD, V['id']); os.makedirs(B, exist_ok=True); cache = os.path.join(BUILD, '_voice'); os.makedirs(cache, exist_ok=True)
    # 1. narration
    need = {}; [cues_in(s.get('cfg', {}), need) or cues_in(s.get('sfx', []), need) for s in V['shots']]
    lines = {}
    for s in V['shots']:
        for L in s.get('lines', []):
            for c in L.get('cite', []):
                if c not in refs: raise SystemExit(f'{L["id"]}: unknown cite {c}')
            wav, rec = voice(L['text'], need.get(L['id'], set()), cache, *([L['voice'], L.get('speed', 0.88), L.get('radio')] if L.get('voice') else []))
            L.update(sec=rec['sec'], marks=rec['marks'], wav=wav, caption=(L['who'] + ': ' if L.get('who') else '') + rec['caption'], env=rec.get('env')); lines[L['id']] = L
    words = sum(len(L['caption'].split()) for L in lines.values())
    # the words the voice says (numbers spelled out): what the brief's 260-290 at about 140 a minute counts
    said = sum(len(re.findall(r"[A-Za-z0-9']+", narrate.MARK.sub(lambda m: m.group(2), L['text']))) for L in lines.values())
    # 2. timing
    total, k = fit(V, lines)
    # a board item or a tour step that starts near the end of its shot is lost in the dissolve (fp-02-v2: "Emotion"
    # showed for 0.1 s): lengthen such a shot so the last one stays on screen HOLD s after it finishes, then fit again
    for _ in range(5):
        grew = False
        for s in V['shots']:
            last = last_event(s.get('cfg', {}), resolve(s.get('cfg', {}), s, lines))
            if last is not None and last + V.get('hold', HOLD) > s['len'] + 0.01:   # video.json "hold" overrides HOLD
                s['min'] = round(max(s.get('min', 0), last + V.get('hold', HOLD)), 3); grew = True
        if not grew: break
        total, k = fit(V, lines)
    if os.environ.get('SHOWLAST'):   # how long each shot's last item or step stays up before the cut
        print('LAST', V['id'], [(i + 1, round(s['len'] - le, 2)) for i, s in enumerate(V['shots'])
                                 for le in [last_event(s.get('cfg', {}), resolve(s.get('cfg', {}), s, lines))] if le is not None])
    speech = sum(L['sec'] for L in lines.values())
    report = {'id': V['id'], 'words': words, 'said': said, 'speech_s': round(speech, 1), 'wpm': round(words / speech * 60, 1), 'total': total, 'pause_scale': round(k, 3),
              'shots': [(i + 1, s['kind'], s.get('demo'), s['len']) for i, s in enumerate(V['shots'])]}
    print(json.dumps(report))
    ok_len = 115 <= total <= 125
    if not 260 <= said <= 290: print(f'WARNING {V["id"]}: {said} spoken words, outside the brief\'s 260-290 (the length rule 1:55-2:05 wins)')
    for s in V['shots']: resolve(s.get('cfg', {}), s, lines); resolve(s.get('sfx', []), s, lines)   # every cue must name a real line start
    if A.cfgs:   # every shot's settings with the cues turned into seconds, for a quick look at all of them in one browser
        json.dump([{'n': i + 1, 'demo': s['demo'], 'len': s['len'], 'lines': [[L['id'], round(L['start'], 2), round(L['start'] + L['sec'], 2)] for L in s.get('lines', [])],
                    'cfg': {**resolve(s.get('cfg', {}), s, lines), 'duration': round(s['len'] + 0.35, 3)}} for i, s in enumerate(V['shots'])], open(A.cfgs, 'w'))
    if A.stills:
        sd = os.path.join(B, 'stills'); os.makedirs(sd, exist_ok=True)
        for spec in A.stills.split(';'):
            n, ts = spec.split(':'); s = V['shots'][int(n) - 1]
            cfg = resolve(s.get('cfg', {}), s, lines); cfg['duration'] = round(s['len'] + 0.35, 3)
            if s['demo'] == 'plane3d': cfg.setdefault('scale', 0.75)
            cf_ = os.path.join(sd, f's{int(n):02d}.cfg.json'); json.dump(cfg, open(cf_, 'w'))
            out = os.path.join(sd, f's{int(n):02d}'); os.makedirs(out, exist_ok=True)
            subprocess.run(['node', os.path.join(HERE, 'record-demo.cjs'), s['demo'], '--stills', ts, out, '--cfg', cf_, '--base', BASE, '--jpeg'], check=True)
            print('stills', out, sorted(os.listdir(out)))
    if A.plan or A.stills or A.cfgs: return
    if not ok_len: raise SystemExit(f'{V["id"]}: length {total} s is outside 1:55-2:05; fix the script')
    # 3. shots
    jobs = []
    for i, s in enumerate(V['shots']):
        cfg = resolve(s.get('cfg', {}), s, lines); cfg['duration'] = round(s['len'] + 0.35, 3); s['cfg_resolved'] = cfg
        # 3D drawn at 3/4 of 1080p (software rendering: about 1 s a frame), shown full size; words on top stay sharp
        if s['demo'] == 'plane3d': cfg.setdefault('scale', 0.75)
        s['file'] = os.path.join(B, f's{i + 1:02d}-{H(s["demo"], cfg, demo_build_hash(s["demo"]))}.mp4')
        jobs.append((s['demo'], cfg, s['file'], s['demo'] in ('plane3d', 'ramp-load', 'liftoff', 'aero', 'wx', 'sys', 'wbf', 'wxf', 'rxf')))
    # the end card's subtitle: the module's own course (Plan a Complete Flight unless the video names another)
    ecfg = {'sub': V['endcard']} if V.get('endcard') else {}
    end = V.get('enddemo', 'endcard')   # 'wend': the same card in the site's clear-day colors
    endf = os.path.join(BUILD, '_end', f'{end}-{demo_build_hash(end)}' + (f'-{H(ecfg)}' if ecfg else '') + '.mp4'); os.makedirs(os.path.dirname(endf), exist_ok=True)
    jobs.append((end, ecfg, endf, False))
    try: urllib.request.urlopen(BASE + 'planning/demo/', timeout=5)
    except Exception: raise SystemExit(f'no static server at {BASE}: run python3 -m http.server 8765 --bind 127.0.0.1 in the repo root')
    # the slow 3D shots first, so they overlap the rest
    jobs.sort(key=lambda j: (not j[3], -j[1].get('duration', 0)))
    with cf.ThreadPoolExecutor(A.jobs) as ex:
        for out, how in ex.map(record, jobs): print(how, os.path.basename(out), flush=True)
    # 4. audio: music, effects, voice
    au = os.path.join(B, 'audio'); os.makedirs(au, exist_ok=True)
    bed.build(total + 0.0, V.get('music', V['n'] - 1), os.path.join(au, 'music.mid'))
    subprocess.run(['fluidsynth', '-ni', '-q', '-g', '0.5', '-r', '48000', '-F', os.path.join(au, 'music.wav'), SF2, os.path.join(au, 'music.mid')], check=True)
    plan = {'length': total, 'voice': [{'file': L['wav'], 'at': L['abs']} for L in lines.values()],
            'music': {'file': os.path.join(au, 'music.wav'), 'at': 0, 'gain_db': V.get('music_db', 2), 'duck_db': -7}, 'sfx': []}
    for i, s in enumerate(V['shots']):
        for j, e in enumerate(resolve(s.get('sfx', []), s, lines)):
            at = s['at'] + float(e.get('at', 0)); dur = float(e['to']) - float(e.get('at', 0)) if 'to' in e else float(e.get('len', s['len'] - float(e.get('at', 0)) + XF))
            f = os.path.join(au, f's{i + 1}-{j}-{e["name"]}.wav')
            if e['name'] == 'wind': x = sfxlib.wind(dur, seed=7 + i)
            elif e['name'] in ('cruise', 'cabin'): x = sfxlib.cruise(dur, inside=e['name'] == 'cabin', seed=11 + i)
            elif e['name'] == 'click': x = sfxlib.click()
            elif e['name'] == 'taxi': x = sfxlib.taxi(dur, seed=13 + i)
            elif e['name'] == 'buzz': x = sfxlib.buzz(seed=5 + j)
            elif e['name'] == 'rewind': x = sfxlib.rewind()
            elif e['name'] in ('blocked', 'hiss'): x = getattr(sfxlib, e['name'])(dur)
            elif e['name'] == 'beep': x = sfxlib.beep()
            elif e['name'] == 'morse': x = sfxlib.morse(e['text'])
            elif e['name'] == 'engine': x = sf.read(os.path.join(VID, 'sample', 'audio', 'engine.flac'))[0]
            else: raise SystemExit('unknown sfx ' + e['name'])
            sf.write(f, x, 48000, subtype='FLOAT')
            plan['sfx'].append({'file': f, 'at': round(at, 3), 'gain_db': e.get('gain_db', -16), **({'duck_db': e['duck_db']} if 'duck_db' in e else {})})
    json.dump(plan, open(os.path.join(au, 'plan.json'), 'w'), indent=1)
    r = subprocess.run([sys.executable, os.path.join(HERE, 'mix.py'), os.path.join(au, 'plan.json'), os.path.join(au, 'mix.wav')], capture_output=True, text=True, check=True)
    mix = json.loads(r.stdout.strip().splitlines()[-1]); print(json.dumps(mix))
    # 5. picture
    vid = V['id'] + '.mp4'
    edit = {'out': os.path.join(D, vid), 'fps': FPS, 'xfade': XF, 'audio': os.path.join(au, 'mix.wav'), 'burn_captions': False, 'crf': A.crf if A.crf is not None else V.get('crf', 27), 'preset': os.environ.get('FP_PRESET', 'slow'),
            'shots': [{'kind': s['kind'], 'file': s['file'], 'len': s['len']} for s in V['shots']] + [{'kind': 'END', 'file': endf, 'len': END}]}
    json.dump(edit, open(os.path.join(B, 'edit.json'), 'w'), indent=1)
    subprocess.run([sys.executable, os.path.join(HERE, 'assemble.py'), os.path.join(B, 'edit.json')], check=True)
    # 6. captions, transcript, poster, meta, script
    cues = []
    for L in sorted(lines.values(), key=lambda L: L['abs']):
        parts = chunks(L['caption']); n = sum(len(p) for p in parts); t = L['abs']
        for p in parts:
            d = L['sec'] * len(p) / n; cues.append((t, t + d, wrap2(p))); t += d
    with open(os.path.join(D, V['id'] + '.vtt'), 'w', encoding='utf-8') as f:
        f.write('WEBVTT\n\n')
        for i, (a, b, txt) in enumerate(cues): f.write(f'{i + 1}\n{vtt_time(a)} --> {vtt_time(b)}\n{txt}\n\n')
    chapters, para = [], []
    for s in V['shots']:
        if s.get('chapter') and (not chapters or chapters[-1]['title'] != s['chapter']): chapters.append({'title': s['chapter'], 'at': round(s['at'] + (0.25 if s['at'] else 0), 2)}); para.append([])
        if not para: para.append([])
        para[-1] += [L['caption'] for L in s.get('lines', [])]
    transcript = [' '.join(p) for p in para if p]
    open(os.path.join(D, 'transcript.txt'), 'w', encoding='utf-8').write(f'{V["title"]}\n\n' + '\n\n'.join(transcript) + '\n')
    pt = V.get('poster', V['shots'][0]['len'] * 0.6)
    subprocess.run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-ss', str(pt), '-i', os.path.join(D, vid), '-frames:v', '1', '-vf', 'scale=1280:720', '-q:v', '3', os.path.join(D, 'poster.jpg')], check=True)
    probe = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration,size:stream=codec_name,width,height,r_frame_rate', '-of', 'json', os.path.join(D, vid)], capture_output=True, text=True).stdout)
    length = round(float(probe['format']['duration']), 3)
    meta = {'id': V['id'], 'module': V['module'], 'n': V['n'], 'type': V['type'], 'title': V['title'], 'length': length,
            'mp4': vid, 'vtt': V['id'] + '.vtt', 'poster': 'poster.jpg', 'chapters': chapters, 'transcript': transcript,
            'cfi': 'pending', 'verify': V.get('verify', [])}
    json.dump(meta, open(os.path.join(D, 'meta.json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    write_script(V, lines, refs, D, total, (words, said), mix, length)
    rep = {'id': V['id'], 'length': length, 'words': words, 'said': said, 'lufs': mix['integrated_lufs'], 'tp': mix['true_peak_dbtp'], 'mb': round(int(probe['format']['size']) / 1e6, 2),
           'video': probe['streams'][0]}
    json.dump(rep, open(os.path.join(B, 'report.json'), 'w'), indent=1); print(json.dumps(rep))

def write_script(V, lines, refs, D, total, words, mix, length):
    m, ss = int(length // 60), length % 60
    o = [f'# {V["id"]}: {V["title"]}', '', '**Pending CFI review.** This script has not been checked by a certificated flight instructor yet.', '',
         f'- ID: {V["id"]}', f'- Module {V["module"]}, video {V["n"]} of 5: {V["type"]}', f'- Title: {V["title"]}', '- Target length: 2:00',
         f'- Made: {m}:{ss:06.3f} ({length} s), {words[1]} words of narration as spoken ({words[0]} as captioned, numbers as numerals), mix {mix["integrated_lufs"]} LUFS, true peak {mix["true_peak_dbtp"]} dBTP', '']
    if V.get('verify'):
        o += ['## VERIFY', ''] + [f'- VERIFY: {v}' for v in V['verify']] + ['']
    o += ['## Narration', '', 'Each line with its sources. Words in captions match the voice word for word.', '']
    for s in V['shots']:
        for L in s.get('lines', []):
            c = '; '.join(refs[k] for k in L.get('cite', []))
            o.append(f'- {L["caption"]}' + (f'  \n  _Source: {c}_' if c else ''))
    o += ['', '## Shot list', '', V.get('shotnote') or ('SCENE shots are 3D renders of the site\'s own Cessna model (models/c172s.glb) and the Section 3 airport, '
          'recorded frame by frame from demo mode (no AI footage; saz, Dec 15 2026). TEACH shots are recorded from the site\'s real '
          'components in demo mode with the practice scenario\'s data (planning/data/scenarios/practice-tqe-sux.json).'), '',
          '| # | Kind | Starts | Length | Shows | Narration |', '|---|---|---|---|---|---|']
    for i, s in enumerate(V['shots']):
        nar = ' '.join(f'"{L["caption"]}"' for L in s.get('lines', [])) or '(none)'
        o.append(f'| {i + 1} | {s["kind"]} | {s["at"]:.2f} s | {s["len"]:.2f} s | {s.get("about", s["demo"])} | {nar} |')
    o.append(f'| {len(V["shots"]) + 1} | END | {total - END:.2f} s | {END:.2f} s | The Aviationary end card | (none) |')
    o += ['', '## Demo-mode sequences', '', 'Each shot\'s settings as recorded (times in seconds into the shot). Open planning/demo/?demo=<demo> to see a demo live.', '']
    for i, s in enumerate(V['shots']):
        o += [f'### Shot {i + 1}: {s["kind"]}, demo `{s["demo"]}`', '', '```json', json.dumps(s['cfg_resolved'], ensure_ascii=False), '```', '']
    open(os.path.join(D, 'SCRIPT.md'), 'w', encoding='utf-8').write('\n'.join(o) + '\n')

if __name__ == '__main__':
    main()
