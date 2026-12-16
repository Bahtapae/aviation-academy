"""Builds content/flight/videos/index.json, the list the Section 3 (How Airplanes Fly) video player reads
(assets/basics-videos.js, AAFlightVideos, on the course page #/course/flight).

    python3 content/flight/videos/index.py

Five modules of five videos. For each module whose folder exists:
  ready     the finished video (its meta.json): file names, length, chapters, transcript
  scripted  a script exists (video.json) but no video yet: the player shows the script as its placeholder
Modules without a folder yet are listed under "coming".
READY_UPTO=N (environment) lists modules after N as scripted even where a video exists: for committing one module
while the next one renders. "try" opens the matching lesson on the Section 3 page.
The videos are made with the Section 11 tools (content/flight-planning/videos/tools/make.py) and the same brief.
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
MODULES = [(1, '01-forces', 'The four forces and drag', 'forces-see'),
           (2, '02-controls', 'Controls, trim, stability and the left-turning tendencies', 'controls-pitch'),
           (3, '03-stalls', 'Angle of attack and stalls', 'aoa-lines'),
           (4, '04-turns', 'Turns, load factor and flaps', 'turns-tilt'),
           (5, '05-ground-wake', 'Ground effect and wake turbulence', 'ground-height')]
shown = lambda t: re.sub(r'\{([^|{}]*)\|[^{}]*\}', r'\1', t)


def main():
    mods, coming = [], []
    for n, folder, name, step in MODULES:
        if not os.path.exists(os.path.join(HERE, folder, 'v1', 'video.json')):
            coming.append({'n': n, 'name': name}); continue
        vids = []
        for k in range(1, 6):
            d = os.path.join(HERE, folder, f'v{k}'); rel = f'{folder}/v{k}'
            meta, vj = os.path.join(d, 'meta.json'), os.path.join(d, 'video.json')
            if os.path.exists(meta) and n <= int(os.environ.get('READY_UPTO', '99')):
                M = json.load(open(meta))
                if os.path.exists(os.path.join(d, M['mp4'])):
                    vids.append({'id': M['id'], 'n': k, 'type': M['type'], 'title': M['title'], 'status': 'ready', 'dir': rel, 'mp4': M['mp4'], 'vtt': M['vtt'],
                                 'length': M['length'], 'chapters': M['chapters'], 'transcript': M['transcript']}); continue
            V = json.load(open(vj))
            vids.append({'id': V['id'], 'n': k, 'type': V['type'], 'title': V['title'], 'status': 'scripted', 'dir': rel,
                         'script': [{'kind': s['kind'], 'chapter': s.get('chapter', ''), 'lines': [shown(L['text']) for L in s['lines']]} for s in V['shots']]})
        mods.append({'n': n, 'folder': folder, 'name': name, 'try': f'aero/#study/{step}', 'videos': vids})
    out = os.path.join(HERE, 'index.json')
    json.dump({'v': 1, 'about': 'The videos of Section 3, How Airplanes Fly. Built by content/flight/videos/index.py; every script is pending CFI review.',
               'total': 5 * len(MODULES), 'modules': mods, 'coming': coming}, open(out, 'w'), indent=1, ensure_ascii=False)
    print(out, {s: sum(v['status'] == s for m in mods for v in m['videos']) for s in ('ready', 'scripted')}, 'coming', [m['n'] for m in coming])


if __name__ == '__main__':
    main()
