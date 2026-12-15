"""Mixes a module video's audio from its parts, sample-accurate, at 48 kHz stereo, and sets the loudness.

    python3 mix.py plan.json out.wav

plan.json: {"length": 20.0,
            "voice": [{"file": "n1.wav", "at": 0.70}, ...],            # narration lines (any sample rate, mono)
            "music": {"file": "music.wav", "at": 0, "gain_db": -15, "duck_db": -6},
            "sfx":   [{"file": "click.wav", "at": 7.95, "gain_db": -16}, {"file": "engine.wav", "at": 12.75, "gain_db": -11, "duck_db": -5}, ...]}
Rules from STYLE.md: the voice sits on top; music well below it and ducked further while the voice speaks; the
final mix is set to -16 LUFS integrated with true peaks at or below -1.5 dBTP (ffmpeg's EBU R128 meter).
"""
import json, subprocess, sys, re
import numpy as np, soundfile as sf
from scipy.signal import resample_poly, fftconvolve
SR = 48000

def load(path):
    x, sr = sf.read(path, dtype='float64', always_2d=True)
    if sr != SR:
        g = np.gcd(sr, SR); x = resample_poly(x, SR // g, sr // g, axis=0)
    if x.shape[1] == 1: x = np.repeat(x, 2, axis=1)
    return x[:, :2]

def place(buf, x, at, gain=1.0, env=None):
    i = int(round(at * SR)); j = min(len(buf), i + len(x)); x = x[: j - i] * gain
    if env is not None: x = x * env[i:j, None]
    buf[i:j] += x

def lufs(path):
    out = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', out)[-1]); tp = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', out)[-1])
    return I, tp

def main(plan_path, out):
    P = json.load(open(plan_path)); base = plan_path.rsplit('/', 1)[0] + '/' if '/' in plan_path else ''
    f = lambda p: p if p.startswith('/') else base + p
    n = int(round(P['length'] * SR)); voice = np.zeros((n, 2)); bed = np.zeros((n, 2))
    for v in P['voice']: place(voice, load(f(v['file'])), v['at'])
    # ducking envelope: 1 where the voice speaks, eased over 250 ms
    # (FFT convolution: the same result as np.convolve 'same', in a second instead of minutes)
    act = fftconvolve((np.abs(voice[:, 0]) > 1e-3).astype(float), np.ones(int(0.25 * SR)) / int(0.25 * SR), 'same')
    act = np.clip(fftconvolve((act > 0.02).astype(float), np.ones(int(0.3 * SR)) / int(0.3 * SR), 'same'), 0, 1)
    duck = lambda db: 10 ** ((db * act) / 20)
    m = P.get('music')
    if m: place(bed, load(f(m['file'])), m.get('at', 0), 10 ** (m.get('gain_db', -15) / 20), duck(m.get('duck_db', -6)))
    for s in P.get('sfx', []):
        place(bed, load(f(s['file'])), s['at'], 10 ** (s.get('gain_db', -12) / 20), duck(s['duck_db']) if 'duck_db' in s else None)
    # fade the whole mix out over the last 0.35 s so the end card ends clean
    mix = voice + bed; k = int(0.35 * SR); mix[-k:] *= np.linspace(1, 0, k)[:, None]
    tmp = out + '.pre.wav'; sf.write(tmp, mix, SR, subtype='FLOAT')
    I, tp = lufs(tmp); g = -16.0 - I
    mix *= 10 ** (g / 20)
    peak = 20 * np.log10(np.max(np.abs(mix)) + 1e-12)
    sf.write(tmp, mix, SR, subtype='FLOAT')
    # a true-peak safety limiter only if needed, then measure again
    I2, tp2 = lufs(tmp)
    if tp2 > -1.5:
        subprocess.run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', tmp, '-af', 'alimiter=limit=0.79:attack=2:release=60:level=false', '-c:a', 'pcm_f32le', out + '.lim.wav'], check=True)
        sf.write(tmp, sf.read(out + '.lim.wav')[0], SR, subtype='FLOAT')
    sf.write(out, sf.read(tmp)[0], SR, subtype='PCM_24')
    I3, tp3 = lufs(out)
    # the stems at the same gain, to check the music and effects sit well below the voice
    sf.write(out + '.voice.wav', voice * 10 ** (g / 20), SR, subtype='FLOAT'); sf.write(out + '.bed.wav', bed * 10 ** (g / 20), SR, subtype='FLOAT')
    Iv, _ = lufs(out + '.voice.wav'); Ib, _ = lufs(out + '.bed.wav')
    print(json.dumps({'out': out, 'integrated_lufs': I3, 'true_peak_dbtp': tp3, 'gain_applied_db': round(g, 2), 'voice_lufs': Iv, 'bed_lufs': Ib, 'bed_below_voice_db': round(Iv - Ib, 1)}))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
