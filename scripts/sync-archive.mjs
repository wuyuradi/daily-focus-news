import {readFile,writeFile} from 'node:fs/promises';
function editionGate(input){
 if(input.date<'2026-12-31')return;
 const halves=input.body.split('<!-- EN-GB -->');
 if(halves.length!==2 || !Number.isInteger(input.newsCount))return 'Require bilingual text and story count';
 let expected;
 for(const half of halves){
  const groups=half.split(/^##[ \t]+/m).map(s=>s.split(/^###[ \t]+/m).slice(1)).filter(g=>g.length);
  const stories=groups.flat();
  if(groups.length!==5 || groups.some(g=>g.length<5) || stories.length!==input.newsCount)return 'Require five sections of at least five stories each';
  const seen=new Set();
  const keys=stories.map(story=>{
   const urls=Array.from(story.matchAll(/^!\[[^\]\n]+\]\((https:\/\/[^\s]+)\)[ \t]*\r?$/gm),m=>m[1].split(/[?#]/)[0]);
   for(const url of urls){
    if(seen.has(url)||/\.svg$|\/placeholder\b/i.test(url))return 'invalid';
    seen.add(url);
   }
   return urls.join('|');
  });
  if(keys.includes('invalid')||seen.size!==(half.match(/!\[/g)||[]).length)return 'Invalid or repeated photo';
  if(keys.filter(k=>!k).length*5>stories.length)return 'Missing photos exceed 20% of stories';
  const layout=JSON.stringify([groups.map(g=>g.length),keys]);
  if(expected&&expected!==layout)return 'Bilingual story or image mismatch';
  expected=layout;
 }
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
    const failure=editionGate(record);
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
        // Photos are optional. Validate only those supplied, never block a text-only issue.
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
      if(cached && !/\.svg\b|自绘/i.test(cached.body)){
        console.warn('Rejected card revision for '+row.date);
        return cached;
      }
      throw Error('Replace generated cards with sourced news photos: '+row.date);
    }
    return record;
  })));
}
records.sort((a,b)=>b.date.localeCompare(a.date));
if(JSON.stringify(records)===JSON.stringify(previous.records)){console.log('Archive already current: '+records[0].date);process.exit(0);}
await writeFile('briefs.json',JSON.stringify({exportedAt:new Date().toISOString(),records}));
console.log(`Updated archive: ${records.length} issues; latest ${records[0].date}`);

// Refresh revised research sections after the second review of measurement scales and study conclusions.
