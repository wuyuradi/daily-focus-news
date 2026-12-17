import json,re,sys,subprocess,pathlib,os,math
import numpy as np,onnxruntime as ort
from kokoro_onnx import Kokoro
P=pathlib.Path
opt=ort.SessionOptions();opt.intra_op_num_threads=3;opt.inter_op_num_threads=1
model=ort.InferenceSession('kokoro-v1.0.int8.onnx',sess_options=opt,providers=['CPUExecutionProvider'])
tts=Kokoro.from_session(model,'voices-v1.0.bin')
v=np.load('voices-v1.0.bin')
script=json.loads(P('script.json').read_text('utf8'))
out=P('rendered');out.mkdir(exist_ok=True)
def natural(t):
 t=t.replace('’',"'").replace('“','').replace('”','').replace('—',', ').replace('…','...').replace('_','')
 t=re.sub(r'^(Date|Published): (.*?) \| Status: (.*)',lambda m:'Reported on '+m[2]+'. '+m[3][0].upper()+m[3][1:]+'.',t)
 t=re.sub(r'([£$€])([\d,.]+)( million| billion| trillion)?',lambda m:m[2]+(m[3] or '')+' '+{'$':'dollars','£':'pounds','€':'euros'}[m[1]],t)
 t=re.sub(r'(\d)–(\d)',r'\1 to \2',t).replace('%',' per cent').replace('OpenAI','Open A I')
 t=re.sub(r'\b(UK|EU|BBC|AI|US|TB|NHS|GDP|CPI|HS2|ECMWF|TV|ID|ESSD|CSR|IMF)\b',lambda m:' '.join(m[1]),t)
 return t.strip()
def render(clip):
 key=clip['id'];data=[np.zeros(3600,np.float32)];marks=[]
 for i,(p,line) in enumerate(clip['lines']):
  text=natural(line)
  if not re.search('[a-z0-9]',text,re.I):text='...'
  news=key[0]=='N';book=key[0]=='L'
  a,b={1:('bm_george','bm_daniel'),2:('bf_alice','bf_emma'),3:('bm_daniel','bm_george'),4:('bf_isabella','bf_emma'),5:('bm_fable','bm_lewis'),6:('bf_lily','bf_emma'),7:('bm_george','bm_fable'),10:('bf_emma','bf_alice'),11:('bm_daniel','bm_lewis'),12:('bf_alice','bf_isabella'),13:('bm_lewis','bm_fable'),14:('bf_emma','bf_isabella'),16:('bf_alice','bf_emma'),18:('bf_isabella','bf_lily'),19:('bm_lewis','bm_daniel'),20:('bf_emma','bf_lily'),21:('bm_fable','bm_george'),23:('bm_george','bm_lewis')}.get(p,('bf_emma','bf_lily'))
  style=(v[a]*.84+v[b]*.16).astype('float32')
  meta=line.startswith(('Date:','Published:'));question=text.endswith('?')
  speed=(.995 if news else .96 if book else 1.015)+.018*math.sin(1.93*i)-(.026 if question or meta else 0)
  marks.append(round(sum(map(len,data))/24000,3))
  if not text.endswith(('.',',','!','?',':',';','-')) and len(text)<200:text+='.'
  y,sr=tts.create(text,style,speed=speed,lang='en-gb')
  assert sr==24000 and len(y)>300 and np.isfinite(y).all()
  # Leave natural dynamics intact, with short fades at the joins.
  y=y.copy();y[:96]*=np.linspace(0,1,96);y[-168:]*=np.linspace(1,0,168)
  pause=.7 if i==0 else .14 if text.endswith((',',':',';')) else .48 if meta or question else .32+.055*math.cos(i)
  data.extend([y,np.zeros(round(24000*pause),np.float32)])
 audio=np.concatenate(data)
 subprocess.run([os.getenv('FFMPEG','ffmpeg'),'-loglevel','error','-y','-f','f32le','-ac','1','-ar','24000','-i','pipe:0','-af','loudnorm=I=-17:TP=-2:LRA=10','-ar','24000','-b:a','64k',str(out/(key+'.mp3'))],input=audio.tobytes(),check=True)
 (out/(key+'.json')).write_text(json.dumps([marks,round(len(audio)/24000,3)]))
 print(key,len(audio)/24000,flush=True)
for i,clip in enumerate(script['clips']):
 if i%int(sys.argv[2])==int(sys.argv[1]):render(clip)
