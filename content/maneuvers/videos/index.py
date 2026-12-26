"""Builds content/maneuvers/videos/index.json, the list the Section 12 (Flying exercises) video player reads
(assets/basics-videos.js, AAManeuversVideos, on course/maneuvers/).

    python3 content/maneuvers/videos/index.py

Seventeen parts, from zero, in teaching order. As in Sections 1 and 4 to 10 the video files are not in the repo: they are
on Bunny Stream, and bunny.json (gen/upload.py) maps each video id to its MP4 address. Captions, posters and transcripts stay
here. A part is listed once all its videos are finished (their meta.json) and playable (an address in bunny.json for that
same render); until then it is under "coming". DRAFT=1 lists the unfinished parts too, with their scripts as placeholders.
"try" opens the same part of Section 12's Study (maneuvers/).
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
# in the order of the Study page. Study keeps the number of a part in its address (#study/1 is still the steep turns), because the saved
# progress of a student uses it; what a student reads is the place in this list
PARTS = [('10-basics', 'The four basics, and the trim', '#study/10', 5),
         ('11-start', 'Start the engine, and taxi', '#study/11', 5),
         ('12-takeoff', 'The normal takeoff', '#study/12', 4),
         ('13-pattern', 'Once around the traffic pattern', '#study/13', 5),
         ('14-landing', 'The normal landing', '#study/14', 6),
         ('15-slow', 'Slow flight', '#study/15', 3),
         ('16-spins', 'Spins: how they start, and how you get out', '#study/16', 4),
         ('17-down', 'Going down fast, and a fire', '#study/17', 3),
         ('01-steep', 'Steep turns', '#study/1', 5),
         ('02-stalls', 'Stalls with power, and in turns', '#study/2', 5),
         ('03-rectangle', 'The rectangular course', '#study/3', 5),
         ('04-circles', 'Circles and S-turns over the ground', '#study/4', 5),
         ('05-slip', 'The forward slip, and wind from the side', '#study/5', 5),
         ('06-short', 'The short field', '#study/6', 5),
         ('07-soft', 'The soft field', '#study/7', 5),
         ('08-instruments', 'Only the instruments', '#study/8', 5),
         ('09-unusual', 'Unusual attitudes', '#study/9', 5)]
MODULES = [(k + 1, *x) for k, x in enumerate(PARTS)]
shown = lambda t: re.sub(r'\{([^|{}]*)\|[^{}]*\}', r'\1', t)


def main():
    bunny = json.load(open(os.path.join(HERE, 'bunny.json'))) if os.path.exists(os.path.join(HERE, 'bunny.json')) else {}
    mods, coming = [], []
    for n, folder, name, step, many in MODULES:
        if not os.path.exists(os.path.join(HERE, folder, 'v1', 'video.json')):
            coming.append({'n': n, 'name': name}); continue
        vids = []
        for k in range(1, many + 1):
            d = os.path.join(HERE, folder, f'v{k}'); rel = f'{folder}/v{k}'
            meta, vj = os.path.join(d, 'meta.json'), os.path.join(d, 'video.json')
            if os.path.exists(meta) :
                M = json.load(open(meta)); B = bunny.get(M['id'], {})
                # the hosted copy must be this render (same length), or the captions and chapters would not match
                if B.get('url') and B.get('encoded') and abs(B.get('length', 0) - M['length']) < 0.05:
                    vids.append({'id': M['id'], 'n': k, 'type': M['type'], 'title': M['title'], 'status': 'ready', 'dir': rel, 'mp4': M['mp4'], 'url': B['url'], 'vtt': M['vtt'],
                                 'length': M['length'], 'chapters': M['chapters'], 'transcript': M['transcript']}); continue
            V = json.load(open(vj))
            vids.append({'id': V['id'], 'n': k, 'type': V['type'], 'title': V['title'], 'status': 'scripted', 'dir': rel,
                         'script': [{'kind': s['kind'], 'chapter': s.get('chapter', ''), 'lines': [shown(L['text']) for L in s['lines']]} for s in V['shots']]})
        if any(q['status'] != 'ready' for q in vids) and not os.environ.get('DRAFT'):
            coming.append({'n': n, 'name': name}); continue
        mods.append({'n': n, 'folder': folder, 'name': name, 'try': f'maneuvers/{step}', 'videos': vids})
    out = os.path.join(HERE, 'index.json')
    json.dump({'v': 1, 'about': 'The videos of Section 12, Flying exercises. Built by content/maneuvers/videos/index.py; video files on Bunny Stream; every script is pending CFI review.',
               'total': sum(m[4] for m in MODULES), 'modules': mods, 'coming': coming}, open(out, 'w'), indent=1, ensure_ascii=False)
    print(out, {s: sum(v['status'] == s for m in mods for v in m['videos']) for s in ('ready', 'scripted')}, 'coming', [m['n'] for m in coming])


if __name__ == '__main__':
    main()
