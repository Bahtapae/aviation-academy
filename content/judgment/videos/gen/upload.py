"""Uploads the Section 10 videos to Bunny Stream and records where each one plays from (../bunny.json).

    BUNNY_CDN_HOST=vz-xxxxxxxx-xxx.b-cdn.net python3 content/judgment/videos/gen/upload.py [--src DIR] [01-start ...]

The MP4s are not in git (the GitHub Pages site is near its 1 GB limit). Each finished video's MP4 is read from its
folder (../NN-*/vN/jd-N-vN.mp4) or, with --src, from DIR/jd-N-vN.mp4 (a copy kept outside the repo, for example in the
project's shared files). The video's meta.json says its length; bunny.json keeps that length, so index.py only lists
a video as ready when the hosted copy is that same render.

Library: "Aviation Academy videos", ID 844927 (Frankfurt). Before the first upload the library needs, in its
Encoding tab: MP4 Fallback ON and 1080p among the resolutions; and in Security: no token authentication and no
"Block direct URL file access" (or the site's domain allowed). MP4 Fallback only applies to videos encoded after it is
turned on. The MP4 address is https://<pull zone>/<guid>/play_1080p.mp4 (Bunny docs, "MP4 downloads").

The API key: never in the repo or the chat. Either the environment variable BUNNY_STREAM_KEY, or a network secret on
video.bunnycdn.com that adds the AccessKey header (then the variable is not needed). Exits with a clear message on 401.
"""
import argparse, hashlib, json, os, sys, time
import requests

LIB = 844927
API = f'https://video.bunnycdn.com/library/{LIB}/videos'
VIDEOS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(VIDEOS, 'bunny.json')
MODS = ['01-start', '02-risk', '03-fit', '04-minimums', '05-airplane', '06-weather', '07-pressure', '08-attitudes', '09-tools', '10-body', '11-workload', '12-storms',
        '13-fuel-divert', '14-landing', '15-emergency', '16-night', '17-lunch-flight']


def headers(extra=None):
    h = {'accept': 'application/json'}
    if os.environ.get('BUNNY_STREAM_KEY'):
        h['AccessKey'] = os.environ['BUNNY_STREAM_KEY']
    h.update(extra or {})
    return h


def check(r, what):
    if r.status_code == 401:
        sys.exit(f'{what}: 401 Unauthorized. The Bunny Stream API key is missing or wrong: add it as BUNNY_STREAM_KEY or as a network secret on video.bunnycdn.com (header AccessKey), then start a new session.')
    r.raise_for_status()
    return r


def sha(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''): h.update(b)
    return h.hexdigest()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('mods', nargs='*', default=MODS)
    ap.add_argument('--src', help='folder holding jd-N-vN.mp4 copies (default: each video folder)')
    ap.add_argument('--wait', type=int, default=1800, help='seconds to wait for Bunny to finish encoding')
    a = ap.parse_args()
    cdn = os.environ.get('BUNNY_CDN_HOST', '').strip().rstrip('/')
    if not cdn: sys.exit('Set BUNNY_CDN_HOST to the library pull zone host (vz-....b-cdn.net, on the library API page).')
    bunny = json.load(open(OUT)) if os.path.exists(OUT) else {}
    todo = []
    for m in a.mods:
        for k in range(1, 6):
            d = os.path.join(VIDEOS, m, f'v{k}')
            if not os.path.exists(os.path.join(d, 'meta.json')): continue
            M = json.load(open(os.path.join(d, 'meta.json')))
            p = os.path.join(a.src, M['mp4']) if a.src else os.path.join(d, M['mp4'])
            if not os.path.exists(p): print('missing', p); continue
            digest = sha(p)
            B = bunny.get(M['id'], {})
            if B.get('sha256') == digest and B.get('url'): print('already up', M['id']); continue
            todo.append((M, p, digest))
    for M, p, digest in todo:
        r = check(requests.post(API, headers=headers({'content-type': 'application/json'}), json={'title': f"{M['id']} {M['title']}"}, timeout=60), 'create ' + M['id'])
        guid = r.json()['guid']
        with open(p, 'rb') as f:
            check(requests.put(f'{API}/{guid}', headers=headers({'content-type': 'application/octet-stream'}), data=f, timeout=900), 'upload ' + M['id'])
        bunny[M['id']] = {'guid': guid, 'url': f'https://{cdn}/{guid}/play_1080p.mp4', 'length': M['length'], 'sha256': digest, 'encoded': False,
                          'uploaded': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())}
        json.dump(bunny, open(OUT, 'w'), indent=1)
        print('uploaded', M['id'], guid)
    # wait until Bunny has encoded them (status 4 = finished) with the MP4 fallback made
    t0 = time.time()
    while True:
        left = []
        for vid, B in bunny.items():
            if B.get('encoded'): continue
            j = check(requests.get(f"{API}/{B['guid']}", headers=headers(), timeout=60), 'status ' + vid).json()
            if j.get('status') == 4 and j.get('hasMP4Fallback'):
                B['encoded'] = True; B['resolutions'] = j.get('availableResolutions')
                print('ready', vid, j.get('availableResolutions'))
            elif j.get('status') in (5, 6): print('FAILED encoding', vid, j.get('status')); B['failed'] = True; B['encoded'] = None
            else: left.append(vid)
        json.dump(bunny, open(OUT, 'w'), indent=1)
        if not left or time.time() - t0 > a.wait: break
        time.sleep(20)
    bad = [v for v, B in bunny.items() if not B.get('encoded')]
    print('not ready yet:' if bad else 'all encoded', bad)
    if any(B.get('encoded') and '1080p' not in str(B.get('resolutions', '')) for B in bunny.values()):
        print('WARNING: some videos have no 1080p rendition; check the library Encoding tab (the URL uses play_1080p.mp4).')


if __name__ == '__main__':
    main()
