"""Inspect the deployed player through an isolated PulseAudio monitor."""
import subprocess,time,numpy as np
from playwright.sync_api import sync_playwright
def db(x):return round(float(10*np.log10(1e-12+np.mean(x*x))),2)
def sample(seconds):
 proc=subprocess.Popen(['parec','--raw','--format=float32le','--rate=24000','--channels=1','--latency-msec=40','--device=radio.monitor'],stdout=subprocess.PIPE)
 try:
  y=np.frombuffer(proc.stdout.read(round(24000*seconds)*4),dtype='<f4')
  assert len(y)==round(24000*seconds)
  return y
 finally:
  proc.terminate();proc.wait()
def quiet(y):return db(y)<-68
def balance(v,m):
 gap=db(m)-db(v)
 return -32<gap<-17
def expected(k,book):
 if k=='L1':return 'elise' if book in (1661,244,35,36) else 'bach'
 if k in ('10','11','13','21','31'):return 'bach'
 if k in ('12','16','17'):return 'elise'
 return ''
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',headless=False,args=['--disable-dev-shm-usage'])
 t=b.new_page();t.set_default_timeout(35000)
 problems=[]
 t.on('pageerror',lambda e:problems.append(str(e)))
 for trial in range(12):
  t.goto('https://wuyuradi.github.io/daily-focus-news/listen/?mix='+str(time.time()),wait_until='domcontentloaded')
  if t.locator('#mixButton').count():break
  t.wait_for_timeout(5000)
 t.wait_for_function('ready&&loadedIssue&&shows.length>32')
 ev=t.evaluate
 rows=ev("""()=>{const old=idx;try{return shows.map((e,n)=>{idx=n;return [e[0],e[8]?.book,selection()]})}finally{idx=old}}""")
 def mismatch(a):return [k for k,book,piece in a if expected(k,book)!=piece]
 assert not mismatch(rows),mismatch(rows)
 assert mismatch([['N0',None,'bach']])==['N0']
 print('SCENES',len(rows),'music',sum(bool(r[2]) for r in rows),'wrong news cue detected')
 t.click('#play')
 t.wait_for_function('!audio.paused&&audio.currentTime>.3')
 def levels(v,m):
  ev("""([v,m])=>{for(let [id,n] of [['speechVol',v],['bedVol',m]]){const input=$(id);input.value=n;input.dispatchEvent(new Event('input'))}}""",[v,m])
 def play(i):
  ev('i=>tune(i,true)',i)
  t.wait_for_function('!audio.paused&&ready&&audio.currentTime>.65&&!waiting')
 def start(i,v,m):
  ev('stop()');levels(v,m);play(i)
 for i in (16,30):
  start(i,100,0);v=sample(6)
  start(i,0,50);m=sample(6)
  start(i,100,50);both=sample(6)
  print('OUTPUT',i+1,'voice',db(v),'bed',db(m),'relative',db(m)-db(v),'mix',db(both),'peak',float(max(abs(both))))
  assert db(v)>-48 and balance(v,m) and abs(db(both)-db(v))<3
  assert not balance(v,m*10) and not quiet(m)
  assert ev('!!bed&&ctx.state==="running"')
 print('FAULT DETECTION excessive music and residual audio detected')
 start(30,0,50)
 assert not quiet(sample(1.6))
 t.click('#play');t.wait_for_timeout(500)
 assert quiet(sample(.6))
 t.click('#play');t.wait_for_function('!!bed')
 assert not quiet(sample(.8))
 t.click('#music');t.wait_for_timeout(500)
 assert quiet(sample(.6))
 t.click('#music')
 # Voice at zero makes any residual music in speech-only scenes measurable.
 for i in [16,30,2,16,3,30,32]:
  play(i)
  y=sample(.65)
  print('SWITCH',i,db(y))
  assert quiet(y)==(i not in (16,30))
 start(16,0,50)
 t.wait_for_function('audio.currentTime>16.8')
 assert quiet(sample(.75))
 print('FADE silence after opening')
 levels(60,25)
 t.reload();t.wait_for_function('ready&&loadedIssue')
 assert ev('Math.abs(audio.volume-.6)<.001&&musicLevel()===.5')
 t.click('#mixButton');t.click('#mixReset');t.click('#mixDone')
 assert ev('audio.volume===1&&musicLevel()===1&&musicOn')
 assert not problems,problems
 print('PASS independent levels, transitions, pause, mute, persistence and reset')
 b.close()
