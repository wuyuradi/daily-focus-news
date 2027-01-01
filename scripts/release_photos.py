"""Validate new issue images before writing briefs.json. No archive writes."""
import concurrent.futures
import hashlib
import io
import ipaddress
import json
from pathlib import Path
import re
import socket
import sys
import time
import urllib.request
from urllib.parse import urlsplit, quote
import warnings
from PIL import Image
from photo_check import fp, key

warnings.simplefilter("error", Image.DecompressionBombWarning)


def public_url(url):
    p = urlsplit(url)
    if p.scheme != 'https' or p.username is not None or not p.hostname or p.port not in (None, 443):
        raise ValueError("require public HTTPS")
    for result in socket.getaddrinfo(p.hostname, 443, type=socket.SOCK_STREAM):
        addr = ipaddress.ip_address(result[4][0])
        if not addr.is_global or addr.is_multicast:
            raise ValueError("non-public address")
    return url


class Redirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return super().redirect_request(req, fp, code, msg, headers, public_url(newurl))


def decode(data):
    if len(data) > 25_000_000:
        raise ValueError("oversize")
    with Image.open(io.BytesIO(data)) as im:
        if im.format not in ('JPEG', 'PNG', 'WEBP', 'AVIF', 'GIF') or min(im.size) < 64:
            raise ValueError("not a supported editorial image")
        im.verify()
    with Image.open(io.BytesIO(data)) as im:
        im.load()
        return hashlib.sha256(data).hexdigest(), fp(im)


def inspect(url):
    for attempt in range(2):
        try:
            req = urllib.request.Request(quote(public_url(url), safe=':/?%=&#,+;@!$()*~-'),
                                         headers={'Accept': 'image/*', 'User-Agent': 'Mozilla/5.0 DailyFocusPhotoCheck/1.0'})
            with urllib.request.build_opener(Redirect()).open(req, timeout=15) as response:
                if response.status != 200 or not response.headers.get_content_type().startswith('image/'):
                    raise ValueError("not an image response")
                return decode(response.read(25_000_001))
        except Exception as exc:
            if attempt:
                raise ValueError(f'{key(url)}: {type(exc).__name__}') from None
            time.sleep(1)


def read(name):
    return json.loads(Path(name).read_text(encoding='utf8'))


def history():
    rows = read('scripts/photo-index.json')
    known = {r[0] for r in rows}
    briefs = read('briefs.json')['records']
    urls = {u for b in briefs for u in re.findall(r'^!\[[^]\n]*\]\((https://.*)\)\s*$', b['body'], re.M)}
    urls.update(r[0] for r in read('archive-photos.json').values())
    urls.update(r['url'] for group in read('press-supplements.json').values() for r in group)
    page = Path('index.html').read_text(encoding='utf8')
    alts = json.JSONDecoder().raw_decode(page.split('const pressAlternates=')[1].lstrip())[0]
    urls.update(u for r in alts.values() for u in r[::3])
    return rows, urls - known


def validate(batch):
    rows, gaps = history()
    # An unavailable old URL must not veto every subsequent issue.
    def historical(u):
        try:
            return u, *inspect(u)
        except ValueError:
            print('Unavailable historical image:', key(u), file=sys.stderr)
            return u, None, None

    with concurrent.futures.ThreadPoolExecutor(6) as pool:
        rows.extend(pool.map(historical, sorted(gaps)))
        items = [(issue['date'], i, u, item.get('previous', []))
                 for issue in batch for i, item in enumerate(issue['items'], 1)
                 for u in item['urls']]
        if not items:
            raise ValueError("empty image batch")
        current = []
        for (date, i, url, previous), (sha, dh) in zip(items, pool.map(inspect, [x[2] for x in items])):
            for other, digest, visual in rows + current:
                if url in previous and other == url and (other, digest, visual) not in current:
                    continue
                if key(url) == key(other) or digest == sha or (visual and (int(dh,16) ^ int(visual,16)).bit_count() <= 9):
                    raise ValueError(f'{date} story {i}: duplicate or near-match; review {key(url)} against {key(other)}')
            current.append((url, sha, dh))
    print(f'Checked {len(current)} images against {len(rows)} historical entries')


if __name__ == '__main__':
    validate(json.load(sys.stdin))
