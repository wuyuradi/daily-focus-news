"""Run from a checkout: python scripts/photo_check.py < candidate-urls.txt
One vetted public image URL per story, one per line. Pillow required.
Matches require visual inspection. This does not approve an edition.
"""
import urllib.parse
import sys, json, re, io, hashlib, urllib.request, concurrent.futures
from pathlib import Path
from urllib.parse import urlsplit
from PIL import Image, ImageOps
def key(url):
    return url.split('?')[0].split('#')[0]
def probe(url):
    try:
        if urlsplit(url).scheme != 'https': raise ValueError('require HTTPS')
        req=urllib.request.Request(urllib.parse.quote(url,safe=':/?%=&#'),headers={'Accept':'image/*,*/*;q=0.8','User-Agent':'Mozilla/5.0 (compatible; DailyFocusPhotoCheck/1.0)'})
        with urllib.request.urlopen(req,timeout=12) as response:
            data=response.read(25000001)
        if len(data)>25000000: raise ValueError('size')
        with Image.open(io.BytesIO(data)) as im:
            im.load()
            return [url,hashlib.sha256(data).hexdigest(),fp(im)]
    except Exception as e:
        return [url,str(e)]
def fp(im):
 im=ImageOps.exif_transpose(im).convert('L').resize((9,8),Image.Resampling.LANCZOS)
 return '%016x'%sum(int(im.getpixel((x,y))>im.getpixel((x+1,y)))<<(8*y+x) for y in range(8) for x in range(8))

def main():
    rows=json.loads(Path('scripts/photo-index.json').read_text('utf8'))
    seen={r[0] for r in rows}
    briefs=json.loads(Path('briefs.json').read_text('utf8'))['records']
    urls={url for b in briefs for url in re.findall(r'^!\[[^]\n]*\]\((https://.*)\)\s*$',b['body'],re.M)}
    urls.update(r[0] for r in json.loads(Path('archive-photos.json').read_text('utf8')).values())
    extra=Path('press-supplements.json')
    if extra.exists():
        urls.update(r['url'] for group in json.loads(extra.read_text('utf8')).values() for r in group)
    page=Path('index.html').read_text('utf8')
    alts=json.JSONDecoder().raw_decode(page.split('const pressAlternates=')[1].lstrip())[0]
    urls.update(url for r in alts.values() for url in r[::3])
    candidates=[line.strip() for line in sys.stdin if line.strip()]
    with concurrent.futures.ThreadPoolExecutor(8) as pool:
        rows.extend(pool.map(probe,sorted(x for x in urls-seen if not (key(x) in seen and re.search('token=|signature=|X-Amz-',x,re.I)))))
        checks=list(pool.map(probe,candidates))
    gaps=[r for r in rows if len(r)!=3]
    print(json.dumps(dict(latest=briefs[0]['date'],history=len(rows),unresolved=gaps)))
    issues=bool(gaps) or not candidates
    for row in checks:
        if len(row)!=3:
            print(json.dumps(dict(error=row)));issues=True;continue
        url,sha,dh=row
        hits=[]
        for r in rows:
            dist=(int(dh,16)^int(r[2],16)).bit_count() if len(r)==3 else 65
            if key(url)==key(r[0]) or sha==r[1] or dist<=9:
                hits.append([r[0],dist,sha==r[1]])
        print(json.dumps(dict(candidate=row,inspect=hits)))
        issues |= bool(hits)
        rows.append(row)
    return int(issues)
if __name__=='__main__': sys.exit(main())
