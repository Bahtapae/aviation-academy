# Sound effects for the module videos, synthesized here (original, no third-party recordings), 48 kHz.
#   python3 sfx.py   -> wind.wav, click.wav, engine.wav in the current folder (seeded, so always the same sounds)
#   wind.wav    soft ramp ambience: band-passed noise with a slow swell
#   click.wav   the soft click when a value locks in
#   engine.wav  the one airplane engine: 4-cylinder, 4-stroke at 2,400 RPM (80 firing pulses a second) with a
#               two-blade propeller (80 blade passes a second), takeoff power, receding as the airplane climbs away
import numpy as np, soundfile as sf
SR = 48000
rng = np.random.default_rng(7)
def lp(x, fc):  # one-pole low-pass, run twice
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for _ in range(2):
        for i, v in enumerate(x): s = (1 - a) * v + a * s; y[i] = s
        x = y.copy()
    return y
def lp_fast(x, fc):
    from scipy.signal import butter, sosfilt
    return sosfilt(butter(4, fc, 'low', fs=SR, output='sos'), x)
def bp(x, lo, hi):
    from scipy.signal import butter, sosfilt
    return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def hp(x, fc):
    from scipy.signal import butter, sosfilt
    return sosfilt(butter(2, fc, 'high', fs=SR, output='sos'), x)
def norm(x, peak=0.5): return x / (np.max(np.abs(x)) + 1e-12) * peak

# wind: 7 s
n = int(7 * SR); t = np.arange(n) / SR
w = bp(rng.standard_normal(n), 180, 900) * 0.7 + bp(rng.standard_normal(n), 900, 2500) * 0.15
sw = 0.65 + 0.35 * np.sin(2 * np.pi * 0.13 * t + 1.0) * np.sin(2 * np.pi * 0.07 * t + 0.3)
w = w * sw * np.minimum(1, t / 1.2) * np.minimum(1, (7 - t) / 1.2)
sf.write('wind.wav', np.stack([norm(w, .4), norm(np.roll(w, 900), .4)], 1), SR)

# click: 120 ms
n = int(0.12 * SR); t = np.arange(n) / SR
c = (np.sin(2 * np.pi * 1850 * t) * np.exp(-t / 0.006) * 0.6 + np.sin(2 * np.pi * 620 * t) * np.exp(-t / 0.018) * 0.5
     + bp(rng.standard_normal(n), 2000, 6000) * np.exp(-t / 0.002) * 0.25)
sf.write('click.wav', np.stack([norm(c, .5)] * 2, 1), SR)

# engine: 6 s
dur = 6.0; n = int(dur * SR); t = np.arange(n) / SR
rpm = 2400.0
doppler = 1.0 - 0.035 * np.clip((t - 0.8) / 5.0, 0, 1)      # pitch falls a little as it moves away
fire = 2 * rpm / 60 * doppler                                 # 80 firings per second
phase = np.cumsum(fire) / SR
idx = np.floor(phase).astype(int); frac = phase - idx
# exhaust pulses: one decaying burst per firing, the four cylinders a little different (the 20 Hz throb)
cyl = np.array([1.0, 0.82, 0.93, 0.78])[idx % 4]
tp = frac / fire                                              # seconds since this firing
burst = (np.sin(2 * np.pi * 95 * tp) * 1.0 + np.sin(2 * np.pi * 190 * tp + .5) * .6 + np.sin(2 * np.pi * 420 * tp + 1) * .35) * np.exp(-tp / 0.0045)
ex = burst * cyl * (1 + 0.04 * rng.standard_normal(n).cumsum() / np.sqrt(np.arange(1, n + 1)))
# propeller: blade-pass harmonics (80 Hz and up), a soft buzz
prop = sum(np.sin(2 * np.pi * k * np.cumsum(2 * rpm / 60 * doppler) / SR + k) / k ** 1.3 for k in range(1, 14))
# air and prop wash: noise shaped by the pulses
air = bp(rng.standard_normal(n), 250, 2500) * (0.6 + 0.4 * np.exp(-tp / 0.004))
eng = norm(lp_fast(ex, 1800)) * 1.0 + norm(lp_fast(prop, 1400)) * 0.45 + norm(air) * 0.35
eng = hp(eng, 45)
# distance: full level at liftoff, then about 9 dB quieter and duller as it climbs away; fade in and out
d = np.clip((t - 0.6) / 5.0, 0, 1)
gain = 10 ** (-9 * d / 20) * np.minimum(1, t / 0.5) * np.minimum(1, (dur - t) / 0.8)
far = lp_fast(eng, 900)
eng = (eng * (1 - 0.6 * d) + far * 0.6 * d) * gain
sf.write('engine.wav', np.stack([norm(eng, .6), norm(np.roll(eng, 240), .6)], 1), SR)
print('wind, click, engine written')
