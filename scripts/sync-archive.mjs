import {readFile,writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
const strictFrom='2027-01-02';
const pendingPhotos=[];
function checkImages(batch){
  if(!batch.length)return;
  const options={input:JSON.stringify(batch),encoding:'utf8',timeout:240000};
  let python='python3';
  if(process.platform==='win32')python='python';
  if(process.env.GITHUB_ACTIONS==='true' && process.platform==='linux'){
    const available=exe=>spawnSync(exe,['-B','-c','from PIL import Image,ImageOps'],{timeout:10000}).status===0;
    if(!available(python)){
      python='/usr/bin/python3';
      if(!available(python)){
        const dir=process.env.RUNNER_TEMP+'/news-images';
        const setup=spawnSync('python3',['-m','venv',dir],{timeout:30000});
        if(setup.status!==0)throw Error('Unable to initialise image checker');
        python=dir+'/bin/python';
        const install=spawnSync(python,['-m','pip','install','--only-binary=:all:','--disable-pip-version-check','Pillow==12.0.0'],{timeout:90000,stdio:'inherit'});
        if(install.status!==0)throw Error('Unable to install Pillow');
      }
    }
  }
  const r=spawnSync(python,['-B','scripts/release_photos.py'],options);
  if(r.stderr)console.error(r.stderr);
  if(r.error||r.status!==0)throw r.error??Error('Photo validation failed; previous archive retained');
  console.log(r.stdout.trim());
}
function editionGate(input,batch=[],cached){
 if(input.date<'2026-12-31')return;
 const halves=input.body.split('<!-- EN-GB -->');
 if(halves.length!==2 || !Number.isInteger(input.newsCount))return 'Require bilingual text and story count';
 const strict=input.date>=strictFrom;
 if(strict && (input.partial!==false||input.quality!=='verified'))return 'Expected signed complete issue';
 const earlier=cached?.body.split('<!-- EN-GB -->')[0].split(/^###[ \t]+/m).slice(1)??[];
 let expected, items;
 for(const half of halves){
  if(strict && /(?:本站自制|本站绘制|自动生成配图|图片占位|AI[- ]generated (?:illustration|image)|stock photo|generic portrait)/i.test(half.split('\n').filter(x=>/^!\[|^\*?(?:图[：:]|Photo:|Image:)/i.test(x)).join('\n')))return 'Unacceptable illustration';
  const groups=half.split(/^##[ \t]+/m).map(s=>s.split(/^###[ \t]+/m).slice(1)).filter(g=>g.length);
  const stories=groups.flat();
  if(groups.length!==5 || groups.some(g=>g.length<5) || stories.length!==input.newsCount)return 'Require five sections of at least five stories each';
  const seen=new Set();
  const checks=[];
  const keys=stories.map((story,i)=>{
   const urls=Array.from(story.matchAll(/^!\[[^\]\n]+\]\((https:\/\/[^\s]+)\)[ \t]*\r?$/gm),m=>m[1].split(/[?#]/)[0]);
   if(strict){
     const matches=[...story.matchAll(/^!\[([^\]\n]+)\]\((https:\/\/[^\s]+)\)[ \t]*\r?$/gm)];
     if(!matches.length)return 'missing';
     const exact=matches.map(m=>m[2]);
     if(matches.some(m=>!m[1].trim() || /^(?:图片|照片|image|photo|placeholder)$/i.test(m[1].trim())) ||
        /占位图|示意图|AI生成图像占位|stock placeholder|text card|self.drawn|in.house infographic/i.test(matches.map(m=>m[0]).join('\n')))return 'invalid';
     if(!/^\[(?:来源[：:]|Source:)[^\]\n]+\]\(https:\/\/[^\s]+\)/im.test(story))return 'source';
     for(const m of matches){
       const caption=story.slice(m.index+m[0].length).trimStart().split('\n')[0];
       if(!/^\*?(?:图[：:]|Photo:|Figure:|Image:|Fig\.)\s*\S/i.test(caption) ||
          !/\[[^\]\n]+\]\(https:\/\/[^\s]+\)/.test(caption))return 'credit';
     }
     const previous=Array.from((earlier[i]??'').matchAll(/^!\[[^\]\n]+\]\((https:\/\/[^\s]+)\)/gm),m=>m[1]);
     checks.push({urls:exact,previous});
   }
   for(const url of urls){
    if(seen.has(url)||/\.svg$|\/placeholder\b/i.test(url))return 'invalid';
    seen.add(url);
   }
   return strict?JSON.stringify(checks.at(-1).urls):urls.join('|');
  });
  if(keys.includes('invalid')||seen.size!==(half.match(/!\[/g)||[]).length)return 'Invalid or repeated photo';
  if(strict){
    const bad=keys.findIndex(k=>['missing','source','credit'].includes(k));
    if(bad!==-1)return 'Story '+(bad+1)+' missing photo, source or linked photo credit: '+keys[bad];
    items??=checks;
  }else if(cached && keys.filter(Boolean).length < earlier.filter(story=>/^!\[/m.test(story)).length)return 'Cannot reduce archived photo coverage';
  const layout=JSON.stringify([groups.map(g=>g.length),keys]);
  if(expected&&expected!==layout)return 'Bilingual story or image mismatch';
  expected=layout;
 }
 if(strict)batch.push({date:input.date,items});
}
const origin='https://daily-focus-news.newswift4096.chatgpt.site';
async function get(path) {
  for (let attempt=0; ; attempt++) {
    try {
      const r=await fetch(origin+path+'?sync='+Date.now(),{signal:AbortSignal.timeout(45000)});
      if (!r.ok) throw Error('Source HTTP '+r.status+' for '+path);
      return await r.json();
    } catch(error) {
      if (attempt>=2) throw error;
      await new Promise(resolve=>setTimeout(resolve,3000*(attempt+1)));
    }
  }
}
const previous=JSON.parse(await readFile('briefs.json','utf8'));
const list=await get('/api/briefs');
if(!Array.isArray(list.briefs)||list.briefs.length<previous.records.length)throw Error('Incomplete source list; keeping published archive');
const old=new Map(previous.records.map(r=>[r.date,r]));
const dates=new Set();
for(const row of list.briefs){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(row.date)||dates.has(row.date))throw Error('Invalid or duplicate date');
  dates.add(row.date);
}
if(previous.records.some(r=>!dates.has(r.date)))throw Error('Source omitted existing dates; keeping published archive');
const records=[];
for(let i=0;i<list.briefs.length;i+=8){
  records.push(...await Promise.all(list.briefs.slice(i,i+8).map(async row=>{
    const cached=old.get(row.date);
    if(cached&&cached.updatedAt===row.updatedAt&&cached.summary===row.summary&&cached.quality===row.quality)return cached;
    const record=await get('/api/brief/'+row.date);
    if(record.date!==row.date||typeof record.body!=='string'||!record.body.trim())throw Error('Incomplete source record: '+row.date);
    const failure=editionGate(record,pendingPhotos,cached);
    if(failure)throw Error(row.date+" "+failure);
    if (row.date >= '2026-12-29' && (record.quality!=='verified'||record.partial||!record.body.split('<!-- EN-GB -->')[1]?.trim())) {
      throw Error('Incomplete bilingual release '+row.date);
    }
    if (row.date >= '2026-12-30') {
      const [zh,en] = record.body.split('<!-- EN-GB -->');
      const titles = part => part.match(/^### .+$/gm) || [];
      const photos = part => Array.from(part.matchAll(/^!\[.*?\]\((.+)\)\s*$/gm), m=>m[1].split('?')[0]);
      for (const part of [zh,en]) {
        const urls=photos(part);
        if (urls.length!==(part.match(/!\[/g)||[]).length || urls.length!==new Set(urls).size ||
            (row.date>='2026-12-31' && urls.some(u=>!u.startsWith('https://')||/\/placeholder\b/i.test(u))) ||
            /来源报道或机构资料照片|报道显示，事件的直接事实|图片待补|photo pending/i.test(part))
          throw Error('Duplicate photo or placeholder in '+row.date);
      }
      if (titles(zh).length<15 || titles(zh).length!==titles(en).length)
        throw Error('Check story count and English coverage for '+row.date);
    }
    // Never let a regenerated card overwrite a verified photograph.
    if (/^!\[.*\]\([^)\n]*\.svg\b|自绘|本站绘制|self[- ]drawn|in-house infographic/im.test(record.body)){
      if(row.date<strictFrom && cached && !/\.svg\b|自绘/i.test(cached.body)){
        console.warn('Rejected card revision for '+row.date);
        return cached;
      }
      throw Error('Replace generated cards with sourced news photos: '+row.date);
    }
    return record;
  })));
}
checkImages(pendingPhotos);
records.sort((a,b)=>b.date.localeCompare(a.date));
if(JSON.stringify(records)===JSON.stringify(previous.records)){console.log('Archive already current: '+records[0].date);process.exit(0);}
await writeFile('briefs.json',JSON.stringify({exportedAt:new Date().toISOString(),records}));
console.log(`Updated archive: ${records.length} issues; latest ${records[0].date}`);
