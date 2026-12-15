# The Aviationary music bed for the style sample: an original, slow, warm progression in D major, written here as MIDI
# and rendered with FluidSynth and the FluidR3_GM soundfont (MIT licence). Times are in seconds (tempo 60: 1 beat = 1 s).
#   python3 music.py            -> music.mid in the current folder
#   fluidsynth -ni -q -g 0.5 -r 48000 -F music.wav /usr/share/sounds/sf2/FluidR3_GM.sf2 music.mid
# (apt: fluidsynth fluid-soundfont-gm; pip: mido). The render is bit-for-bit repeatable with FluidSynth 2.3.4.
import mido
TPB = 480
mid = mido.MidiFile(ticks_per_beat=TPB)
def track(program, ch, name):
    t = mido.MidiTrack(); mid.tracks.append(t)
    t.append(mido.MetaMessage('track_name', name=name, time=0))
    if ch == 0: t.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(60), time=0))
    t.append(mido.Message('program_change', program=program, channel=ch, time=0))
    t.append(mido.Message('control_change', control=91, value=72, channel=ch, time=0))  # reverb send
    t.append(mido.Message('control_change', control=7, value=100, channel=ch, time=0))
    return t
events = {}
def note(ch, n, start, dur, vel):
    events.setdefault(ch, []).append((start, 'on', n, vel)); events[ch].append((start + dur, 'off', n, 0))
# chords (MIDI note numbers): (start s, end s, pad voicing, arpeggio notes)
D = 50; FS = 54; B = 47; G = 43; E = 40; A = 45
chords = [
    (0.0, 3.2,  [50, 57, 61, 64, 66], [62, 69, 73, 76]),     # Dmaj9
    (3.2, 6.4,  [54, 57, 61, 64, 69], [62, 66, 69, 76]),     # Dmaj9/F#
    (6.4, 9.6,  [47, 54, 57, 61, 62], [59, 66, 69, 73]),     # Bm9
    (9.6, 12.8, [43, 50, 54, 57, 62], [55, 62, 66, 69]),     # Gmaj9
    (12.8, 15.2,[40, 47, 50, 54, 57], [59, 62, 66, 71]),     # Em9
    (15.2, 17.6,[45, 52, 55, 59, 62], [57, 64, 67, 71]),     # A7sus4 (A D E G)
    (17.6, 21.5,[50, 57, 61, 64, 66], [62, 69, 74, 78]),     # Dmaj9, the end card
]
for (s, e, pad, arp) in chords:
    for n in pad: note(0, n, s, e - s + 0.25, 42)                       # warm pad
    note(1, pad[0] - 12 if pad[0] >= 48 else pad[0], s, e - s, 46)      # soft bass (acoustic bass)
    step = 0.8
    k = 0; t = s
    while t < min(e, 19.0) - 0.05:
        note(2, arp[k % len(arp)], t, 1.6, 34 + (6 if k % 4 == 0 else 0))  # piano, slow arpeggio
        k += 1; t += step
# strings swell under the liftoff (13 s to the end)
for n in [62, 66, 69]: note(3, n, 12.8, 2.4, 30)
for n in [64, 67, 69]: note(3, n, 15.2, 2.4, 34)
for n in [62, 66, 69, 74]: note(3, n, 17.6, 3.6, 38)
progs = {0: (89, 'pad'), 1: (32, 'bass'), 2: (0, 'piano'), 3: (48, 'strings')}
for ch, (pg, nm) in progs.items():
    t = track(pg, ch, nm); last = 0
    if ch == 2: t.append(mido.Message('control_change', control=64, value=0, channel=ch, time=0))
    for (tm, kind, n, v) in sorted(events.get(ch, []), key=lambda x: (x[0], x[1] == 'on')):
        tick = int(round(tm * TPB)); dt = tick - last; last = tick
        t.append(mido.Message('note_on' if kind == 'on' else 'note_off', note=n, velocity=v, channel=ch, time=dt))
mid.save('music.mid'); print('written music.mid', round(mid.length, 2), 's')
