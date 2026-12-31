"""Read-only checks against the deployed UK radio, with real media end events."""
from datetime import datetime,timedelta
from zoneinfo import ZoneInfo
from playwright.sync_api import sync_playwright
import re,time,os,sys,json
today=datetime.now(ZoneInfo('Europe/London')).date()
base='https://wuyuradi.github.io/daily-focus-news/'
date=today.isoformat()
def norm(x):return ' '.join(x.replace('**','').split())
with sync_playwright() as p:
 opts=dict(channel='chrome',headless=False,args=['--enable-speech-dispatcher','--disable-dev-shm-usage']) if sys.platform=='linux' else dict(channel='msedge')
 b=p.chromium.launch(**opts)
 t=b.new_page();t.set_default_timeout(90000)
 t.on('response',lambda r:print('AUDIO HTTP',r.status,r.url.split('/')[-1]) if '/listen/audio/' in r.url and r.status!=200 else None)
 t.on('pageerror',lambda e:print('JS error',e))
 t.goto(base+'listen/?audit='+str(int(time.time())),wait_until='domcontentloaded')
 for retry in range(10):
  if t.evaluate("document.documentElement.lang==='en-GB' && typeof recordingKey!=='undefined'"):break
  t.wait_for_timeout(7000)
  t.goto(base+'listen/?audit='+str(int(time.time())),wait_until='domcontentloaded')
 assert t.evaluate("document.documentElement.lang==='en-GB' && typeof recordingKey!=='undefined'")
 t.wait_for_function('typeof loadedIssue!=="undefined" && loadedIssue && ready')
 data=t.evaluate('({boardDate,loadedIssue,daily,shows,seconds:duration()})')
 assert date==data['boardDate'] and data['loadedIssue']<=date and data['loadedIssue']
 seconds=data['seconds'];assert 3240<=seconds<=3960,seconds
 items=[data['shows'][i] for i in data['daily']]
 assert len(items)==len(set(e[0] for e in items))
 print('LIVE',date,len(items),'episodes',round(seconds),'seconds')
 date=data['loadedIssue']
 issue=next(x for x in t.request.get(base+'briefs.json?audit='+str(int(time.time()))).json()['records'] if x['date']==date)
 assert issue['date']==date and issue['quality']=='verified' and not issue['partial']
 en=issue['body'].split('<!-- EN-GB -->')[1].replace('\r','')
 news=[e for e in items if e[0].startswith('N')]
 assert len(news)==6 and all(e[2]==date for e in news)
 signals=re.findall(r'^[1-5]\.\s+(.+)$',en,re.M)[:5]
 assert len(signals)==5 and [norm(x) for x in signals]==[norm(r[1]) for r in news[0][7][1:]]
 stories=re.split('^### ',en,flags=re.M)[1:];assert len(stories)==issue['newsCount']
 spoken=norm(' '.join(r[1] for e in news[1:] for r in e[7][1:]))
 assert 'https://' not in spoken
 cursor=0;missing=[]
 for story in stories:
  text=story.split('![')[0].split('\n')
  for line in text:
   if not line.strip() or line.startswith(('##','[','Source','Related expert')):continue
   val=norm(line)
   if not val:continue
   i=spoken.find(val,cursor)
   if i<0:missing.append(val[:52])
   else:cursor=i+len(val)
 print('NEWS',len(signals),'signals',len(stories),'stories. Unmatched lines',len(missing),missing[:2])
 rotation=t.evaluate("""async()=>{let books=await bookShelf;let sets=[0,1,2].map(i=>{let a=makeDay(base,books,new Date(Date.parse(boardDate)+i*86400000).toISOString().slice(0,10),null);return a.daily.filter(j=>j<32)});return [sets.map(x=>x.length),new Set(sets.flat()).size]}""")
 print('ROTATION',rotation)
 assert sum(rotation[0])==rotation[1] and min(rotation[0])>0
 # Only change the in-memory test copy to verify a correction on the same day.
 t.evaluate("issueBody=''; shows[daily[1]][7][1][1]='stale test text'")
 t.evaluate('schedule()')
 assert norm(t.evaluate("shows[daily[1]][7][1][1]"))==norm(signals[0])
 print('SAME-DAY REFRESH OK')
 # Compare the whole queue against the original body outside the player parser.
 assert len([r for e in news[1:] for r in e[7] if r[1].startswith(('Date:', 'Published:'))])==len(re.findall(r'(?m)^\*\*(?:Date|Published):',en))
 assert t.evaluate("typeof loadRecording==='function'"),'Pending Pages deployment'
 t.route('**/listen/audio/v08.txt',lambda route:route.fulfill(status=503,body='test unavailable'))
 print('LIBRARY',t.evaluate("""async()=>{let q=shows.map((_,i)=>i),ok=[];await Promise.all(Array.from({length:3},async()=>{while(q.length){let i=q.shift(),a=new Audio(await track(i));await new Promise((r,j)=>{a.onloadedmetadata=r;a.onerror=j;if(a.readyState)r()});if(Math.abs(a.duration-shows[i][6])<.3)ok.push(i)}}));if(ok.length!==shows.length)throw Error('Bad recording length');return ok.length}"""))
 t.unroute('**/listen/audio/v08.txt')
 assert not missing
 assert not re.search(r'[\u3400-\u9fff]',t.content())
 t.evaluate("""()=>{window.ev=[];for(let k of ['ended','playing'])audio.addEventListener(k,()=>ev.push([k,performance.now(),idx]))}""")
 def playing(n):
  t.wait_for_function('idx===daily['+str(n)+']&&ready&&!waiting&&!audio.paused&&audio.currentTime>.1')
 def tail():
  t.evaluate('audio.currentTime=audio.duration-.45')
 t.click('#play')
 playing(0)
 tail();playing(1)
 tail();playing(2)
 t.evaluate('tune(daily.at(-1),true)')
 playing(len(items)-1)
 tail();playing(0)
 ev=t.evaluate('ev')
 gaps=[round((y[1]-x[1])/1000,2) for x,y in zip(ev,ev[1:]) if x[0]=='ended' and y[0]=='playing']
 print('LOOP',gaps)
 assert len(gaps)==3 and all(3.8<=s<15 for s in gaps)
 b.close()
