"""The music bed for a module video of any length: the style sample's sound (STYLE.md section 9: an original, slow,
warm progression in D major; pad, soft bass, slow piano arpeggio, strings at the end), written as MIDI and rendered with
FluidSynth and FluidR3_GM (MIT). Four chord orders keep the 50 videos from sounding identical; all end on the same
D major 9 under the end card.

    python3 bed.py LENGTH VARIANT out.mid
    fluidsynth -ni -q -g 0.5 -r 48000 -F out.wav /usr/share/sounds/sf2/FluidR3_GM.sf2 out.mid
"""
import sys, mido
TPB = 480
CH = {  # name: (pad voicing, arpeggio notes); the same chords as the sample (music.py)
    'D':   ([50, 57, 61, 64, 66], [62, 69, 73, 76]),
    'D/F#':([54, 57, 61, 64, 69], [62, 66, 69, 76]),
    'Bm':  ([47, 54, 57, 61, 62], [59, 66, 69, 73]),
    'G':   ([43, 50, 54, 57, 62], [55, 62, 66, 69]),
    'Em':  ([40, 47, 50, 54, 57], [59, 62, 66, 71]),
    'Asus':([45, 52, 55, 59, 62], [57, 64, 67, 71]),
}
ORDERS = [
    ['D', 'D/F#', 'Bm', 'G', 'Em', 'Asus'],
    ['G', 'Asus', 'D/F#', 'Bm', 'Em', 'Asus'],
    ['Bm', 'G', 'D', 'Asus'],
    ['Em', 'G', 'D/F#', 'Asus'],
]

def build(length, variant, out):
    mid = mido.MidiFile(ticks_per_beat=TPB); ev = {}
    def note(ch, n, s, d, v): ev.setdefault(ch, []).append((s, 'on', n, v)); ev[ch].append((s + d, 'off', n, 0))
    order = ORDERS[variant % len(ORDERS)]; step = 3.2; end = length - 2.25   # the end card starts here
    # whole chords up to the end card; the last one before it stretches or shrinks to meet it
    t, k, chords = 0.0, 0, []
    while t + step <= end - 1.6 or not chords:
        chords.append([t, t + step, order[k % len(order)]]); t += step; k += 1
    chords[-1][1] = end
    if chords[-1][2] != 'Asus': chords.append([end - 1.6, end, 'Asus']); chords[-2][1] = end - 1.6
    chords.append([end, length + 1.2, 'D'])
    for s, e, name in chords:
        pad, arp = CH[name]
        for n in pad: note(0, n, s, e - s + 0.25, 40)
        note(1, pad[0] - 12 if pad[0] >= 48 else pad[0], s, e - s, 44)
        j, a = 0, s
        while a < min(e, length - 1.0) - 0.05:
            note(2, arp[j % len(arp)], a, 1.6, 32 + (6 if j % 4 == 0 else 0)); j += 1; a += 0.8
    # strings: a quiet line under the last 12 seconds, swelling into the end card
    for s, e, name in chords:
        if e > length - 14:
            note(3, CH[name][1][0], max(s, length - 14), e - max(s, length - 14), 26 if name != 'D' else 36)
            note(3, CH[name][1][2], max(s, length - 14), e - max(s, length - 14), 24 if name != 'D' else 34)
    progs = {0: (89, 'pad'), 1: (32, 'bass'), 2: (0, 'piano'), 3: (48, 'strings')}
    for ch, (pg, nm) in progs.items():
        tr = mido.MidiTrack(); mid.tracks.append(tr)
        tr.append(mido.MetaMessage('track_name', name=nm, time=0))
        if ch == 0: tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(60), time=0))
        tr.append(mido.Message('program_change', program=pg, channel=ch, time=0))
        tr.append(mido.Message('control_change', control=91, value=72, channel=ch, time=0))
        tr.append(mido.Message('control_change', control=7, value=100, channel=ch, time=0))
        if ch == 2: tr.append(mido.Message('control_change', control=64, value=0, channel=ch, time=0))
        last = 0
        for (tm, kind, n, v) in sorted(ev.get(ch, []), key=lambda x: (x[0], x[1] == 'on')):
            tick = int(round(tm * TPB)); dt = tick - last; last = tick
            tr.append(mido.Message('note_on' if kind == 'on' else 'note_off', note=n, velocity=v, channel=ch, time=dt))
    mid.save(out)

if __name__ == '__main__':
    build(float(sys.argv[1]), int(sys.argv[2]), sys.argv[3])
