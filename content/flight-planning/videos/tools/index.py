"""Builds content/flight-planning/videos/index.json, the list the planning app's video player reads.

    python3 tools/index.py

For each of the 10 modules and 5 videos:
  ready     the finished video (its meta.json): file names, length, chapters, transcript
  scripted  a script exists (video.json) but no video yet: the player shows the script as its placeholder
  planned   neither yet: the placeholder shows what the brief says the video will cover

The 30 videos of December 15 are MP4 files in the repo. The 20 of December 25 (parts 3, 6, 9, 10) are on Bunny Stream, because the
site is near its 1 GB limit: ../bunny.json (gen/upload.py) maps each video id to its address, and "url" tells the players to use it.
A video counts as ready only when the hosted copy is that same render (same length).
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__)); VID = os.path.dirname(HERE)
BRIEF = '/mnt/project-files/flight-planning/videos/brief.md'
MODULES = [(1, '01-mission-briefing', 'Mission briefing'), (2, '02-pilot-and-risk', 'Pilot and risk check'), (3, '03-weather', 'Weather'),
           (4, '04-route', 'Route on the sectional'), (5, '05-navlog', 'Navigation log and E6B'), (6, '06-performance', 'Performance'),
           (7, '07-weight-and-balance', 'Weight and balance'), (8, '08-fuel', 'Fuel planning'), (9, '09-airports', 'Airports, NOTAMs and airspace'),
           (10, '10-file-and-fly', 'File and fly')]
IN_REPO = (1, 2, 4, 5, 7, 8)   # the parts whose MP4 files are in the repo
TYPES = ['Why it matters', 'Key terms', 'How it works', 'Watch it done', 'Mistakes and recap']
shown = lambda t: re.sub(r'\{([^|{}]*)\|[^{}]*\}', r'\1', t)


def planned_about():
    """the brief's one-line description of each video, by module and number (the placeholder before a script exists)"""
    out = {}
    if not os.path.exists(BRIEF): return out
    mod = None
    for line in open(BRIEF, encoding='utf8'):
        m = re.match(r'### Module (\d+):', line)
        if m: mod = int(m.group(1)); continue
        m = re.match(r'(\d)\. ([A-Za-z ]+): (.+)', line.strip())
        if mod and m and m.group(2).strip() in TYPES: out[(mod, int(m.group(1)))] = m.group(3).strip()
    return out


def main():
    about = planned_about(); mods = []
    bj = os.path.join(VID, 'bunny.json'); bunny = json.load(open(bj)) if os.path.exists(bj) else {}
    for n, folder, name in MODULES:
        vids = []
        for k in range(1, 6):
            d = os.path.join(VID, folder, f'v{k}'); rel = f'{folder}/v{k}'
            meta, vj = os.path.join(d, 'meta.json'), os.path.join(d, 'video.json')
            if os.path.exists(meta):
                M = json.load(open(meta)); B = bunny.get(M['id'], {}); hosted = B.get('url') and B.get('encoded') and abs(B.get('length', 0) - M['length']) < 0.05
                if hosted or (n in IN_REPO and os.path.exists(os.path.join(d, M['mp4']))):
                    vids.append({'id': M['id'], 'n': k, 'type': M['type'], 'title': M['title'], 'status': 'ready', 'dir': rel, 'mp4': M['mp4'], **({'url': B['url']} if hosted else {}), 'vtt': M['vtt'],
                                 'length': M['length'], 'chapters': M['chapters'], 'transcript': M['transcript']}); continue
            if os.path.exists(vj):
                V = json.load(open(vj))
                vids.append({'id': V['id'], 'n': k, 'type': V['type'], 'title': V['title'], 'status': 'scripted', 'dir': rel,
                             'script': [{'kind': s['kind'], 'chapter': s.get('chapter', ''), 'lines': [shown(L['text']) for L in s['lines']]} for s in V['shots']]}); continue
            vids.append({'id': f'fp-{n:02d}-v{k}', 'n': k, 'type': TYPES[k - 1], 'title': f'{name}: {TYPES[k - 1].lower()}', 'status': 'planned', 'dir': rel,
                         'about': about.get((n, k), '')})
        mods.append({'n': n, 'folder': folder, 'name': name, 'videos': vids})
    out = os.path.join(VID, 'index.json')
    json.dump({'v': 1, 'about': 'The module videos of Plan a Complete Flight (Section 11). Built by tools/index.py; every script is pending CFI review.', 'modules': mods},
              open(out, 'w'), indent=1, ensure_ascii=False)
    print(out, {s: sum(v['status'] == s for m in mods for v in m['videos']) for s in ('ready', 'scripted', 'planned')})


if __name__ == '__main__':
    main()
