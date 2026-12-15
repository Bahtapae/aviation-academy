"""Sound effects for the module videos at any length, synthesized (original, no recordings), 48 kHz stereo, seeded.
The same engine model as sfx.py (the style sample): a 4-cylinder, 4-stroke engine and a two-blade propeller, so the
airplane always sounds the same.
    wind(sec)              soft ramp ambience
    cruise(sec, inside)    steady cruise power (2,300 RPM), heard from outside, or muffled from the cabin
    click()                a value locks in
    taxi(sec)              the same engine at taxi power (1,000 RPM), heard from outside
    buzz()                 a phone on vibrate: two short pulses (about 1.1 s)
    rewind()               a soft reversed whoosh for a rewind (about 1.4 s)
"""
import numpy as np
from scipy.signal import butter, sosfilt
SR = 48000
def _bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def _lp(x, fc): return sosfilt(butter(4, fc, 'low', fs=SR, output='sos'), x)
def _hp(x, fc): return sosfilt(butter(2, fc, 'high', fs=SR, output='sos'), x)
def _norm(x, peak=0.5): return x / (np.max(np.abs(x)) + 1e-12) * peak
def _fades(x, a=1.0, b=1.0):
    t = np.arange(len(x)) / SR; d = len(x) / SR
    return x * np.minimum(1, t / a) * np.minimum(1, (d - t) / b)

def wind(sec, seed=7):
    rng = np.random.default_rng(seed); n = int(sec * SR); t = np.arange(n) / SR
    w = _bp(rng.standard_normal(n), 180, 900) * 0.7 + _bp(rng.standard_normal(n), 900, 2500) * 0.15
    sw = 0.65 + 0.35 * np.sin(2 * np.pi * 0.13 * t + 1.0) * np.sin(2 * np.pi * 0.07 * t + 0.3)
    w = _fades(w * sw, 1.2, 1.2)
    return np.stack([_norm(w, .4), _norm(np.roll(w, 900), .4)], 1)

def cruise(sec, inside=False, seed=11, rpm=2300.0):
    rng = np.random.default_rng(seed); n = int(sec * SR)
    fire = 2 * rpm / 60; phase = np.arange(n) * fire / SR
    idx = np.floor(phase).astype(int); frac = phase - idx; tp = frac / fire
    cyl = np.array([1.0, 0.82, 0.93, 0.78])[idx % 4]
    burst = (np.sin(2 * np.pi * 95 * tp) + np.sin(2 * np.pi * 190 * tp + .5) * .6 + np.sin(2 * np.pi * 420 * tp + 1) * .35) * np.exp(-tp / 0.0045)
    ex = burst * cyl
    prop = sum(np.sin(2 * np.pi * k * fire * np.arange(n) / SR + k) / k ** 1.3 for k in range(1, 14))
    air = _bp(rng.standard_normal(n), 250, 2500) * (0.6 + 0.4 * np.exp(-tp / 0.004))
    eng = _norm(_lp(ex, 1800)) + _norm(_lp(prop, 1400)) * 0.45 + _norm(air) * 0.5
    eng = _hp(eng, 45)
    if inside: eng = _lp(eng, 520) * 0.8 + _bp(rng.standard_normal(n), 120, 600) * 0.05
    else: eng = _lp(eng, 1100)
    eng = _fades(eng, 1.0, 1.0)
    return np.stack([_norm(eng, .5), _norm(np.roll(eng, 240), .5)], 1)

def click(seed=7):
    rng = np.random.default_rng(seed); n = int(0.12 * SR); t = np.arange(n) / SR
    c = (np.sin(2 * np.pi * 1850 * t) * np.exp(-t / 0.006) * 0.6 + np.sin(2 * np.pi * 620 * t) * np.exp(-t / 0.018) * 0.5
         + _bp(rng.standard_normal(n), 2000, 6000) * np.exp(-t / 0.002) * 0.25)
    return np.stack([_norm(c, .5)] * 2, 1)

def taxi(sec, seed=13):
    return cruise(sec, inside=False, seed=seed, rpm=1000.0)

def buzz(seed=5):
    rng = np.random.default_rng(seed); n = int(1.1 * SR); t = np.arange(n) / SR
    env = ((t > 0.02) & (t < 0.42)) | ((t > 0.62) & (t < 1.02))
    env = np.convolve(env.astype(float), np.ones(240) / 240, 'same')   # soft edges
    hum = np.sin(2 * np.pi * 172 * t) + 0.5 * np.sin(2 * np.pi * 344 * t + .3) + 0.25 * np.sin(2 * np.pi * 516 * t + .7)
    rattle = _bp(rng.standard_normal(n), 1500, 4500) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 172 * t)))
    x = (hum * 0.8 + rattle * 0.12) * env
    return np.stack([_norm(x, .45)] * 2, 1)

def rewind(seed=9):
    rng = np.random.default_rng(seed); n = int(1.4 * SR); t = np.arange(n) / SR
    noise = rng.standard_normal(n); x = np.zeros(n)
    for k, (lo, hi) in enumerate([(300, 900), (900, 2400), (2400, 6000)]):
        x += _bp(noise, lo, hi) * np.clip(t / 1.4, 0, 1) ** (1 + k)   # rising, brighter toward the end
    x *= np.minimum(1, t / 0.15) * np.minimum(1, (1.4 - t) / 0.08)
    return np.stack([_norm(x, .35), _norm(np.roll(x, 300), .35)], 1)
