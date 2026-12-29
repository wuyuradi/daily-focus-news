import re,requests,json,hashlib,io,base64,concurrent.futures as f,os
from PIL import Image,ImageOps,ImageStat
from urllib.parse import unquote
c={"b40":"https://web-cdnprod.aa.com.tr/uploads/Contents/2026/12/29/thumbs_b_c_208222e4458402ee610ed5e8fceb0ddc.jpg","s01":"https://assets.theedgemarkets.com/A_RobbyAnt_humanoid_robot_in_Beijing,_China,_Aug_19,_2026_R-APP.jpg","s10":"https://images.gmanews.tv/webpics/2023/08/sokor_2023_08_17_22_04_07.jpg","h50":"https://english.news.cn/20261227/ebc091bec2f543e488d95fe5aaf9434a/22DCgSucNYJpAWQm.jpeg","z00":"https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/imagerecords/4000/4134/BCI_QB2002089.jpg?w=540&h=540&fit=clip","z11":"https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/imagerecords/153000/153664/boliviafires_tmo_20240506.jpg?w=720&h=480&fit=clip","z20":"https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/imagerecords/9000/9514/Congo.TMO2002161.jpg?w=540&h=415&fit=clip","c02":"https://static.independent.co.uk/2026/12/29/00/ebd8f830a49080757854e13989e79661Y29udGVudHNlYXJjaGFwaSwxNzk4MzgyMjY1-2.85300486.jpg?width=1200&height=800&crop=1200:800","c12":"https://static.independent.co.uk/2026/12/29/00/28760407df6f079f47ee47337197c9faY29udGVudHNlYXJjaGFwaSwxNzk4NTYzODg0-2.86013442.jpg?width=1200&height=800&crop=1200:800","c21":"https://static.the-independent.com/2026/12/29/11/29104841-3170f626-7c2a-4415-8b43-c278688aeced.jpg?width=1200&height=800&crop=1200:800","c80":"https://english.news.cn/20261229/95645c8f4498488a915708d1a2b7dc33/2026122995645c8f4498488a915708d1a2b7dc33_20261229637f24ac084d4f11b9ecba41c4c15adc.jpg","h30":"https://assets.theedgemarkets.com/20260116_PEO_PAU_UMNO_2025_%28HUMAN_INTEREST%29_ZHD-18_20260117204503_theedgemalaysia_2.jpg","h40":"https://english.news.cn/20261229/03d2a024fbd449ec8854a4317994010d/9faeac037da74ba89536145fffb90b5b.jpg","c60":"https://assets.theedgemarkets.com/Hormuz_Strait_oil_tanker_global_economy_Bloomberg_%28confirmed%29_20260616100721_Bloomberg_9.jpg","c52":"https://assets.theedgemarkets.com/Emerging-Markets222_theedgemalaysia_196_20250527160708_theedgemalaysia_137.jpg","z40":"https://assets.theedgemarkets.com/gold%20bloomberg%20%28confirmed%29_2.jpg","z42":"https://assets.theedgemarkets.com/20250414_PEO_FACTORY%20WORKER_10_LYY_20250612115803_theedgemalaysia_0.jpg","z50":"https://assets.theedgemarkets.com/480289830.jpg","z01":"https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/imagerecords/3000/3257/ISS006-E-23743.jpg?w=540&h=396&fit=clip","z02":"https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/imagerecords/4000/4150/bci_ndvi200003.jpg?w=540&h=545&fit=clip","z12":"https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/imagerecords/152000/152925/pantanalfires_oli_20240502.jpg?w=720&h=800&fit=clip","z10":"https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/imagerecords/153000/153295/safires_epc_20240903.jpg?w=720&h=720&fit=clip","z22":"https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/imagerecords/45000/45813/SouthAfrica_amo_2010258.jpg?w=720&h=480&fit=clip","h31":"https://assets.theedgemarkets.com/Akmal%20Saleh.jpg","h32":"https://assets.theedgemarkets.com/BER1568261_KL32_02122026_DEWAN_RAKYAT-mpr_20261229104635_Bernama.jpg","c30":"https://static.independent.co.uk/2026/12/29/10/2254305619..?trim=0,0,0,0&width=1200&height=800&crop=1200:800","f00":"https://static.independent.co.uk/2026/12/29/00/569d67be88da816155488725632619fdY29udGVudHNlYXJjaGFwaSwxNzk4MTA3MjY2-2.38487472.jpg?width=1200&height=800&crop=1200:800","f01":"https://i.guim.co.uk/img/media/de38ed069a25b74ed73272559d522330463e1147/292_30_3679_2942/master/3679.jpg?width=1200&height=630&quality=85&auto=format&fit=crop&precrop=40:21,offset-x50,offset-y0&overlay-align=bottom%2Cleft&overlay-width=100p&overlay-base64=L2ltZy9zdGF0aWMvb3ZlcmxheXMvdGctZGVmYXVsdC5wbmc&enable=upscale&s=ea7b1d54256ae5c26048ab524b68fbbf","f10":"https://newsimg.koreatimes.co.kr/2026/12/15/0d4b8cf9-9acb-4f0a-9270-4f66cfc1cb26.jpg","f11":"https://newsimg.koreatimes.co.kr/2026/12/28/643552f1-9c0c-43b9-9029-22b1fdf27c8c.jpg","f12":"https://img0.yna.co.kr/etc/inner/EN/2026/12/28/AEN20261228008900315_01_i_P4.jpg","f20":"https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/imagerecords/3000/3257/ISS006-E-23743.jpg?w=540&h=396&fit=clip","f21":"https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/imagerecords/5000/5534/panama_l5-7_oct86may02.jpg?w=540&h=702&fit=clip","f22":"https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/imagerecords/2000/2932/PIA03368.jpg?w=540&h=405&fit=clip"}
records=json.load(open('briefs.json'))['records']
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
