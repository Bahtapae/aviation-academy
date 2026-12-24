"""Definition-of-done checks for finished module videos (measured from the delivered files, not the build logs).
usage: python3 dodnv.py 01-radio 02-language ...   (run from anywhere)"""
import json, os, re, subprocess, sys

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..'))
V = os.path.join(REPO, 'content/navigation/videos')
REFS = json.load(open(os.path.join(REPO, 'content/flight-planning/videos/refs.json'))); REFS.update(json.load(open(os.path.join(V, 'refs.json'))))
fails = []


def probe(f):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,codec_name,width,height,r_frame_rate:format=duration',
                          '-of', 'json', f], capture_output=True, text=True).stdout
    return json.loads(out)


def loud(f):
    err = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    summ = err[err.rfind('Summary:'):]
    i = float(re.search(r'I:\s+(-?[\d.]+) LUFS', summ).group(1))
    tp = float(re.search(r'Peak:\s+(-?[\d.]+) dBFS', summ).group(1))
    return i, tp


def words(t):
    return re.findall(r"[a-z0-9]+", t.lower().replace('’', "'"))


def check(mod, vn):
    d = os.path.join(V, mod, vn)
    J = json.load(open(os.path.join(d, 'video.json')))
    M = json.load(open(os.path.join(d, 'meta.json')))
    vid = J['id']
    bad = []
    mp4 = os.path.join(d, vid + '.mp4')
    p = probe(mp4)
    vs = [s for s in p['streams'] if s['codec_type'] == 'video'][0]
    dur = float(p['format']['duration'])
    if (vs['codec_name'], vs['width'], vs['height'], vs['r_frame_rate']) != ('h264', 1920, 1080, '30/1'):
        bad.append(f"format {vs}")
    if not 115 <= dur <= 125:
        bad.append(f'length {dur:.2f} s')
    i, tp = loud(mp4)
    if abs(i + 16) > 0.5:
        bad.append(f'loudness {i} LUFS')
    if tp > -1.0:
        bad.append(f'true peak {tp} dBFS')
    # captions word for word with the transcript
    vtt = open(os.path.join(d, vid + '.vtt')).read()
    cap = ' '.join(l for l in vtt.split('\n') if l and not l.startswith('WEBVTT') and '-->' not in l and not l.strip().isdigit())
    if words(cap) != words(' '.join(M['transcript'])):
        a, b = words(cap), words(' '.join(M['transcript']))
        k = next((n for n in range(min(len(a), len(b))) if a[n] != b[n]), min(len(a), len(b)))
        bad.append(f'captions differ from transcript at word {k}: {a[k:k+5]} vs {b[k:k+5]}')
    # every narrated line cites a known FAA source (or is plain connective speech with no fact: listed)
    nocite = []; radio = {L['id'] for s in J['shots'] for L in s.get('lines', []) if L.get('radio')}
    for s in J['shots']:
        for ln in s.get('lines', []):
            for c in ln.get('cite', []):
                if c not in REFS:
                    bad.append(f"line {ln['id']} cites unknown {c}")
            if not ln.get('cite'):
                nocite.append(ln['id'] + ('*' if ln['id'] in radio else ''))
    script = open(os.path.join(d, 'SCRIPT.md')).read()
    if 'Pending CFI review' not in script:
        bad.append('SCRIPT.md lacks "Pending CFI review"')
    for f in ('poster.jpg', 'transcript.txt'):
        if not os.path.exists(os.path.join(d, f)):
            bad.append('missing ' + f)
    # every shot is the site's own 3D (the film kit 'rxf', Section 6's cloud pictures 'wxf') or a board; no AI footage
    kinds = {(s['kind'], s['demo']) for s in J['shots']}
    if any(dm not in ('rxf', 'wxf', 'wboard') for k, dm in kinds) or any(k == 'SCENE' and dm not in ('rxf', 'wxf') for k, dm in kinds):
        bad.append(f'shot not our own 3D or a board: {kinds}')
    if M.get('cfi') != 'pending':
        bad.append('meta.json cfi is not pending')
    n3d = sum(1 for s in J['shots'] if s['demo'] in ('rxf', 'wxf'))
    print(f"{vid}  {dur:7.3f} s  {i:6.1f} LUFS  TP {tp:5.1f}  3D {n3d}/{len(J['shots'])}  no-cite lines (* a call) {nocite or '-'}  {'OK' if not bad else 'FAIL ' + '; '.join(bad)}")
    if bad:
        fails.append(vid)


for mod in sys.argv[1:]:
    if not os.path.exists(os.path.join(V, mod, 'KEY-POINTS.md')):
        print(mod, 'FAIL: no KEY-POINTS.md'); fails.append(mod)
    for vn in ('v1', 'v2', 'v3', 'v4', 'v5'):
        if not os.path.exists(os.path.join(V, mod, vn, 'meta.json')): print(mod, vn, 'not rendered yet'); fails.append(mod + '/' + vn); continue
        check(mod, vn)
print('ALL OK' if not fails else f'FAILED: {fails}')
