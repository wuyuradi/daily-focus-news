"""Run inside a disposable runner. Never write test material to the station."""
import base64,json,re,subprocess,concurrent.futures,io,wave
from pathlib import Path
import numpy as np, parselmouth as pm
from lingua import LanguageDetectorBuilder,Language
from urllib.request import urlopen
D=LanguageDetectorBuilder.from_languages(Language.ENGLISH,Language.FRENCH,Language.SPANISH,Language.GERMAN,Language.PORTUGUESE,Language.ITALIAN,Language.DUTCH).build()
def language(t):
 if re.search(r'\b(?:bonjour|bonsoir|au revoir|merci beaucoup|buenos d[ií]as|buenas (?:tardes|noches)|muchas gracias|guten (?:morgen|tag|abend)|vielen dank|buongiorno|grazie mille|bom dia|goedemorgen)\b',t,re.I):return 'foreign phrase'
 if re.search(r'[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\u0400-\u052f\u0600-\u06ff\u0900-\u097f]',t):return 'script'
 if len(re.findall('[a-zA-Z]+',t))>=7:
  # A long personal name in English prose is not a switch of language.
  prose=re.sub(r"\b(?:[A-Z][a-z]+ (?:von |van |de )?){2,}[A-Z][a-z]+(?:-[A-Z][a-z]+)*\b","Smith",t)
  score=D.compute_language_confidence_values(prose if len(prose.split())>=7 else t)[0]
  if score.language!=Language.ENGLISH and score.value>.65:return score.language.name
 if re.search(r'\b(color|favorite|sidewalk|traveling|neighborhood|airplane|apologize|gasoline)\b',t,re.I):return 'usage review'
def voice(code,style):
 return code=='en-gb' and style in {'bf_emma','bf_alice','bf_lily','bf_isabella','bm_fable','bm_george','bm_daniel','bm_lewis'}
def pitch(y):
 f=pm.Sound(y,sampling_frequency=16000).to_pitch(time_step=.02,pitch_floor=65,pitch_ceiling=430).selected_array['frequency']
 f=f[f>0]
 if len(f)<60:return 0
 lo,hi=np.percentile(f,[10,90])
 return round(float(12*np.log2(hi/lo)),2)
def decode(data):
 return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','pipe:0','-ar','16000','-ac','1','-f','f32le','pipe:1'],input=data,stdout=subprocess.PIPE,check=True).stdout,dtype='<f4')
line='Please take the last train to the station after lunch today.'
for fixture in ['Bonjour tout le monde','Buenos dias','Guten Morgen','\u4eca\u5929\u7684\u65b0\u95fb','Nous allons prendre le train pour rentrer chez nous ce soir.', 'Esta tarde vamos a visitar a nuestros amigos en la ciudad.', 'The color of my favorite coat is red.']:
 assert language(fixture) and not language(line)
 print('TEXT rejected',language(fixture),'replacement passed')
assert not voice('en-us','af_heart') and not voice('en-gb','am_adam') and not voice('en-us','bf_emma') and voice('en-gb','bf_emma')
print('VOICE rejected US locale, US style and mixed settings')
def sample(code,flat=False):
 return decode(subprocess.check_output(['espeak-ng','-v',code,'--stdout',*(['-z','-p','50','-s','145'] if flat else []),line]))
# A changed recording with unchanged text must not pass an approved audio reference.
from hashlib import sha256
gb=sample('en-gb')
def fingerprint(x):return sha256(x.tobytes()).hexdigest()
assert fingerprint(sample('en-us'))!=fingerprint(gb)==fingerprint(sample('en-gb'))
print('AUDIO detected substituted US recording by reference, not accent classification')
# Flatten the pitch contour of real speech via PSOLA.
from parselmouth.praat import call
m=call(pm.Sound(gb,sampling_frequency=16000),'To Manipulation',.01,65,430)
tier=call(m,'Extract pitch tier')
call(tier,'Remove points between',0,1000)
call(tier,'Add point',.1,120)
call([tier,m],'Replace pitch tier')
flat=call(m,'Get resynthesis (overlap-add)').values[0]
print('PITCH flat / control semitones',pitch(flat),pitch(gb))
assert pitch(flat)<1.5<=pitch(gb)
folder=Path('listen')
src=(folder/'narrate.py').read_text()
styles=set(re.findall(r"""['"]([ab][fm]_[a-z]+)['"]""",src))
assert styles and all(voice('en-gb',s) for s in styles) and "lang='en-gb'" in src and "lang='en-us'" not in src
h=(folder/'index.html').read_text()
assert 'speechSynthesis' not in h and 'lang="en-GB"' in h
base=json.JSONDecoder().raw_decode(h.split('const base=')[1])[0]
clips=json.loads(Path('script.json').read_text())['clips']
v=json.loads((folder/'voices.json').read_text())
assert v['date']==json.loads(Path('script.json').read_text())['date']
tasks=[]
for i,e in enumerate(base):
 tasks.append((e[0],[r[:2] for r in e[7]],folder/'audio'/(('v' if i<16 else '')+e[0]+'.txt'),e[6]))
for c in clips:
 key=c['id']
 name,marks,duration,digest=v['episodes'][key][:4]
 assert sha256(json.dumps(c['lines'],ensure_ascii=False,separators=(',',':')).encode()).hexdigest()==digest
 tasks.append((key,c['lines'],'https://github.com/wuyuradi/daily-focus-news/releases/download/'+v.get('tag','uk-listening-audio')+'/'+name,duration))
def check(task):
 k,lines,path,duration=task
 data=base64.b64decode(path.read_bytes()) if isinstance(path,Path) else urlopen(path,timeout=45).read()
 y=decode(data)
 assert abs(len(y)/16000-duration)<1 and np.isfinite(y).all(),k
 p=pitch(y)
 print('TRACK',k,len(lines),p,fingerprint(y)[:12])
 return p<1.5
issues=[]
for k,lines,_,_ in tasks:
 for _,t in lines:
  flag=language(t)
  if flag:issues.append((k,flag,t[:100]))
print('TEXT',len(tasks),sum(len(t[1]) for t in tasks),issues[:12])
with concurrent.futures.ThreadPoolExecutor(3) as pool:
 bad=[t[0] for t,f in zip(tasks,pool.map(check,tasks)) if f]
print('FLAT',bad)
assert not bad and not issues
