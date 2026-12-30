import re,requests,json,hashlib,io,base64,concurrent.futures as f,os
from PIL import Image,ImageOps,ImageStat
from urllib.parse import unquote
c={"20":"https://assets.theedgemarkets.com/480442476.jpg","21":"https://assets.theedgemarkets.com/US-dollar-notes-1_reuters_reuters_7.jpg","22":"https://assets.theedgemarkets.com/Donald trump_20260221091207_Bloomberg-APP_0.jpg","23":"https://assets.theedgemarkets.com/hk_20261230123433_Bloomberg.jpg","24":"https://assets.theedgemarkets.com/indian_rupee_20261230165055_Bloomberg.jpg","25":"https://assets.theedgemarkets.com/Tesla_CEO_Elon_Musk-Oct8.2026_R_20261230085447-APP.jpg","41":"https://static.independent.co.uk/2026/12/30/00/dce720a2d2a7c0140ee4fdaaf5935419Y29udGVudHNlYXJjaGFwaSwxNzk2OTk4OTUy-2.22508623.jpg?width=1200&height=800&crop=1200:800","42":"https://static.independent.co.uk/2026/11/25/7/35/What-is-the-energy-price-cap-Martin-Lewis-explains.jpg?trim=0,172,0,28&width=1200&height=800&crop=1200:800","43":"https://static.independent.co.uk/2026/10/09/10/2254764921..?trim=0,0,0,0&width=1200&height=800&crop=1200:800","50":"https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/imagerecords/85000/85403/topaz_oli_2015002.jpg?w=720&h=480&fit=clip","51":"https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/imagerecords/86000/86060/dunhuang_ali_2012289.jpg?w=720&h=720&fit=clip","60":"https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/imagerecords/6000/6319/banff_l7_2001266.jpg?w=540&h=540&fit=clip","62":"https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/imagerecords/151000/151248/iss068e031571.jpg?w=720&h=480&fit=clip","70":"https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/imagerecords/151000/151366/iberian_tmo_2022130.jpg?w=720&h=480&fit=clip","74":"https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/imagerecords/92000/92490/denmarkdrought_tmo_2018205.jpg?w=720&h=480&fit=clip","82":"https://assets.theedgemarkets.com/changi airport_bloomberg (confirmed).jpg","02":"https://static.independent.co.uk/2026/12/30/00/bf2dfdb02ef785ade9b89ac8b6672b97Y29udGVudHNlYXJjaGFwaSwxNzk3MzM5ODM4-2.81544038.jpg?width=1200&height=800&crop=1200:800","01":"https://static.independent.co.uk/2026/12/30/00/882fc9af60ae21a0e522fff85e907865Y29udGVudHNlYXJjaGFwaSwxNzk4NjQ3Nzky-2.84960405.jpg?width=1200&height=800&crop=1200:800","00":"https://static.independent.co.uk/2026/12/30/00/de9c44c4dc8a29f410d66e41f4de311aY29udGVudHNlYXJjaGFwaSwxNzk4NjcyNjg3-2.86950274.jpg?width=1200&height=800&crop=1200:800","04":"https://static.independent.co.uk/2026/12/29/15/56326239..?width=1200&height=800&crop=1200:800"}
records=requests.get('https://wuyuradi.github.io/daily-focus-news/briefs.json',timeout=30).json()['records']
hist=set()
for r in records:hist.update(re.findall(r'!\[[^\n]*?\]\((https://[^\n]+?)\)\s*\n',r['body']))
hist.update(x[0] for x in json.load(open('archive-photos.json')).values())
hist.update(re.findall(r"""https://[^"'\s]+?\.(?:png|jpe?g|webp)(?:\?[^"'\s]*)?(?=["'])""",open('index.html').read(),re.I))
def fp(im):
 a=list(im.convert('L').resize((17,16)).getdata());return int(''.join('1' if a[i]>a[i+1] else '0' for i in range(271) if i%17!=16),2)
def scan(u,thumb=False):
 try:
  b=requests.get(u,timeout=8).content
  im=Image.open(io.BytesIO(b));im=ImageOps.exif_transpose(im).convert('RGB')
  if thumb:
   print('CHECK',thumb,im.size,round(sum(ImageStat.Stat(im).stddev),1),flush=True)
   im.thumbnail((500,350));thumbs[thumb]=im.copy()
  w,h=im.size
  return hashlib.sha256(b).digest(),[fp(im.crop((w*k,h*k,w*(1-k),h*(1-k)))) for k in [0,.06,.14]]
 except Exception as e:return None
thumbs={}
with f.ThreadPoolExecutor(12) as ex: current=dict(zip(c,ex.map(scan,c.values(),c.keys())))
out=Image.new('RGB',(720,120*((len(c)+3)//4)),'white')
for i,k in enumerate(c):
 if k in thumbs:
  im=thumbs[k];im.thumbnail((178,118));out.paste(im,(i%4*180,i//4*120))
buf=io.BytesIO();out.save(buf,'JPEG',quality=68);data=base64.b64encode(buf.getvalue()).decode()
for i in range(0,len(data),5000):print('SHEET',data[i:i+5000],flush=True)
print('CHECK sources',len(records),len(hist),flush=True)
with f.ThreadPoolExecutor(18) as ex: old=dict(zip(hist,ex.map(scan,hist)))
missing=[u for u,v in old.items() if not v]
def retry(u):
 from urllib.parse import quote
 fixed=quote(u,safe=":/?&=%!+;@,-_")
 return scan(fixed) or scan(fixed.split('?')[0])
with f.ThreadPoolExecutor(8) as ex:old.update(zip(missing,ex.map(retry,missing)))
for u,v in old.items():
 if not v:print('MISS',u)
for k,v in current.items():
 if v:print('FP',k,v[0].hex(),','.join(hex(n) for n in v[1]))
print('CHECK decoded',sum(bool(v) for v in old.values()))
for k,v in current.items():
 if not v: print('CHECK FAILED',k);continue
 for u,w in {**old,**current}.items():
  if not w or k==u:continue
  dist=min((i^j).bit_count() for i in v[1] for j in w[1])
  if unquote(c[k]).split('?')[0]==unquote(u).split('?')[0] or v[0]==w[0] or dist<=28:print('CHECK match',k,u[:90],dist)
