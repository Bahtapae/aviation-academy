"""Builds content/judgment/videos/index.json, the list the Section 10 (Pilot judgment and risk) video player reads
(assets/basics-videos.js, AAJudgmentVideos, on the course page #/course/judgment).

    python3 content/judgment/videos/index.py

Seventeen parts of five videos, from zero, in teaching order. As in Sections 4 to 9 the video files are not in the repo: they
are on Bunny Stream, and bunny.json (gen/upload.py) maps each video id to its MP4 address. Captions, posters and transcripts
stay here. A part is listed once its five videos are finished (their meta.json) and playable (an address in bunny.json for
that same render); until then it is under "coming". DRAFT=1 lists the unfinished parts too, with their scripts as
placeholders. "try" opens the study cards or the guided flight of Section 10 (flight/).
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
MODULES = [(1, '01-start', 'Start here: you, risk and the chain', '?start=study'),
           (2, '02-risk', 'How big is a risk, and how to make it smaller', '?start=study'),
           (3, '03-fit', 'Are you fit to fly?', '?start=study'),
           (4, '04-minimums', 'Your own limits: personal minimums', '?start=study'),
           (5, '05-airplane', 'Is the airplane ready?', '?start=study'),
           (6, '06-weather', 'The weather: go or no-go', '?start=study'),
           (7, '07-pressure', 'Pressure, and a plan with a way out', '?start=study'),
           (8, '08-attitudes', 'Five dangerous thoughts', '?start=study'),
           (9, '09-tools', 'Decide step by step: 5P, 3P and DECIDE', '?start=study'),
           (10, '10-body', 'Your body in the air', '?start=study'),
           (11, '11-workload', 'Too much to do: workload in the cockpit', '?start=study'),
           (12, '12-storms', 'Storms and low clouds on the way', '?start=fly'),
           (13, '13-fuel-divert', 'Fuel, time and landing somewhere else', '?start=fly'),
           (14, '14-landing', 'The landing: stable, or go around', '?start=fly'),
           (15, '15-emergency', 'When something breaks', '?start=study'),
           (16, '16-night', 'Flying at night', '?start=study'),
           (17, '17-whole-flight', 'One whole flight: everything together', '?start=fly')]
shown = lambda t: re.sub(r'\{([^|{}]*)\|[^{}]*\}', r'\1', t)


def main():
    bunny = json.load(open(os.path.join(HERE, 'bunny.json'))) if os.path.exists(os.path.join(HERE, 'bunny.json')) else {}
    mods, coming = [], []
    for n, folder, name, step in MODULES:
        if not os.path.exists(os.path.join(HERE, folder, 'v1', 'video.json')):
            coming.append({'n': n, 'name': name}); continue
        vids = []
        for k in range(1, 6):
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
        mods.append({'n': n, 'folder': folder, 'name': name, 'try': f'flight/{step}', 'videos': vids})
    out = os.path.join(HERE, 'index.json')
    json.dump({'v': 1, 'about': 'The videos of Section 10, Pilot judgment and risk. Built by content/judgment/videos/index.py; video files on Bunny Stream; every script is pending CFI review.',
               'total': 5 * len(MODULES), 'modules': mods, 'coming': coming}, open(out, 'w'), indent=1, ensure_ascii=False)
    print(out, {s: sum(v['status'] == s for m in mods for v in m['videos']) for s in ('ready', 'scripted')}, 'coming', [m['n'] for m in coming])


if __name__ == '__main__':
    main()
