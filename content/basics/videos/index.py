"""Builds content/basics/videos/index.json, the list the Section 2 (Airplane basics) video player reads
(assets/basics-videos.js, on the course page #/course/basics).

    python3 content/basics/videos/index.py

For each of the 3 modules and 5 videos:
  ready     the finished video (its meta.json): file names, length, chapters, transcript
  scripted  a script exists (video.json) but no video yet: the player shows the script as its placeholder
The videos are made with the Section 11 tools (content/flight-planning/videos/tools/make.py) and the same brief.
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
MODULES = [(1, '01-airframe', 'The airframe, flight controls and landing gear'),
           (2, '02-engine', 'The engine, fuel and electrical systems'),
           (3, '03-instruments', 'The instruments, pitot-static system and lights')]
shown = lambda t: re.sub(r'\{([^|{}]*)\|[^{}]*\}', r'\1', t)


def main():
    mods = []
    for n, folder, name in MODULES:
        vids = []
        for k in range(1, 6):
            d = os.path.join(HERE, folder, f'v{k}'); rel = f'{folder}/v{k}'
            meta, vj = os.path.join(d, 'meta.json'), os.path.join(d, 'video.json')
            if os.path.exists(meta):
                M = json.load(open(meta))
                if os.path.exists(os.path.join(d, M['mp4'])):
                    vids.append({'id': M['id'], 'n': k, 'type': M['type'], 'title': M['title'], 'status': 'ready', 'dir': rel, 'mp4': M['mp4'], 'vtt': M['vtt'],
                                 'length': M['length'], 'chapters': M['chapters'], 'transcript': M['transcript']}); continue
            V = json.load(open(vj))
            vids.append({'id': V['id'], 'n': k, 'type': V['type'], 'title': V['title'], 'status': 'scripted', 'dir': rel,
                         'script': [{'kind': s['kind'], 'chapter': s.get('chapter', ''), 'lines': [shown(L['text']) for L in s['lines']]} for s in V['shots']]})
        mods.append({'n': n, 'folder': folder, 'name': name, 'videos': vids})
    out = os.path.join(HERE, 'index.json')
    json.dump({'v': 1, 'about': 'The videos of Section 2, Airplane basics. Built by content/basics/videos/index.py; every script is pending CFI review.', 'modules': mods},
              open(out, 'w'), indent=1, ensure_ascii=False)
    print(out, {s: sum(v['status'] == s for m in mods for v in m['videos']) for s in ('ready', 'scripted')})


if __name__ == '__main__':
    main()
